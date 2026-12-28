/* RemoteBus v1 — Zero-Backend Phone ↔ Desktop Live Control Transport
 *
 * Works in two seamless layers:
 *   1. BroadcastChannel('ks_remote_bus_v1') + localStorage ping (~0 ms same-device / multi-tab)
 *   2. Cloudflare Worker KV relay (/api/remote) for real Phone → Laptop across Wi-Fi / 5G
 */
(function () {
  if (window.KSRemoteBus) return;

  const WORKER_BASE = 'https://dost-ai-proxy.kiran10299.workers.dev';
  const CHANNEL_NAME = 'ks_remote_bus_v1';
  const STORAGE_KEY = 'ks_remote_bus_msg_v1';

  let bc = null;
  try { bc = new BroadcastChannel(CHANNEL_NAME); } catch {}

  function makeRoomCode() {
    const num = 1000 + Math.floor(Math.random() * 9000);
    return 'ATE-' + num;
  }

  function sanitizeRoom(raw) {
    const clean = String(raw || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
    return clean || makeRoomCode();
  }

  function connect(opts) {
    const room = sanitizeRoom(opts?.room);
    const role = opts?.role === 'phone' ? 'phone' : 'desktop';
    const onMessage = typeof opts?.onMessage === 'function' ? opts.onMessage : () => {};
    const onCloudStatus = typeof opts?.onCloudStatus === 'function' ? opts.onCloudStatus : () => {};
    const seenIds = new Set();
    let cloudAvailable = null;
    let pollTimer = null;
    let closed = false;

    function dispatchIncoming(pkt) {
      if (!pkt || typeof pkt !== 'object') return;
      if (pkt.room !== room) return;
      if (pkt.sender === role && !opts?.echoSelf) return;
      if (pkt.id && seenIds.has(pkt.id)) return;
      if (pkt.id) {
        seenIds.add(pkt.id);
        if (seenIds.size > 160) {
          const first = seenIds.values().next().value;
          seenIds.delete(first);
        }
      }
      onMessage(pkt);
    }

    const onBcMsg = (e) => dispatchIncoming(e.data);
    const onStorageMsg = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try { dispatchIncoming(JSON.parse(e.newValue)); } catch {}
    };
    if (bc) bc.addEventListener('message', onBcMsg);
    addEventListener('storage', onStorageMsg);

    let lastPushMs = 0;
    let pendingPush = null;
    let pushTimer = null;

    async function pushCloud(pkt) {
      if (cloudAvailable === false) return;
      try {
        const r = await fetch(`${WORKER_BASE}/api/remote?room=${encodeURIComponent(room)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(pkt)
        });
        if (r.status === 400 || r.status === 404 || r.status === 405 || r.status === 501) {
          cloudAvailable = false;
          onCloudStatus('local-only');
          return;
        }
        if (r.ok) {
          if (cloudAvailable !== true) {
            cloudAvailable = true;
            onCloudStatus('cloud-live');
          }
        }
      } catch {
        if (cloudAvailable === null) onCloudStatus('local-only');
      }
    }

    function send(type, payload) {
      const pkt = {
        id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        room,
        sender: role,
        type,
        payload: payload || {},
        ts: Date.now()
      };
      if (bc) try { bc.postMessage(pkt); } catch {}
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(pkt)); } catch {}

      // Throttle continuous joystick moves to ~8 Hz for Cloudflare KV friendliness
      if (type === 'joystick' || type === 'knob') {
        const now = Date.now();
        if (now - lastPushMs < 130) {
          pendingPush = pkt;
          if (!pushTimer) {
            pushTimer = setTimeout(() => {
              pushTimer = null;
              if (pendingPush) {
                lastPushMs = Date.now();
                const p = pendingPush;
                pendingPush = null;
                pushCloud(p);
              }
            }, 130);
          }
          return pkt;
        }
        lastPushMs = now;
      }
      pushCloud(pkt);
      return pkt;
    }

    let lastSeqTs = 0;
    async function pollCloud() {
      if (closed || cloudAvailable === false) return;
      try {
        const r = await fetch(`${WORKER_BASE}/api/remote?room=${encodeURIComponent(room)}&since=${lastSeqTs}`, {
          cache: 'no-store'
        });
        if (r.status === 400 || r.status === 404 || r.status === 405 || r.status === 501) {
          cloudAvailable = false;
          onCloudStatus('local-only');
          return;
        }
        if (r.ok) {
          if (cloudAvailable !== true) {
            cloudAvailable = true;
            onCloudStatus('cloud-live');
          }
          const d = await r.json();
          if (d && Array.isArray(d.events)) {
            d.events.forEach(ev => {
              if (ev.ts > lastSeqTs) lastSeqTs = ev.ts;
              dispatchIncoming(ev);
            });
          } else if (d && d.last) {
            if (d.last.ts > lastSeqTs) lastSeqTs = d.last.ts;
            dispatchIncoming(d.last);
          }
        }
      } catch {
        if (cloudAvailable === null) onCloudStatus('local-only');
      }
    }

    // Only poll cloud actively on desktop receiver (or if explicitly enabled)
    if (opts?.poll !== false) {
      pollCloud();
      pollTimer = setInterval(pollCloud, role === 'desktop' ? 420 : 1800);
    }

    return {
      room,
      role,
      send,
      close() {
        closed = true;
        if (bc) bc.removeEventListener('message', onBcMsg);
        removeEventListener('storage', onStorageMsg);
        if (pollTimer) clearInterval(pollTimer);
        if (pushTimer) clearTimeout(pushTimer);
      }
    };
  }

  window.KSRemoteBus = { makeRoomCode, sanitizeRoom, connect, WORKER_BASE };
})();
