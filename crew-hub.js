(() => {
  'use strict';

  const ACH_KEY = 'ks_lab_ach_v1';
  const ACH_DEFS = [
    { id: 'estop',     icon: '🔴', title: 'Zero Impulse Control',       bounty: 150000000, desc: 'Smashed the DO NOT PRESS 5 kV Emergency E-Stop.' },
    { id: 'spaghetti', icon: '🍝', title: 'Spaghetti Exorcist',         bounty: 250000000, desc: 'Untangled the 2014 Intern Spaghetti VI with Ctrl+U.' },
    { id: 'bench',     icon: '🔌', title: 'Smoke Prevention Officer',   bounty: 200000000, desc: 'Fixed RS-485 polarity, probe 1x & 5 kV ground on Friday Bench.' },
    { id: 'slam',      icon: '🧭', title: 'Better Directions Than Zoro',bounty: 300000000, desc: 'Mapped >= 35% of a floorplan in 2D LiDAR SLAM.' },
    { id: 'drowsy',    icon: '😴', title: 'Caught Napping on Shift',    bounty: 180000000, desc: 'Triggered the EAR Microsleep Alarm in Posture Lab.' },
    { id: 'gesture',   icon: '🤏', title: '21-Landmark Force User',     bounty: 220000000, desc: 'Landed >= 2 pinch target hits in AI Hand Gesture OS.' },
    { id: 'gear5',     icon: '👒', title: 'Fifth Emperor of the Lab',   bounty: 500000000, desc: 'Awakened Gear 5 via Meat Meter, 5x Tap, or Konami Code.' },
    { id: 'crisis',    icon: '🧯', title: 'Chaos-Proof Engineer',       bounty: 400000000, desc: 'Survived all 3 emergencies in the 30s Lab Crisis Simulator.' },
    { id: 'speedtrap', icon: '🚗', title: 'Radar Speed Enforcer',       bounty: 200000000, desc: 'Clocked speeders (or Thousand Sunny!) across Speed-Trap Radar gates.' },
    { id: 'arcade',    icon: '🎮', title: 'Bug-Free Run Arrow',         bounty: 350000000, desc: 'Scored >= 100 pts in Luffy vs. Broken Run Arrows Mini-Arcade.' },
    { id: 'openate',   icon: '📋', title: 'Zero-Defect TestStand',      bounty: 250000000, desc: 'Qualified all 8/8 DC-DC PDU steps in the OpenATE-Engine Sequencer.' },
    { id: 'edgevibe',  icon: '📈', title: 'ISO 10816 Vibration Sage',   bounty: 280000000, desc: 'Caught a Zone C/D bearing spall or enabled Live Mic FFT in EdgeVibe-Pro.' },
    { id: 'plc',       icon: '⚡', title: '5 kV Ladder Master',         bounty: 260000000, desc: 'Safely energized the FX5U HV Contactor to 5.0 kV without bypasses.' },
    { id: 'tdms',      icon: '📊', title: 'High-Speed Signal Sleuth',   bounty: 240000000, desc: 'Inspected NI .tdms / Big-CSV traces with dual cursors or FFT overlay.' },
    { id: 'daily',     icon: '🧩', title: 'Daily Lab Solver',           bounty: 150000000, desc: 'Solved the Daily Engineering Challenge puzzle on Labs Hub.' },
    { id: 'yolov5',    icon: '🔬', title: 'Neural Scar Inspector',      bounty: 300000000, desc: 'Ran live browser YOLOv5s (best.pt) ONNX wear-scar detection in Vision Lab.' }
  ];

  /* -------------------- 1. OPT-IN INDUSTRIAL RACK SFX (MUTED BY DEFAULT) -------------------- */
  const sfxState = { enabled: false, ctx: null };

  function ensureAudioCtx() {
    if (!sfxState.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) sfxState.ctx = new AC();
    }
    if (sfxState.ctx && sfxState.ctx.state === 'suspended') {
      sfxState.ctx.resume().catch(() => {});
    }
    return sfxState.ctx;
  }

  function triggerHaptic(pat) {
    if (!sfxState.enabled) return;
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pat);
    } catch {}
  }

  function playSfx(kind) {
    if (!sfxState.enabled) return;
    if (kind === 'relay' || kind === 'chat') triggerHaptic(12);
    else if (kind === 'estop') triggerHaptic([35, 25, 45]);
    else if (kind === 'rearm') triggerHaptic([15, 20, 15]);
    else if (kind === 'ach') triggerHaptic([20, 25, 20, 25, 35]);
    else if (kind === 'espresso') triggerHaptic(18);
    else if (kind === 'daily') triggerHaptic([14, 18, 28]);
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      if (kind === 'relay' || kind === 'chat') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = kind === 'relay' ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(kind === 'relay' ? 520 : 620, now);
        osc.frequency.exponentialRampToValueAtTime(kind === 'relay' ? 210 : 880, now + 0.055);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.07);
      } else if (kind === 'estop') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.42);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.46);
      } else if (kind === 'rearm') {
        [330, 440, 587].forEach((f, idx) => {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.06);
          g.gain.setValueAtTime(0.06, now + idx * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.14);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + idx * 0.06); osc.stop(now + idx * 0.06 + 0.15);
        });
      } else if (kind === 'ach' || kind === 'daily') {
        const notes = kind === 'daily' ? [523.25, 783.99, 1046.5] : [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, idx) => {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.075);
          g.gain.setValueAtTime(0.075, now + idx * 0.075);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.22);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now + idx * 0.075); osc.stop(now + idx * 0.075 + 0.24);
        });
      } else if (kind === 'espresso') {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(740, now);
        osc.frequency.exponentialRampToValueAtTime(1180, now + 0.12);
        g.gain.setValueAtTime(0.07, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.19);
      }
    } catch {}
  }

  window.toggleLabSfx = function() {
    sfxState.enabled = !sfxState.enabled;
    const btn = document.getElementById('sfxToggleBtn');
    if (btn) {
      btn.classList.toggle('sfx-on', sfxState.enabled);
      btn.innerHTML = sfxState.enabled ? '🔊 <span class="sfx-lbl">SFX</span>' : '🔇 <span class="sfx-lbl">SFX</span>';
      btn.title = sfxState.enabled ? 'Industrial Rack SFX + Mobile Haptics: ON (Click to mute)' : 'Industrial Rack SFX + Mobile Haptics: OFF (Click to enable synthesized sounds & vibrate)';
    }
    if (sfxState.enabled) playSfx('rearm');
  };
  window.LabSfx = { play: playSfx };

  /* -------------------- 2. ACHIEVEMENTS, PASSPORT & WANTED POSTER -------------------- */
  let unlockedSet = new Set();
  let toastTimer = null;

  function loadAchievements() {
    try {
      const raw = JSON.parse(localStorage.getItem(ACH_KEY) || '[]');
      if (Array.isArray(raw)) unlockedSet = new Set(raw);
    } catch {}
    syncAchievementUi();
  }

  function saveAchievements() {
    try { localStorage.setItem(ACH_KEY, JSON.stringify([...unlockedSet])); } catch {}
  }

  function calcBounty() {
    let total = 30000000;
    ACH_DEFS.forEach(a => { if (unlockedSet.has(a.id)) total += a.bounty; });
    return total;
  }

  function formatBerries(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function syncAchievementUi() {
    const cnt = document.getElementById('achNavCount');
    if (cnt) cnt.textContent = `${unlockedSet.size}/${ACH_DEFS.length}`;
    const hdr = document.getElementById('passportBountyHdr');
    if (hdr) hdr.textContent = `฿ ${formatBerries(calcBounty())} · ${unlockedSet.size}/${ACH_DEFS.length} Unlocked`;
    const grid = document.getElementById('passportAchGrid');
    if (grid) {
      grid.innerHTML = ACH_DEFS.map(a => {
        const ok = unlockedSet.has(a.id);
        return `<div class="ach-card ${ok ? 'ok' : ''}">
          <div class="ach-ic">${ok ? a.icon : '🔒'}</div>
          <div style="flex:1;min-width:0">
            <div style="display:flex;justify-content:space-between;gap:.4rem;align-items:center">
              <strong style="font-size:.82rem;color:${ok ? 'var(--text)' : 'var(--muted)'}">${a.title}</strong>
              <span style="font-family:'JetBrains Mono';font-size:.68rem;color:${ok ? '#fbbf24' : '#64748b'}">+฿${Math.round(a.bounty / 1e6)}M</span>
            </div>
            <small style="display:block;font-size:.73rem;color:var(--muted);line-height:1.35;margin-top:2px">${a.desc}</small>
          </div>
        </div>`;
      }).join('');
    }
    if (document.getElementById('wantedCanvas')) renderWantedPoster();
    syncQuestStrip();
  }

  const QUEST_IDS = ['spaghetti', 'speedtrap', 'openate'];
  function isQuestComplete() {
    return QUEST_IDS.every(id => unlockedSet.has(id));
  }
  function isGear5ThemeUnlocked() {
    return isQuestComplete() || unlockedSet.has('gear5') || rig.gear5;
  }
  function syncQuestStrip() {
    const prog = document.getElementById('questProgPill');
    const doneCount = QUEST_IDS.filter(id => unlockedSet.has(id)).length;
    if (prog) prog.textContent = `${doneCount} / 3 QUEST STAGES`;
    QUEST_IDS.forEach(id => {
      const el = document.getElementById('qStep_' + id);
      if (el) el.classList.toggle('done', unlockedSet.has(id));
    });
    const btn = document.getElementById('gear5ThemeBtn');
    if (btn) {
      const active = document.documentElement.getAttribute('data-theme') === 'gear5';
      const unlocked = isGear5ThemeUnlocked();
      btn.classList.toggle('active', active);
      btn.classList.toggle('unlocked', unlocked);
      btn.innerHTML = active
        ? '🌙 Back to Dark Theme'
        : (unlocked ? '☁️ Switch to Gear 5 Theme!' : '🔒 Unlock Gear 5 Theme (3/3 or Meat)');
    }
  }

  window.toggleGear5Theme = function(forceMode) {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = forceMode || (cur === 'gear5' ? 'dark' : 'gear5');
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch {}
    if (next === 'gear5') {
      rig.gear5 = true;
      rig.hakiPct = 100;
      updateHakiMeter();
      playSfx('ach');
    }
    syncQuestStrip();
  };

  window.unlockLabAchievement = function(id) {
    const def = ACH_DEFS.find(a => a.id === id);
    if (!def || unlockedSet.has(id)) return false;
    unlockedSet.add(id);
    saveAchievements();
    syncAchievementUi();
    playSfx('ach');

    const toast = document.getElementById('achToast');
    if (toast) {
      document.getElementById('achToastIcon').textContent = def.icon;
      document.getElementById('achToastTitle').textContent = `UNLOCKED: ${def.title}`;
      document.getElementById('achToastDesc').textContent = def.desc;
      document.getElementById('achToastBounty').textContent = `+฿ ${formatBerries(def.bounty)} BOUNTY`;
      toast.classList.add('open');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('open'), 4400);
    }
    return true;
  };

  window.addEventListener('storage', e => {
    if (e.key === ACH_KEY) loadAchievements();
  });

  window.openPassportModal = function() {
    if (!document.getElementById('passportModal')) {
      window.location.href = 'labs.html?open=passport';
      return;
    }
    syncAchievementUi();
    document.getElementById('passportModal')?.classList.add('open');
    renderWantedPoster();
  };
  window.closePassportModal = function() {
    document.getElementById('passportModal')?.classList.remove('open');
  };

  /* -------------------- 3. ARTICULATED 60 FPS ONE PIECE RIG -------------------- */
  const rig = {
    stageChar: 'luffy',
    botChar: 'luffy',
    gear5: false,
    hakiPct: 33,
    talkUntil: 0,
    fxUntil: 0,
    fxKind: 'gomu',
    zoroLostUntil: 0,
    zoroDir: 1,
    zoroPosX: -140,
    particles: []
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawStrawHat(ctx, cx, cy, scale, tilt, isGear5) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    // Brim
    ctx.fillStyle = isGear5 ? '#fef08a' : '#facc15';
    ctx.strokeStyle = '#1e1b18';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, 34, 10.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Crown
    ctx.fillStyle = isGear5 ? '#fef9c3' : '#fde047';
    ctx.beginPath();
    ctx.arc(0, 2, 20, Math.PI, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Crosshatch weave details on crown
    ctx.strokeStyle = 'rgba(161, 98, 7, 0.42)';
    ctx.lineWidth = 1.1;
    for (let x = -12; x <= 12; x += 6) {
      ctx.beginPath(); ctx.moveTo(x, -16); ctx.lineTo(x * 1.15, -2); ctx.stroke();
    }

    // Crimson ribbon
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#1e1b18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(-19.5, -5.5, 39, 7.5);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawAnimatedCharacter(ctx, W, H, who, opts) {
    const t = opts.t || performance.now() / 1000;
    const bust = !!opts.bust;
    const isGear5 = (who === 'luffy' && (rig.gear5 || opts.forceGear5));
    const isTalking = !!opts.talking;
    const isFx = !!opts.fx;
    const bob = Math.sin(t * (isGear5 ? 6.5 : 3.4)) * (bust ? 2.5 : 4.2);
    const sway = Math.sin(t * (isGear5 ? 5.2 : 2.1)) * 0.055;
    const blink = (t % 3.7) > 3.56;

    ctx.clearRect(0, 0, W, H);
    ctx.save();

    const cx = W * 0.5;
    const baseY = bust ? H * 0.53 : H * 0.88;
    const scale = bust ? (Math.min(W, H) / 86) : (Math.min(W, H) / 145);

    ctx.translate(cx, baseY + bob);
    ctx.scale(scale, scale);
    if (bust) ctx.translate(0, 86);

    // Aura backdrop glow
    const grad = ctx.createRadialGradient(0, -65, 6, 0, -65, 62);
    if (isGear5) {
      grad.addColorStop(0, 'rgba(244, 114, 182, 0.42)');
      grad.addColorStop(0.55, 'rgba(167, 139, 250, 0.24)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (who === 'luffy') {
      grad.addColorStop(0, isFx ? 'rgba(239, 68, 68, 0.45)' : 'rgba(56, 189, 248, 0.26)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (who === 'zoro') {
      grad.addColorStop(0, isFx ? 'rgba(16, 185, 129, 0.50)' : 'rgba(16, 185, 129, 0.24)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (who === 'nami') {
      grad.addColorStop(0, isFx ? 'rgba(251, 146, 60, 0.52)' : 'rgba(249, 115, 22, 0.24)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (who === 'franky') {
      grad.addColorStop(0, isFx ? 'rgba(56, 189, 248, 0.52)' : 'rgba(14, 165, 233, 0.26)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (who === 'chopper') {
      grad.addColorStop(0, isFx ? 'rgba(244, 114, 182, 0.52)' : 'rgba(244, 114, 182, 0.24)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      grad.addColorStop(0, isFx ? 'rgba(245, 158, 11, 0.48)' : 'rgba(251, 191, 36, 0.22)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(0, -65, 62, 0, Math.PI * 2); ctx.fill();

    // Ground shadow for full body
    if (!bust) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath(); ctx.ellipse(0, 2 - bob * 0.4, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Gear 5 swirling white Hagoromo steam scarf behind character
    if (isGear5) {
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const ang = t * 1.4 + (i / 6) * Math.PI * 2;
        const rx = Math.cos(ang) * 34;
        const ry = -62 + Math.sin(ang) * 20;
        ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.beginPath(); ctx.arc(rx, ry, 7 + Math.sin(t * 5 + i) * 1.8, 0, Math.PI * 2); ctx.fill();
      }
      // Conqueror Haki lightning sparks
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.8;
      for (let j = 0; j < 4; j++) {
        const a = t * 5 + j * 1.57;
        const sx = Math.cos(a) * 36, sy = -68 + Math.sin(a) * 28;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a + 0.5) * 9, sy - 8);
        ctx.lineTo(sx + Math.cos(a - 0.3) * 16, sy - 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rotate upper body lightly
    ctx.rotate(sway);

    // Upper shoulders/collar when in bust crop so circular portraits look full
    if (bust) {
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#0f172a';
      if (who === 'luffy') {
        ctx.fillStyle = '#f6c89f';
        roundRect(ctx, -17, -72, 34, 24, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isGear5 ? 'rgba(248,250,252,0.92)' : '#dc2626';
        roundRect(ctx, -18, -72, 11, 24, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 7, -72, 11, 24, 4); ctx.fill(); ctx.stroke();
      } else if (who === 'zoro') {
        ctx.fillStyle = '#e2e8f0';
        roundRect(ctx, -18, -72, 36, 24, 6); ctx.fill(); ctx.stroke();
      } else if (who === 'nami') {
        ctx.fillStyle = '#f8cfa8';
        roundRect(ctx, -15, -72, 30, 24, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0284c7';
        roundRect(ctx, -16, -63, 32, 15, 5); ctx.fill(); ctx.stroke();
      } else if (who === 'franky') {
        ctx.fillStyle = '#ef4444';
        roundRect(ctx, -23, -72, 46, 26, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        roundRect(ctx, -10, -72, 20, 22, 4); ctx.fill(); ctx.stroke();
      } else if (who === 'chopper') {
        ctx.fillStyle = '#c28e5c';
        roundRect(ctx, -16, -70, 32, 22, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#06b6d4';
        roundRect(ctx, -14, -64, 28, 14, 5); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#111827';
        roundRect(ctx, -18, -72, 36, 24, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2563eb';
        ctx.beginPath(); ctx.moveTo(-6, -72); ctx.lineTo(6, -72); ctx.lineTo(0, -54); ctx.closePath(); ctx.fill();
      }
    }

    // ----- FULL BODY LEGS & TORSO -----
    if (!bust) {
      const legWalk = isGear5 ? Math.sin(t * 7) * 5 : (who === 'zoro' && opts.walking ? Math.sin(t * 9) * 8 : 0);
      ctx.lineWidth = 2.6; ctx.strokeStyle = '#0f172a';
      if (who === 'luffy') {
        // Legs + Sandals
        ctx.fillStyle = '#f6c89f';
        roundRect(ctx, -13, -30, 8, 26 + legWalk * 0.25, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 5, -30, 8, 26 - legWalk * 0.25, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#92400e';
        roundRect(ctx, -15, -6, 12, 6, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 4, -6, 12, 6, 3); ctx.fill(); ctx.stroke();
        // Blue Shorts + White Fur Cuffs
        ctx.fillStyle = isGear5 ? '#f8fafc' : '#2563eb';
        roundRect(ctx, -16, -42, 32, 16, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        roundRect(ctx, -16, -30, 13, 6, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 3, -30, 13, 6, 3); ctx.fill(); ctx.stroke();
        // Yellow Waist Sash
        ctx.fillStyle = '#facc15';
        roundRect(ctx, -16, -46, 32, 7, 2); ctx.fill(); ctx.stroke();
        // Torso + Red Vest + Chest X-Scar
        ctx.fillStyle = '#f6c89f';
        roundRect(ctx, -15, -72, 30, 28, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isGear5 ? 'rgba(248,250,252,0.88)' : '#dc2626';
        roundRect(ctx, -16, -72, 10, 27, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 6, -72, 10, 27, 4); ctx.fill(); ctx.stroke();
        // Iconic chest X-scar
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-4, -63); ctx.lineTo(4, -55); ctx.moveTo(4, -63); ctx.lineTo(-4, -55); ctx.stroke();
      } else if (who === 'zoro') {
        // Dark trousers + boots
        ctx.fillStyle = '#14532d';
        roundRect(ctx, -14, -42, 11, 37 + legWalk * 0.4, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 3, -42, 11, 37 - legWalk * 0.4, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#090d16';
        roundRect(ctx, -16, -7, 13, 7, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 2, -7, 13, 7, 3); ctx.fill(); ctx.stroke();
        // 3 Katanas at hip
        ctx.save();
        ctx.translate(-12, -40);
        ctx.rotate(-0.35);
        ['#f8fafc', '#dc2626', '#475569'].forEach((sc, idx) => {
          ctx.fillStyle = sc; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
          roundRect(ctx, -18, idx * 4.5, 42, 3.6, 2); ctx.fill(); ctx.stroke();
        });
        ctx.restore();
        // Green Haramaki + White Tunic
        ctx.fillStyle = '#e2e8f0';
        roundRect(ctx, -16, -72, 32, 32, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#15803d';
        roundRect(ctx, -16, -47, 32, 10, 2); ctx.fill(); ctx.stroke();
      } else if (who === 'nami') {
        // Legs + Sandals + Blue Denim + Orange Top
        ctx.fillStyle = '#f8cfa8';
        roundRect(ctx, -12, -29, 7, 25, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 5, -29, 7, 25, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#92400e';
        roundRect(ctx, -13, -6, 10, 6, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 4, -6, 10, 6, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1d4ed8';
        roundRect(ctx, -15, -45, 30, 19, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        roundRect(ctx, -15, -46, 30, 4, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8cfa8';
        roundRect(ctx, -12, -71, 24, 25, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0284c7';
        roundRect(ctx, -13, -69, 26, 14, 5); ctx.fill(); ctx.stroke();
      } else if (who === 'franky') {
        // Cyborg stout legs + red briefs + Hawaiian open shirt + metal chest
        ctx.fillStyle = '#f8cfa8';
        roundRect(ctx, -15, -32, 12, 28, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 3, -32, 12, 28, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a';
        roundRect(ctx, -16, -6, 13, 6, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 3, -6, 13, 6, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626';
        roundRect(ctx, -18, -45, 36, 16, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        roundRect(ctx, -19, -73, 38, 29, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        roundRect(ctx, -20, -73, 11, 28, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 9, -73, 11, 28, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-5, -66, 10, 4);
      } else if (who === 'chopper') {
        // Compact reindeer tan legs + hooves + turquoise shirt + blue shorts
        ctx.fillStyle = '#c28e5c';
        roundRect(ctx, -11, -26, 8, 21, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 3, -26, 8, 21, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3f2814';
        roundRect(ctx, -12, -7, 9, 7, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 3, -7, 9, 7, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#78350f';
        roundRect(ctx, -14, -40, 28, 16, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#06b6d4';
        roundRect(ctx, -14, -66, 28, 28, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        roundRect(ctx, -14, -55, 28, 5, 2); ctx.fill(); ctx.stroke();
      } else {
        // Sanji sharp black suit + blue shirt + tie
        ctx.fillStyle = '#111827';
        roundRect(ctx, -14, -42, 11, 38, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, 3, -42, 11, 38, 3); ctx.fill(); ctx.stroke();
        roundRect(ctx, -17, -72, 34, 34, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2563eb';
        ctx.beginPath(); ctx.moveTo(-6, -72); ctx.lineTo(6, -72); ctx.lineTo(0, -52); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.moveTo(-2, -71); ctx.lineTo(2, -71); ctx.lineTo(0, -54); ctx.closePath(); ctx.fill();
      }

      // Arms (with special action poses!)
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4;
      if (who === 'luffy') {
        const stretch = isFx ? (18 + Math.sin(t * 24) * 10) : 0;
        ctx.fillStyle = '#f6c89f';
        roundRect(ctx, -23, -69, 8, 22, 4); ctx.fill(); ctx.stroke();
        // Right arm punches outward when FX active!
        roundRect(ctx, 14, -69, 8 + stretch, 9, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(22 + stretch, -64.5, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (who === 'zoro') {
        ctx.fillStyle = '#f6c89f';
        roundRect(ctx, -23, -69, 8, 22, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 15, -69, 8, 22, 4); ctx.fill(); ctx.stroke();
        // If lost walker -> spinning compass in right hand!
        if (opts.lostCompass) {
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath(); ctx.arc(24, -46, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.save(); ctx.translate(24, -46); ctx.rotate(t * 7);
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.stroke();
          ctx.restore();
        }
        // Santoryu emerald slash arc when FX active!
        if (isFx) {
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(10, -55, 36, -0.9, 0.9); ctx.stroke();
          ctx.strokeStyle = '#a7f3d0'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(16, -55, 42, -0.7, 0.7); ctx.stroke();
        }
      } else if (who === 'nami') {
        ctx.fillStyle = '#f8cfa8';
        roundRect(ctx, -20, -68, 7, 21, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 13, -68, 7, 21, 4); ctx.fill(); ctx.stroke();
        // Log Pose gold wrist gauge + Blue Sorcery Climatact staff
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
        roundRect(ctx, 19, -86, 4, 52, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(-17, -51, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (isFx) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(21, -88); ctx.lineTo(14, -99); ctx.lineTo(25, -104); ctx.lineTo(18, -114); ctx.stroke();
          ctx.fillStyle = 'rgba(250,204,21,0.45)';
          ctx.beginPath(); ctx.arc(21, -92, 12 + Math.sin(t * 20) * 3, 0, Math.PI * 2); ctx.fill();
        }
      } else if (who === 'franky') {
        // Huge Popeye-style sky-blue cybernetic forearms with red stars
        ctx.fillStyle = '#0284c7';
        roundRect(ctx, -31, -70, 12, 26, 5); ctx.fill(); ctx.stroke();
        roundRect(ctx, 19, -70, 12, 26, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(-25, -57, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(25, -57, 3.5, 0, Math.PI * 2); ctx.fill();
        if (isFx) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6;
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath(); ctx.moveTo(31, -57 + k * 7); ctx.lineTo(48, -60 + k * 11); ctx.stroke();
          }
        }
      } else if (who === 'chopper') {
        ctx.fillStyle = '#c28e5c';
        roundRect(ctx, -20, -64, 7, 17, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 13, -64, 7, 17, 4); ctx.fill(); ctx.stroke();
        if (isFx) {
          ctx.fillStyle = '#f9a8d4';
          for (let p = 0; p < 5; p++) {
            const px = Math.cos(t * 4 + p * 1.25) * 32;
            const py = -68 + Math.sin(t * 3 + p * 1.25) * 26;
            ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else {
        // Sanji holding silver cloche tray
        ctx.fillStyle = '#111827';
        roundRect(ctx, -23, -69, 8, 21, 4); ctx.fill(); ctx.stroke();
        roundRect(ctx, 14, -67, 16, 8, 4); ctx.fill(); ctx.stroke();
        // Silver Cloche
        ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
        roundRect(ctx, 12, -62, 26, 4, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.arc(25, -62, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(25, -73, 2.5, 0, Math.PI * 2); ctx.fill();
        // Diable Jambe rising embers
        if (isFx) {
          for (let f = 0; f < 5; f++) {
            const fx = -14 + f * 7 + Math.sin(t * 10 + f) * 3;
            const fy = -8 - ((t * 40 + f * 12) % 36);
            ctx.fillStyle = f % 2 ? '#fb923c' : '#fde047';
            ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // ----- HEAD, FACE & EXPRESSIONS -----
    const headY = -92;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#0f172a';
    ctx.fillStyle = '#f8cfa8';
    if (who === 'chopper') ctx.fillStyle = '#c28e5c';
    ctx.beginPath(); ctx.arc(0, headY, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (who === 'luffy') {
      // Spiky hair (jet black normal / glowing pearl Gear 5)
      ctx.fillStyle = isGear5 ? '#f8fafc' : '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-21, headY - 4);
      ctx.lineTo(-27, headY - 12); ctx.lineTo(-18, headY - 16);
      ctx.lineTo(-11, headY - 26); ctx.lineTo(0, headY - 22);
      ctx.lineTo(12, headY - 26); ctx.lineTo(20, headY - 16);
      ctx.lineTo(26, headY - 10); ctx.lineTo(20, headY - 3);
      ctx.closePath();
      ctx.fill();
      if (isGear5) { ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.6; ctx.stroke(); }

      // Straw hat tilted jauntily
      drawStrawHat(ctx, 0, headY - 19, 0.72, Math.sin(t * 2.5) * 0.05 - 0.05, isGear5);

      // Left-cheek stitch scar
      ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.moveTo(-12, headY + 4); ctx.lineTo(-5, headY + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, headY + 3.5); ctx.lineTo(-10.5, headY + 6.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7.5, headY + 4); ctx.lineTo(-8, headY + 7); ctx.stroke();

      // Eyes (happy curved arcs in normal smile OR huge starry/blinking pupils)
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4;
      if (isGear5 || blink) {
        // Wide joyful Gear 5 crescent grin eyes
        ctx.beginPath(); ctx.arc(-7, headY - 2, 4.5, Math.PI * 1.1, -0.1); ctx.stroke();
        ctx.beginPath(); ctx.arc(7, headY - 2, 4.5, Math.PI * 1.1, -0.1); ctx.stroke();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(-7, headY - 2, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, headY - 2, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-6, headY - 3, 1.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(8, headY - 3, 1.1, 0, Math.PI * 2); ctx.fill();
      }

      // Big animated Luffy grin / talk mouth
      const talkOpen = isTalking ? (5 + Math.abs(Math.sin(t * 18)) * 5) : 5.5;
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, headY + 6);
      ctx.quadraticCurveTo(0, headY + 6 + talkOpen * 2.1, 11, headY + 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // White teeth flash
      ctx.fillStyle = '#fff';
      ctx.fillRect(-7, headY + 6.5, 14, 2.8);
    } else if (who === 'zoro') {
      // Spiky Marimo emerald hair
      ctx.fillStyle = '#10b981'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-21, headY - 4);
      ctx.lineTo(-24, headY - 19); ctx.lineTo(-14, headY - 25);
      ctx.lineTo(-4, headY - 29); ctx.lineTo(6, headY - 27);
      ctx.lineTo(18, headY - 23); ctx.lineTo(23, headY - 13);
      ctx.lineTo(20, headY - 3);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Bandana during FX
      if (isFx) {
        ctx.fillStyle = '#1e293b';
        roundRect(ctx, -20, headY - 21, 40, 12, 5); ctx.fill(); ctx.stroke();
      }

      // Triple gold earrings on left ear
      ctx.fillStyle = '#facc15';
      [0, 3.5, 7].forEach(dy => {
        ctx.beginPath(); ctx.arc(-21.5, headY + 1 + dy, 1.8, 0, Math.PI * 2); ctx.fill();
      });

      // Scarred left eye + focused right eye
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-10, headY - 8); ctx.lineTo(-6, headY + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, headY - 1); ctx.lineTo(-4, headY - 1); ctx.stroke();
      if (blink) {
        ctx.beginPath(); ctx.moveTo(4, headY - 1); ctx.lineTo(11, headY - 1); ctx.stroke();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(7.5, headY - 1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(8.5, headY - 2, 1, 0, Math.PI * 2); ctx.fill();
      }
      // Mouth
      const tOpen = isTalking ? Math.abs(Math.sin(t * 15)) * 4 : 1.5;
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-5, headY + 9); ctx.quadraticCurveTo(0, headY + 9 + tOpen, 7, headY + 8); ctx.stroke();
    } else if (who === 'nami') {
      // Flowing tangerine orange hair + side sweep + bangs
      ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, headY - 3, 22, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(24, headY + 24);
      ctx.lineTo(15, headY + 12);
      ctx.quadraticCurveTo(0, headY - 12, -16, headY + 12);
      ctx.lineTo(-24, headY + 24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Expressive amber eyes + lashes + cheerful smile
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      if (blink) {
        ctx.beginPath(); ctx.moveTo(-10, headY - 1); ctx.lineTo(-4, headY - 1); ctx.moveTo(4, headY - 1); ctx.lineTo(10, headY - 1); ctx.stroke();
      } else {
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath(); ctx.arc(-7, headY - 1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, headY - 1, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-6, headY - 2, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(8, headY - 2, 1, 0, Math.PI * 2); ctx.fill();
      }
      const nOpen = isTalking ? (2 + Math.abs(Math.sin(t * 16)) * 4) : 3;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(-6, headY + 8); ctx.quadraticCurveTo(0, headY + 8 + nOpen, 6, headY + 8); ctx.stroke();
    } else if (who === 'franky') {
      // Iconic bright cyan pompadour + black pointed shades + metal chin
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-21, headY - 5);
      ctx.lineTo(-27, headY - 20); ctx.lineTo(-8, headY - 31);
      ctx.lineTo(14, headY - 28); ctx.lineTo(25, headY - 14);
      ctx.lineTo(20, headY - 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Square cyborg shades
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.moveTo(-19, headY - 7); ctx.lineTo(-2, headY - 4); ctx.lineTo(-4, headY + 4); ctx.lineTo(-17, headY + 2);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, headY - 4); ctx.lineTo(19, headY - 7); ctx.lineTo(17, headY + 2); ctx.lineTo(4, headY + 4);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-3, headY - 5, 6, 2.5);
      // Metal nose + three-cleft cyborg chin + wide SUPERRR grin
      ctx.fillStyle = '#64748b';
      roundRect(ctx, -2.5, headY + 1, 5, 5, 1.5); ctx.fill(); ctx.stroke();
      const fOpen = isTalking ? (3 + Math.abs(Math.sin(t * 14)) * 5) : 4;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
      roundRect(ctx, -9, headY + 8, 18, 4 + fOpen * 0.6, 2); ctx.fill(); ctx.stroke();
    } else if (who === 'chopper') {
      // Big fuzzy pink doctor hat + antlers + sky-blue visor + white X + blue nose
      ctx.strokeStyle = '#3f2814'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-18, headY - 14); ctx.lineTo(-30, headY - 27); ctx.moveTo(-25, headY - 22); ctx.lineTo(-22, headY - 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, headY - 14); ctx.lineTo(30, headY - 27); ctx.moveTo(25, headY - 22); ctx.lineTo(22, headY - 30); ctx.stroke();
      ctx.fillStyle = '#f472b6'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, headY - 13, 21, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      roundRect(ctx, -23, headY - 16, 46, 8, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-4, headY - 28); ctx.lineTo(4, headY - 20); ctx.moveTo(4, headY - 28); ctx.lineTo(-4, headY - 20); ctx.stroke();
      // Cute blue reindeer nose + starry eyes
      ctx.fillStyle = '#2563eb'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, headY + 3, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (blink) {
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, headY - 2); ctx.lineTo(-4, headY - 2); ctx.moveTo(4, headY - 2); ctx.lineTo(10, headY - 2); ctx.stroke();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(-8, headY - 2, 3.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(8, headY - 2, 3.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-7, headY - 3, 1.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(9, headY - 3, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      const cOpen = isTalking ? (2 + Math.abs(Math.sin(t * 17)) * 4) : 2.5;
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-5, headY + 9); ctx.quadraticCurveTo(0, headY + 9 + cOpen, 5, headY + 9); ctx.stroke();
    } else {
      // Sanji golden hair swoosh covering left eye
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, headY - 6, 21, Math.PI * 0.9, Math.PI * 2.05);
      ctx.lineTo(18, headY - 2);
      ctx.quadraticCurveTo(-2, headY - 12, -16, headY + 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Swirly eyebrow & visible right eye
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(7, headY - 6, 3.8, 0, Math.PI * 1.6); ctx.stroke();
      if (!blink) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(7.5, headY - 1, 2.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(8.5, headY - 2, 1, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(4, headY - 1); ctx.lineTo(11, headY - 1); ctx.stroke();
      }
      // Chin stubble + warm smile + tiny puff swirl
      ctx.beginPath(); ctx.moveTo(-6, headY + 9); ctx.quadraticCurveTo(1, headY + 12, 8, headY + 8); ctx.stroke();
    }

    ctx.restore();
  }

  window.OnePieceRig = {
    draw: drawAnimatedCharacter,
    getState: () => rig
  };

  let posterMode = 'wanted';
  window.setPosterMode = function(mode) {
    posterMode = mode === 'scorecard' ? 'scorecard' : 'wanted';
    document.getElementById('btnModeWanted')?.classList.toggle('active', posterMode === 'wanted');
    document.getElementById('btnModeScorecard')?.classList.toggle('active', posterMode === 'scorecard');
    if (window.renderWantedPoster) window.renderWantedPoster();
  };

  function drawEngineeringScorecard(cv, ctx) {
    const W = cv.width, H = cv.height;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070b16');
    bg.addColorStop(0.55, '#0f172a');
    bg.addColorStop(1, '#151f3b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 3;
    roundRect(ctx, 14, 14, W - 28, H - 28, 16);
    ctx.stroke();

    const gradBar = ctx.createLinearGradient(32, 0, W - 32, 0);
    gradBar.addColorStop(0, '#22d3ee');
    gradBar.addColorStop(1, '#a78bfa');
    ctx.fillStyle = gradBar;
    ctx.fillRect(32, 34, W - 64, 4);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText('ZERO-BACKEND LAB & ATE BENCHMARK', 32, 62);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px "Space Grotesk", sans-serif';
    ctx.fillText('ENGINEERING SCORECARD', 32, 96);

    const rawName = (document.getElementById('wantedNameInput')?.value || 'LAB EXPLORER').trim().toUpperCase().slice(0, 18) || 'LAB EXPLORER';
    const tier = unlockedSet.size >= 10 ? 'CHIEF ARCHITECT' : unlockedSet.size >= 5 ? 'SENIOR BENCH ENG' : 'FIELD EXPLORER';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText(`CANDIDATE HANDLE: ${rawName} · ${tier}`, 32, 126);

    let arcBest = 0;
    try { arcBest = parseInt(localStorage.getItem('ks_arcade_best_v1') || '0', 10) || 0; } catch {}
    let streak = { count: 0, best: 0 };
    try { streak = JSON.parse(localStorage.getItem('ks_daily_streak_v1') || '{"count":0,"best":0}') || { count: 0, best: 0 }; } catch {}

    const kpis = [
      { lbl: 'LAB BADGES', val: `${unlockedSet.size} / ${ACH_DEFS.length}`, col: '#22d3ee' },
      { lbl: 'DAILY STREAK', val: `${streak.count || 0}d (Best ${streak.best || 0})`, col: '#34d399' },
      { lbl: 'ARCADE BEST', val: `${arcBest} pts`, col: '#fbbf24' }
    ];
    kpis.forEach((k, i) => {
      const kx = 32 + i * 134;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 1.4;
      roundRect(ctx, kx, 148, 124, 72, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillText(k.lbl, kx + 10, 170);
      ctx.fillStyle = k.col;
      ctx.font = 'bold 18px "Space Grotesk", sans-serif';
      ctx.fillText(k.val, kx + 10, 200);
    });

    ctx.fillStyle = '#a78bfa';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText('VERIFIED INTERACTIVE LABS COMPLETED:', 32, 256);

    const unlockedDefs = ACH_DEFS.filter(a => unlockedSet.has(a.id));
    if (!unlockedDefs.length) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '13px "Inter", sans-serif';
      ctx.fillText('Complete any simulation or daily puzzle to log tracks.', 32, 290);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('• Try 5 kV FX5U PLC Ladder, Daily Puzzle, or 2D SLAM!', 32, 316);
    } else {
      unlockedDefs.slice(0, 8).forEach((a, idx) => {
        const y = 286 + idx * 34;
        ctx.fillStyle = 'rgba(56,189,248,0.08)';
        ctx.strokeStyle = 'rgba(56,189,248,0.22)';
        ctx.lineWidth = 1;
        roundRect(ctx, 32, y - 20, W - 64, 28, 7);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 12px "Inter", sans-serif';
        ctx.fillText(`${a.icon} ${a.title}`, 42, y - 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText('PASS', W - 44, y - 2);
        ctx.textAlign = 'left';
      });
    }

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    roundRect(ctx, 32, H - 72, W - 64, 38, 8);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText('KIRAN SHIVAKUMAR · KIRAN10299.GITHUB.IO/LABS.HTML', W * 0.5, H - 48);
  }

  /* -------------------- 4. WANTED POSTER CANVAS GENERATOR -------------------- */
  const _origPosterWrap = true;
  window.renderWantedPoster = function() {
    const cv = document.getElementById('wantedCanvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (posterMode === 'scorecard') {
      drawEngineeringScorecard(cv, ctx);
      return;
    }
    const W = cv.width, H = cv.height;

    // Aged parchment background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#f3e3bd');
    bg.addColorStop(0.5, '#ebd4a2');
    bg.addColorStop(1, '#dcbf82');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle paper grain / edge vignette
    ctx.strokeStyle = '#5c4024';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(19, 19, W - 38, H - 38);

    // Header: WANTED
    ctx.fillStyle = '#2d1c0c';
    ctx.textAlign = 'center';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('WANTED', W * 0.5, 72);

    // Picture Box
    const px = 42, py = 88, pw = W - 84, ph = 246;
    ctx.fillStyle = '#0a1020';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#2d1c0c'; ctx.lineWidth = 3;
    ctx.strokeRect(px, py, pw, ph);

    // Clip and render procedural Luffy (Gear 5 if unlocked!) inside the frame
    ctx.save();
    ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    ctx.translate(px, py);
    drawAnimatedCharacter(ctx, pw, ph, 'luffy', {
      t: 0.4,
      bust: false,
      forceGear5: unlockedSet.has('gear5') || rig.gear5,
      talking: false,
      fx: unlockedSet.has('gear5')
    });
    ctx.restore();

    // Stamp overlay inside frame
    ctx.save();
    ctx.translate(px + pw - 62, py + 42);
    ctx.rotate(-0.18);
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-48, -14, 96, 28);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.fillText(unlockedSet.has('gear5') ? 'GEAR 5 · LAB' : 'LAB EXPLORER', 0, 4);
    ctx.restore();

    // DEAD OR ALIVE + Custom Visitor Name
    ctx.fillStyle = '#2d1c0c';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('DEAD OR ALIVE (PREFERABLY DEBUGGING)', W * 0.5, 360);

    const rawName = (document.getElementById('wantedNameInput')?.value || 'LAB EXPLORER').trim().toUpperCase().slice(0, 18) || 'LAB EXPLORER';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(rawName, W * 0.5, 404);

    // Berry Bounty
    const bountyStr = `฿ ${formatBerries(calcBounty())}-`;
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillStyle = '#7c2d12';
    ctx.fillText(bountyStr, W * 0.5, 444);

    // Charges from actual unlocked achievements
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3f2814';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(`LAB RECORD (${unlockedSet.size}/${ACH_DEFS.length} ACHIEVEMENTS):`, 40, 476);

    const unlockedDefs = ACH_DEFS.filter(a => unlockedSet.has(a.id));
    let lines = unlockedDefs.length
      ? unlockedDefs.slice(0, 5).map(a => `• ${a.title} (+฿${Math.round(a.bounty / 1e6)}M)`)
      : ['• Suspected of inspecting live VIs & hardware', '• Tip: Trip E-Stop, fix Friday Bench & feed Luffy!'];
    let arcBest = 0;
    try { arcBest = parseInt(localStorage.getItem('ks_arcade_best_v1') || '0', 10) || 0; } catch {}
    if (arcBest > 0) lines = lines.slice(0, 4).concat([`• Mini-Arcade High Score: ${arcBest} pts`]);
    ctx.font = '12px "JetBrains Mono", monospace';
    lines.forEach((ln, idx) => ctx.fillText(ln.slice(0, 48), 40, 498 + idx * 18));

    ctx.textAlign = 'center';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillStyle = '#5c4024';
    ctx.fillText('MARINE ATE DIVISION · KIRAN10299.GITHUB.IO', W * 0.5, H - 28);

    // Grand Line Commissioning Crisis Quest Emperor Wax Seal
    if (isQuestComplete()) {
      ctx.save();
      ctx.translate(W - 74, H - 72);
      ctx.rotate(-0.16);
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#451a03';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.fillText('EMPEROR', 0, -5);
      ctx.fillText('OF THE LAB', 0, 6);
      ctx.fillText('3/3 QUEST', 0, 16);
      ctx.restore();
    }
  };

  window.downloadWantedPoster = function() {
    renderWantedPoster();
    const cv = document.getElementById('wantedCanvas');
    if (!cv) return;
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png');
    a.download = posterMode === 'scorecard' ? 'kiran_engineering_scorecard.png' : 'kiran_lab_wanted_poster.png';
    a.click();
    playSfx('ach');
  };

  /* -------------------- 5. LIVE CAPTAIN LUFFY INTERACTIVE HELPER BOT -------------------- */
  let botOpen = false;
  let ttsEnabled = false;
  let jokeIdx = 0;

  const TEASERS = [
    'Oi! Wanna trip a 5 kV breaker?',
    'Need a 20-sec tour of the live labs?',
    "Don't let Zoro hold the SLAM compass!",
    'Nami audited the OpenATE ROI & TDMS logs!',
    'Franky says: SUPERRR 5 kV PLC & HIL Rack!',
    'Dr. Chopper check: blink breaks & 60s View!'
  ];
  let teaserIdx = 0;

  const JOKES = [
    'Why do RS-485 engineers have trust issues? Because even with two wires named A and B, somehow every vendor swaps them.',
    'An intern pushed a 2014 VI with wires looping behind structures. I stretched my arm through the screen to press Ctrl+U and even I got tangled!',
    'Zoro tried to calibrate a 2D LiDAR SLAM map once. The robot walked straight through the wall into an entirely different website.',
    'Sanji refuses to inspect anything where the Thermal Chamber PID hunts +-12 C — "You cannot temper chocolate OR aerospace seals like that!"',
    'Rule #1 of 5 kV power testing: all electronics secretly run on trapped magic smoke. Once you let it out, you cannot put it back in.',
    'What is the difference between an Open-Loop Heater and Luffy in an all-you-can-eat buffet? Neither has an anti-windup clamp!',
    'Nami looked at an un-sampled 12 Mpt CSV file choking a browser tab and shouted: "Use LTTB downsampling OR pay me 100,000 Berries per dropped frame!"'
  ];

  function speakText(text) {
    if (!ttsEnabled || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[*`_#]/g, ''));
      u.rate = 1.05;
      u.pitch = rig.botChar === 'luffy' ? 1.15 : (rig.botChar === 'chopper' || rig.botChar === 'nami' ? 1.2 : 0.95);
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function updateHakiMeter() {
    const fill = document.getElementById('luffyHakiFill');
    const pct = document.getElementById('luffyHakiPct');
    if (fill) fill.style.width = `${rig.hakiPct}%`;
    if (pct) pct.textContent = rig.gear5 ? 'GEAR 5 MAX!' : `${rig.hakiPct}% Meat`;
  }

  function setBotSpeaker(who, subtitle) {
    rig.botChar = who;
    const names = {
      luffy: 'Monkey D. Luffy',
      zoro: 'Roronoa Zoro',
      sanji: 'Sanji (Vinsmoke)',
      nami: 'Nami (Navigator)',
      franky: 'Cutty Flam "Franky"',
      chopper: 'Tony Tony Chopper'
    };
    const subs = {
      luffy: rig.gear5 ? 'GEAR 5 · Fifth Emperor of the Lab' : 'Captain · Interactive Lab Guide',
      zoro: 'Swordsman · Currently Lost in #SLAM',
      sanji: 'Chief Chef · Thermal PID & Vision',
      nami: 'Navigator · TDMS Signals & Precision ROI',
      franky: 'Shipwright · FX5U PLC, HIL Rack & Wiring',
      chopper: 'Doctor · Posture, EAR & Accessibility'
    };
    const nmEl = document.getElementById('botSpeakerName');
    const sbEl = document.getElementById('botSpeakerSub');
    if (nmEl) nmEl.textContent = names[who] || names.luffy;
    if (sbEl) sbEl.textContent = subtitle || subs[who] || subs.luffy;
  }

  function appendBotMessage(sender, who, text, actions) {
    const list = document.getElementById('botMessages');
    if (!list) return;
    const wrap = document.createElement('div');
    wrap.className = `bot-msg ${sender === 'user' ? 'user' : 'crew'} crew-${who}`;

    if (sender !== 'user') {
      const tagMap = {
        zoro: '⚔️ ZORO HIJACK',
        sanji: '🍳 SANJI CHIMES IN',
        nami: '🍊 NAVIGATOR NAMI',
        franky: '🔧 SUPERRR FRANKY',
        chopper: '🩺 DR. CHOPPER',
        luffy: rig.gear5 ? '☁️ LUFFY (GEAR 5)' : '👒 CAPTAIN LUFFY'
      };
      const tag = tagMap[who] || tagMap.luffy;
      const hdr = document.createElement('div');
      hdr.className = 'bot-msg-who';
      hdr.textContent = tag;
      wrap.appendChild(hdr);
    }

    const body = document.createElement('p');
    body.textContent = text;
    wrap.appendChild(body);

    if (Array.isArray(actions) && actions.length) {
      const bar = document.createElement('div');
      bar.className = 'bot-actions';
      actions.forEach(act => {
        if (act.href) {
          const a = document.createElement('a');
          a.href = act.href;
          if (act.blank) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          a.className = 'bot-act-btn';
          a.textContent = act.label;
          bar.appendChild(a);
        } else if (typeof act.fn === 'function') {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'bot-act-btn';
          b.textContent = act.label;
          b.onclick = act.fn;
          bar.appendChild(b);
        }
      });
      wrap.appendChild(bar);
    }

    list.appendChild(wrap);
    list.scrollTop = list.scrollHeight;
    return wrap;
  }

  /* -------------------- 5b. DOST.AI SYNC BRIDGE (SHARED VAULT + WORKER AI + SPOTIFY) -------------------- */
  const dostCrewBc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('dost_crew_sync') : null;
  const DOST_DEFAULT_SEED = {
    tasks: [
      { id: 't-1', title: 'Review Ducom Aerospace Tribology DAQ & Vision pipeline telemetry', category: 'Engineering', priority: 'HIGH', status: 'active', due: 'Today · 17:00' },
      { id: 't-2', title: 'Verify OmniComm Studio USB camera & Modbus RTU fieldbus packets', category: 'Hardware Lab', priority: 'MEDIUM', status: 'active', due: 'Today · 19:30' },
      { id: 't-3', title: 'Check portfolio visitor logs & recruiter outreach messages', category: 'Portfolio', priority: 'HIGH', status: 'active', due: 'Daily · 20:00' }
    ],
    memories: [
      { id: 'm-1', topic: 'Owner Profile', content: 'Kiran Shivakumar — Application Engineer (Mechatronics, LabVIEW, QMH/DQMH, Python, ROS, Computer Vision/YOLO) in Bengaluru.', timestamp: 'Pinned' },
      { id: 'm-2', topic: 'Portfolio Telemetry & Access', content: 'Portfolio: https://kiran10299.github.io/ | Owner Console: Ctrl+Shift+L or ?owner=kiran (authenticated via DOST_SYNC_PIN)', timestamp: 'Pinned' },
      { id: 'm-3', topic: 'Flagship Deployments', content: '1) Dost.ai Personal Assistant, 2) OmniComm Studio, 3) OpenATE-Engine, 4) EdgeVibe-Pro.', timestamp: 'Pinned' }
    ],
    updates: []
  };

  function readSharedDostState() {
    try {
      const parsed = JSON.parse(localStorage.getItem('dost_v3_state') || 'null');
      if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.memories)) return parsed;
    } catch {}
    return JSON.parse(JSON.stringify(DOST_DEFAULT_SEED));
  }

  function writeSharedDostState(nextState) {
    try { localStorage.setItem('dost_v3_state', JSON.stringify(nextState)); } catch {}
    if (dostCrewBc) {
      try { dostCrewBc.postMessage({ type: 'dost_state_updated', source: 'luffy', ts: Date.now() }); } catch {}
    }
    updateLuffyDostBadge();
  }

  const DEFAULT_DOST_WORKER_URL = 'https://dost-ai-proxy.kiran10299.workers.dev';
  function readDostCreds() {
    const workerUrl = (localStorage.getItem('dost_backend_url') || DEFAULT_DOST_WORKER_URL).trim().replace(/\/+$/, '');
    const apiKey = (localStorage.getItem('dost_gemini_key') || '').trim();
    const model = (localStorage.getItem('dost_model') || '').trim();
    let email = 'kiran10299@gmail.com';
    let passphrase = '';
    try {
      const pk = JSON.parse(localStorage.getItem('dost_plugin_keys_v1') || '{}') || {};
      const fl = pk.device_fleet || {};
      if (fl.url) email = String(fl.url).trim();
      if (fl.key) passphrase = String(fl.key).trim();
    } catch {}
    return { workerUrl, apiKey, model, email, passphrase };
  }

  function updateLuffyDostBadge() {
    const el = document.getElementById('luffyDostStatus');
    if (!el) return;
    const st = readSharedDostState();
    const openCnt = (st.tasks || []).filter(t => t.status !== 'done').length;
    const memCnt = (st.memories || []).length;
    const creds = readDostCreds();
    const live = creds.workerUrl.startsWith('http') || Boolean(creds.apiKey);
    el.textContent = `${live ? '⚡ Dost.ai Live' : '🔗 Dost.ai Synced'} · ${openCnt} Tabs · ${memCnt} Notes`;
  }

  if (dostCrewBc) {
    dostCrewBc.onmessage = (ev) => {
      if (ev?.data?.type === 'dost_state_updated') updateLuffyDostBadge();
    };
  }
  window.addEventListener('storage', (ev) => {
    if (ev.key === 'dost_v3_state' || ev.key === 'dost_backend_url' || ev.key === 'dost_gemini_key') {
      updateLuffyDostBadge();
    }
  });

  async function deriveFleetTopicLuffy(email, passphrase) {
    const raw = new TextEncoder().encode(`dost-fleet-v1:${(email || 'kiran10299@gmail.com').trim().toLowerCase()}:${(passphrase || '').trim()}`);
    const digest = await crypto.subtle.digest('SHA-256', raw);
    const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    return 'dost_fleet_' + hex.slice(0, 24);
  }

  async function syncWithDostCloudWorker(mode = 'merge') {
    const creds = readDostCreds();
    if (!creds.workerUrl.startsWith('http')) {
      return { ok: false, error: 'Set your Cloudflare Worker URL inside Dost.ai -> Engine Settings first.' };
    }
    if (!creds.passphrase) {
      return { ok: false, error: 'Set your Fleet Sync Passphrase inside Dost.ai -> Plugins -> Multi-Device Fleet first.' };
    }
    try {
      const topic = await deriveFleetTopicLuffy(creds.email, creds.passphrase);
      const st = readSharedDostState();
      let shortcuts = {};
      try { shortcuts = JSON.parse(localStorage.getItem('dost_learned_shortcuts') || '{}') || {}; } catch {}
      const resp = await fetch(`${creds.workerUrl}/api/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sync_action: mode, topic, pin: creds.passphrase, memories: st.memories, tasks: st.tasks, shortcuts })
      });
      const data = await resp.json();
      if (!resp.ok || !data?.ok) throw new Error(data?.error || `HTTP ${resp.status}`);
      if (Array.isArray(data.memories)) st.memories = data.memories;
      if (Array.isArray(data.tasks)) st.tasks = data.tasks;
      if (data.shortcuts && typeof data.shortcuts === 'object') {
        try { localStorage.setItem('dost_learned_shortcuts', JSON.stringify(data.shortcuts)); } catch {}
      }
      writeSharedDostState(st);
      const storage = data.storage === 'cloudflare_kv' ? 'Cloudflare KV' : 'Edge Cache';
      return { ok: true, memCnt: st.memories.length, taskCnt: st.tasks.length, storage };
    } catch (e) {
      return { ok: false, error: e.message || 'Cloud sync failed' };
    }
  }

  async function callSpotifyViaDostWorker(action, query, deviceName) {
    const creds = readDostCreds();
    if (!creds.workerUrl.startsWith('http') || !creds.passphrase) return null;
    try {
      const resp = await fetch(`${creds.workerUrl}/api/spotify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spotify_action: action, query: query || '', device_name: deviceName || '', pin: creds.passphrase })
      });
      const data = await resp.json();
      if (resp.ok && data?.ok) return data;
      return { ok: false, error: data?.error || `HTTP ${resp.status}` };
    } catch (e) {
      return { ok: false, error: e.message || 'Network error' };
    }
  }

  async function askDostAiFromLuffy(userPrompt) {
    const creds = readDostCreds();
    const st = readSharedDostState();
    const sysPrompt = `You are Captain Monkey D. Luffy co-piloting Dost.ai OS for Kiran Shivakumar (Application Engineer: LabVIEW, ATE, YOLOv5 ONNX, ROS SLAM). Keep replies punchy, helpful, enthusiastic, and under 4 short sentences.`;
    try {
      if (creds.workerUrl.startsWith('http')) {
        const resp = await fetch(creds.workerUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `[Reply concisely in Captain Luffy's voice (under 4 sentences) about Kiran's portfolio or engineering]: ${userPrompt}`,
            history: [],
            client_state: { tasks: st.tasks || [], memories: st.memories || [] }
          })
        });
        const data = await resp.json();
        if (resp.ok && data?.reply_markdown) {
          return { engine: data.engine_used || 'Dost.ai Cloudflare Worker', reply: data.reply_markdown };
        }
      }
      if (creds.apiKey.startsWith('gsk_')) {
        const mdl = creds.model || 'openai/gpt-oss-120b';
        const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${creds.apiKey}` },
          body: JSON.stringify({
            model: mdl,
            messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: userPrompt }],
            max_completion_tokens: 450
          })
        });
        const data = await resp.json();
        const txt = data?.choices?.[0]?.message?.content || data?.choices?.[0]?.message?.reasoning || '';
        if (resp.ok && txt.trim()) return { engine: `Groq (${mdl})`, reply: txt.trim() };
      }
      if (creds.apiKey.startsWith('AIza')) {
        const mdl = creds.model || 'gemini-2.5-flash';
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(creds.apiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sysPrompt }] }, contents: [{ role: 'user', parts: [{ text: userPrompt }] }] })
        });
        const data = await resp.json();
        const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (resp.ok && txt.trim()) return { engine: `Gemini (${mdl})`, reply: txt.trim() };
      }
    } catch {}
    return null;
  }

  window.triggerLostZoro = function(msg) {
    rig.zoroLostUntil = performance.now() + 9500;
    rig.zoroPosX = 16;
    rig.zoroDir = 1;
    const walker = document.getElementById('lostZoroWalker');
    const line = document.getElementById('lostZoroLine');
    if (line && msg) line.textContent = msg;
    if (walker) walker.classList.add('active');
    playSfx('relay');
  };

  async function respondAsCrew(rawQuery) {
    const raw = (rawQuery || '').trim();
    const q = raw.toLowerCase();
    rig.talkUntil = performance.now() + 1800;
    playSfx('chat');

    // Synced Dost.ai Intents: Remember Fact, Add Task, Briefing, Cloud Sync, Spotify, Dost.ai Showcase
    const remMatch = raw.match(/^(?:remember(?:\s+that)?|save\s+note|note\s+that|save\s+memory)\s+(.+)$/i);
    if (remMatch && remMatch[1].trim().length >= 2) {
      const fact = remMatch[1].trim();
      const st = readSharedDostState();
      st.memories.unshift({
        id: 'm-' + Date.now(),
        topic: 'Luffy Synced Note',
        content: fact,
        timestamp: new Date().toLocaleDateString(),
        ts: Date.now()
      });
      writeSharedDostState(st);
      setBotSpeaker('luffy');
      const msg = `Shishishi! Memorized inside Dost.ai Vault: "${fact}" — shared across Luffy, Web Dost.ai, and Cloud KV!`;
      appendBotMessage('bot', 'luffy', msg, [
        { label: '🧠 Open Dost.ai Vault', href: 'dost-ai.html' },
        { label: '☁️ Sync Cloud Now', fn: () => window.sendBotPrompt('sync memory') }
      ]);
      speakText(msg);
      if (readDostCreds().workerUrl && readDostCreds().passphrase) syncWithDostCloudWorker('merge');
      return;
    }

    const taskMatch = raw.match(/^(?:add\s+task|keep\s+a\s+tab\s+on|remind\s+me\s+to|new\s+task)\s+(.+)$/i);
    if (taskMatch && taskMatch[1].trim().length >= 2) {
      const title = taskMatch[1].trim();
      const st = readSharedDostState();
      st.tasks.unshift({
        id: 't-' + Date.now(),
        title,
        category: 'Luffy Synced',
        priority: 'HIGH',
        status: 'active',
        due: 'Synced via Luffy'
      });
      writeSharedDostState(st);
      setBotSpeaker('luffy');
      const msg = `Roger that! Added "${title}" straight to your shared Dost.ai Tasks list!`;
      appendBotMessage('bot', 'luffy', msg, [
        { label: '📋 View in Dost.ai OS', href: 'dost-ai.html' },
        { label: '⚡ Dost Briefing', fn: () => window.sendBotPrompt('dost briefing') }
      ]);
      speakText(msg);
      if (readDostCreds().workerUrl && readDostCreds().passphrase) syncWithDostCloudWorker('merge');
      return;
    }

    if (/^(?:dost\s*(?:briefing|status)|my\s+(?:tasks|memories)|show\s+(?:tasks|memories))$/i.test(q)) {
      const st = readSharedDostState();
      const active = (st.tasks || []).filter(t => t.status !== 'done').slice(0, 3);
      const mems = (st.memories || []).slice(0, 3);
      setBotSpeaker('luffy');
      const tLine = active.length ? active.map((t, i) => `${i + 1}) [${t.priority || 'MED'}] ${t.title}`).join(' | ') : 'None open';
      const mLine = mems.length ? mems.map(m => `• ${m.content}`).join(' ') : 'No memories yet';
      const msg = `Synced Dost.ai Vault — Open Tabs (${(st.tasks || []).filter(t => t.status !== 'done').length}): ${tLine}. Latest Notes (${(st.memories || []).length}): ${mLine}`;
      appendBotMessage('bot', 'luffy', msg, [
        { label: '⚡ Launch Dost.ai OS', href: 'dost-ai.html' },
        { label: '☁️ Sync with Phone', fn: () => window.sendBotPrompt('sync memory') }
      ]);
      speakText('Here is your synced Dost dot A I briefing!');
      return;
    }

    if (/^(?:sync|cloud\s*sync)\s+(?:dost|memory|memories|tasks|vault|cloud|devices?)$/i.test(q)) {
      setBotSpeaker('luffy');
      const pending = appendBotMessage('bot', 'luffy', '☁️ Syncing memories & tasks across Luffy, Web Dost.ai, and Cloudflare Edge...', []);
      const res = await syncWithDostCloudWorker('merge');
      const pEl = pending?.querySelector('p');
      if (res.ok) {
        const msg = `YOSH! Synced ${res.memCnt} memories & ${res.taskCnt} tasks via ${res.storage} — Phone, PC, Web & Luffy are aligned!`;
        if (pEl) pEl.textContent = msg;
        speakText(msg);
      } else {
        const msg = `Cloud Sync note: ${res.error} Local cross-tab sync between Luffy and Dost.ai is already active!`;
        if (pEl) pEl.textContent = msg;
      }
      return;
    }

    const spPlayM = raw.match(/^(?:play|stream)\s+(.+?)\s+on\s+spotify(?:\s+on\s+(.+))?$/i);
    if (spPlayM || /^(?:pause|stop|next|skip|previous)\s+(?:song\s+on\s+|track\s+on\s+)?spotify$/i.test(q)) {
      const creds = readDostCreds();
      setBotSpeaker('luffy');
      if (creds.workerUrl && creds.passphrase) {
        const act = /^pause|^stop/.test(q) ? 'pause' : (/^next|^skip/.test(q) ? 'next' : (/^previous/.test(q) ? 'previous' : 'play'));
        const pending = appendBotMessage('bot', 'luffy', `🎵 Sending Spotify ${act} via Cloudflare Worker...`, []);
        const sp = await callSpotifyViaDostWorker(act, spPlayM ? spPlayM[1] : '', spPlayM?.[2] || '');
        const pEl = pending?.querySelector('p');
        const msg = sp?.ok
          ? `🎵 Brook approved! Spotify ${sp.action}: ${sp.title || 'Playback'} on ${sp.device || 'your device'}!`
          : `Spotify Worker reply: ${sp?.error || 'Open Spotify on one device first or launch Dost.ai OS!'}`;
        if (pEl) pEl.textContent = msg;
      } else {
        appendBotMessage('bot', 'luffy', 'To trigger cross-device Spotify right from here, save your Cloudflare Worker URL & Passphrase inside Dost.ai OS!', [
          { label: '⚡ Open Dost.ai Spotify Setup', href: 'dost-ai.html' }
        ]);
      }
      return;
    }

    if (/\b(?:dost(?:\.ai)?|android\s*apk|kotlin\s*app|multi[\s-]*device|cloudflare)\b/.test(q)) {
      setBotSpeaker('luffy');
      const msg = 'Dost.ai Multi-Device OS syncs this Luffy chat, Web Dost.ai, your Windows PC daemon, and a Native Kotlin Android Assistant APK over a SHA-256 Fleet Bus + Cloudflare KV!';
      appendBotMessage('bot', 'luffy', msg, [
        { label: '⚡ Launch Dost.ai OS', href: 'dost-ai.html' },
        { label: '📖 Read Dost.ai Blog', href: 'blog-dost-ai-multi-device-os.html' },
        { label: '📱 Download APK v1.5', href: 'https://github.com/kiran10299/Dost-AI-Android/releases/latest/download/DostAI-Assistant.apk', blank: true }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('zoro vs sanji') || q.includes('sanji vs zoro') || q.includes('who is stronger') || q.includes('debate') || q.includes('argue') || q.includes('rivalry')) {
      setBotSpeaker('zoro');
      appendBotMessage('bot', 'zoro', 'Santoryu slices through 2D SLAM mazes AND spaghetti LabVIEW diagrams blindfolded. That swirly-brow cook couldn\'t route a single wire without turning left.', []);
      setTimeout(() => {
        rig.talkUntil = performance.now() + 1800;
        setBotSpeaker('sanji');
        appendBotMessage('bot', 'sanji', 'HA?! At least MY thermal chamber PID stays locked within +-0.02 C instead of walking into walls every 5 seconds, Moss-Head!', []);
      }, 650);
      setTimeout(() => {
        rig.talkUntil = performance.now() + 1800;
        setBotSpeaker('zoro');
        appendBotMessage('bot', 'zoro', 'Say that again! I didn\'t get lost—the occupancy grid moved!!', []);
      }, 1350);
      setTimeout(() => {
        rig.talkUntil = performance.now() + 2000;
        setBotSpeaker('luffy');
        const finale = 'OI BOTH OF YOU SHUT UP! We have an 8-step OpenATE sequence to run, FFT bearings to inspect, and Sanji better be cooking meat right now!';
        appendBotMessage('bot', 'luffy', finale, [
          { label: '🤖 Check Zoro\'s SLAM', href: 'slam.html' },
          { label: '🌡️ Check Sanji\'s PID', href: 'dataflow.html?preset=pid_loop&view=fp' },
          { label: '🍖 Feed Luffy Meat', fn: () => window.sendBotPrompt('feed meat') }
        ]);
        speakText(finale);
      }, 2050);
      return;
    }

    if (q.includes('nami') || q.includes('budget') || q.includes('roi') || q.includes('cost') || q.includes('weather')) {
      setBotSpeaker('nami');
      const nMsg = 'Thunderbolt Tempo! If you care about clean budgets and zero dropped signals: check OpenATE-Engine for automated pass/fail qualification and NI .tdms Oscilloscope with 60 fps LTTB downsampling!';
      appendBotMessage('bot', 'nami', nMsg, [
        { label: '📊 Launch NI TDMS Scope', href: 'tdms-plotter.html' },
        { label: '📋 OpenATE Sequencer', href: 'openate.html' },
        { label: '🚗 Clock Sunny on Radar', href: 'speed-trap.html' }
      ]);
      speakText(nMsg);
      return;
    }

    if (q.includes('franky') || q.includes('super') || q.includes('wiring') || q.includes('omnicomm') || q.includes('rs-485') || q.includes('modbus')) {
      setBotSpeaker('franky');
      const fMsg = 'AOOW!! SUPERRR HARDWARE TIME! Heavy steel racks, dual-channel 5 kV FX5U PLC interlocks, Modbus RTU / RS-485 registers, and 3-Bay Split-Screen HIL debugging—let us fire up the bench!';
      appendBotMessage('bot', 'franky', fMsg, [
        { label: '🎛️ 3-Bay HIL Rack (+Walkthrough)', href: 'hil-rack.html' },
        { label: '🔌 FX5U 5 kV PLC Ladder', href: 'plc-ladder.html' },
        { label: '🖥️ 19-Inch ATE Rack Tour', href: 'rack-tour.html' }
      ]);
      speakText(fMsg);
      return;
    }

    if (q.includes('chopper') || q.includes('doctor') || q.includes('ergonomic') || q.includes('accessibility') || q.includes('a11y') || q.includes('hindi') || q.includes('kannada') || q.includes('journey') || q.includes('debug')) {
      setBotSpeaker('chopper');
      const cMsg = 'B-baka, flattery will not make me happy~! Wait—stay hydrated and protect your eyes! Try the EAR Drowsiness Lab, read Kiran\'s "How I Debug" incident log in About & Story, or try the Hindi / Kannada language switcher!';
      appendBotMessage('bot', 'chopper', cMsg, [
        { label: '👁️ Posture & Drowsiness Lab', href: 'posture.html' },
        { label: '📖 Kiran\'s Journey & Debug Log', href: 'about.html' },
        { label: '⚡ Try 60-Second Executive View', fn: () => { if (window.toggleQuick60Mode) window.toggleQuick60Mode(true); else window.location.href = 'index.html'; } }
      ]);
      speakText(cMsg);
      return;
    }

    if (q.includes('yolo') || q.includes('scar') || q.includes('ransac') || q.includes('onnx') || q.includes('deconv') || q.includes('microscope') || q.includes('vision')) {
      setBotSpeaker('sanji');
      const vMsg = 'Mellorine-precision metrology! Kiran\'s REAL trained YOLOv5s model (best.pt -> ONNX WASM) runs live in your browser with Richardson-Lucy optical deconvolution and 96-ray elliptical RANSAC to trim oil bulges without touching real wear tips!';
      appendBotMessage('bot', 'sanji', vMsg, [
        { label: '🔬 Launch Live YOLOv5 AI', href: 'vision.html' },
        { label: '🧪 Oil-Bulge RANSAC Test', href: 'vision.html?specimen=oilbulge' }
      ]);
      speakText(vMsg);
      return;
    }

    if (q.includes('openate') || q.includes('sequencer') || q.includes('gremlin') || q.includes('qualification')) {
      setBotSpeaker('luffy');
      const msg = 'Check out the OpenATE-Engine Production Test Sequencer! Run all 8 DC-DC converter steps, inject a Lab Gremlin (like Zoro unplugging the GPIB cable!), and export a compliance report!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '📋 Launch OpenATE Sequencer', href: 'openate.html' }]);
      speakText(msg);
      return;
    }

    if (q.includes('edgevibe') || q.includes('fft') || q.includes('bearing') || q.includes('spectrogram') || q.includes('mic') || q.includes('vibrat')) {
      setBotSpeaker('luffy');
      const msg = 'EdgeVibe-Pro runs a live 512-point FFT + Inferno Waterfall Spectrogram + ISO 10816-3 bearing alarm in your browser! You can even opt into your real microphone!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '📈 Launch EdgeVibe FFT Lab', href: 'edgevibe.html' }]);
      speakText(msg);
      return;
    }

    if (q.includes('rack') || q.includes('chassis') || q.includes('pna-x') || q.includes('19-inch') || q.includes('equipment')) {
      setBotSpeaker('luffy');
      const msg = 'Wanna poke Kiran\'s 19-Inch ATE Hardware Rack? Click any 2U instrument (PNA-X, FX5U 5 kV PLC, GM10, OpenATE) to probe live SCPI/Modbus registers!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '🖥️ Tour 19-Inch ATE Rack', href: 'rack-tour.html' }]);
      speakText(msg);
      return;
    }

    if (q.includes('plc') || q.includes('ladder') || q.includes('fx5u') || q.includes('interlock') || q.includes('fuse')) {
      setBotSpeaker('luffy');
      const msg = 'Try energizing the 5 kV FX5U PLC Ladder Cell! Watch out for the "Intern Bypassed Door" jumper button — opening the cage door at 5 kV blows the fuse!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '🔌 Launch FX5U PLC Ladder', href: 'plc-ladder.html' }]);
      speakText(msg);
      return;
    }

    if (q.includes('tdms') || q.includes('csv') || q.includes('plotter') || q.includes('oscilloscope') || q.includes('trace')) {
      setBotSpeaker('luffy');
      const msg = 'Drop your own binary NI LabVIEW .tdms or large .csv log straight into the Zero-Backend Oscilloscope — it LTTB-downsamples 65,000+ points at 60 fps with dual cursors & FFT!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '📊 Launch NI TDMS Scope', href: 'tdms-plotter.html' }]);
      speakText(msg);
      return;
    }

    if (q.includes('quest') || q.includes('emperor') || q.includes('theme')) {
      setBotSpeaker('luffy');
      const doneCnt = QUEST_IDS.filter(id => unlockedSet.has(id)).length;
      const msg = isGear5ThemeUnlocked()
        ? `SHISHISHI! You unlocked ${doneCnt}/3 Quest stages — flip the secret Sun-God Gear 5 Gold/Cloud theme ON anytime and check the Emperor Seal on your Wanted Poster!`
        : `Grand Line Commissioning Quest (${doneCnt}/3 done): 1) Detox 2014 Spaghetti VI, 2) Clock Thousand Sunny in Speed-Trap, 3) Qualify 8/8 in OpenATE — unlocks the Gear 5 Gold/Cloud theme + Emperor Poster Seal!`;
      appendBotMessage('bot', 'luffy', msg, [
        { label: isGear5ThemeUnlocked() ? '☁️ Toggle Gear 5 Theme' : '🍝 Start Quest (Spaghetti VI)', fn: () => { if (isGear5ThemeUnlocked()) toggleGear5Theme(); else window.location.href = 'dataflow.html?preset=spaghetti'; } },
        { label: '📜 Wanted Poster', fn: openPassportModal }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('where is zoro') || q.includes('lost zoro') || q.includes('find zoro')) {
      setBotSpeaker('zoro');
      triggerLostZoro('"Wait... this footer isn\'t the 2D SLAM arena?!"');
      const msg = 'Oi, I took ONE left turn past the Fourier Transform and now I am walking across the bottom of your monitor! Watch down there!';
      appendBotMessage('bot', 'zoro', msg, [{ label: '🧭 Drag Zoro Back to SLAM', href: 'slam.html' }]);
      speakText(msg);
      return;
    }

    if (q.includes('meat') || q.includes('feed') || q.includes('gear 5') || q.includes('haki')) {
      rig.hakiPct = Math.min(100, rig.hakiPct + 34);
      setBotSpeaker('luffy');
      if (rig.hakiPct >= 100 && !rig.gear5) {
        rig.gear5 = true;
        updateHakiMeter();
        if (window.triggerGear5Mode) window.triggerGear5Mode();
        window.unlockLabAchievement('gear5');
        const msg = 'SHISHISHI!! Full belly + Drumbeats of Liberation!! GEAR 5 AWAKENED! Look at the clouds, conqueror lightning, and your Fifth Emperor trophy!';
        appendBotMessage('bot', 'luffy', msg, [
          { label: '📜 View My Gear 5 Wanted Poster', fn: openPassportModal },
          { label: '😌 Restore Calm Mode', fn: () => { if (window.restoreSeriousMode) window.restoreSeriousMode(); } }
        ]);
        speakText(msg);
      } else {
        updateHakiMeter();
        const msg = rig.gear5
          ? 'More meat?! Already bouncing in Gear 5! Let us go smash the Split-Screen HIL Rack!'
          : `Nom nom! Delicious bento! Meat meter is now at ${rig.hakiPct}% — feed me ${Math.ceil((100 - rig.hakiPct) / 34)} more time(s) to unlock Gear 5!`;
        appendBotMessage('bot', 'luffy', msg, [{ label: '🍖 Feed More Meat', fn: () => window.sendBotPrompt('feed meat') }]);
        speakText(msg);
      }
      return;
    }

    if (q.includes('slam') || q.includes('lidar') || q.includes('ros') || q.includes('robot') || q.includes('navigat')) {
      setBotSpeaker('zoro');
      const zMsg = 'Stand back! 2D LiDAR, ROS, Gazebo & A* path planning? I have flawless internal directions—turn left into the wall, maybe right into that server rack...';
      appendBotMessage('bot', 'zoro', zMsg, []);
      setTimeout(() => {
        setBotSpeaker('luffy');
        const lMsg = 'OY ZORO NO! Ignore him! Kiran built a real 360° Raycast LiDAR + Bayesian Log-Odds SLAM sandbox right in the browser (you unlock an achievement if you map 35% of a room)!';
        appendBotMessage('bot', 'luffy', lMsg, [
          { label: '🤖 Launch 2D LiDAR SLAM', href: 'slam.html' },
          { label: '🎛️ Open 3-Bay HIL Rack', href: 'hil-rack.html' }
        ]);
        speakText(lMsg);
      }, 450);
      return;
    }

    if (q.includes('pid') || q.includes('thermal') || q.includes('vision') || q.includes('wear') || q.includes('scar') || q.includes('yolo') || q.includes('posture') || q.includes('drowsy') || q.includes('sleep') || q.includes('break') || q.includes('sanji')) {
      setBotSpeaker('sanji');
      const sMsg = 'Tch! You cannot cook OR qualify spacecraft components if your thermal chamber PID hunts +-12 °C! And if you squint at wear-scar microscopes or slouch past midnight, check Kiran\'s Otsu Metrology Lab and EAR Drowsiness Monitor!';
      appendBotMessage('bot', 'sanji', sMsg, [
        { label: '🌡️ Open PID Loop (Front Panel)', href: 'dataflow.html?preset=pid_loop&view=fp' },
        { label: '🔬 Wear-Scar Vision Lab', href: 'vision.html' },
        { label: '👁️ Posture & Drowsiness Lab', href: 'posture.html' }
      ]);
      speakText(sMsg);
      return;
    }

    if (q.includes('gesture') || q.includes('hand') || q.includes('mediapipe') || q.includes('air scroll')) {
      setBotSpeaker('luffy');
      const msg = 'Gomu Gomu no Cursor!! Wave 21 virtual hand landmarks to click targets, drag nodes with a Fist, or scroll Python code in mid-air without touching a webcam (unless you opt in)!';
      appendBotMessage('bot', 'luffy', msg, [
        { label: '🖐 Launch Hand Gesture OS', href: 'gesture.html' },
        { label: '✌️ Try Peace-Sign Air Scroll', href: 'gesture.html?gesture=scroll' }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('isro') || q.includes('npcil') || q.includes('tata') || q.includes('ate') || q.includes('ducom') || q.includes('work') || q.includes('bio') || q.includes('experience') || q.includes('project')) {
      setBotSpeaker('luffy');
      const msg = 'Kiran is an Application Engineer (5+ yrs, B.E. Mechatronics) who built automated RF antenna benches for ISRO SAC, nuclear perimeter monitoring for NPCIL, 5 kV transformer ATE for Tata Power, and tribology/vision/robotics rigs at Ducom Aerospace!';
      appendBotMessage('bot', 'luffy', msg, [
        { label: '🛰️ Inspect ISRO Architecture', fn: () => { if (window.openProjectModal) openProjectModal(0); else window.location.href = 'index.html#projects'; } },
        { label: '⚡ Inspect Tata Power 5 kV Bench', fn: () => { if (window.openProjectModal) openProjectModal(2); else window.location.href = 'index.html#projects'; } },
        { label: '📄 View Full Resume', href: 'resume.html' }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('joke') || q.includes('funny') || q.includes('laugh')) {
      setBotSpeaker('luffy');
      const msg = JOKES[jokeIdx % JOKES.length];
      jokeIdx++;
      appendBotMessage('bot', 'luffy', msg, [
        { label: '😂 Another Joke!', fn: () => window.sendBotPrompt('Tell me another LabVIEW joke') },
        { label: '🍝 Detox 2014 Spaghetti VI', href: 'dataflow.html?preset=spaghetti' }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('bounty') || q.includes('poster') || q.includes('achiev') || q.includes('passport') || q.includes('score')) {
      setBotSpeaker('luffy');
      const msg = `Right now your Lab Explorer bounty is ฿ ${formatBerries(calcBounty())} with ${unlockedSet.size}/${ACH_DEFS.length} achievements unlocked! Want to print your official Wanted Poster?`;
      appendBotMessage('bot', 'luffy', msg, [
        { label: '📜 Open Wanted Poster & Passport', fn: openPassportModal }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('dare') || q.includes('estop') || q.includes('e-stop') || q.includes('crisis') || q.includes('break') || q.includes('chaos')) {
      setBotSpeaker('luffy');
      const msg = 'SHISHISHI! Nobody resists big shiny red industrial buttons! Mash the 5 kV E-Stop, survive the 30-second Lab Crisis Simulator, or rescue the Friday 5:55 PM Lab Bench before magic smoke leaks!';
      appendBotMessage('bot', 'luffy', msg, [
        { label: '⚠ Smash 5 kV E-Stop!', fn: () => { if (window.triggerEstop) triggerEstop(); else window.location.href = 'labs.html#arcade'; } },
        { label: '🔥 Throw 30s Lab Crisis', fn: () => { if (window.openCmdPalette) openCmdPalette('crisis'); else window.location.href = 'index.html?open=crisis'; } },
        { label: '🔌 Jump to Friday Bench', fn: () => { const el = document.getElementById('benchFixCard'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); else window.location.href = 'labs.html#benchFixCard'; } }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('tour') || q.includes('coolest') || q.includes('best') || q.includes('recommend') || q.includes('lab') || q.includes('demo') || q.includes('help') || q.includes('hi') || q.includes('hello')) {
      setBotSpeaker('luffy');
      const msg = 'Yo nakama! Welcome to Kiran\'s zero-backend Engineering Playground! Three fastest ways to have fun: explore all 14 labs in the Lab Hub, dock 3 simulators in the Split-Screen HIL Rack, or exorcise the 2014 Intern Spaghetti VI!';
      appendBotMessage('bot', 'luffy', msg, [
        { label: '🧪 All 14 Labs Hub', href: 'labs.html' },
        { label: '🎛️ 3-Bay HIL Rack', href: 'hil-rack.html' },
        { label: '🍝 2014 Spaghetti VI Detox', href: 'dataflow.html?preset=spaghetti' },
        { label: '🔍 Ctrl+K Command Palette', fn: () => { if (window.openCmdPalette) openCmdPalette('search'); else window.location.href = 'index.html'; } }
      ]);
      speakText(msg);
      return;
    }

    if (q.includes('play') || q.includes('game') || q.includes('arcade')) {
      setBotSpeaker('luffy');
      const msg = 'SHISHISHI! Ready to dodge flying broken LabVIEW Run Arrows & 5 kV sparks? Score 100+ pts in 30 seconds to unlock a new Wanted Trophy!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '🎮 Launch Luffy Mini-Arcade', fn: () => window.openLuffyArcade() }]);
      speakText(msg);
      return;
    }

    if (q.includes('cli') || q.includes('terminal') || q.includes('console') || q.includes('quake') || q.includes('scpi')) {
      setBotSpeaker('luffy');
      const msg = 'Opening the Drop-Down Quake Hardware CLI (` key)! Try typing neofetch, scpi *IDN?, modbus read 40001, or gear5!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '💻 Drop Quake CLI (`)', fn: () => window.toggleQuakeCli(true) }]);
      speakText(msg);
      return;
    }

    if (q.includes('speed') || q.includes('radar') || q.includes('traffic') || q.includes('sunny')) {
      setBotSpeaker('luffy');
      const msg = 'Uh oh — we bolted a turbojet onto the Thousand Sunny on the 4-Lane Highway! See if Kiran\'s Euclidean Centroid Speed-Trap Radar clocks us across Gate A & B!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '🚗 Launch Speed-Trap Radar', href: 'speed-trap.html' }]);
      speakText(msg);
      return;
    }

    if (q.includes('qr') || q.includes('phone') || q.includes('install') || q.includes('pwa') || q.includes('mobile')) {
      setBotSpeaker('luffy');
      const msg = 'Beam any lab straight to your phone with an offline QR code, or install this workbench as a standalone PWA app!';
      appendBotMessage('bot', 'luffy', msg, [{ label: '📱 Open QR & Install PWA', fn: () => { if (window.openQrModal) window.openQrModal(); } }]);
      speakText(msg);
      return;
    }

    if (q.includes('contact') || q.includes('message') || q.includes('email')) {
      setBotSpeaker('luffy');
      const msg = 'Sending a Den Den Mushi signal straight to Kiran! I can take you right to the Direct Message form.';
      appendBotMessage('bot', 'luffy', msg, [
        { label: '📩 Jump to Direct Message', fn: () => { const f = document.getElementById('quickContactForm'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); else window.location.href = 'index.html#contact'; } }
      ]);
      speakText(msg);
      return;
    }

    // Live AI Fallback via Synced Dost.ai Engine (Cloudflare Worker / Groq / Gemini)
    const creds = readDostCreds();
    if (creds.workerUrl.startsWith('http') || creds.apiKey) {
      setBotSpeaker('luffy');
      const thinkingEl = appendBotMessage('bot', 'luffy', '⚡ Asking synced Dost.ai AI Engine...', []);
      const aiRes = await askDostAiFromLuffy(raw);
      if (aiRes && aiRes.reply) {
        const cleanReply = aiRes.reply.replace(/[*`_#]/g, '').slice(0, 520);
        if (thinkingEl) {
          const whoEl = thinkingEl.querySelector('.bot-msg-who');
          if (whoEl) whoEl.textContent = `⚡ LUFFY × DOST.AI (${aiRes.engine})`;
          const pEl = thinkingEl.querySelector('p');
          if (pEl) pEl.textContent = cleanReply;
          const bar = document.createElement('div');
          bar.className = 'bot-actions';
          const a = document.createElement('a');
          a.href = `dost-ai.html?ask=${encodeURIComponent(raw)}`;
          a.className = 'bot-act-btn';
          a.textContent = '⚡ Continue in Dost.ai OS';
          bar.appendChild(a);
          thinkingEl.appendChild(bar);
        }
        speakText(cleanReply);
        return;
      }
      if (thinkingEl) thinkingEl.remove();
    }

    // Default clever local fallback when offline / no Worker URL set
    setBotSpeaker('luffy');
    const defMsg = `Hmm, "${rawQuery}" sounds interesting! Try asking for "dost briefing", "remember that ...", "30s Tour", LabVIEW Jokes, SLAM (Zoro!), Vision (Sanji!), TDMS (Nami!), PLC (Franky!), or open Dost.ai OS for full AI!`;
    appendBotMessage('bot', 'luffy', defMsg, [
      { label: '⚡ Open in Dost.ai OS', href: `dost-ai.html?ask=${encodeURIComponent(raw)}` },
      { label: '🗺️ 30s Tour', fn: () => window.sendBotPrompt('Give me a 30s tour') },
      { label: '🍊 Ask Nami (TDMS/ROI)', fn: () => window.sendBotPrompt('Ask Nami about TDMS') },
      { label: '🔧 Ask Franky (PLC/Rack)', fn: () => window.sendBotPrompt('Ask Franky about wiring') }
    ]);
    speakText(defMsg);
  }

  window.toggleLuffyBot = function(force) {
    botOpen = typeof force === 'boolean' ? force : !botOpen;
    const drawer = document.getElementById('luffyBotDrawer');
    const teaser = document.getElementById('luffyTeaser');
    if (drawer) drawer.classList.toggle('open', botOpen);
    if (teaser && botOpen) teaser.style.opacity = '0';
    if (botOpen) {
      playSfx('chat');
      setTimeout(() => document.getElementById('botInput')?.focus(), 120);
    }
  };

  window.sendBotPrompt = function(text) {
    if (!botOpen) window.toggleLuffyBot(true);
    appendBotMessage('user', 'user', text);
    respondAsCrew(text);
  };

  window.handleBotSubmit = function(e) {
    e.preventDefault();
    const inp = document.getElementById('botInput');
    const val = (inp?.value || '').trim();
    if (!val) return false;
    inp.value = '';
    window.sendBotPrompt(val);
    return false;
  };

  window.toggleBotTts = function() {
    ttsEnabled = !ttsEnabled;
    const btn = document.getElementById('botTtsBtn');
    if (btn) {
      btn.classList.toggle('on', ttsEnabled);
      btn.innerHTML = ttsEnabled ? '🗣️ Voice: ON' : '🔇 Voice: OFF';
    }
    if (!ttsEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
  };

  /* -------------------- 6. CREW REMINDERS ANIMATED FX + CANVAS TAP -------------------- */
  window.triggerCrewFx = function() {
    rig.fxUntil = performance.now() + 2000;
    rig.talkUntil = performance.now() + 1800;
    const who = rig.stageChar;
    const fxNames = {
      luffy: 'GOMU GOMU NO PISTOL!',
      zoro: 'SANTORYU: THREE-SWORD SLASH!',
      sanji: 'DIABLE JAMBE FLAME KICK!',
      nami: 'THUNDERBOLT TEMPO!',
      franky: 'SUPERRR COUP DE VENT!',
      chopper: 'HEAVY POINT RUMBLE BALL!'
    };
    rig.fxKind = who;
    const act = document.getElementById('crewAction');
    if (act) act.textContent = `[${fxNames[who] || 'SPECIAL FX'}]`;
    playSfx(who === 'zoro' ? 'relay' : 'chat');
  };

  window.onCrewCanvasTap = function() {
    window.triggerCrewFx();
    if (window.tapCrewEasterEgg) window.tapCrewEasterEgg();
  };

  /* -------------------- 7. FRIDAY 5:55 PM LAB BENCH FIX-IT MINI-GAME -------------------- */
  const bench = {
    rs485Fixed: false,
    probeFixed: false,
    gndFixed: false,
    phase: 0,
    puffs: []
  };

  function benchFaultCount() {
    return (bench.rs485Fixed ? 0 : 1) + (bench.probeFixed ? 0 : 1) + (bench.gndFixed ? 0 : 1);
  }

  function syncBenchUi() {
    const faults = benchFaultCount();
    const badge = document.getElementById('benchFixBadge');
    const rEl = document.getElementById('bfSmokeRisk');
    const nEl = document.getElementById('bfNoise');
    const fEl = document.getElementById('bfFaults');

    const toggleStyle = (id, ok, lblBad, lblOk) => {
      const b = document.getElementById(id);
      if (!b) return;
      b.classList.toggle('fixed', ok);
      b.innerHTML = ok ? `✅ ${lblOk}` : `⚠️ ${lblBad}`;
    };
    toggleStyle('bfBtnRs485', bench.rs485Fixed, 'RS-485: A/B Swapped', 'RS-485: A+/B- OK');
    toggleStyle('bfBtnProbe', bench.probeFixed, 'Probe: 10x Mis-Cal', 'Probe: 1x Matched');
    toggleStyle('bfBtnGnd',   bench.gndFixed,   '5 kV Gnd: Floating!', '5 kV Gnd: Bonded');

    if (faults === 0) {
      if (badge) { badge.className = 'iso-badge zone-a'; badge.textContent = 'BENCH SAFE · 0 SMOKE LOST'; }
      if (rEl) { rEl.textContent = '0.0% (CALM)'; rEl.style.color = '#10b981'; }
      if (nEl) nEl.textContent = '1.2 mVrms';
      if (fEl) { fEl.textContent = '0 / 3 FIXED'; fEl.style.color = '#10b981'; }
      window.unlockLabAchievement('bench');
    } else {
      if (badge) { badge.className = 'iso-badge zone-d'; badge.textContent = `CRITICAL · ${faults} BENCH FAULT${faults > 1 ? 'S' : ''}`; }
      if (rEl) { rEl.textContent = `${faults * 32}% MAGIC SMOKE`; rEl.style.color = '#f87171'; }
      if (nEl) nEl.textContent = `${(faults * 14.8).toFixed(1)} Vpp`;
      if (fEl) { fEl.textContent = `${faults} ACTIVE`; fEl.style.color = '#fbbf24'; }
    }
    syncMagicSmokeTelemetry();
  }

  window.toggleBenchFix = function(which) {
    if (which === 'rs485') bench.rs485Fixed = !bench.rs485Fixed;
    else if (which === 'probe') bench.probeFixed = !bench.probeFixed;
    else if (which === 'gnd') bench.gndFixed = !bench.gndFixed;
    playSfx(benchFaultCount() === 0 ? 'rearm' : 'relay');
    syncBenchUi();
  };

  window.sabotageBench = function() {
    bench.rs485Fixed = false;
    bench.probeFixed = false;
    bench.gndFixed = false;
    playSfx('estop');
    syncBenchUi();
  };

  function renderBenchCanvas() {
    const cv = document.getElementById('benchFixCanvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    bench.phase += 0.1;

    ctx.fillStyle = '#070b16';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(148,163,184,0.08)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 38) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const faults = benchFaultCount();
    ctx.strokeStyle = faults === 0 ? '#10b981' : faults === 1 ? '#fbbf24' : '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      let y = Math.sin(x * 0.045 + bench.phase) * 26;
      if (!bench.rs485Fixed) y *= -1;
      if (!bench.probeFixed) y *= 1.65;
      if (!bench.gndFixed) y += (Math.sin(x * 0.37 + bench.phase * 4) * 18) + (Math.random() - 0.5) * 16;
      const py = Math.max(8, Math.min(h - 8, h * 0.54 + y));
      x === 0 ? ctx.moveTo(x, py) : ctx.lineTo(x, py);
    }
    ctx.stroke();

    // Smoke puffs + sparks if ground floating
    if (faults > 0 && Math.random() < 0.25 * faults) {
      bench.puffs.push({ x: w * (0.2 + Math.random() * 0.6), y: h - 14, r: 4, a: 0.65 });
    }
    for (let i = bench.puffs.length - 1; i >= 0; i--) {
      const p = bench.puffs[i];
      p.y -= 1.2; p.r += 0.32; p.a -= 0.014;
      if (p.a <= 0) { bench.puffs.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(203, 213, 225, ${p.a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = faults === 0 ? '#6ee7b7' : '#fda4af';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText(faults === 0 ? 'CH1 CLEAN TRACE · CRC-16 PASS · PE BONDED' : `INTERN BUGS ACTIVE: ${faults} · MAGIC SMOKE LEAKING`, 10, 16);
  }

  /* -------------------- 8. EXPANDABLE MAGIC-SMOKE & COFFEE POPOVER -------------------- */
  let espressoLevel = 94.2;
  let popoverOpen = false;

  function syncMagicSmokeTelemetry() {
    const estopTripped = !!window.__estopTripped;
    const smoke = estopTripped ? 12.4 : Math.max(25, 100 - benchFaultCount() * 18);
    const arrows = benchFaultCount();
    const chip = document.getElementById('labHealthChip');
    if (chip) {
      chip.textContent = estopTripped
        ? '🔴 5 kV Interlock Tripped (Click Telemetry)'
        : benchFaultCount() > 0
          ? `🟡 Magic Smoke ${smoke.toFixed(1)}% · Bench Faults!`
          : `🟢 0 Magic Smoke Escaped Today · ☕ ${espressoLevel.toFixed(1)}%`;
    }
    const sv = document.getElementById('lhSmokeVal');
    const sb = document.getElementById('lhSmokeBar');
    const av = document.getElementById('lhArrowsVal');
    const rv = document.getElementById('lhRsVal');
    const cv = document.getElementById('lhCoffeeVal');
    const cb = document.getElementById('lhCoffeeBar');
    if (sv) sv.textContent = `${smoke.toFixed(1)}% CONTAINED`;
    if (sb) { sb.style.width = `${smoke}%`; sb.style.background = smoke > 70 ? '#10b981' : smoke > 35 ? '#f59e0b' : '#f43f5e'; }
    if (av) av.textContent = `${arrows} Active`;
    if (rv) rv.textContent = bench.rs485Fixed ? '100% Verified (A+/B-)' : '50/50 Swapped!';
    if (cv) cv.textContent = `${espressoLevel.toFixed(1)}%`;
    if (cb) cb.style.width = `${Math.min(100, espressoLevel)}%`;
  }

  window.toggleLabHealthPopover = function(force) {
    popoverOpen = typeof force === 'boolean' ? force : !popoverOpen;
    syncMagicSmokeTelemetry();
    document.getElementById('labHealthPopover')?.classList.toggle('open', popoverOpen);
    playSfx('relay');
  };

  window.pourEspresso = function() {
    espressoLevel = Math.min(100, espressoLevel + 5.8);
    playSfx('espresso');
    syncMagicSmokeTelemetry();
    const orbit = document.querySelector('.orbit');
    if (orbit) {
      orbit.classList.add('turbo');
      if (!rig.gear5) setTimeout(() => orbit.classList.remove('turbo'), 4500);
    }
  };

  /* -------------------- 9. HOOK EXISTING INDEX.HTML ACTIONS CLEANLY -------------------- */
  function wrapExistingHooks() {
    const origSetCrew = window.setCrewMember;
    window.setCrewMember = function(member) {
      rig.stageChar = member;
      rig.talkUntil = performance.now() + 1400;
      if (origSetCrew) origSetCrew(member);
      const act = document.getElementById('crewAction');
      if (rig.gear5 && member === 'luffy' && act) act.textContent = '[GEAR 5 · LAB OVERDRIVE]';
    };

    const origEstop = window.triggerEstop;
    window.triggerEstop = function() {
      if (origEstop) origEstop();
      playSfx('estop');
      window.unlockLabAchievement('estop');
      syncMagicSmokeTelemetry();
    };

    const origRearm = window.rearmEstop;
    window.rearmEstop = function() {
      if (origRearm) origRearm();
      playSfx('rearm');
      syncMagicSmokeTelemetry();
    };

    const origGear5 = window.triggerGear5Mode;
    window.triggerGear5Mode = function() {
      rig.gear5 = true;
      rig.hakiPct = 100;
      updateHakiMeter();
      if (origGear5) origGear5();
      window.unlockLabAchievement('gear5');
    };

    const origRestore = window.restoreSeriousMode;
    window.restoreSeriousMode = function() {
      rig.gear5 = false;
      rig.hakiPct = 33;
      updateHakiMeter();
      setBotSpeaker('luffy');
      if (origRestore) origRestore();
    };

    const origSolve = window.solveCrisis;
    window.solveCrisis = function(id) {
      if (origSolve) origSolve(id);
      playSfx('relay');
      if (document.getElementById('crisisReceipt')?.classList.contains('open')) {
        window.unlockLabAchievement('crisis');
      }
    };
  }

  /* -------------------- 11. QUAKE-STYLE DROP-DOWN HARDWARE CLI (` KEY) -------------------- */
  let cliOpen = false;
  const cliHist = [];
  let cliHistPos = 0;

  function cliWrite(lines, cls = 'cli-line') {
    const out = document.getElementById('quakeCliOut');
    if (!out) return;
    (Array.isArray(lines) ? lines : [lines]).forEach(txt => {
      const div = document.createElement('div');
      div.className = cls;
      div.textContent = txt;
      out.appendChild(div);
    });
    out.scrollTop = out.scrollHeight;
  }

  window.toggleQuakeCli = function(force) {
    const el = document.getElementById('quakeCli');
    if (!el) {
      window.location.href = 'labs.html?open=cli';
      return;
    }
    cliOpen = typeof force === 'boolean' ? force : !cliOpen;
    el.classList.toggle('open', cliOpen);
    if (cliOpen) {
      playSfx('relay');
      setTimeout(() => document.getElementById('quakeCliInp')?.focus(), 100);
    }
  };

  window.runCliCmd = function(raw) {
    const cmd = (raw || '').trim();
    if (!cmd) return;
    cliHist.push(cmd);
    cliHistPos = cliHist.length;
    cliWrite(`kiran@sunny-bench:~$ ${cmd}`, 'cli-line cmd');
    playSfx('chat');

    const parts = cmd.split(/\s+/);
    const root = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (root === 'help' || root === '?') {
      cliWrite([
        'Commands: neofetch | ls labs | open <labs|blog|home|hil|rack|dataflow|openate|edgevibe|plc|tdms|omnicomm|slam|vision|posture|gesture|speed|dost|resume>',
        '          scpi <*IDN? | :MEAS:VOLT? | :SYST:ERR?> | modbus read <reg> | theme <dark|light|gear5>',
        '          play | qr | bounty | gear5 | estop | rearm | zoro | pirate | clear | exit'
      ], 'cli-line ok');
    } else if (root === 'clear') {
      const out = document.getElementById('quakeCliOut');
      if (out) out.innerHTML = '';
    } else if (root === 'exit' || root === 'quit') {
      window.toggleQuakeCli(false);
    } else if (root === 'neofetch') {
      cliWrite([
        '        ___         Kiran Shivakumar @ kiran10299.github.io',
        '     .-/###\\-.      ------------------------------------------',
        '    /  ====   \\     Role     : Application Engineer (5+ Years)',
        '   |__(  o_o )_|    Edu      : B.E. Mechatronics, Bengaluru',
        '     \\  ===  /      Stack    : LabVIEW (DQMH/QMH), Python, ROS, OpenCV',
        '      `-----`       LiveLabs : 14 Interactive Browser Workbenches',
        `                    Bounty   : ฿ ${formatBerries(calcBounty())} (${unlockedSet.size}/${ACH_DEFS.length})`
      ], 'cli-line ok');
    } else if (root === 'ls') {
      cliWrite([
        'hil-rack.html   rack-tour.html  dataflow.html   openate.html    edgevibe.html',
        'plc-ladder.html tdms-plotter.html omnicomm.html slam.html       vision.html',
        'posture.html    gesture.html    speed-trap.html dost-ai.html'
      ]);
    } else if (root === 'open') {
      const routes = {
        labs: 'labs.html', blog: 'blog.html', home: 'index.html',
        hil: 'hil-rack.html', rack: 'rack-tour.html', dataflow: 'dataflow.html',
        openate: 'openate.html', edgevibe: 'edgevibe.html', plc: 'plc-ladder.html',
        tdms: 'tdms-plotter.html', omnicomm: 'omnicomm.html', slam: 'slam.html',
        vision: 'vision.html', yolo: 'vision.html', scar: 'vision.html',
        posture: 'posture.html', gesture: 'gesture.html',
        speed: 'speed-trap.html', dost: 'dost-ai.html', resume: 'resume.html'
      };
      const dest = routes[parts[1]?.toLowerCase()];
      if (dest) { cliWrite(`Launching ${dest} ...`, 'cli-line ok'); window.location.href = dest; }
      else cliWrite(`Unknown target "${arg}". Try: open plc`, 'cli-line err');
    } else if (root === 'theme') {
      const m = (parts[1] || 'gear5').toLowerCase();
      if (['dark', 'light', 'gear5'].includes(m)) {
        window.toggleGear5Theme(m);
        cliWrite(`Theme switched to '${m}'.`, 'cli-line ok');
      } else {
        cliWrite('Usage: theme <dark|light|gear5>', 'cli-line err');
      }
    } else if (root === 'scpi') {
      const u = arg.toUpperCase();
      if (u.includes('*IDN')) cliWrite('RX << Keysight Technologies,N5264B-PNA-X,MY58401029,A.14.20', 'cli-line ok');
      else if (u.includes('VOLT')) cliWrite('RX << +230.4821E+00 VDC', 'cli-line ok');
      else if (u.includes('CURR')) cliWrite('RX << +12.0419E-03 ADC', 'cli-line ok');
      else if (u.includes('ERR')) cliWrite('RX << +0,"No error"', 'cli-line ok');
      else cliWrite(`TX >> ${arg || '*NOP'}  [ACK 0.8ms]`, 'cli-line ok');
    } else if (root === 'modbus') {
      const reg = parseInt(parts[2] || '40001', 10) || 40001;
      cliWrite(`TX >> [01 03 ${(reg - 40001).toString(16).padStart(4, '0').toUpperCase()} 00 02]  RX << [01 03 04 09 C4 01 F4 CRC:7B2A] -> Value=250.0 C`, 'cli-line ok');
    } else if (root === 'play') {
      window.toggleQuakeCli(false);
      window.openLuffyArcade();
    } else if (root === 'qr') {
      window.toggleQuakeCli(false);
      if (window.openQrModal) window.openQrModal();
    } else if (root === 'bounty') {
      window.toggleQuakeCli(false);
      openPassportModal();
    } else if (root === 'estop') {
      if (window.triggerEstop) window.triggerEstop();
      cliWrite('⚠ FX5U 5 kV INTERLOCK TRIPPED.', 'cli-line err');
    } else if (root === 'rearm') {
      if (window.rearmEstop) window.rearmEstop();
      cliWrite('🔑 5 kV Interlock Re-Armed.', 'cli-line ok');
    } else if (root === 'gear5') {
      if (window.triggerGear5Mode) window.triggerGear5Mode();
      cliWrite('👒 GEAR 5 OVERDRIVE ACTIVATED!', 'cli-line ok');
    } else if (root === 'zoro') {
      triggerLostZoro('"Wait... someone typed zoro in a CLI?!"');
      cliWrite('⚔️ Zoro spawned at the footer with a broken compass.', 'cli-line ok');
    } else if (root === 'pirate') {
      if (window.setAudienceMode) window.setAudienceMode('pirate');
      cliWrite('🏴‍☠️ Straw-Hat Audience Mode activated.', 'cli-line ok');
    } else {
      cliWrite(`sh: command not found: ${cmd} (type 'help')`, 'cli-line err');
    }
  };

  window.handleCliSubmit = function(e) {
    e.preventDefault();
    const inp = document.getElementById('quakeCliInp');
    if (!inp) return false;
    const v = inp.value;
    inp.value = '';
    window.runCliCmd(v);
    return false;
  };

  /* -------------------- 12. MINI-ARCADE: GRAND LINE LUFFY VS BROKEN RUN ARROWS -------------------- */
  const ARC_KEY = 'ks_arcade_best_v1';
  const arc = {
    open: false, running: false, paused: false,
    x: 270, vx: 0, targetX: null, moveDir: 0, facing: 1,
    score: 0, best: 0, lives: 3, timeLeft: 35, elapsed: 0,
    wave: 1, streak: 0, maxStreak: 0, combo: 1, catches: 0,
    shieldUntil: 0, gear5Until: 0, espressoUntil: 0,
    dashUntil: 0, dashCdUntil: 0, dashDir: 1, shake: 0,
    bannerText: '', bannerUntil: 0,
    items: [], particles: [], popups: [], afterimages: [],
    stars: Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 97) % 540), y: ((i * 53) % 210), r: (i % 3 === 0 ? 1.8 : 1.0), p: i * 0.7
    })),
    spawnAcc: 0, lastTs: 0
  };
  try { arc.best = parseInt(localStorage.getItem(ARC_KEY) || '0', 10) || 0; } catch {}

  window.setArcadeMove = dir => {
    arc.moveDir = dir;
    if (dir !== 0) arc.targetX = null;
  };

  window.triggerArcadeDash = function() {
    if (!arc.open || !arc.running || arc.paused) return;
    const now = performance.now();
    if (now < arc.dashCdUntil) return;
    arc.dashDir = arc.moveDir !== 0 ? arc.moveDir : arc.facing;
    arc.dashUntil = now + 220;
    const cdMs = now < arc.espressoUntil ? 800 : 1400;
    arc.dashCdUntil = now + cdMs;
    arc.shake = Math.max(arc.shake, 2.5);
    playSfx('gear5');
    for (let i = 0; i < 10; i++) {
      arc.particles.push({
        x: arc.x, y: 312,
        vx: -arc.dashDir * (90 + Math.random() * 140),
        vy: (Math.random() - 0.5) * 90,
        life: 0.35 + Math.random() * 0.15, maxLife: 0.5,
        col: now < arc.gear5Until ? '#f5d0fe' : '#38bdf8', r: 3 + Math.random() * 2.5
      });
    }
  };

  window.toggleArcadePause = function() {
    if (!arc.open || !arc.running) return;
    arc.paused = !arc.paused;
    arc.lastTs = performance.now();
    const pBtn = document.getElementById('arcPauseBtn');
    if (pBtn) pBtn.textContent = arc.paused ? '▶ Resume' : '⏸ Pause';
    const st = document.getElementById('arcStatus');
    if (st && arc.paused) st.textContent = '⏸ Game Paused — Press P or Resume to continue!';
    else if (st && !arc.paused) st.textContent = `Wave ${arc.wave} Active — Keep the combo alive!`;
  };

  const ARC_BOARD_KEY = 'ks_arcade_board_v1';
  const BENCH_BOTS = [
    { name: 'Vegapunk-Bot (Bench)', score: 380, bot: true },
    { name: 'Franky (Bench)', score: 260, bot: true },
    { name: 'Sanji (Bench)', score: 190, bot: true },
    { name: 'Luffy (Bench)', score: 130, bot: true },
    { name: 'Zoro [Lost] (Bench)', score: 65, bot: true }
  ];

  function loadPlayerRuns() {
    try {
      const raw = JSON.parse(localStorage.getItem(ARC_BOARD_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(x => x && typeof x.score === 'number') : [];
    } catch { return []; }
  }

  function savePlayerRun(score) {
    if (!score || score <= 0) return;
    const rawName = (document.getElementById('arcHandleInput')?.value || 'Explorer').trim().slice(0, 16) || 'Explorer';
    const runs = loadPlayerRuns();
    runs.push({ name: rawName, score, bot: false, date: new Date().toISOString().slice(0, 10) });
    runs.sort((a, b) => b.score - a.score);
    try { localStorage.setItem(ARC_BOARD_KEY, JSON.stringify(runs.slice(0, 6))); } catch {}
  }

  function renderArcadeLeaderboard() {
    const el = document.getElementById('arcLeaderboardList');
    if (!el) return;
    const combined = BENCH_BOTS.concat(loadPlayerRuns()).sort((a, b) => b.score - a.score).slice(0, 6);
    el.textContent = '';
    combined.forEach((entry, idx) => {
      const row = document.createElement('div');
      row.className = 'lb-row' + (entry.bot ? '' : ' me');
      const left = document.createElement('span');
      left.textContent = `#${idx + 1} ${entry.name}${entry.bot ? '' : ' ★'}`;
      const right = document.createElement('span');
      right.textContent = `${entry.score} pts`;
      row.appendChild(left);
      row.appendChild(right);
      el.appendChild(row);
    });
  }

  window.copyArcadeScoreCard = function() {
    const rawName = (document.getElementById('arcHandleInput')?.value || 'Explorer').trim().slice(0, 16) || 'Explorer';
    const summary = `Grand Line Lab Mini-Arcade | Player: ${rawName} | Score: ${arc.score} pts (Max Combo ×${Math.min(5, 1 + Math.floor(arc.maxStreak / 3))}) | Best: ${arc.best} pts | Badges: ${unlockedSet.size}/${ACH_DEFS.length} | https://kiran10299.github.io/labs.html`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(() => {
        const st = document.getElementById('arcStatus');
        if (st) st.textContent = '📋 Copied Grand Line score card to clipboard!';
      }).catch(() => {});
    }
  };

  window.openLuffyArcade = function() {
    if (!document.getElementById('luffyArcadeModal')) {
      window.location.href = 'labs.html?open=arcade';
      return;
    }
    arc.open = true;
    document.getElementById('luffyArcadeModal')?.classList.add('open');
    document.getElementById('arcBestVal').textContent = arc.best;
    renderArcadeLeaderboard();
    window.startLuffyArcade();
  };

  window.closeLuffyArcade = function() {
    arc.open = false;
    arc.running = false;
    arc.paused = false;
    document.getElementById('luffyArcadeModal')?.classList.remove('open');
  };

  window.startLuffyArcade = function() {
    const cv = document.getElementById('arcadeCanvas');
    const W = cv ? cv.width : 540;
    const now = performance.now();
    arc.running = true; arc.paused = false;
    arc.x = W * 0.5; arc.vx = 0; arc.targetX = null; arc.facing = 1;
    arc.score = 0; arc.lives = 3; arc.timeLeft = 35; arc.elapsed = 0;
    arc.wave = 1; arc.streak = 0; arc.maxStreak = 0; arc.combo = 1; arc.catches = 0;
    arc.shieldUntil = 0; arc.gear5Until = 0; arc.espressoUntil = 0;
    arc.dashUntil = 0; arc.dashCdUntil = 0; arc.shake = 0;
    arc.bannerText = '🌊 WAVE 1 · SET SAIL!'; arc.bannerUntil = now + 1800;
    arc.items = []; arc.particles = []; arc.popups = []; arc.afterimages = [];
    arc.spawnAcc = 0; arc.lastTs = now;
    const pBtn = document.getElementById('arcPauseBtn');
    if (pBtn) pBtn.textContent = '⏸ Pause';
    document.getElementById('arcStartBtn').textContent = '↺ Restart';
    document.getElementById('arcStatus').textContent = 'Move: ◀▶ / Mouse · Dash: Space/Shift · Catch 🍖🟩🪙🌀🛡️☕, Dodge 💔⚡⚔️!';
  };

  function spawnArcParticles(x, y, col, n = 10) {
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const spd = 65 + Math.random() * 140;
      arc.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35, life: 0.45, maxLife: 0.45, col, r: 2.5 + Math.random() * 2.5 });
    }
  }

  function addArcPopup(x, y, txt, col) {
    arc.popups.push({ x, y, txt, col, life: 0.9, maxLife: 0.9 });
  }

  function getArcadeRank(score) {
    if (score >= 550) return { tier: 'S+ YONKO', col: '#facc15', note: 'Gear 5 Lab Legend!' };
    if (score >= 350) return { tier: 'A SUPERNOVA', col: '#38bdf8', note: 'Principal ATE Engineer!' };
    if (score >= 180) return { tier: 'B GRAND LINE', col: '#34d399', note: 'Solid HIL Bench Mastery!' };
    return { tier: 'C ROOKIE', col: '#f472b6', note: 'Watch those 5 kV arcs!' };
  }

  function tickArcade(now) {
    if (!arc.open) return;
    const cv = document.getElementById('arcadeCanvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const rawDt = Math.min(0.05, (now - (arc.lastTs || now)) / 1000);
    arc.lastTs = now;
    const dt = arc.paused ? 0 : rawDt;

    const gear5On = now < arc.gear5Until;
    const shieldOn = now < arc.shieldUntil;
    const espressoOn = now < arc.espressoUntil;
    const dashOn = now < arc.dashUntil;

    if (arc.running && !arc.paused) {
      arc.elapsed += dt;
      arc.timeLeft = Math.max(0, arc.timeLeft - dt);
      const nextWave = Math.min(4, 1 + Math.floor(arc.elapsed / 9));
      if (nextWave > arc.wave) {
        arc.wave = nextWave;
        arc.bannerText = nextWave === 2 ? '⚡ WAVE 2 · 5 kV SURGE!' : nextWave === 3 ? '⚔️ WAVE 3 · ZORO LOST SWORDS!' : '🔥 FINAL WAVE · BUSTER CALL!';
        arc.bannerUntil = now + 2000;
        playSfx('unlock');
      }

      // Smooth velocity + Dash + Pointer steering
      const spdMul = espressoOn ? 1.45 : 1.0;
      if (dashOn) {
        arc.x += arc.dashDir * 780 * dt;
        arc.afterimages.push({ x: arc.x, life: 0.18, maxLife: 0.18 });
      } else if (arc.targetX !== null && arc.moveDir === 0) {
        const diff = arc.targetX - arc.x;
        if (Math.abs(diff) > 1) {
          arc.facing = diff >= 0 ? 1 : -1;
          arc.x += diff * Math.min(1, 18 * dt);
        }
      } else {
        const targetVx = arc.moveDir * 350 * spdMul;
        arc.vx += (targetVx - arc.vx) * Math.min(1, 16 * dt);
        arc.x += arc.vx * dt;
        if (arc.moveDir !== 0) arc.facing = arc.moveDir;
      }
      arc.x = Math.max(32, Math.min(W - 32, arc.x));

      // Spawn items scaled by wave
      const spawnCadence = Math.max(0.24, 0.44 - (arc.wave - 1) * 0.055);
      arc.spawnAcc += dt;
      if (arc.spawnAcc >= spawnCadence) {
        arc.spawnAcc = 0;
        const r = Math.random();
        let type = 'meat';
        if (r < 0.25) type = 'meat';
        else if (r < 0.48) type = 'subvi';
        else if (r < 0.56) type = 'coin';
        else if (r < 0.60) type = 'gear5';
        else if (r < 0.64) type = 'shield';
        else if (r < 0.68) type = 'espresso';
        else if (r < 0.84) type = 'broken';
        else if (r < 0.94 || arc.wave < 2) type = 'spark';
        else type = 'katana';

        const waveSpd = 145 + (arc.wave - 1) * 32 + Math.random() * 110;
        arc.items.push({
          x: 26 + Math.random() * (W - 52),
          y: -18,
          vx: type === 'katana' ? (Math.random() < 0.5 ? -85 : 85) : (type === 'spark' ? (Math.random() - 0.5) * 45 : 0),
          vy: waveSpd,
          rot: Math.random() * Math.PI * 2,
          type
        });
      }

      const playerY = H - 54;
      for (let i = arc.items.length - 1; i >= 0; i--) {
        const it = arc.items[i];
        it.rot += dt * (it.type === 'katana' ? 9 : 2.2);

        // Gear 5 aura gently magnetizes goodies toward Luffy
        const isGood = ['meat', 'subvi', 'coin', 'gear5', 'shield', 'espresso'].includes(it.type);
        if (gear5On && isGood) {
          const dx = arc.x - it.x, dy = playerY - it.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 1) {
            it.x += (dx / dist) * 240 * dt;
            it.y += (dy / dist) * 210 * dt;
          }
        }

        it.x += (it.vx || 0) * dt;
        it.y += it.vy * dt;
        if (it.x < 18 || it.x > W - 18) it.vx = -(it.vx || 0);

        const hitDist = Math.hypot(it.x - arc.x, it.y - playerY);
        if (hitDist < (gear5On && isGood ? 36 : 30)) {
          arc.items.splice(i, 1);
          if (isGood) {
            arc.streak++;
            arc.catches++;
            arc.maxStreak = Math.max(arc.maxStreak, arc.streak);
            arc.combo = Math.min(5, 1 + Math.floor(arc.streak / 3));
            const mul = arc.combo * (gear5On ? 2 : 1);
            if (it.type === 'meat') {
              const pts = 25 * mul;
              arc.score += pts;
              addArcPopup(arc.x, playerY - 26, `+${pts}`, '#facc15');
              spawnArcParticles(it.x, it.y, '#fb7185', 10);
              playSfx('espresso');
            } else if (it.type === 'subvi') {
              const pts = 15 * mul;
              arc.score += pts;
              addArcPopup(arc.x, playerY - 26, `+${pts} VI`, '#34d399');
              spawnArcParticles(it.x, it.y, '#34d399', 8);
              playSfx('click');
            } else if (it.type === 'coin') {
              const pts = 45 * mul;
              arc.score += pts;
              addArcPopup(arc.x, playerY - 28, `+${pts} ★`, '#fde047');
              spawnArcParticles(it.x, it.y, '#facc15', 14);
              playSfx('unlock');
            } else if (it.type === 'gear5') {
              arc.gear5Until = now + 5500;
              arc.score += 35;
              addArcPopup(arc.x, playerY - 32, '🌀 GEAR 5! ×2 + MAGNET', '#f5d0fe');
              spawnArcParticles(it.x, it.y, '#e879f9', 16);
              playSfx('gear5');
            } else if (it.type === 'shield') {
              arc.shieldUntil = now + 6500;
              arc.score += 20;
              addArcPopup(arc.x, playerY - 32, '🛡️ PLC INTERLOCK SHIELD', '#38bdf8');
              spawnArcParticles(it.x, it.y, '#38bdf8', 14);
              playSfx('unlock');
            } else if (it.type === 'espresso') {
              arc.espressoUntil = now + 5000;
              if (arc.lives < 3) arc.lives++;
              arc.score += 20;
              addArcPopup(arc.x, playerY - 32, '☕ +TURBO & HEART', '#fb923c');
              spawnArcParticles(it.x, it.y, '#fb923c', 12);
              playSfx('espresso');
            }
            if (arc.score >= 100) window.unlockLabAchievement('arcade');
          } else {
            // Hazard hit (Dash gives brief i-frames + smashes hazard for style!)
            if (dashOn) {
              arc.score += 10;
              addArcPopup(it.x, it.y - 10, '💥 DASH PARRY +10', '#38bdf8');
              spawnArcParticles(it.x, it.y, '#38bdf8', 12);
              playSfx('click');
            } else if (shieldOn) {
              arc.shieldUntil = 0;
              addArcPopup(arc.x, playerY - 30, '🛡️ SHIELD BLOCKED!', '#38bdf8');
              spawnArcParticles(arc.x, playerY, '#38bdf8', 16);
              arc.shake = 5;
              playSfx('unlock');
            } else {
              arc.lives--;
              arc.streak = 0;
              arc.combo = 1;
              arc.shake = 9;
              addArcPopup(arc.x, playerY - 28, '💔 HIT!', '#f43f5e');
              spawnArcParticles(arc.x, playerY, '#f43f5e', 16);
              playSfx('estop');
            }
          }
        } else if (it.y > H + 24) {
          arc.items.splice(i, 1);
        }
      }

      // Particles, afterimages & popups decay
      arc.shake = Math.max(0, arc.shake - 28 * dt);
      for (let i = arc.particles.length - 1; i >= 0; i--) {
        const p = arc.particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt;
        if (p.life <= 0) arc.particles.splice(i, 1);
      }
      for (let i = arc.afterimages.length - 1; i >= 0; i--) {
        arc.afterimages[i].life -= dt;
        if (arc.afterimages[i].life <= 0) arc.afterimages.splice(i, 1);
      }
      for (let i = arc.popups.length - 1; i >= 0; i--) {
        arc.popups[i].y -= 36 * dt;
        arc.popups[i].life -= dt;
        if (arc.popups[i].life <= 0) arc.popups.splice(i, 1);
      }

      if (arc.lives <= 0 || arc.timeLeft <= 0) {
        arc.running = false;
        savePlayerRun(arc.score);
        if (arc.score > arc.best) {
          arc.best = arc.score;
          try { localStorage.setItem(ARC_KEY, String(arc.best)); } catch {}
          syncAchievementUi();
        }
        renderArcadeLeaderboard();
        const rInfo = getArcadeRank(arc.score);
        document.getElementById('arcStatus').textContent = arc.lives <= 0
          ? `💥 Magic Smoke Escaped! Rank ${rInfo.tier} · Score: ${arc.score} (Best ${arc.best})`
          : `🏁 Shift Complete! Rank ${rInfo.tier} · Score: ${arc.score} (Best ${arc.best})`;
      }
    }

    // ==================== DRAW GRAND LINE ARCADE CANVAS ====================
    ctx.save();
    if (arc.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * arc.shake, (Math.random() - 0.5) * arc.shake);
    }

    // 1. Sky gradient + twinkling stars
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, gear5On ? '#2e1065' : '#050b18');
    sky.addColorStop(0.65, gear5On ? '#1e1b4b' : '#0c1c36');
    sky.addColorStop(1, '#082f49');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    arc.stars.forEach(s => {
      const alpha = 0.25 + 0.55 * Math.abs(Math.sin(now * 0.002 + s.p));
      ctx.fillStyle = `rgba(226,232,240,${alpha.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    });

    // Subtle oscilloscope HUD grid + moon halo
    ctx.fillStyle = gear5On ? 'rgba(244,114,182,0.16)' : 'rgba(250,204,21,0.10)';
    ctx.beginPath(); ctx.arc(W - 76, 56, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(56,189,248,0.06)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

    // 2. Rolling ocean waves behind ship deck
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.moveTo(0, H - 36);
    for (let x = 0; x <= W; x += 18) {
      ctx.lineTo(x, H - 46 + Math.sin(x * 0.035 + now * 0.004) * 5);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    // 3. Thousand Sunny wooden deck at bottom
    const deckY = H - 32;
    const deckG = ctx.createLinearGradient(0, deckY, 0, H);
    deckG.addColorStop(0, '#92400e');
    deckG.addColorStop(1, '#451a03');
    ctx.fillStyle = deckG;
    ctx.fillRect(0, deckY, W, 32);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, deckY, W, 2.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let x = 24; x < W; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, deckY + 2); ctx.lineTo(x - 10, H); ctx.stroke();
    }

    // 4. Dash cooldown + Active Power-Up bars (top-left on canvas)
    const dashReady = now >= arc.dashCdUntil;
    const dashFrac = dashReady ? 1 : 1 - Math.max(0, arc.dashCdUntil - now) / (espressoOn ? 800 : 1400);
    ctx.fillStyle = 'rgba(2,6,23,0.65)';
    ctx.fillRect(10, 10, 118, 16);
    ctx.fillStyle = dashReady ? '#38bdf8' : '#0284c7';
    ctx.fillRect(12, 12, 114 * dashFrac, 12);
    ctx.font = 'bold 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'left';
    ctx.fillText(dashReady ? '⚡ DASH READY' : 'RECHARGING...', 16, 21);

    let pillX = 136;
    if (gear5On) {
      ctx.fillStyle = 'rgba(168,85,247,0.85)'; ctx.fillRect(pillX, 10, 74, 16);
      ctx.fillStyle = '#fff'; ctx.fillText(`🌀G5 ${((arc.gear5Until - now)/1000).toFixed(1)}s`, pillX + 4, 21);
      pillX += 78;
    }
    if (shieldOn) {
      ctx.fillStyle = 'rgba(14,165,233,0.85)'; ctx.fillRect(pillX, 10, 76, 16);
      ctx.fillStyle = '#fff'; ctx.fillText(`🛡️ ${((arc.shieldUntil - now)/1000).toFixed(1)}s`, pillX + 5, 21);
      pillX += 80;
    }
    if (espressoOn) {
      ctx.fillStyle = 'rgba(234,88,12,0.85)'; ctx.fillRect(pillX, 10, 74, 16);
      ctx.fillStyle = '#fff'; ctx.fillText(`☕ ${((arc.espressoUntil - now)/1000).toFixed(1)}s`, pillX + 5, 21);
    }

    // 5. Render crisp falling items & hazards
    arc.items.forEach(it => {
      ctx.save();
      ctx.translate(it.x, it.y);
      if (it.type === 'subvi') {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(-12, -11, 24, 22);
        ctx.strokeStyle = '#d1fae5'; ctx.lineWidth = 1.6;
        ctx.strokeRect(-12, -11, 24, 22);
        ctx.fillStyle = '#022c22'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.fillText('VI', 0, 3.5);
      } else if (it.type === 'coin') {
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-8, -3, 16, 4);
        ctx.fillStyle = '#78350f'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', 0, 8);
      } else if (it.type === 'broken') {
        ctx.rotate(Math.sin(it.rot) * 0.14);
        ctx.fillStyle = 'rgba(244,63,94,0.22)'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(2, 0); ctx.lineTo(-4, 4); ctx.lineTo(10, 8); ctx.stroke();
        ctx.fillStyle = '#fecdd3'; ctx.font = 'bold 8px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillText('ERR', 0, -10);
      } else if (it.type === 'spark') {
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(4, -13); ctx.lineTo(-5, -1); ctx.lineTo(4, 1); ctx.lineTo(-6, 13); ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.font = 'bold 8px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillText('5kV', 0, -14);
      } else if (it.type === 'katana') {
        ctx.rotate(it.rot);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-2, -16, 4, 24);
        ctx.fillStyle = '#a855f7'; ctx.fillRect(-6, 7, 12, 3);
        ctx.fillStyle = '#475569'; ctx.fillRect(-2, 10, 4, 6);
      } else {
        ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
        const glyph = it.type === 'meat' ? '🍖' : it.type === 'gear5' ? '🌀' : it.type === 'shield' ? '🛡️' : '☕';
        ctx.fillText(glyph, 0, 7);
      }
      ctx.restore();
    });

    // 6. Afterimages + Player Shield / Aura + Luffy
    arc.afterimages.forEach(a => {
      ctx.save();
      ctx.globalAlpha = (a.life / a.maxLife) * 0.4;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(a.x, H - 54, 18, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    if (shieldOn) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56,189,248,0.85)'; ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(56,189,248,0.14)';
      ctx.beginPath(); ctx.arc(arc.x, H - 56, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(arc.x - 36, H - 94);
    ctx.beginPath();
    ctx.arc(36, 36, 29, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();
    drawAnimatedCharacter(ctx, 72, 76, 'luffy', { t: now / 1000, bust: true, talking: arc.running, fx: gear5On || arc.score >= 120 || rig.gear5 });
    ctx.restore();
    ctx.strokeStyle = gear5On ? '#f5d0fe' : '#facc15';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(36, 36, 29.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 7. Particles + Floating Score Popups
    arc.particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    arc.popups.forEach(pp => {
      ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillStyle = pp.col;
      ctx.fillText(pp.txt, pp.x, pp.y);
    });
    ctx.globalAlpha = 1;

    // 8. Wave Banner / Pause Overlay / End-of-Round Bounty Card
    if (arc.running && now < arc.bannerUntil) {
      ctx.fillStyle = 'rgba(2,6,23,0.78)';
      ctx.fillRect(W * 0.5 - 155, 42, 310, 32);
      ctx.strokeStyle = '#facc15'; ctx.strokeRect(W * 0.5 - 155, 42, 310, 32);
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 13px "Space Grotesk", sans-serif';
      ctx.fillText(arc.bannerText, W * 0.5, 63);
    }

    if (arc.running && arc.paused) {
      ctx.fillStyle = 'rgba(2,6,23,0.72)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 26px "Space Grotesk", sans-serif';
      ctx.fillText('⏸ PAUSED', W * 0.5, H * 0.46);
      ctx.fillStyle = '#94a3b8'; ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText('Press P or click Resume to keep sailing', W * 0.5, H * 0.56);
    } else if (!arc.running) {
      const rk = getArcadeRank(arc.score);
      ctx.fillStyle = 'rgba(2,6,23,0.82)';
      ctx.fillRect(W * 0.5 - 175, H * 0.5 - 88, 350, 176);
      ctx.strokeStyle = rk.col; ctx.lineWidth = 2;
      ctx.strokeRect(W * 0.5 - 175, H * 0.5 - 88, 350, 176);
      ctx.fillStyle = rk.col; ctx.font = 'bold 20px "Space Grotesk", sans-serif';
      ctx.fillText(`RANK ${rk.tier}`, W * 0.5, H * 0.5 - 48);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.fillText(`SCORE: ${arc.score}   BEST: ${arc.best}`, W * 0.5, H * 0.5 - 16);
      ctx.fillStyle = '#cbd5e1'; ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText(`Catches: ${arc.catches} · Max Combo: ×${Math.min(5, 1 + Math.floor(arc.maxStreak / 3))}`, W * 0.5, H * 0.5 + 12);
      ctx.fillStyle = '#94a3b8'; ctx.font = '11px sans-serif';
      ctx.fillText(`${rk.note} · Click Restart or press Enter`, W * 0.5, H * 0.5 + 48);
    }

    ctx.restore();

    document.getElementById('arcScoreVal').textContent = arc.score;
    const cEl = document.getElementById('arcComboVal');
    if (cEl) cEl.textContent = `×${arc.combo} · W${arc.wave}`;
    document.getElementById('arcBestVal').textContent = arc.best;
    document.getElementById('arcTimeVal').textContent = Math.ceil(arc.timeLeft) + 's';
    document.getElementById('arcLivesVal').textContent = '❤️'.repeat(Math.max(0, arc.lives)) || '💀';
  }

  /* -------------------- 13. DAILY ENGINEERING CHALLENGE PUZZLES -------------------- */
  const DAILY_STREAK_KEY = 'ks_daily_streak_v1';
  const DAILY_PUZZLES = [
    {
      tag: 'RS-485 & FIELDBUS',
      q: 'What nominal resistor value is placed across differential pairs (A/B) at both physical ends of a standard RS-485 bus to stop signal reflections?',
      opts: ['50 Ω coaxial terminator', '120 Ω twisted-pair terminator', '1 kΩ pull-up bank', '4.7 kΩ bias load'],
      ans: 1,
      exp: 'Standard industrial RS-485 twisted-pair cabling has a ~120 Ω characteristic impedance, so placing 120 Ω at both extremes eliminates standing-wave reflections.'
    },
    {
      tag: 'PROCESS INSTRUMENTATION',
      q: 'Why do industrial transmitters use a 4–20 mA current loop instead of 0–10 V voltage signaling across long plant runs?',
      opts: ['Current doesn\'t attenuate over cable resistance AND < 4 mA detects open-wire breaks', 'It generates zero magnetic interference without shielding', '20 mA carries higher bandwidth than Ethernet', '4–20 mA directly drives 5 kV contactors'],
      ans: 0,
      exp: 'In a series loop, current stays identical regardless of wire IR drop, and 0 mA (< 4 mA live zero) immediately distinguishes a snapped wire from a zero-scale reading.'
    },
    {
      tag: '5 kV SAFETY ARCHITECTURE',
      q: 'In an automated 5 kV transformer dielectric cell, how must the cage-door interlock be implemented?',
      opts: ['Read a USB GPIO pin inside the UI event loop', 'Poll Modbus RTU every 500 ms before enabling output', 'Series hardware safety relay + dual-channel E-Stop cutting contactor coil power directly', 'Show a red warning popup on LabVIEW Front Panel'],
      ans: 2,
      exp: 'High-voltage interlocks must cut physical contactor coil energy in hardware via redundant positively-guided safety contacts—software is advisory only.'
    },
    {
      tag: 'VIBRATION / DSP',
      q: 'To cleanly analyze a 10 kHz bearing outer-race defect harmonic in software FFT without aliasing fold-back, what minimum sampling rate + front-end rule applies?',
      opts: ['Exactly 10 kS/s with no filter', '> 20 kS/s (typ. >= 25.6 kS/s) preceded by an analog anti-aliasing low-pass filter', '2× DC average sampling', '5 kS/s using spline upsampling'],
      ans: 1,
      exp: 'Nyquist requires fs > 2·fmax (> 20 kHz), and real DSA hardware (like NI 9234) oversamples (~25.6–51.2 kS/s) behind an anti-aliasing filter.'
    },
    {
      tag: 'LABVIEW ARCHITECTURE',
      q: 'Which NI LabVIEW architecture keeps a complex HIL user interface responsive while guaranteeing zero missed high-rate DAQ frames?',
      opts: ['Stacked Flat Sequence inside a single While loop', 'Producer–Consumer / Queued Message Handler decoupling UI, DAQ, and Logging loops via FIFO queues', 'Global variables polled at 1 ms without wait timers', 'Express VIs wired directly inside Event structures'],
      ans: 1,
      exp: 'Decoupling acquisition and UI/logging across parallel loops connected by strongly-typed queues prevents file/UI stalls from overflowing DAQ DMA buffers.'
    },
    {
      tag: 'VISION METROLOGY',
      q: 'Otsu\'s thresholding algorithm computes a binary separation cutoff for wear-scar images automatically by:',
      opts: ['Hardcoding pixel intensity 128 on every camera', 'Minimizing intra-class variance (maximizing inter-class variance) across the gray histogram', 'Taking the RGB hue angle of the brightest pixel', 'Applying Canny blur at sigma = 15'],
      ans: 1,
      exp: 'Otsu exhaustively evaluates every 0..255 split on the normalized histogram and picks the threshold maximizing between-class variance, adapting cleanly to lighting shifts.'
    },
    {
      tag: 'COMPUTER VISION / EAR',
      q: 'Why does Eye Aspect Ratio (EAR) drop sharply toward ~0.08–0.15 during a blink or microsleep?',
      opts: ['Pupil diameter dilates in infrared light', 'Vertical eyelid distances in the numerator collapse toward zero while horizontal eye width stays steady', 'Head yaw rotates 90 degrees', 'Gamma brightness increases'],
      ans: 1,
      exp: 'EAR = (||p2-p6|| + ||p3-p5||) / (2 * ||p1-p4||). When lids close, vertical pairs (p2-p6, p3-p5) approach zero against constant horizontal corner span.'
    },
    {
      tag: 'CONTROL SYSTEMS',
      q: 'During a thermal chamber step-up when the heater is pinned at 100% duty cycle, what prevents huge temperature overshoot when approaching setpoint?',
      opts: ['Removing the Proportional term completely', 'Integral anti-windup (clamping / back-calculating accumulated error during saturation)', 'Doubling the derivative kick on setpoint steps', 'Switching off the SSR zero-cross detector'],
      ans: 1,
      exp: 'Without anti-windup, the integral term climbs enormously while the heater is saturated at 100%, forcing long overshoot once the chamber reaches setpoint.'
    },
    {
      tag: 'SERIAL PROTOCOLS',
      q: 'What stops electrical noise from corrupting a Modbus RTU command into a rogue actuator write on an industrial bench?',
      opts: ['Appending a 16-bit CRC-16 checksum verified by the slave before acting', 'Sending all frames as plain UTF-8 HTML', 'Setting baud rate to 300 bps only', 'Repeating every command 4 times blind'],
      ans: 0,
      exp: 'Modbus RTU frames end with a 2-byte CRC-16 (poly 0xA001). Corrupted bytes fail CRC validation and are dropped instead of toggling relays.'
    },
    {
      tag: 'HIGH-SPEED PLOTTING',
      q: 'Why is LTTB (Largest-Triangle-Three-Buckets) preferred over naively taking every 100th sample when plotting 65,000+ points at 60 fps?',
      opts: ['LTTB compresses files into PNG images on the server', 'LTTB picks representative bucket points maximizing visual triangle area so narrow transient spikes are preserved', 'Every-Nth decimation uses more RAM', 'LTTB computes a 1024-pt FFT on each frame'],
      ans: 1,
      exp: 'Naive decimation skips narrow glitches falling between stride steps; LTTB compares adjacent buckets geometrically so true peaks remain visible on screen.'
    }
  ];

  function getDateKey(offsetDays) {
    const d = new Date(Date.now() + (offsetDays || 0) * 86400000);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getDailyIndex(dateStr) {
    let h = 0;
    for (let i = 0; i < dateStr.length; i++) h = (h * 31 + dateStr.charCodeAt(i)) >>> 0;
    return h % DAILY_PUZZLES.length;
  }

  function loadDailyStreak() {
    try {
      const s = JSON.parse(localStorage.getItem(DAILY_STREAK_KEY) || '{}');
      return { count: s.count || 0, best: s.best || 0, lastDate: s.lastDate || '', practiceOffset: 0 };
    } catch { return { count: 0, best: 0, lastDate: '', practiceOffset: 0 }; }
  }

  let dailyIdxOverride = null;
  let currentRenderedDailyIdx = 0;

  window.renderDailyChallenge = function() {
    const qEl = document.getElementById('dailyQuestionText');
    const optEl = document.getElementById('dailyOptions');
    const tagEl = document.getElementById('dailyTagBadge');
    const stEl = document.getElementById('dailyStreakPill');
    const expEl = document.getElementById('dailyFeedback');
    if (!qEl || !optEl) return;

    const today = getDateKey(0);
    const streak = loadDailyStreak();
    const isPractice = dailyIdxOverride !== null;
    const pIdx = isPractice ? (Math.abs(dailyIdxOverride) % DAILY_PUZZLES.length) : getDailyIndex(today);
    currentRenderedDailyIdx = pIdx;
    const puz = DAILY_PUZZLES[pIdx];

    if (tagEl) tagEl.textContent = isPractice ? `CHALLENGE #${pIdx + 1} · ${puz.tag}` : `DAILY · ${today} · ${puz.tag}`;
    if (stEl) stEl.textContent = `🔥 Streak: ${streak.count} day${streak.count === 1 ? '' : 's'} (Best ${streak.best})`;
    qEl.textContent = puz.q;
    if (expEl) { expEl.textContent = !isPractice && streak.lastDate === today ? '✅ Today\'s challenge solved! Want another practice question?' : ''; }

    optEl.innerHTML = '';
    puz.opts.forEach((optText, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'daily-opt';
      b.textContent = `${String.fromCharCode(65 + idx)}. ${optText}`;
      b.onclick = () => window.answerDailyPuzzle(idx, pIdx, isPractice);
      optEl.appendChild(b);
    });
  };

  window.answerDailyPuzzle = function(choiceIdx, pIdx, isPractice) {
    const puz = DAILY_PUZZLES[pIdx];
    const btns = document.querySelectorAll('#dailyOptions .daily-opt');
    const expEl = document.getElementById('dailyFeedback');
    const ok = choiceIdx === puz.ans;

    btns.forEach((b, idx) => {
      b.disabled = true;
      if (idx === puz.ans) b.classList.add('correct');
      else if (idx === choiceIdx && !ok) b.classList.add('wrong');
    });

    if (expEl) {
      expEl.style.color = ok ? '#34d399' : '#fca5a5';
      expEl.textContent = (ok ? '✅ Correct! ' : '💡 Not quite — ') + puz.exp;
    }

    if (ok) {
      playSfx('daily');
      if (!isPractice) {
        const today = getDateKey(0);
        const yday = getDateKey(-1);
        const st = loadDailyStreak();
        if (st.lastDate !== today) {
          st.count = st.lastDate === yday ? st.count + 1 : 1;
          st.best = Math.max(st.best, st.count);
          st.lastDate = today;
          try { localStorage.setItem(DAILY_STREAK_KEY, JSON.stringify({ count: st.count, best: st.best, lastDate: st.lastDate })); } catch {}
          const pill = document.getElementById('dailyStreakPill');
          if (pill) pill.textContent = `🔥 Streak: ${st.count} day${st.count === 1 ? '' : 's'} (Best ${st.best})`;
        }
      }
      window.unlockLabAchievement('daily');
    } else {
      playSfx('estop');
    }
  };

  window.nextDailyPracticePuzzle = function() {
    const base = dailyIdxOverride !== null ? dailyIdxOverride : getDailyIndex(getDateKey(0));
    dailyIdxOverride = (base + 1) % DAILY_PUZZLES.length;
    window.renderDailyChallenge();
    playSfx('relay');
  };

  window.copyDailyChallengeLink = function() {
    const url = `https://kiran10299.github.io/labs.html?challenge=${currentRenderedDailyIdx}`;
    const expEl = document.getElementById('dailyFeedback');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        if (expEl) { expEl.style.color = '#38bdf8'; expEl.textContent = `🔗 Challenge link copied: ${url}`; }
      }).catch(() => {
        if (expEl) { expEl.style.color = '#38bdf8'; expEl.textContent = `🔗 Share URL: ${url}`; }
      });
    } else if (expEl) {
      expEl.style.color = '#38bdf8';
      expEl.textContent = `🔗 Share URL: ${url}`;
    }
  };

  /* -------------------- 10. UNIFIED 60 FPS ANIMATION LOOP -------------------- */
  function loop(nowMs) {
    const t = nowMs / 1000;
    const isTalking = nowMs < rig.talkUntil;
    const isFx = nowMs < rig.fxUntil;

    const stageCv = document.getElementById('crewStageCanvas');
    if (stageCv) {
      drawAnimatedCharacter(stageCv.getContext('2d'), stageCv.width, stageCv.height, rig.stageChar, {
        t, bust: false, talking: isTalking, fx: isFx
      });
    }

    const fabCv = document.getElementById('luffyFabCanvas');
    if (fabCv) {
      drawAnimatedCharacter(fabCv.getContext('2d'), fabCv.width, fabCv.height, 'luffy', {
        t, bust: true, talking: botOpen || isTalking, fx: rig.gear5
      });
    }

    const botCv = document.getElementById('botAvatarCanvas');
    if (botCv && botOpen) {
      drawAnimatedCharacter(botCv.getContext('2d'), botCv.width, botCv.height, rig.botChar, {
        t, bust: true, talking: isTalking, fx: rig.botChar === 'luffy' && rig.gear5
      });
    }

    const walker = document.getElementById('lostZoroWalker');
    const zoroCv = document.getElementById('lostZoroCanvas');
    if (walker && zoroCv && walker.classList.contains('active')) {
      rig.zoroPosX += 1.9 * rig.zoroDir;
      if (rig.zoroPosX > window.innerWidth + 120 || nowMs > rig.zoroLostUntil) {
        walker.classList.remove('active');
      } else {
        walker.style.left = `${Math.round(rig.zoroPosX)}px`;
        drawAnimatedCharacter(zoroCv.getContext('2d'), zoroCv.width, zoroCv.height, 'zoro', {
          t, bust: false, walking: true, lostCompass: true, fx: false
        });
      }
    }

    tickArcade(nowMs);
    renderBenchCanvas();
    requestAnimationFrame(loop);
  }

  function init() {
    wrapExistingHooks();
    loadAchievements();
    updateLuffyDostBadge();
    syncBenchUi();
    syncMagicSmokeTelemetry();
    updateHakiMeter();
    renderDailyChallenge();
    renderArcadeLeaderboard();

    // Pointer drag steering inside Mini-Arcade
    const acv = document.getElementById('arcadeCanvas');
    if (acv) {
      acv.addEventListener('pointermove', e => {
        if (!arc.open || !arc.running || arc.paused) return;
        const r = acv.getBoundingClientRect();
        arc.targetX = Math.max(32, Math.min(acv.width - 32, ((e.clientX - r.left) / r.width) * acv.width));
      });
      acv.addEventListener('pointerdown', e => {
        if (!arc.open || !arc.running || arc.paused) return;
        const r = acv.getBoundingClientRect();
        arc.targetX = Math.max(32, Math.min(acv.width - 32, ((e.clientX - r.left) / r.width) * acv.width));
      });
    }

    const cliInp = document.getElementById('quakeCliInp');
    if (cliInp) {
      cliInp.addEventListener('keydown', e => {
        if (e.key === 'ArrowUp' && cliHist.length) {
          e.preventDefault(); cliHistPos = Math.max(0, cliHistPos - 1); cliInp.value = cliHist[cliHistPos] || '';
        } else if (e.key === 'ArrowDown' && cliHist.length) {
          e.preventDefault(); cliHistPos = Math.min(cliHist.length, cliHistPos + 1); cliInp.value = cliHist[cliHistPos] || '';
        }
      });
    }

    // Seed welcoming opening message from Captain Luffy
    appendBotMessage(
      'bot',
      'luffy',
      'Yo! Welcome to Kiran\'s Hardware, LabVIEW, Robotics & AI Playground! Ask me for a 30s tour, explore all 14 labs in the Lab Hub, or say "play a game" for Luffy vs Broken Run Arrows!',
      [
        { label: '🧪 All 14 Labs Hub', href: 'labs.html' },
        { label: '🎛️ 3-Bay HIL Rack', href: 'hil-rack.html' },
        { label: '🎮 Play Mini-Arcade', fn: () => window.openLuffyArcade() },
        { label: '💻 Drop CLI (`)', fn: () => window.toggleQuakeCli(true) },
        { label: '📜 Wanted Poster', fn: openPassportModal }
      ]
    );

    const qParams = new URLSearchParams(window.location.search);
    const challParam = qParams.get('challenge');
    if (challParam !== null && /^\d+$/.test(challParam)) {
      dailyIdxOverride = parseInt(challParam, 10) % DAILY_PUZZLES.length;
      renderDailyChallenge();
      document.getElementById('dailyChallengeBanner')?.classList.add('open');
      setTimeout(() => document.getElementById('dailyChallengeCard')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 180);
    }

    const openParam = qParams.get('open');
    if (openParam === 'passport' && document.getElementById('passportModal')) {
      setTimeout(() => window.openPassportModal(), 160);
    } else if (openParam === 'arcade' && document.getElementById('luffyArcadeModal')) {
      setTimeout(() => window.openLuffyArcade(), 160);
    } else if (openParam === 'cli' && document.getElementById('quakeCli')) {
      setTimeout(() => window.toggleQuakeCli(true), 160);
    }

    // Dynamic Browser-Tab Title Gag on tab switch
    const origTitle = document.title;
    const awayTitles = [
      '⚠️ 5 kV Bus Left Armed! Come back!',
      '🧭 Zoro wandered off — come back!',
      '🍝 2014 Spaghetti VI is mutating...',
      '☕ Lab Espresso cooling down!'
    ];
    let awayIdx = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        document.title = awayTitles[awayIdx % awayTitles.length];
        awayIdx++;
      } else {
        document.title = origTitle;
      }
    });

    // Cycle floating teaser speech line periodically while closed
    setInterval(() => {
      if (botOpen) return;
      teaserIdx = (teaserIdx + 1) % TEASERS.length;
      const tEl = document.getElementById('luffyTeaserText');
      if (tEl) tEl.textContent = TEASERS[teaserIdx];
    }, 6500);

    requestAnimationFrame(loop);
  }

  window.addEventListener('keydown', e => {
    const inField = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    if (e.key === '`' && !e.ctrlKey && !e.metaKey && document.getElementById('quakeCli') && (!inField || document.activeElement?.id === 'quakeCliInp')) {
      e.preventDefault();
      window.toggleQuakeCli();
      return;
    }
    if (arc.open && !inField) {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { arc.moveDir = -1; arc.targetX = null; }
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { arc.moveDir = 1; arc.targetX = null; }
      if (e.code === 'Space' || e.key === 'Shift') { e.preventDefault(); window.triggerArcadeDash(); }
      if (e.key.toLowerCase() === 'p') { e.preventDefault(); window.toggleArcadePause(); }
      if (e.key === 'Enter' && !arc.running) { e.preventDefault(); window.startLuffyArcade(); }
    }
    if (e.key === 'Escape') {
      closePassportModal();
      toggleLabHealthPopover(false);
      window.closeLuffyArcade();
      if (cliOpen) window.toggleQuakeCli(false);
      if (botOpen) toggleLuffyBot(false);
      if (window.closeQrModal) window.closeQrModal();
    }
  });
  window.addEventListener('keyup', e => {
    if (arc.open && ['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key)) arc.moveDir = 0;
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
