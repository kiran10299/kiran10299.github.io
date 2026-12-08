(() => {
  'use strict';

  const LAB_LIST = [
    { href: 'labs.html', label: '🎛️ All 14 Labs · Arcade Hub' },
    { href: 'index.html', label: '🏠 Portfolio Home' },
    { href: 'hil-rack.html', label: '🎛️ Split-Screen HIL Rack' },
    { href: 'rack-tour.html', label: '🖥️ 19-Inch ATE Rack Tour' },
    { href: 'dataflow.html', label: '⚙️ Dataflow Playground (G)' },
    { href: 'openate.html', label: '📋 OpenATE Test Sequencer' },
    { href: 'edgevibe.html', label: '📈 EdgeVibe-Pro FFT Lab' },
    { href: 'plc-ladder.html', label: '🔌 PLC Ladder & 5 kV Interlock' },
    { href: 'tdms-plotter.html', label: '📊 NI TDMS & Big-CSV Scope' },
    { href: 'omnicomm.html', label: '📡 OmniComm Studio (9 Protos)' },
    { href: 'slam.html', label: '🤖 2D LiDAR & SLAM Sandbox' },
    { href: 'vision.html', label: '🔬 Wear-Scar Vision Lab' },
    { href: 'posture.html', label: '👁️ Posture & Drowsiness AI' },
    { href: 'gesture.html', label: '🖐️ AI Hand Gesture OS' },
    { href: 'speed-trap.html', label: '🚗 Trajectory & Speed Radar' },
    { href: 'dost-ai.html', label: '✨ Dost.ai Assistant' }
  ];

  /* -------------------- 1. ISO/IEC 18004 QR CODE ENCODER (Versions 2-5, EC-L, Mask 0) -------------------- */
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11D;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0;
  }

  function rsGenerator(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(dataBytes, ecLen) {
    const gen = rsGenerator(ecLen);
    const work = new Uint8Array(dataBytes.length + ecLen);
    work.set(dataBytes, 0);
    for (let i = 0; i < dataBytes.length; i++) {
      const factor = work[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          work[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return work.slice(dataBytes.length);
  }

  function buildQrMatrix(text) {
    const enc = new TextEncoder().encode(text);
    const VERSIONS = [
      { ver: 2, size: 25, dataCap: 34, ecLen: 10 },
      { ver: 3, size: 29, dataCap: 55, ecLen: 15 },
      { ver: 4, size: 33, dataCap: 80, ecLen: 20 },
      { ver: 5, size: 37, dataCap: 108, ecLen: 26 }
    ];
    let payload = enc;
    if (payload.length > 106) payload = payload.slice(0, 106);
    const spec = VERSIONS.find(v => payload.length + 2 <= v.dataCap) || VERSIONS[3];

    // Bit buffer: Mode 0100 + 8-bit count + UTF-8 bytes + terminator + pad bytes 0xEC/0x11
    const bits = [];
    const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(payload.length, 8);
    payload.forEach(b => pushBits(b, 8));
    for (let i = 0; i < 4 && bits.length < spec.dataCap * 8; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    let padToggle = 0;
    while (bits.length < spec.dataCap * 8) {
      pushBits(padToggle % 2 === 0 ? 0xEC : 0x11, 8);
      padToggle++;
    }

    const dataBytes = new Uint8Array(spec.dataCap);
    for (let i = 0; i < spec.dataCap; i++) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
      dataBytes[i] = byte;
    }
    const ecBytes = rsEncode(dataBytes, spec.ecLen);
    const allBytes = new Uint8Array(dataBytes.length + ecBytes.length);
    allBytes.set(dataBytes, 0);
    allBytes.set(ecBytes, dataBytes.length);

    const N = spec.size;
    const mod = Array.from({ length: N }, () => new Int8Array(N).fill(-1)); // -1 unset, 0 light, 1 dark
    const isFn = Array.from({ length: N }, () => new Uint8Array(N));

    const setFn = (r, c, val) => {
      if (r >= 0 && r < N && c >= 0 && c < N) { mod[r][c] = val; isFn[r][c] = 1; }
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          if (r === -1 || r === 7 || c === -1 || c === 7) setFn(r0 + r, c0 + c, 0);
          else if (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) setFn(r0 + r, c0 + c, 1);
          else setFn(r0 + r, c0 + c, 0);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    // Alignment pattern for V2..V5 sits cleanly at (N - 7, N - 7)
    const ar0 = N - 9, ac0 = N - 9;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const dark = r === 0 || r === 4 || c === 0 || c === 4 || (r === 2 && c === 2);
        setFn(ar0 + r, ac0 + c, dark ? 1 : 0);
      }
    }

    // Timing patterns
    for (let i = 8; i < N - 8; i++) {
      setFn(6, i, i % 2 === 0 ? 1 : 0);
      setFn(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Dark module + Format Info for EC-L, Mask 0 -> 0x77C4 (MSB first)
    setFn(N - 8, 8, 1);
    const FMT = 0x77C4;
    for (let i = 0; i < 15; i++) {
      const bit = (FMT >> (14 - i)) & 1;
      // Copy 1: around top-left finder
      if (i < 6) setFn(8, i, bit);
      else if (i === 6) setFn(8, 7, bit);
      else if (i === 7) setFn(8, 8, bit);
      else if (i === 8) setFn(7, 8, bit);
      else setFn(14 - i, 8, bit);

      // Copy 2: bottom-left vertical + top-right horizontal
      if (i < 7) setFn(N - 1 - i, 8, bit);
      else setFn(8, N - 15 + i, bit);
    }

    // Zigzag placement with Mask 0: invert if (r + c) % 2 === 0
    let bitIdx = 0;
    const totalBits = allBytes.length * 8;
    let dir = -1;
    for (let col = N - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < N; step++) {
        const r = dir === -1 ? (N - 1 - step) : step;
        for (let k = 0; k < 2; k++) {
          const c = col - k;
          if (!isFn[r][c]) {
            let b = 0;
            if (bitIdx < totalBits) {
              b = (allBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            const mask = ((r + c) & 1) === 0 ? 1 : 0;
            mod[r][c] = b ^ mask;
          }
        }
      }
      dir = -dir;
    }
    return mod;
  }

  window.drawQrCanvas = function(canvas, text) {
    if (!canvas) return false;
    const mat = buildQrMatrix(text || window.location.href);
    const N = mat.length;
    const quiet = 4;
    const total = N + quiet * 2;
    const scale = Math.max(4, Math.floor(canvas.width / total));
    const dim = total * scale;
    const off = Math.floor((canvas.width - dim) * 0.5);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#070b16';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (mat[r][c] === 1) {
          ctx.fillRect(off + (c + quiet) * scale, off + (r + quiet) * scale, scale, scale);
        }
      }
    }
    return true;
  };

  /* -------------------- 2. PWA INSTALL + SEND-TO-PHONE QR MODAL -------------------- */
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstall = e;
    const btn = document.getElementById('qrInstallBtn');
    if (btn) btn.textContent = '⬇ Install App (PWA)';
  });

  function ensureQrModal() {
    if (document.getElementById('qrShareModal')) return;
    const style = document.createElement('style');
    style.textContent = `
      #qrShareModal{position:fixed;inset:0;background:rgba(3,6,14,.8);backdrop-filter:blur(8px);z-index:9990;display:none;place-items:center;padding:1rem}
      #qrShareModal.open{display:grid}
      .qr-box{width:min(380px,100%);background:#0f172a;color:#e8edf7;border:1px solid rgba(56,189,248,.4);border-radius:18px;padding:1.25rem;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.75);position:relative;font-family:'Inter',system-ui,sans-serif}
      .qr-close{position:absolute;top:.75rem;right:.85rem;background:none;border:none;color:#94a3b8;font-size:1.25rem;cursor:pointer}
      .qr-close:hover{color:#fff}
      .qr-cv-wrap{background:#fff;padding:10px;border-radius:14px;display:inline-block;margin:.75rem auto;box-shadow:0 10px 26px rgba(0,0,0,.45)}
      #qrModalCanvas{display:block;width:210px;height:210px}
      .qr-url{font-family:'JetBrains Mono',monospace;font-size:.69rem;color:#7dd3fc;background:#070b16;padding:.45rem .6rem;border-radius:8px;border:1px solid rgba(148,163,184,.2);word-break:break-all;margin-bottom:.75rem}
      .qr-btns{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center}
      .qr-btn{padding:.48rem .85rem;border-radius:9px;border:1px solid rgba(148,163,184,.25);background:rgba(255,255,255,.06);color:#f8fafc;font-size:.78rem;font-weight:600;cursor:pointer}
      .qr-btn.prim{background:linear-gradient(135deg,#38bdf8,#a78bfa);color:#060a14;border:none;font-weight:700}
      .lab-switch-sel{padding:.36rem .52rem;border-radius:8px;border:1px solid rgba(56,189,248,.35);background:#0f172a;color:#e8edf7;font-family:'JetBrains Mono',monospace;font-size:.73rem;max-width:168px;cursor:pointer}
      .lab-qr-btn{padding:.36rem .58rem;border-radius:8px;border:1px solid rgba(167,139,250,.4);background:rgba(167,139,250,.14);color:#ddd6fe;font-family:'JetBrains Mono',monospace;font-size:.73rem;font-weight:600;cursor:pointer;white-space:nowrap}
      .lab-qr-btn:hover{background:rgba(167,139,250,.28);color:#fff}
      header.top-bar .top-bar-actions{flex-wrap:wrap;max-width:100%}
      @media(max-width:640px){.lab-switch-sel{max-width:128px;font-size:.67rem;padding:.3rem .4rem}.lab-qr-btn{padding:.3rem .45rem;font-size:.67rem}}
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.id = 'qrShareModal';
    modal.onclick = e => { if (e.target === modal) window.closeQrModal(); };
    modal.innerHTML = `
      <div class="qr-box">
        <button type="button" class="qr-close" onclick="closeQrModal()" aria-label="Close">&times;</button>
        <div style="font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.08rem" id="qrModalTitle">📱 Send Lab to Phone &amp; Install PWA</div>
        <div style="font-size:.78rem;color:#94a3b8;margin-top:.2rem">Scan with iOS / Android camera to open this exact lab on mobile</div>
        <div class="qr-cv-wrap"><canvas id="qrModalCanvas" width="220" height="220"></canvas></div>
        <div class="qr-url" id="qrModalUrl"></div>
        <div class="qr-btns">
          <button type="button" class="qr-btn" id="qrCopyBtn" onclick="copyQrUrl()">📋 Copy URL</button>
          <button type="button" class="qr-btn prim" id="qrInstallBtn" onclick="installLabsPwa()">⬇ Install Offline App</button>
        </div>
        <div id="qrHintOut" style="font-family:'JetBrains Mono',monospace;font-size:.66rem;color:#94a3b8;margin-top:.55rem"></div>
      </div>`;
    document.body.appendChild(modal);
  }

  window.openQrModal = function(customUrl, title) {
    ensureQrModal();
    const url = customUrl || (window.location.protocol.startsWith('http') && !window.location.hostname.includes('127.0.0.1') ? window.location.href : 'https://kiran10299.github.io/' + (window.location.pathname.split('/').pop() || ''));
    document.getElementById('qrModalUrl').textContent = url;
    if (title) document.getElementById('qrModalTitle').textContent = title;
    window.drawQrCanvas(document.getElementById('qrModalCanvas'), url);
    document.getElementById('qrHintOut').textContent = '';
    document.getElementById('qrShareModal').classList.add('open');
  };

  window.closeQrModal = function() {
    document.getElementById('qrShareModal')?.classList.remove('open');
  };

  window.copyQrUrl = async function() {
    const txt = document.getElementById('qrModalUrl')?.textContent || window.location.href;
    try {
      await navigator.clipboard.writeText(txt);
      document.getElementById('qrHintOut').textContent = 'Link copied to clipboard!';
    } catch {
      document.getElementById('qrHintOut').textContent = 'Select link above to copy.';
    }
  };

  window.installLabsPwa = async function() {
    const out = document.getElementById('qrHintOut');
    if (deferredInstall) {
      deferredInstall.prompt();
      const res = await deferredInstall.userChoice;
      deferredInstall = null;
      if (out) out.textContent = res.outcome === 'accepted' ? 'Installed to your home screen / desktop!' : 'Install prompt dismissed.';
    } else if (out) {
      out.textContent = 'Use browser Menu -> "Install app" / "Add to Home Screen" on HTTPS (kiran10299.github.io).';
    }
  };

  /* -------------------- 3. UNIFIED SWITCH LAB DROPDOWN + SERVICE WORKER -------------------- */
  function injectLabControls() {
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index.html' || file === 'labs.html' || file === 'blog.html' || file === 'resume.html') return;
    if (document.body.classList.contains('embed') || window.self !== window.top) return;

    const backLink = document.querySelector('header a[href^="labs.html"], .topbar a[href^="labs.html"], header a[href^="index.html"], .topbar a[href^="index.html"]');
    const topActions = !backLink ? document.querySelector('header.top-bar .top-bar-actions') : null;
    if ((!backLink || !backLink.parentNode) && !topActions) return;
    if (document.getElementById('labSwitchSelect')) return;

    ensureQrModal();
    const sel = document.createElement('select');
    sel.id = 'labSwitchSelect';
    sel.className = 'lab-switch-sel';
    sel.title = 'Quick-switch interactive workbench';
    LAB_LIST.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.href;
      opt.textContent = item.label;
      if (item.href === file) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.onchange = () => { if (sel.value) window.location.href = sel.value; };

    const qrBtn = document.createElement('button');
    qrBtn.type = 'button';
    qrBtn.id = 'labQrBtn';
    qrBtn.className = 'lab-qr-btn';
    qrBtn.textContent = '📱 QR';
    qrBtn.title = 'Open Send-to-Phone QR & PWA Install';
    qrBtn.onclick = () => window.openQrModal();

    if (backLink && backLink.parentNode) {
      backLink.parentNode.insertBefore(sel, backLink);
      backLink.parentNode.insertBefore(qrBtn, backLink);
    } else if (topActions) {
      topActions.insertBefore(qrBtn, topActions.firstChild);
      topActions.insertBefore(sel, qrBtn);
    }
  }

  function registerSw() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { injectLabControls(); registerSw(); });
  } else {
    injectLabControls();
    registerSw();
  }
})();
