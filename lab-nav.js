(() => {
  'use strict';

  const LAB_LIST = [
    { href: 'labs.html', label: '🎛️ All 42 Labs · Arcade Hub' },
    { href: 'lv-quickdrop.html', label: '⌨️ Quick Drop Speedrun (60s)' },
    { href: 'lv-surgeon.html', label: '🍝 Spaghetti VI Surgeon (Boss)' },
    { href: 'lv-icon.html', label: '🎨 VI Icon & 4-2-2-4 Studio' },
    { href: 'lv-fsm.html', label: '🔀 JKI / Enum State Machine Lab' },
    { href: 'lv-clad.html', label: '🎓 NI CLAD / CLD Trap Arena' },
    { href: 'lv-synth.html', label: '♪ LabVIEW Dataflow Synth' },
    { href: 'wire-vi.html', label: '🧩 Wire the VI (6 Levels)' },
    { href: 'lv-perf.html', label: '⚡ LV Perf & Buffer Dots' },
    { href: 'lv-arch.html', label: '🏗️ QMH vs DQMH Simulator' },
    { href: 'lv-errors.html', label: '🩺 NI Error-Code Debugger' },
    { href: 'lv-quiz.html', label: '🧪 LabVIEW Quiz & Certificate' },
    { href: 'bench-race.html', label: '🏁 Live 2P Bench Race Arena' },
    { href: 'remote.html', label: '📱 Phone → Desktop QR Remote' },
    { href: 'twin3d.html', label: '🧊 3D Exploded Mechatronics Twin' },
    { href: 'scope.html', label: '〰️ Pocket Oscilloscope & FFT' },
    { href: 'field-rush.html', label: '⚡ Field Engineer Rush (60s)' },
    { href: 'arch-gen.html', label: '🧩 ATE Architecture Generator' },
    { href: 'tools.html', label: '🧮 Bench Calculators & Tools' },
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
    { href: 'vision.html', label: '🔬 Live YOLOv5 Wear-Scar AI' },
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
      .lab-learn-btn{padding:.36rem .62rem;border-radius:8px;border:1px solid rgba(56,189,248,.45);background:rgba(56,189,248,.14);color:#7dd3fc;font-family:'JetBrains Mono',monospace;font-size:.73rem;font-weight:700;cursor:pointer;white-space:nowrap}
      .lab-learn-btn:hover{background:rgba(56,189,248,.28);color:#fff}
      #labLearnModal{position:fixed;inset:0;background:rgba(3,6,14,.82);backdrop-filter:blur(8px);z-index:9992;display:none;place-items:center;padding:1rem}
      #labLearnModal.open{display:grid}
      .learn-box{width:min(560px,100%);background:#0f172a;color:#e8edf7;border:1px solid rgba(56,189,248,.42);border-radius:18px;padding:1.35rem;position:relative;font-family:'Inter',system-ui,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.78)}
      .learn-tabs{display:flex;gap:.45rem;flex-wrap:wrap;margin:.85rem 0}
      .learn-tab{flex:1 1 auto;padding:.45rem .65rem;border-radius:9px;border:1px solid rgba(148,163,184,.22);background:rgba(255,255,255,.04);color:#94a3b8;font-family:'JetBrains Mono',monospace;font-size:.72rem;font-weight:600;cursor:pointer;text-align:center}
      .learn-tab.active{background:rgba(56,189,248,.18);color:#38bdf8;border-color:rgba(56,189,248,.48)}
      .learn-card{background:#070b16;border:1px solid rgba(148,163,184,.18);border-radius:12px;padding:1rem;margin-bottom:.9rem}
      .learn-card b{display:block;font-family:'Space Grotesk',sans-serif;font-size:1.05rem;margin:.25rem 0 .4rem;color:#f8fafc}
      .learn-card p{font-size:.87rem;color:#cbd5e1;line-height:1.55;margin:0}
      header.top-bar .top-bar-actions{flex-wrap:wrap;max-width:100%}
      @media(max-width:640px){.lab-switch-sel{max-width:112px;font-size:.67rem;padding:.3rem .38rem}.lab-qr-btn,.lab-learn-btn{padding:.3rem .44rem;font-size:.67rem}}
      @media(max-width:480px){.lab-learn-btn .learn-lbl{display:none}}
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
          <button type="button" class="qr-btn" onclick="shareQrUrl('linkedin')">🔗 LinkedIn</button>
          <button type="button" class="qr-btn" onclick="shareQrUrl('x')">𝕏 Post</button>
          <button type="button" class="qr-btn prim" id="qrInstallBtn" onclick="installLabsPwa()">⬇ Offline App</button>
        </div>
        <div id="qrHintOut" style="font-family:'JetBrains Mono',monospace;font-size:.66rem;color:#94a3b8;margin-top:.55rem"></div>
      </div>`;
    document.body.appendChild(modal);
  }

  window.openQrModal = function(customUrl, title) {
    ensureQrModal();
    const url = customUrl || (window.location.protocol.startsWith('http') && !window.location.hostname.includes('127.0.0.1') ? window.location.href : 'https://kiranshivakumar.com/' + (window.location.pathname.split('/').pop() || ''));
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

  window.shareQrUrl = function(net) {
    const url = document.getElementById('qrModalUrl')?.textContent || window.location.href;
    const title = document.title || 'Kiran Shivakumar — Interactive Engineering Workbench';
    const uEnc = encodeURIComponent(url);
    const tEnc = encodeURIComponent(title + ' — Zero-backend LabVIEW, PLC, SLAM & Vision workbench:');
    const href = net === 'linkedin'
      ? `https://www.linkedin.com/sharing/share-offsite/?url=${uEnc}`
      : `https://twitter.com/intent/tweet?text=${tEnc}&url=${uEnc}`;
    window.open(href, '_blank', 'noopener,noreferrer');
  };

  window.installLabsPwa = async function() {
    const out = document.getElementById('qrHintOut');
    if (deferredInstall) {
      deferredInstall.prompt();
      const res = await deferredInstall.userChoice;
      deferredInstall = null;
      if (out) out.textContent = res.outcome === 'accepted' ? 'Installed to your home screen / desktop!' : 'Install prompt dismissed.';
    } else if (out) {
      out.textContent = 'Use browser Menu -> "Install app" / "Add to Home Screen" on HTTPS (kiranshivakumar.com).';
    }
  };

  /* -------------------- 3. UNIVERSAL 3-STEP BEGINNER LEARN MODE -------------------- */
  const LAB_LESSONS = {
    'hil-rack.html': {
      title: 'Split-Screen Virtual HIL Rack',
      subtitle: 'Hardware-in-the-Loop · Multi-Process SCPI Testing',
      steps: [
        { tag: '1. What Is It?', heading: 'Test control code against a live virtual machine', body: 'Hardware-in-the-Loop (HIL) plugs real controller logic into a realistic simulation of sensors and actuators so you can verify edge cases safely before booking an actual robot or test cell.' },
        { tag: '2. Real-World Use', heading: 'Prevent costly lab downtime before commissioning', body: 'Aerospace and automotive test engineers validate speed limits, E-Stop behavior, and bus latency in HIL rigs before risking physical hardware.' },
        { tag: '3. Try This Now', heading: 'Drive Bay 2 from Bay 1 & watch Bay 3 sniff frames', body: 'Click Speed 165 or Walkthrough in the header, then watch OmniComm capture live SCPI traffic as the 2D LiDAR robot accelerates.' }
      ]
    },
    'rack-tour.html': {
      title: '19-Inch ATE Hardware Rack Tour',
      subtitle: 'EIA-310 Test Station Hardware Architecture',
      steps: [
        { tag: '1. What Is It?', heading: 'An inside look at an industrial automated test cabinet', body: 'Automated Test Equipment (ATE) mounts power supplies, oscilloscopes, RF analyzers, data loggers, and PLCs into standardized 19-inch steel chassis units.' },
        { tag: '2. Real-World Use', heading: 'ISRO RF benches, Tata Power 5 kV cells & Ducom rigs', body: 'Every UUT in aerospace and power manufacturing plugs cleanly into racked instruments wired over GPIB, LAN, RS-485, and safety interlocks.' },
        { tag: '3. Try This Now', heading: 'Probe any 2U front panel instrument', body: 'Click slots on the chassis (like Keysight PNA-X or FX5U PLC) to run live SCPI/Modbus queries and inspect rear harness wiring.' }
      ]
    },
    'dataflow.html': {
      title: 'LabVIEW Graphical Dataflow & PID',
      subtitle: 'Nodes Execute When Data Arrives on Wires',
      steps: [
        { tag: '1. What Is It?', heading: 'Code wired like an electronic schematic', body: 'Instead of reading text top-to-bottom, LabVIEW executes blocks simultaneously as soon as all of their input wires carry data — making parallel instrument loops natural.' },
        { tag: '2. Real-World Use', heading: 'Closed-loop thermal chambers & synchronized DAQ', body: 'Shift Registers carry PID error states from iteration N to N+1 so chambers hold stable temperatures without overshoot.' },
        { tag: '3. Try This Now', heading: 'Press Ctrl+E & clean up the 2014 Spaghetti VI', body: 'Toggle between Block Diagram and Front Panel with Ctrl+E, or open ?preset=spaghetti and hit Ctrl+U to auto-wire a chaotic diagram.' }
      ]
    },
    'openate.html': {
      title: 'OpenATE Automated Test Executive',
      subtitle: 'Pass/Fail Sequencing · Hardware Abstraction Layer (HAL)',
      steps: [
        { tag: '1. What Is It?', heading: 'A step-by-step factory qualification checklist in software', body: 'A Test Sequencer steps a power unit through electrical checks (bonding resistance, ripple noise, efficiency), logs measurements, and issues Pass/Fail verdicts.' },
        { tag: '2. Real-World Use', heading: 'Zero vendor lock-in across production lines', body: 'Because sequences talk to an abstract HAL interface instead of one meter model, swapping an obsolete instrument requires zero sequence rewrites.' },
        { tag: '3. Try This Now', heading: 'Inject a Lab Gremlin & watch the HAL trap the failure', body: 'Click Run Qualification Sequence (8/8 PASS), then inject a fault or edit limits inline to see automatic Fail abort & SCPI traces.' }
      ]
    },
    'edgevibe.html': {
      title: 'EdgeVibe-Pro Vibration & FFT Lab',
      subtitle: 'Turning Raw Time Waves into Bearing Fault Frequencies',
      steps: [
        { tag: '1. What Is It?', heading: 'Splitting a shaky vibration signal into its hidden tones (FFT)', body: 'A time waveform shows how hard a machine shakes, while the Fast Fourier Transform (FFT) reveals exactly which internal frequency — imbalance, gear mesh, or bearing crack — is ringing.' },
        { tag: '2. Real-World Use', heading: 'Predictive maintenance under ISO 10816-3 thresholds', body: 'Industrial plants watch kurtosis spikes and BPFO bearing harmonics to schedule maintenance weeks before a motor seizes.' },
        { tag: '3. Try This Now', heading: 'Switch from Zone A Normal to Bearing Spall Fault', body: 'Watch the Waterfall Spectrogram light up around the defect band and watch Modbus Holding Registers trigger an alarm.' }
      ]
    },
    'plc-ladder.html': {
      title: 'FX5U PLC Ladder Logic & 5 kV Cell',
      subtitle: 'Fail-Safe Relay Logic · TON Precharge Timers',
      steps: [
        { tag: '1. What Is It?', heading: 'Deterministic safety rules drawn like relay rungs', body: 'Ladder Logic evaluates inputs left-to-right every scan cycle: high voltage is allowed ONLY when the E-Stop, door switch, earth relay, and precharge timer all agree.' },
        { tag: '2. Real-World Use', heading: '5 kV insulation & high-voltage transformer benches', body: 'Software UI crashes must never prevent a safety trip — industrial PLCs enforce hardware interlocks cleanly below PC software.' },
        { tag: '3. Try This Now', heading: 'Energize 5 kV — or test Intern Door Bypass', body: 'Hold Close Door + Start to watch the TON timer charge cleanly to 5.0 kV, then try bypassing the door switch to see how arc faults trip.' }
      ]
    },
    'tdms-plotter.html': {
      title: 'Zero-Backend NI .tdms & CSV Scope',
      subtitle: '60 fps Waveform Inspection with LTTB Downsampling',
      steps: [
        { tag: '1. What Is It?', heading: 'An in-browser LabVIEW log viewer for binary .tdms & CSV files', body: 'Standard browsers freeze when drawing 65,000+ raw points. LTTB (Largest-Triangle-Three-Buckets) smartly preserves every visual peak and valley while keeping pan/zoom buttery smooth.' },
        { tag: '2. Real-World Use', heading: 'Inspecting high-speed tribology & endurance runs offline', body: 'Engineers drop raw NI TDMS files to measure exact spike durations with Δt/Δy cursors and inspect harmonic content via FFT.' },
        { tag: '3. Try This Now', heading: 'Drag Dual Cursors & Overlay FFT', body: 'Select a preloaded 50k–65k run (or drop your own .tdms/.csv), toggle FFT, and drag Cursor A/B to measure Δt and frequency.' }
      ]
    },
    'omnicomm.html': {
      title: 'OmniComm Universal Device Console',
      subtitle: 'Serial RS-485 · Modbus · SCPI · CAN Bus',
      steps: [
        { tag: '1. What Is It?', heading: 'One terminal speaking 9 industrial hardware dialects', body: 'Instruments rarely agree on one cable or protocol: some expect ASCII text (SCPI), some use binary Modbus CRC-16 frames, and vehicles use CAN ID arbitration.' },
        { tag: '2. Real-World Use', heading: 'Bringing up hardware panels without writing throwaway scripts', body: 'Calculate exact Modbus CRC bytes, verify live WebSerial replies, or sniff virtual HIL packets across browser tabs.' },
        { tag: '3. Try This Now', heading: 'Send a SCPI *IDN? or Modbus Read Frame', body: 'Pick any protocol tab, inspect the automatic CRC-16 checksum bytes, and watch simulated or HIL-bus TX/RX frames arrive.' }
      ]
    },
    'slam.html': {
      title: '2D LiDAR & Occupancy Grid SLAM',
      subtitle: 'Mapping an Unknown Room While Navigating It',
      steps: [
        { tag: '1. What Is It?', heading: 'Simultaneous Localization & Mapping (SLAM)', body: 'A spinning 360° laser measures distances to walls; Bayesian Log-Odds probability fills an occupancy grid (black = wall, white = free space) while A* plans collision-free paths.' },
        { tag: '2. Real-World Use', heading: 'Warehouse AMRs and autonomous inspection rovers', body: 'Mobile robots must adapt to moved pallets and unknown corridors without pre-programmed tracks.' },
        { tag: '3. Try This Now', heading: 'Paint obstacles & hit Auto-Explore', body: 'Switch to Warehouse map, draw new walls with your mouse/finger, and watch Frontier Exploration discover unknown frontiers automatically.' }
      ]
    },
    'vision.html': {
      title: 'Live YOLOv5 Wear-Scar AI Inspector',
      subtitle: 'Trained best.pt (ONNX WASM) · R-L Deconv · 96-Ray RANSAC',
      steps: [
        { tag: '1. What Is It?', heading: 'Real trained YOLOv5s neural network + optical refinement in your browser', body: 'Loads the actual custom-trained best.pt weights via ONNX Runtime Web, runs Richardson–Lucy deconvolution to crisp microscope blur, detects the scar ROI, and refines edges using 96-ray elliptical RANSAC.' },
        { tag: '2. Real-World Use', heading: 'Automated tribology QA replacing manual micrometer eyepiece guesses', body: 'Separates textured metallic wear striations from smooth single-sided oil meniscus droplets while preserving symmetrical wear tips, then outputs calibrated scar_gain (mm / µm) certificates.' },
        { tag: '3. Try This Now', heading: 'Test Oil-Bulge RANSAC & drop a whole local image folder', body: 'Wait 1–2s for YOLOv5s best.pt to turn green in the header, switch presets (try Oil-Bulge Stress), inspect the 96-Ray Mask tab, or drop micrographs / export a 3-panel comparison PNG.' }
      ]
    },
    'posture.html': {
      title: 'Posture & Drowsiness AI Monitor',
      subtitle: 'Eye Aspect Ratio (EAR) · solvePnP 3D Head Pose',
      steps: [
        { tag: '1. What Is It?', heading: 'Geometric fatigue & spinal tilt telemetry from facial landmarks', body: 'EAR divides vertical eyelid opening by eye width: when EAR stays below threshold across frames, microsleep is detected; 3D PnP estimates head pitch to warn on cervical spine strain.' },
        { tag: '2. Real-World Use', heading: 'Driver fatigue monitoring & shift-worker ergonomics', body: 'Lightweight landmark ratios work in real time on edge CPUs without storing heavy raw video streams.' },
        { tag: '3. Try This Now', heading: 'Simulate Microsleep & Slouch without turning on your camera', body: 'Click Drowsy / Microsleep state to watch EAR drop and the ergonomic alarm trigger cleanly inside the zero-camera simulator.' }
      ]
    },
    'gesture.html': {
      title: 'AI Hand Gesture PC Controller',
      subtitle: '21-Point Hand Skeleton · EMA Smoothing · Air Scroll',
      steps: [
        { tag: '1. What Is It?', heading: 'Controlling a desktop OS using finger joint geometry', body: 'Trackers extract 21 3D hand knuckles; finger curl rules detect Pinch (Click), Two-Finger Zone (Air Scroll), and Fist (Drag) while Exponential Moving Averages (EMA) eliminate hand jitter.' },
        { tag: '2. Real-World Use', heading: 'Sterile cleanrooms, medical imaging & touchless kiosks', body: 'Lets operators navigate screens cleanly without touching contaminated keyboards or panels.' },
        { tag: '3. Try This Now', heading: 'Test Pinch Click & Peace-Sign Air Scroll', body: 'Click gesture presets on the Virtual Hand or opt into MediaPipe HandLandmarker to steer windows and bridge directly to 2D SLAM.' }
      ]
    },
    'speed-trap.html': {
      title: 'AI Trajectory & Speed-Trap Radar',
      subtitle: 'Centroid Tracking · Calibrated Speed Gates · Heatmaps',
      steps: [
        { tag: '1. What Is It?', heading: 'Measuring real vehicle speeds across two calibrated screen lines', body: 'Objects are matched frame-to-frame by nearest centroid distance. Timing how long an ID takes to cross Gate A to Gate B computes real speed v = (Δd / Δt) × 3.6 km/h.' },
        { tag: '2. Real-World Use', heading: 'Smart traffic monitoring & dwell heatmap analytics', body: 'Accumulates long-term trajectory occupancy into JET heatmaps showing lane bottlenecks at a glance.' },
        { tag: '3. Try This Now', heading: 'Drag Speed Gates A/B & Toggle JET Heatmap', body: 'Move Gate B closer/farther, flip the Heatmap overlay on, and watch out for the Thousand Sunny speeding across the lanes!' }
      ]
    },
    'dost-ai.html': {
      title: 'Dost.ai Visual Assistant & EngiLab',
      subtitle: 'Multi-Engine Search · 4–20 mA & Oscilloscope Tools',
      steps: [
        { tag: '1. What Is It?', heading: 'An everyday engineering pocket assistant (Android & Web)', body: 'Pairs conversational query routing and live web/Wiki/GitHub search with instant instrumentation math (4–20 mA loop scaling, Ohm/RC filters, and waveform plots).' },
        { tag: '2. Real-World Use', heading: 'Fast bench calculations without opening 5 apps', body: 'Verify current-loop percentages or passive RC cutoff corners directly on your phone during field commissioning.' },
        { tag: '3. Try This Now', heading: 'Plot a waveform or calculate a 4–20 mA sensor loop', body: 'Switch between Chat/Search and the EngiLab tabs inside Dost.ai to test live oscilloscope plotting and loop calculators.' }
      ]
    }
  };

  let curLearnFile = 'hil-rack.html', curLearnStep = 0;

  function ensureLearnModal() {
    if (document.getElementById('labLearnModal')) return;
    const modal = document.createElement('div');
    modal.id = 'labLearnModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '3-Step Beginner Learn Mode');
    modal.onclick = e => { if (e.target === modal) window.closeLabLearnModal(); };
    modal.innerHTML = `
      <div class="learn-box">
        <button type="button" class="qr-close" onclick="closeLabLearnModal()" aria-label="Close">&times;</button>
        <div style="font-family:'JetBrains Mono',monospace;font-size:.69rem;color:#38bdf8;font-weight:700" id="learnModalSub">3-STEP BEGINNER GUIDE</div>
        <div style="font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.15rem;margin-top:.15rem" id="learnModalTitle">Learn Mode</div>
        <div class="learn-tabs" id="learnTabs" role="tablist">
          <button type="button" class="learn-tab active" onclick="setLearnStep(0)">1. What Is It?</button>
          <button type="button" class="learn-tab" onclick="setLearnStep(1)">2. Real Use</button>
          <button type="button" class="learn-tab" onclick="setLearnStep(2)">3. Try It</button>
        </div>
        <div class="learn-card">
          <span style="font-family:'JetBrains Mono',monospace;font-size:.69rem;color:#fde047" id="learnStepTag">STEP 1</span>
          <b id="learnStepHead">Heading</b>
          <p id="learnStepBody">Description</p>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem">
          <button type="button" class="qr-btn" onclick="setLearnStep((curLearnStep+2)%3)">&larr; Prev</button>
          <button type="button" class="qr-btn prim" onclick="setLearnStep((curLearnStep+1)%3)">Next Step &rarr;</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    window.addEventListener('keydown', e => { if (e.key === 'Escape') window.closeLabLearnModal(); });
  }

  window.setLearnStep = function(idx) {
    curLearnStep = idx;
    const lesson = LAB_LESSONS[curLearnFile] || LAB_LESSONS['hil-rack.html'];
    const st = lesson.steps[idx] || lesson.steps[0];
    document.getElementById('learnModalTitle').textContent = lesson.title;
    document.getElementById('learnModalSub').textContent = '📘 LEARN MODE · ' + lesson.subtitle.toUpperCase();
    document.getElementById('learnStepTag').textContent = st.tag;
    document.getElementById('learnStepHead').textContent = st.heading;
    document.getElementById('learnStepBody').textContent = st.body;
    document.querySelectorAll('#learnTabs .learn-tab').forEach((t, i) => t.classList.toggle('active', i === idx));
  };

  window.openLabLearnModal = function(fileOverride) {
    ensureQrModal();
    ensureLearnModal();
    const detected = (window.location.pathname.split('/').pop() || 'hil-rack.html').toLowerCase();
    curLearnFile = fileOverride || (LAB_LESSONS[detected] ? detected : 'hil-rack.html');
    window.setLearnStep(0);
    document.getElementById('labLearnModal').classList.add('open');
  };

  window.closeLabLearnModal = function() {
    document.getElementById('labLearnModal')?.classList.remove('open');
  };

  /* -------------------- 4. UNIFIED SWITCH LAB DROPDOWN + SERVICE WORKER -------------------- */
  function injectLabControls() {
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index.html' || file === 'labs.html' || file === 'blog.html' || file === 'about.html' || file === 'tools.html' || file === 'resume.html') return;
    if (document.body.classList.contains('embed') || window.self !== window.top) return;

    const backLink = document.querySelector('header a[href^="labs.html"], .topbar a[href^="labs.html"], header a[href^="index.html"], .topbar a[href^="index.html"]');
    const topActions = !backLink ? document.querySelector('header.top-bar .top-bar-actions') : null;
    if ((!backLink || !backLink.parentNode) && !topActions) return;
    if (document.getElementById('labSwitchSelect')) return;

    ensureQrModal();
    ensureLearnModal();
    const sel = document.createElement('select');
    sel.id = 'labSwitchSelect';
    sel.className = 'lab-switch-sel';
    sel.setAttribute('aria-label', 'Quick-switch interactive workbench');
    sel.title = 'Quick-switch interactive workbench';
    LAB_LIST.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.href;
      opt.textContent = item.label;
      if (item.href === file) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.onchange = () => { if (sel.value) window.location.href = sel.value; };

    const learnBtn = document.createElement('button');
    learnBtn.type = 'button';
    learnBtn.id = 'labLearnBtn';
    learnBtn.className = 'lab-learn-btn';
    learnBtn.innerHTML = '📘 <span class="learn-lbl">Learn</span>';
    learnBtn.title = '3-step beginner explainer for this lab';
    learnBtn.onclick = () => window.openLabLearnModal();

    const qrBtn = document.createElement('button');
    qrBtn.type = 'button';
    qrBtn.id = 'labQrBtn';
    qrBtn.className = 'lab-qr-btn';
    qrBtn.textContent = '📱 QR';
    qrBtn.title = 'Open Send-to-Phone QR & PWA Install';
    qrBtn.onclick = () => window.openQrModal();

    if (backLink && backLink.parentNode) {
      backLink.parentNode.insertBefore(sel, backLink);
      backLink.parentNode.insertBefore(learnBtn, backLink);
      backLink.parentNode.insertBefore(qrBtn, backLink);
    } else if (topActions) {
      topActions.insertBefore(qrBtn, topActions.firstChild);
      topActions.insertBefore(learnBtn, qrBtn);
      topActions.insertBefore(sel, learnBtn);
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
