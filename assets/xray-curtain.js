/* Executive View ↔ 2 AM War Story — Draggable X-Ray Curtain
 * Auto-mounts cleanly inside #xrayCurtainRoot on cases.html and/or index.html.
 * Supports mouse drag, touch swipe, and keyboard arrows (← / →).
 */
(function () {
  if (window.__XRAY_CURTAIN_LOADED__) return;
  window.__XRAY_CURTAIN_LOADED__ = true;

  const STORIES = [
    {
      id: 'isro',
      tab: 'ISRO SAC RF',
      execTitle: 'ISRO SAC · Multi-Instrument RF Antenna ATE',
      execBullets: [
        'Keysight PNA-X N5264B + MXG + E4446A synchronized over GPIB/SCPI',
        'Deterministic azimuth/elevation rotary positioner sweep',
        'Automated S-parameter radiation cuts & CSV compliance exports'
      ],
      execTag: 'SPOTLESS EXECUTIVE VIEW',
      warTitle: '2 AM War Story · "Why Did the Dish Spin Backwards?!"',
      warNotes: [
        'Sticky note: "Check GPIB addr 16 vs 18 BEFORE blaming the RF cable!"',
        'Bug: Rotary controller echoed ASCII \\r\\n twice, eating one command frame.',
        'Fix: Built strict VISA termination + command-echo state guard + coffee refill.'
      ],
      warFile: 'RF_Sweep_v2_FINAL_REAL_USE_THIS.vi',
      warTag: 'REAL 2 AM DEBUG X-RAY'
    },
    {
      id: 'tata',
      tab: 'Tata Power 5 kV',
      execTitle: 'Tata Power · 5 kV Transformer Test Suite',
      execBullets: [
        'Unified HAL across Yokogawa WT500, Motwani XTRM/XWRM & 5 kV IR',
        'Mitsubishi FX5U PLC dual-channel hardware E-Stop interlocks',
        '9 acceptance tests with automated Pass/Fail certification'
      ],
      execTag: 'SPOTLESS EXECUTIVE VIEW',
      warTitle: '2 AM War Story · "Zero Arc Flash Allowed"',
      warNotes: [
        'Sticky note: "Never trust software-only door locks at 5,000 volts."',
        'Bug: One flaky limit-switch bounce tripped precharge timer at 0.9 s.',
        'Fix: Added 120 ms PLC hardware debounce + TON precharge latch before HV_ON.'
      ],
      warFile: 'HV_Interlock_DoNotTouch_SignedOff.vi',
      warTag: 'REAL 2 AM DEBUG X-RAY'
    },
    {
      id: 'gacl',
      tab: 'GACL 19× GM10',
      execTitle: 'GACL India · 19-Node Async Modbus TCP Pool',
      execBullets: [
        '19 Yokogawa GM10 data loggers monitored concurrently 24/7',
        'Per-node fault isolation prevents single offline unit from stalling UI',
        'Automatic reconnect backoff with timestamped health logs'
      ],
      execTag: 'SPOTLESS EXECUTIVE VIEW',
      warTitle: '2 AM War Story · "12-Second Freeze Mystery"',
      warNotes: [
        'Sticky note: "18 loggers healthy. Node #14 unplugged → entire screen frozen."',
        'Bug: Sequential polling waited 12 s on TCP timeout inside the main loop.',
        'Fix: Refactored to 19 async worker queues with 800 ms socket timeout.'
      ],
      warFile: 'Modbus_Pool_Async_Fixed3AM.vi',
      warTag: 'REAL 2 AM DEBUG X-RAY'
    },
    {
      id: 'ducom',
      tab: 'Ducom YOLOv5s',
      execTitle: 'Ducom Aerospace · Live Optical Wear-Scar Metrology',
      execBullets: [
        'Custom-trained YOLOv5s FP16 ONNX running directly in browser WASM',
        'Richardson–Lucy deconvolution + 96-ray elliptical RANSAC fit',
        '±0.003 mm PyTorch↔ONNX parity and 85% faster QA throughput'
      ],
      execTag: 'SPOTLESS EXECUTIVE VIEW',
      warTitle: '2 AM War Story · "The Sneaky Oil Bulge"',
      warNotes: [
        'Sticky note: "Human eye knew it was oil glare. Naive Hough circle didn’t."',
        'Bug: Specular oil meniscus skewed wear-scar diameter high by +0.18 mm.',
        'Fix: 96-ray radial gradient + RANSAC inlier trim rejected oil bulge outliers!'
      ],
      warFile: 'scar_ransac_please_converge.py',
      warTag: 'REAL 2 AM DEBUG X-RAY'
    }
  ];

  function injectCss() {
    if (document.getElementById('xrayCurtainCSS')) return;
    const s = document.createElement('style');
    s.id = 'xrayCurtainCSS';
    s.textContent = `
      .xr-wrap{margin:1.6rem 0}
      .xr-controls{display:flex;justify-content:space-between;align-items:center;gap:.55rem;flex-wrap:wrap;margin-bottom:.8rem}
      .xr-tabs{display:flex;gap:.45rem;flex-wrap:wrap}
      .xr-snaps{display:flex;gap:.32rem;flex-wrap:wrap}
      .xr-snap{padding:.32rem .66rem;border-radius:99px;border:1px solid rgba(250,204,21,.34);background:rgba(15,23,42,.65);color:#fde68a;font:700 .68rem 'JetBrains Mono',monospace;cursor:pointer;transition:.14s}
      .xr-snap:hover,.xr-snap.active{background:#facc15;color:#0b1120;border-color:#facc15}
      .xr-tab{padding:.42rem .88rem;border-radius:99px;border:1px solid var(--border,rgba(148,163,184,.22));background:rgba(15,23,42,.65);color:var(--muted,#94a3b8);font:600 .78rem 'Space Grotesk',sans-serif;cursor:pointer;transition:.16s}
      .xr-tab.active,.xr-tab:hover{border-color:#22d3ee;color:#fff;background:rgba(34,211,238,.16)}
      .xr-stage-outer{position:relative}
      .xr-stage{position:relative;border-radius:20px;overflow:hidden;border:1.5px solid rgba(56,189,248,.35);min-height:245px;user-select:none;touch-action:none;cursor:ew-resize;box-shadow:0 22px 48px -18px rgba(0,0,0,.6)}
      .xr-layer{position:absolute;inset:0;padding:1.45rem 2.5rem;display:flex;flex-direction:column;justify-content:center;gap:.65rem}
      .xr-exec{background:linear-gradient(135deg,#071122,#0f2042);color:#f1f5f9}
      .xr-war{background:repeating-linear-gradient(-45deg,#1b1208,#1b1208 14px,#22170a 14px,#22170a 28px);color:#fef3c7;clip-path:inset(0 0 0 var(--xr-pos,100%));transition:clip-path .18s ease}
      .xr-stage.dragging .xr-war,.xr-stage.dragging .xr-handle{transition:none}
      .xr-badge{display:inline-flex;align-self:flex-start;padding:.22rem .62rem;border-radius:99px;font:700 .66rem 'JetBrains Mono',monospace;letter-spacing:.08em}
      .xr-exec .xr-badge{background:rgba(34,211,238,.16);color:#67e8f9;border:1px solid rgba(34,211,238,.4)}
      .xr-war .xr-badge{background:rgba(250,204,21,.16);color:#fde047;border:1px solid rgba(250,204,21,.45)}
      .xr-title{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.12rem,2.4vw,1.48rem);font-weight:700}
      .xr-list{padding-left:1.1rem;font-size:.89rem;line-height:1.62;max-width:660px}
      .xr-file{font-family:'JetBrains Mono',monospace;font-size:.73rem;color:#fca5a5;opacity:.92}
      .xr-stain{position:absolute;right:48px;bottom:22px;width:96px;height:96px;border-radius:50%;border:6px solid rgba(180,83,9,.28);pointer-events:none}
      .xr-handle{position:absolute;top:0;bottom:0;left:var(--xr-pos,100%);width:4px;background:#facc15;box-shadow:0 0 18px rgba(250,204,21,.8);z-index:8;pointer-events:none;transform:translateX(-50%);transition:left .18s ease}
      .xr-knob{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:38px;height:38px;border-radius:50%;background:#0b1222;border:2.5px solid #facc15;color:#facc15;display:grid;place-items:center;font:700 .86rem 'JetBrains Mono',monospace;box-shadow:0 8px 22px rgba(0,0,0,.65)}
      .xr-hint{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--muted,#94a3b8);margin-top:.55rem;text-align:center}
      @media(max-width:640px){.xr-stage{min-height:290px}.xr-layer{padding:1.1rem 1.85rem}.xr-list{font-size:.82rem}}
    `;
    document.head.appendChild(s);
  }

  function mount(rootId) {
    const root = document.getElementById(rootId);
    if (!root) return;
    injectCss();
    let idx = 0, pct = 100;

    root.innerHTML = `
      <div class="xr-wrap">
        <div class="xr-controls">
          <div class="xr-tabs" role="tablist">
            ${STORIES.map((st, i) => `<button type="button" class="xr-tab${i===0?' active':''}" data-i="${i}">${st.tab}</button>`).join('')}
          </div>
          <div class="xr-snaps">
            <button type="button" class="xr-snap active" data-p="100">Executive</button>
            <button type="button" class="xr-snap" data-p="50">50/50</button>
            <button type="button" class="xr-snap" data-p="0">2 AM Story</button>
          </div>
        </div>
        <div class="xr-stage-outer">
          <div class="xr-stage" id="xrStage" tabindex="0" aria-label="Drag left or right to compare Executive View and 2 AM War Story" style="--xr-pos:${pct}%">
            <div class="xr-layer xr-exec" id="xrExec"></div>
            <div class="xr-layer xr-war" id="xrWar"><div class="xr-stain"></div></div>
          </div>
          <div class="xr-handle" id="xrHandle" style="--xr-pos:${pct}%"><div class="xr-knob">⇆</div></div>
        </div>
        <div class="xr-hint">Drag handle full 0%&ndash;100% (or tap <b>Executive</b> / <b>50/50</b> / <b>2 AM Story</b> or press &larr; / &rarr;)</div>
      </div>`;

    const stage = root.querySelector('#xrStage');
    const handle = root.querySelector('#xrHandle');
    const execEl = root.querySelector('#xrExec');
    const warEl = root.querySelector('#xrWar');

    function renderStory() {
      const s = STORIES[idx];
      execEl.innerHTML = `
        <span class="xr-badge">${s.execTag}</span>
        <div class="xr-title">${s.execTitle}</div>
        <ul class="xr-list">${s.execBullets.map(b => `<li>${b}</li>`).join('')}</ul>`;
      warEl.innerHTML = `
        <div class="xr-stain"></div>
        <span class="xr-badge">${s.warTag}</span>
        <div class="xr-title">${s.warTitle}</div>
        <ul class="xr-list">${s.warNotes.map(b => `<li>${b}</li>`).join('')}</ul>
        <div class="xr-file">☕ Found in folder: ${s.warFile}</div>`;
      root.querySelectorAll('.xr-tab').forEach((t, i) => t.classList.toggle('active', i === idx));
    }

    function setPos(next) {
      pct = Math.max(0, Math.min(100, Number(next)));
      if (isNaN(pct)) pct = 100;
      stage.style.setProperty('--xr-pos', `${pct}%`);
      if (handle) handle.style.setProperty('--xr-pos', `${pct}%`);
      root.querySelectorAll('.xr-snap').forEach(b => {
        b.classList.toggle('active', Math.abs(Number(b.dataset.p) - pct) < 1);
      });
    }

    let drag = false;
    const moveAt = (clientX) => {
      const r = stage.getBoundingClientRect();
      const raw = ((clientX - r.left) / r.width) * 100;
      setPos(raw <= 3 ? 0 : raw >= 97 ? 100 : raw);
    };
    stage.addEventListener('pointerdown', e => {
      drag = true; stage.classList.add('dragging');
      try { stage.setPointerCapture(e.pointerId); } catch {}
      moveAt(e.clientX);
    });
    stage.addEventListener('pointermove', e => { if (drag) moveAt(e.clientX); });
    const stopDrag = () => { drag = false; stage.classList.remove('dragging'); };
    stage.addEventListener('pointerup', stopDrag);
    stage.addEventListener('pointercancel', stopDrag);
    stage.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') setPos(pct - 10);
      if (e.key === 'ArrowRight') setPos(pct + 10);
    });
    root.addEventListener('click', e => {
      const tab = e.target.closest('.xr-tab');
      if (tab) { e.stopPropagation(); idx = Number(tab.dataset.i); renderStory(); return; }
      const snap = e.target.closest('.xr-snap');
      if (snap) { e.stopPropagation(); setPos(Number(snap.dataset.p)); return; }
    });
    renderStory();
    setPos(100);
  }

  window.mountXrayCurtain = mount;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount('xrayCurtainRoot'));
  else mount('xrayCurtainRoot');
})();
