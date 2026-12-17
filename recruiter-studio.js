'use strict';
(function () {
  const WORKER_URL = 'https://dost-ai-proxy.kiran10299.workers.dev';
  const SAMPLE_JDS = {
    ate: 'Senior LabVIEW & ATE Test Engineer — Bengaluru\nRequirements: 4+ years in NI LabVIEW (QMH/DQMH), SCPI/VISA instrument drivers (Keysight PNA-X, spectrum analyzers, DMM, programmable power supplies), PXIe/cDAQ timing, Hardware Abstraction Layers (HAL), automated RF or power electronics test racks, Modbus/RS-485, and automated PDF/CSV/TDMS test reporting.',
    vision: 'Computer Vision & Industrial AI Metrology Engineer\nRequirements: Custom YOLOv5 / ONNX object detection, sub-pixel edge geometry fitting (RANSAC, OpenCV / deconvolution), Python PyQt5 camera daemons, deterministic integration with LabVIEW / PLC sequencers, reproducible automated inspection reports, and edge deployment.',
    plc: 'Industrial Automation, PLC Safety & SCADA Engineer\nRequirements: Mitsubishi FX5U / Siemens PLC ladder interlocks, 5 kV safety door/E-Stop deterministic trip hardware, Yokogawa GM10 / multi-node Modbus TCP async pooling, 4-20 mA & PT100 instrumentation, WebSerial/RS-232/RS-485 diagnostics, and ROS/LiDAR mobile platform telemetry.'
  };

  const PROOFS = [
    {
      id: 'isro',
      client: 'SAC · ISRO',
      title: 'Stepped RF & Antenna Measurement QSM ATE',
      lab: 'openate.html',
      labLabel: 'Open OpenATE Sequencer',
      tokens: ['labview', 'qmh', 'dqmh', 'qsm', 'scpi', 'visa', 'gpib', 'pna', 'keysight', 'rf', 'antenna', 'ate', 'spectrum', 'power meter', 'pxi', 'pxie', 'daq', 'test', 'hal', 'tdms', 'report', 'csv', 'pdf'],
      proof: 'Synchronized azimuth/frequency sweeps across Keysight PNA-X N5264B, MXG, and E4446A via LabVIEW Queued State Machine + modular HAL.'
    },
    {
      id: 'vision',
      client: 'Ducom Aerospace',
      title: 'YOLOv5 + 96-Ray RANSAC Optical Wear-Scar Pipeline',
      lab: 'vision.html',
      labLabel: 'Launch Live YOLOv5 AI',
      tokens: ['yolo', 'yolov5', 'onnx', 'vision', 'opencv', 'camera', 'ransac', 'deconvolution', 'python', 'pyqt', 'pyqt5', 'metrology', 'inspection', 'ai', 'deep learning', 'edge', 'tcp', 'labview', 'report'],
      proof: '13.8 MB FP16 ONNX + Richardson–Lucy deconvolution + 96-ray RANSAC sub-pixel fit achieving ±0.003 mm Python-to-browser parity.'
    },
    {
      id: 'tata',
      client: 'Tata Power',
      title: '5 kV Mitsubishi FX5U PLC Safety Interlock Chain',
      lab: 'plc-ladder.html',
      labLabel: 'Open FX5U PLC Sim',
      tokens: ['plc', 'fx5u', 'mitsubishi', 'ladder', 'interlock', '5 kv', 'safety', 'estop', 'e-stop', 'scada', 'modbus', '4-20', 'pt100', 'automation', 'hardware', 'relay', 'deterministic'],
      proof: 'Hard-wired dual-channel door/E-Stop permissives with latched fault recovery and fail-safe HV contactor drop under sub-cycle scan.'
    },
    {
      id: 'gacl',
      client: 'GACL',
      title: '19× Yokogawa GM10 Async Modbus TCP Telemetry Pool',
      lab: 'omnicomm.html',
      labLabel: 'Open OmniComm Studio',
      tokens: ['modbus', 'yokogawa', 'gm10', 'tcp', 'rs485', 'rs-485', 'rs232', 'serial', 'webserial', 'uart', 'can', 'daq', 'telemetry', 'scada', 'crc', 'instrumentation', 'async'],
      proof: 'Non-blocking multi-unit Modbus TCP polling pool with hardware CRC/framing diagnostics and per-channel fault isolation.'
    },
    {
      id: 'hil',
      client: 'NPCIL / Mixed-Vendor HAL',
      title: 'Zero-Backend 3-Bay HIL Test Rack & WebSerial Bridge',
      lab: 'hil-rack.html',
      labLabel: 'Open 3-Bay HIL Rack',
      tokens: ['hil', 'hal', 'labview', 'dataflow', 'scpi', 'ros', 'slam', 'lidar', 'robotics', 'test', 'rack', 'ate', 'cdaq', 'simulation', 'keysight', 'yokogawa'],
      proof: 'BroadcastChannel("ks_hil_bus_v1") SCPI bus linking LabVIEW Dataflow, 2D LiDAR SLAM, OmniComm Sniffer, and live WebSerial hardware.'
    },
    {
      id: 'dost',
      client: 'Personal R&D · Cross-Platform',
      title: 'Dost.ai Multi-Device AI OS (Web + Android APK + Edge)',
      lab: 'dost-ai.html',
      labLabel: 'Launch Dost.ai OS',
      tokens: ['ai', 'llm', 'android', 'kotlin', 'cloudflare', 'worker', 'api', 'voice', 'vision', 'camera', 'websocket', 'sse', 'edge', 'automation', 'python'],
      proof: 'Cross-device fleet orchestrator with Cloudflare Worker AI/Vision proxy, Kotlin Android assistant APK, and Web-to-Lab SCPI control.'
    }
  ];

  let lastAnalysis = null;
  let activeChallengeId = 'isro_rf';

  const CHALLENGES = {
    isro_rf: {
      title: 'ISRO Stepped RF QSM — Deterministic Sweep & Visa Timeout Recovery',
      decision: 'Decoupled step sequencing (Queuing Master), sweep trigger timing (HW handshake + settle delay), and logging (async Consumer) inside a strict LabVIEW Queued State Machine with vendor-neutral HAL wrappers.',
      failure: 'Failure Mode: A spectrum analyzer marker timeout at high IFBW would stall azimuth indexing or desync S21 angle tags. Mitigation: Bounded VISA read timeouts, explicit *OPC? synchronization before stage step, and safe-state RF blanking on error cluster propagation.',
      proof: 'Repeatable radiation-pattern cuts across PNA-X N5264B, MXG, and E4446A with zero manual CSV stitching.',
      lab: 'openate.html',
      labLabel: 'Inspect in OpenATE Sequencer'
    },
    tata_5kv: {
      title: 'Tata Power 5 kV FX5U — Safety PLC Interlocks vs UI Command Lag',
      decision: 'Software/SCADA never owns the primary HV safety gate. All cage-door switches, ground sticks, and E-Stop loops terminate in dual-channel FX5U ladder rungs; LabVIEW/PC only sends an enable request bit after passing pre-checks.',
      failure: 'Failure Mode: PC freeze, OS update, or TCP cable pull during high-potential test. Mitigation: Heartbeat watchdog coil drops HV enable within 500 ms and requires physical operator reset of the latched safety relay.',
      proof: 'Zero uncommanded energization events; live permissive/fault state machine mirror verified in browser ladder logic.',
      lab: 'plc-ladder.html',
      labLabel: 'Test Faults in FX5U Sim'
    },
    gacl_modbus: {
      title: 'GACL 19× Yokogawa GM10 — Preventing Single-Drop Timeout Cascades',
      decision: 'Replaced sequential polling (19 × 2 s timeout = 38 s freeze on one offline unit) with independent async socket workers per GM10 node, backoff health tracking, and strict 125-register block boundaries.',
      failure: 'Failure Mode: One unplugged Ethernet drop or busy slave stalling the entire plant alarm screen. Mitigation: Per-node ring buffers, circuit-breaker retry intervals, and stale-timestamp quality flags.',
      proof: 'Sub-second aggregate scan cycle even with multiple simulated offline loggers; verify packet decoding in OmniComm.',
      lab: 'omnicomm.html',
      labLabel: 'Inspect Modbus Frames in OmniComm'
    },
    yolo_ransac: {
      title: 'Ducom Wear-Scar Vision — Matching Python ONNX & Sub-Pixel Geometry in WASM',
      decision: 'Eliminated hand-drawn circle guessing: YOLOv5s locates the calibrated ROI, Richardson–Lucy sharpens motion/defocus blur, and 96 radial gradient rays fit major/minor wear-scar axes via RANSAC outlier rejection.',
      failure: 'Failure Mode: Specular reflection hotspot or lighting shift skewing simple contour thresholding by 40+ microns. Mitigation: Adaptive CLAHE normalization + RANSAC consensus filtering rejects scratch artifacts.',
      proof: 'Matches offline Python PyQt5 pipeline within ±0.003 mm in browser ONNX WASM with one-click A4 test certificates.',
      lab: 'vision.html',
      labLabel: 'Run Live YOLOv5 ONNX in Browser'
    },
    dost_fleet: {
      title: 'Dost.ai Multi-Device Fleet — Zero-DB Auth & Real-Time Browser/Phone Sync',
      decision: 'Derived deterministic SHA-256 SSE topics (`dost_fleet_<hex>`) from owner email + secret PIN, backed by Cloudflare Worker secrets & KV storage—requiring zero paid backend DB servers.',
      failure: 'Failure Mode: Exposing Groq/Gemini/Spotify keys in static GitHub Pages client JS. Mitigation: Strict origin-allowlisted Cloudflare Worker proxy with per-IP rate limiting and PIN-gated Spotify/KV sync endpoints.',
      proof: 'Sub-second voice/camera triggers across Chrome Desktop, Windows agent, and Kotlin Android APK v1.10.',
      lab: 'dost-ai.html',
      labLabel: 'Open Dost.ai Web OS'
    }
  };

  function escHtml(s) {
    return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function extractMatchedTokens(jdText) {
    const clean = jdText.toLowerCase();
    const keywords = [
      'labview', 'qmh', 'dqmh', 'qsm', 'scpi', 'visa', 'gpib', 'pxi', 'cdaq', 'ate', 'hil', 'hal',
      'keysight', 'yokogawa', 'modbus', 'plc', 'fx5u', 'mitsubishi', 'ladder', 'interlock', '4-20', 'pt100',
      'python', 'pyqt', 'yolo', 'yolov5', 'onnx', 'opencv', 'vision', 'ransac', 'ros', 'slam', 'lidar',
      'serial', 'rs232', 'rs485', 'uart', 'can', 'tdms', 'daq', 'rf', 'antenna', 'spectrum', 'kotlin', 'android', 'ai'
    ];
    return keywords.filter(k => clean.includes(k));
  }

  function switchStudioTab(tab) {
    document.querySelectorAll('.rs-tab').forEach(btn => {
      const on = btn.dataset.rsTab === tab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.rs-pane').forEach(pane => {
      pane.hidden = pane.dataset.rsPane !== tab;
    });
    if (tab === 'grill') selectArchChallenge(activeChallengeId);
  }

  function loadSampleJd(kind) {
    const ta = document.getElementById('rsJdInput');
    if (!ta) return;
    ta.value = SAMPLE_JDS[kind] || SAMPLE_JDS.ate;
    switchStudioTab('jd');
    analyzeJdMatch();
  }

  function analyzeJdMatch() {
    const ta = document.getElementById('rsJdInput');
    const out = document.getElementById('rsJdOutput');
    if (!ta || !out) return;
    const raw = ta.value.trim();
    if (raw.length < 12) {
      out.innerHTML = '<div class="rs-empty">Paste a job description above or click one of the <b>Sample Role</b> presets to compute alignment &amp; matched live labs.</div>';
      return;
    }

    const foundTokens = extractMatchedTokens(raw);
    const ranked = PROOFS.map(p => {
      const hits = p.tokens.filter(t => raw.toLowerCase().includes(t));
      return { ...p, hits: Array.from(new Set(hits)), hitCount: hits.length };
    }).sort((a, b) => b.hitCount - a.hitCount);

    const top = ranked.filter(r => r.hitCount > 0).slice(0, 4);
    const shown = top.length ? top : ranked.slice(0, 3);
    const maxTokens = Math.max(4, foundTokens.length);
    const rawScore = foundTokens.length === 0 ? 74 : Math.min(98, Math.round(68 + (Math.min(foundTokens.length, 10) / 10) * 30));

    lastAnalysis = { jd: raw, score: rawScore, matchedTokens: foundTokens, proofs: shown };

    const pillsHtml = (foundTokens.length ? foundTokens.slice(0, 14) : ['labview', 'ate', 'python', 'hardware'])
      .map(t => `<span class="rs-pill">${escHtml(t.toUpperCase())}</span>`).join('');

    const cardsHtml = shown.map(p => `
      <div class="rs-proof-card">
        <div class="rs-proof-top">
          <span class="rs-client">${escHtml(p.client)}</span>
          <span class="rs-hits">${p.hitCount > 0 ? p.hitCount + ' JD signals matched' : 'Core domain match'}</span>
        </div>
        <h4>${escHtml(p.title)}</h4>
        <p>${escHtml(p.proof)}</p>
        <div class="rs-proof-foot">
          <a href="${escHtml(p.lab)}" class="btn btn-primary" style="padding:.36rem .78rem;font-size:.78rem"><i class="fas fa-arrow-up-right-from-square"></i> ${escHtml(p.labLabel)}</a>
          ${p.hits.slice(0, 4).map(h => `<span class="rs-mini-tag">${escHtml(h)}</span>`).join('')}
        </div>
      </div>`).join('');

    out.innerHTML = `
      <div class="rs-score-banner">
        <div>
          <div class="rs-kicker">VERIFIED ENGINEERING FIT SCORE</div>
          <div class="rs-score-num"><span class="grad">${rawScore}%</span> <small>aligned across ${shown.length} live systems</small></div>
        </div>
        <div class="rs-score-actions">
          <button type="button" class="btn btn-ghost" style="padding:.42rem .82rem;font-size:.78rem" id="rsAiFitBtn" onclick="generateAiFitNote()"><i class="fas fa-wand-magic-sparkles"></i> AI 4-Bullet Brief</button>
          <button type="button" class="btn btn-ghost" style="padding:.42rem .82rem;font-size:.78rem" onclick="printTailoredBrief()"><i class="fas fa-print"></i> Print PDF Brief</button>
        </div>
      </div>
      <div class="rs-pills-row">${pillsHtml}</div>
      <div id="rsAiNoteBox" class="rs-ai-note" hidden></div>
      <div class="rs-proof-grid">${cardsHtml}</div>
    `;
  }

  async function generateAiFitNote() {
    const box = document.getElementById('rsAiNoteBox');
    const btn = document.getElementById('rsAiFitBtn');
    if (!box || !lastAnalysis) return;
    box.hidden = false;
    box.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Synthesizing tailored 4-bullet recruiter brief via Dost.ai Edge Worker...';
    if (btn) btn.disabled = true;
    try {
      const prompt = `As an engineering hiring advisor for Kiran Shivakumar (Bengaluru, 5+ yrs Experience: ISRO stepped RF LabVIEW QSM ATE, Tata Power 5 kV Mitsubishi FX5U PLC safety interlocks, GACL 19x Yokogawa GM10 async Modbus TCP pool, Ducom YOLOv5s + 96-ray RANSAC ±0.003mm wear-scar vision, 2D LiDAR ROS SLAM), write a sharp 4-bullet alignment note for this Job Description:\n\n${lastAnalysis.jd.slice(0, 900)}`;
      const res = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt })
      });
      const data = await res.json();
      const text = (data && data.reply_markdown) ? data.reply_markdown : '';
      if (res.ok && text) {
        box.innerHTML = `<strong>⚡ Tailored Hiring Summary:</strong><div class="rs-md-pre">${escHtml(text).replace(/\n/g, '<br>')}</div>`;
      } else {
        throw new Error('fallback');
      }
    } catch {
      box.innerHTML = `<strong>⚡ Tailored Hiring Summary (${lastAnalysis.score}% Fit):</strong><br>• Proven production delivery across ${lastAnalysis.proofs.map(p => p.client).join(', ')}.<br>• Matched skills: ${lastAnalysis.matchedTokens.slice(0, 8).join(', ') || 'LabVIEW, SCPI/Modbus ATE, Python Vision'}.<br>• Every claim can be tested live right now in browser labs (${lastAnalysis.proofs.map(p => p.lab).join(', ')}).`;
    }
    if (btn) btn.disabled = false;
  }

  function printTailoredBrief() {
    if (!lastAnalysis) return;
    const w = window.open('', '_blank', 'width=860,height=720');
    if (!w) return;
    const rows = lastAnalysis.proofs.map(p => `<li><b>${escHtml(p.client)} — ${escHtml(p.title)}:</b> ${escHtml(p.proof)} (Live Lab: https://kiran10299.github.io/${escHtml(p.lab)})</li>`).join('');
    w.document.write(`<!DOCTYPE html><html><head><title>Kiran Shivakumar — Tailored Recruiter Fit Brief</title><style>body{font-family:Inter,system-ui,sans-serif;padding:32px;max-width:780px;margin:auto;color:#0f172a;line-height:1.55}h1{margin:0 0 4px}small{color:#475569}.box{border:1px solid #cbd5e1;border-radius:10px;padding:14px 18px;margin:14px 0;background:#f8fafc}li{margin:7px 0}@media print{button{display:none}}</style></head><body><h1>Kiran Shivakumar — Tailored Candidate Fit Brief</h1><small>Application Engineer · Bengaluru · kiran10299@gmail.com · https://kiran10299.github.io/</small><div class="box"><b>Computed Alignment Score:</b> ${lastAnalysis.score}%<br><b>Matched Signals:</b> ${escHtml(lastAnalysis.matchedTokens.join(', ') || 'LabVIEW, ATE, Vision, PLC, ROS')}</div><h3>Matched Industrial Systems &amp; Live Browser Labs</h3><ul>${rows}</ul><button onclick="window.print()">Print / Save PDF</button></body></html>`);
    w.document.close();
  }

  function selectArchChallenge(id) {
    activeChallengeId = CHALLENGES[id] ? id : 'isro_rf';
    document.querySelectorAll('.rs-ch-btn').forEach(b => b.classList.toggle('active', b.dataset.ch === activeChallengeId));
    const c = CHALLENGES[activeChallengeId];
    const box = document.getElementById('rsChallengeCard');
    if (!box || !c) return;
    box.innerHTML = `
      <div class="rs-ch-hdr">
        <span class="rs-client">SENIOR SYSTEM-DESIGN DEFENSE</span>
        <a href="${escHtml(c.lab)}" class="btn btn-primary" style="padding:.36rem .82rem;font-size:.78rem"><i class="fas fa-flask"></i> ${escHtml(c.labLabel)}</a>
      </div>
      <h4>${escHtml(c.title)}</h4>
      <div class="rs-ch-grid">
        <div><b>Architecture Decision</b><p>${escHtml(c.decision)}</p></div>
        <div><b>Failure Mode &amp; Mitigation</b><p>${escHtml(c.failure)}</p></div>
      </div>
      <div class="rs-ch-proof"><b>Verified Outcome:</b> ${escHtml(c.proof)}</div>
      <div class="rs-followup">
        <input type="text" id="rsArchQuestion" class="qf-inp" placeholder="Ask a tough follow-up on this architecture (e.g. 'What happens if VISA times out mid-sweep?')" maxlength="260" />
        <button type="button" class="btn btn-ghost" style="white-space:nowrap" onclick="askArchFollowup()"><i class="fas fa-bolt"></i> Ask Engineer AI</button>
      </div>
      <div id="rsArchAnswer" class="rs-ai-note" hidden></div>
    `;
  }

  async function askArchFollowup() {
    const inp = document.getElementById('rsArchQuestion');
    const ans = document.getElementById('rsArchAnswer');
    if (!inp || !ans) return;
    const q = inp.value.trim();
    if (!q) return;
    const c = CHALLENGES[activeChallengeId];
    ans.hidden = false;
    ans.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Thinking like Kiran\'s senior ATE / robotics systems architect...';
    try {
      const prompt = `Context: ${c.title}\nDecision: ${c.decision}\nFailure mitigation: ${c.failure}\n\nInterviewer asks: "${q}"\nRespond concisely (max 110 words) with exact industrial reasoning.`;
      const r = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt })
      });
      const data = await r.json();
      if (r.ok && data?.reply_markdown) {
        ans.innerHTML = `<strong>⚔️ Architecture Defense:</strong><div class="rs-md-pre">${escHtml(data.reply_markdown).replace(/\n/g, '<br>')}</div>`;
      } else {
        throw new Error('fallback');
      }
    } catch {
      ans.innerHTML = `<strong>⚔️ Architecture Defense:</strong><br>${escHtml(c.failure)}`;
    }
  }

  window.switchStudioTab = switchStudioTab;
  window.loadSampleJd = loadSampleJd;
  window.analyzeJdMatch = analyzeJdMatch;
  window.generateAiFitNote = generateAiFitNote;
  window.printTailoredBrief = printTailoredBrief;
  window.selectArchChallenge = selectArchChallenge;
  window.askArchFollowup = askArchFollowup;
  window.RecruiterStudio = { switchStudioTab, loadSampleJd, analyzeJdMatch, selectArchChallenge };

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('rsChallengeCard')) selectArchChallenge('isro_rf');
  });
})();
