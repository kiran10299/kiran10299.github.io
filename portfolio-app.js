/* Main Interactive Portfolio Controller for index.html */
'use strict';

const clientProjects = [
  { id: "ARCH-01", role: "LabVIEW ATE Architect", tracks: ["ate"], labUrl: "rack-tour.html", labLabel: "Launch 3D RF Rack Tour",
    client: "SAC · ISRO", icon: "fa-satellite-dish", domain: "Aerospace RF ATE",
    title: "Antenna Testing DAQ & Reporting",
    desc: "Configures antennas by frequency, bandwidth and measurement specs, drives DUT/feed positioners and measures radiation patterns.",
    hw: ["PNA-X N5264B", "MXG N5183B", "Spectrum Analyzer E4446A", "Power Meter", "Positioners"],
    protocols: ["GPIB / VISA", "SCPI", "TCP/IP LAN", "Motion Control API"],
    problem: "Multi-band antenna qualification required coordinating VNA sweeps, signal generators, spectrum analyzers, and 2-axis positioners cleanly.",
    approach: "Architected a LabVIEW Queued State Machine driving PNA-X N5264B, MXG, E4446A, power meters, and positioners over GPIB/VISA/SCPI & LAN.",
    result: "Delivered repeatable stepped-frequency radiation-pattern sweeps with automated cut-plot visualization and CSV report generation.",
    archFlow: ["Sweep Config UI", "LabVIEW Queued State Machine", "PNA-X / MXG SCPI + Positioner", "S-Param & Radiation Matrix", "Automated Cut Plot & CSV/Report"],
    archNotes: [
      "Operator defines frequency bands, IF bandwidth, azimuth/elevation step resolution, and calibration kits prior to sweep.",
      "Queued State Machine cleanly separates motion commands, RF trigger sync, UI updates, and error handling without blocking.",
      "Drives Keysight PNA-X N5264B, MXG N5183B, E4446A, power meter & positioners via GPIB/VISA/SCPI & TCP/IP with timeout guards.",
      "Captures phase/magnitude S-parameters at each settled positioner angle into indexed 2D trace arrays.",
      "Generates repeatable antenna cut-plot visualizations and traceable CSV test reports automatically per sweep."
    ],
    highlights: "Deterministic stepped-frequency sweep synchronized with dual-axis azimuth/elevation positioners and automated S-parameter & pattern post-processing." },

  { id: "ARCH-02", role: "Fieldbus & Safety I&C Engineer", tracks: ["ate"], labUrl: "omnicomm.html", labLabel: "Open Modbus RTU Console",
    client: "NPCIL · Kakrapar APP", icon: "fa-shield-halved", domain: "Nuclear Perimeter I&C",
    title: "Perimeter Automated Detection System",
    desc: "Monitors and acknowledges alarms from microwave detectors and PIR sensors around a nuclear power plant perimeter.",
    hw: ["Advantech ADAM-4050", "Advantech ADAM-4060"],
    protocols: ["RS-485 Bus", "Modbus RTU", "Digital I/O Interlocks"],
    problem: "Continuous perimeter zones needed reliable polling and tamper-aware alarm latching across long RS-485 runs without missed events.",
    approach: "Polled Advantech ADAM-4050 DI nodes over redundant RS-485 Modbus RTU with debounce logic, driving ADAM-4060 annunciator relays.",
    result: "Commissioned a continuous 24/7 operator acknowledgement console with immutable timestamped audit logging.",
    archFlow: ["Microwave & PIR Field Sensors", "RS-485 ADAM-4050 DI Poll", "Debounce & Tamper Logic", "ADAM-4060 Relay Annunciator", "Operator ACK & Audit Logger"],
    archNotes: [
      "Perimeter microwave barriers and PIR detectors wire into isolated digital channels with line-supervision contact inputs.",
      "Modbus RTU polling loop reads Advantech ADAM-4050 registers over differential RS-485 with CRC-16 integrity verification.",
      "Filters electrical transients via debounce windows and flags open-circuit tamper or offline node timeouts.",
      "Energizes Advantech ADAM-4060 output relays immediately upon verified intrusion/tamper state change.",
      "Latches operator acknowledgement workflow alongside timestamped 24/7 audit trail logs."
    ],
    highlights: "24/7 continuous polling over redundant RS-485 fieldbus with sub-second alarm latching, operator acknowledgement workflow, and immutable event logs." },

  { id: "ARCH-03", role: "Mixed-Vendor HAL Architect", tracks: ["ate"], labUrl: "plc-ladder.html", labLabel: "Open FX5U 5 kV PLC Lab",
    client: "Tata Power", icon: "fa-bolt", domain: "High-Voltage Power ATE",
    title: "Transformer Testing Bench & Software",
    desc: "Automated test bench covering no-load, full-load, temperature rise, vector group, DVDF, HV, turns ratio, winding and insulation resistance tests.",
    hw: ["Yokogawa WT500", "Motwani XTRM-3A", "Motwani XWRM-25A", "5 kV IR Tester", "FX5U PLC"],
    protocols: ["VISA / USB-GPIB", "RS-232 Serial", "Modbus TCP (FX5U PLC)", "SCPI"],
    problem: "High-voltage transformer qualification spanned 9 distinct tests across mixed-vendor analyzers and 5 kV safety switchgear.",
    approach: "Built a mixed-vendor HAL coordinating WT500, XTRM-3A, XWRM-25A & 5 kV IR meters via VISA/RS-232/SCPI alongside FX5U PLC Modbus TCP interlocks.",
    result: "Unified all 9 HV/load tests into a single automated bench enforcing emergency safety interlocks and Pass/Fail certificates.",
    archFlow: ["PLC Safety Interlock Check", "HV / Load Switcher Matrix", "WT500 + XTRM + XWRM + IR DAQ", "Thermal & Ratio Limits Engine", "Pass/Fail Certificate Generator"],
    archNotes: [
      "Verifies Mitsubishi FX5U hardware E-Stop, cage-door switch, and earthing relays over Modbus TCP before energizing HV paths.",
      "Routes UUT terminals safely across 9 automated test circuits (no-load, full-load, DVDF, ratio, winding, IR) via PLC contactors.",
      "Abstracts Yokogawa WT500, Motwani XTRM-3A, XWRM-25A, and 5 kV IR testers behind a unified mixed-vendor HAL (VISA/RS-232/SCPI).",
      "Computes core loss, turns ratio deviation, winding resistance temperature correction, and insulation acceptance limits live.",
      "Generates serial-linked Pass/Fail qualification certificates and trips HV relays safely on out-of-bounds faults."
    ],
    highlights: "Multi-instrument mixed-vendor HAL orchestrating Mitsubishi FX5U PLC contactors alongside 5 kV insulation and precision power analyzers with emergency abort interlocks." },

  { id: "ARCH-04", role: "Production ATE Developer", tracks: ["ate"], labUrl: "openate.html", labLabel: "Open OpenATE Sequencer",
    client: "LG India", icon: "fa-plug-circle-bolt", domain: "Consumer Production ATE",
    title: "Power Consumption Test Automation",
    desc: "Automates monitoring, recording and display of test parameters from power analyzers, proximity sensors and PLC, with automatic report generation.",
    hw: ["HIOKI PW3335", "FX5U PLC", "Proximity Sensor"],
    protocols: ["RS-232 / LAN SCPI", "Modbus TCP", "PLC Digital Triggers"],
    problem: "High-volume production lines needed automated per-unit power logging triggered directly from conveyor presence sensors.",
    approach: "Coupled conveyor proximity interrupts via Mitsubishi FX5U PLC to trigger HIOKI PW3335 harmonic/watt acquisition in LabVIEW.",
    result: "Eliminated manual operator transcription with automatic barcode-linked Excel/PDF shift reports per appliance.",
    archFlow: ["Conveyor Prox Sensor", "FX5U PLC Cycle Start", "HIOKI PW3335 Harmonic/Watt Read", "Live Waveform & Trend UI", "Barcode-Linked Shift Report"],
    archNotes: [
      "Optical/inductive proximity sensor detects unit arrival at the automated line test station.",
      "FX5U PLC debounces fixture clamping and signals LabVIEW over Modbus TCP to begin the test window.",
      "Queries HIOKI PW3335 over RS-232/LAN SCPI for active power (W), RMS current, power factor, and harmonics.",
      "Displays live trend curves and immediate Pass/Fail tolerance lamps for line operators.",
      "Exports barcode-keyed CSV/Excel shift logs with zero manual operator key-in."
    ],
    highlights: "Zero-touch production-line cycle triggered from conveyor proximity sensors, logging Watts/PF/Harmonics per serial number directly to Excel/PDF reports." },

  { id: "ARCH-05", role: "Networked DAQ Engineer", tracks: ["ate"], labUrl: "edgevibe.html", labLabel: "Open Multi-Channel DAQ Lab",
    client: "GACL India", icon: "fa-car-battery", domain: "Industrial Process DAQ",
    title: "Cell Voltage Monitoring System",
    desc: "Networked DAQ interfacing 19 Yokogawa GM10 units for continuous remote acquisition and monitoring of cell voltages.",
    hw: ["Yokogawa GM10 × 19", "TCP/IP"],
    protocols: ["Ethernet TCP/IP", "Modbus TCP", "Parallel Asynchronous Workers"],
    problem: "Monitoring distributed chemical-process cells meant polling 19 networked Yokogawa GM10 loggers so one offline unit wouldn't stall the rest.",
    approach: "Engineered parallel asynchronous LabVIEW TCP worker pools with per-node staggered timeouts and threshold watchdogs.",
    result: "Maintained resilient plant-wide voltage trend monitoring and imbalance alarms across all 19 distributed GM10 nodes.",
    archFlow: ["19× Yokogawa GM10 Field Nodes", "Async LabVIEW TCP Poll Pool", "Parallel Cell Normalizer", "Imbalance & Threshold Watchdog", "Plant-Wide HMIs & Trend Archive"],
    archNotes: [
      "19 Yokogawa GM10 SmartDAC+ loggers sample distributed chlor-alkali electrolytic cell voltage channels locally.",
      "Parallel LabVIEW TCP/Modbus worker loops poll each IP independently so one offline unit never stalls sibling polls.",
      "Normalizes scaled millivolt/volt arrays and tags communication health per node cleanly.",
      "Evaluates per-cell imbalance and threshold alarms with operator alert acknowledgement.",
      "Writes continuous historical trends to plant archive files with shift inspection views."
    ],
    highlights: "Scaled concurrent TCP/IP acquisition across 19 distributed Yokogawa data loggers with staggered timeout recovery so one offline node never stalls the plant." },

  { id: "ARCH-06", role: "AC Characterization Engineer", tracks: ["ate"], labUrl: "tdms-plotter.html", labLabel: "Open Waveform & Scope Lab",
    client: "Electrohms India", icon: "fa-wave-square", domain: "AC Characterization ATE",
    title: "ATE for Frequency Response",
    desc: "Controls an AWG and oscilloscope to generate optimal input signals, measure RMS values and compute frequency response in dB (20·log Gain).",
    hw: ["Keysight 33210A", "Keysight DSO-X 2012A"],
    protocols: ["VISA USB / LAN", "SCPI Commands"],
    problem: "Swept AC gain tests suffer poor signal-to-noise ratio when fixed oscilloscope vertical ranges clip or under-sample across decades.",
    approach: "Automated logarithmic frequency stepping on Keysight 33210A AWG paired with adaptive vertical auto-ranging on DSO-X 2012A over VISA.",
    result: "Computed clean 20·log(Gain) dB Bode plots and automated test reports across wide attenuation bands.",
    archFlow: ["Log Frequency Grid", "33210A AWG Auto-Amplitude", "DSO-X 2012A Auto-Scale Capture", "Ch1/Ch2 RMS & dB Gain Calc", "Bode Gain Curve + Test Report"],
    archNotes: [
      "Configures logarithmic frequency points, drive voltage limits, and settle time per decade.",
      "Programs Keysight 33210A AWG output frequency and amplitude via VISA/SCPI.",
      "Adjusts Keysight DSO-X 2012A horizontal timebase and vertical V/div dynamically to avoid ADC clipping or floor noise.",
      "Queries Vrms on Ch1 (input) and Ch2 (output) to compute exact 20·log10(Vout/Vin) gain in dB.",
      "Plots live frequency response curve and saves pass/fail lot qualification reports."
    ],
    highlights: "Adaptive auto-ranging oscilloscope vertical scale during logarithmic frequency sweeps to preserve SNR across wide attenuation bands." },

  { id: "ARCH-07", role: "Optical Metrology HAL Dev", tracks: ["ate"], labUrl: "omnicomm.html", labLabel: "Open Unified HAL Console",
    client: "Oman Fiber Optics", icon: "fa-circle-nodes", domain: "Optical Metrology SW",
    title: "ConnectOTDR",
    desc: "Optical fibre test software that measures wavelength, resolution, pulse width and distance across multiple OTDR platforms.",
    hw: ["EXFO FTB-500", "Anritsu MT9085"],
    protocols: ["Ethernet TCP/IP", "SCPI / Vendor SDK", "Bellcore SOR Trace Format"],
    problem: "Technicians operated incompatible EXFO and Anritsu vendor suites with differing workflows and output formats.",
    approach: "Built a unified HAL abstracting EXFO FTB-500 and Anritsu MT9085 trace acquisition and Bellcore SOR splice/event parsing.",
    result: "Enabled one standardized fiber QA acceptance suite across both instrument fleets with consolidated reports.",
    archFlow: ["Wavelength & Pulse Config", "EXFO / Anritsu HAL Driver", "OTDR Backscatter Acquisition", "Splice / Connector Event Parser", "Consolidated Fiber QA Report"],
    archNotes: [
      "Sets fiber wavelength (1310/1550 nm), pulse width, refractive index, and averaging duration in one UI.",
      "Unified Hardware Abstraction Layer dispatches uniform commands across EXFO FTB-500 and Anritsu MT9085 units.",
      "Captures backscatter trace curves and Bellcore SOR data cleanly over Ethernet TCP/IP.",
      "Identifies splice losses, connector reflectance, fiber end-of-spool, and distance markers against QA budgets.",
      "Generates standardized optical link QA certificates independent of underlying OTDR hardware."
    ],
    highlights: "Unified HAL abstracting EXFO FTB-500 and Anritsu MT9085 OTDR trace acquisition so technicians run one standardized acceptance suite across both fleets." },

  { id: "ARCH-08", role: "Vision & AI Pipeline Engineer", tracks: ["vision"], labUrl: "vision.html", labLabel: "Launch Live YOLOv5 Vision Lab",
    client: "Ducom Aerospace", icon: "fa-person-walking", domain: "Embedded AI & Vision",
    title: "Vision-Based Human Tracking",
    desc: "Surveillance pipeline with detection, facial landmarks, segmentation and multi-object tracking for following human movement.",
    hw: ["YOLO", "DeepSORT", "MediaPipe", "OpenCV"],
    protocols: ["OpenCV DirectShow / RTSP", "Python Inference Pipeline", "Zero-Copy Frame Queue"],
    problem: "Real-time surveillance feeds lose track identity during temporary occlusion when relying solely on single-frame detectors.",
    approach: "Combined YOLOv5/v8 detection, DeepSORT Kalman + appearance association, and MediaPipe facial landmarks inside threaded capture queues.",
    result: "Maintained persistent multi-object track IDs and annotated live telemetry overlays without starving frame capture.",
    archFlow: ["Multi-Cam Frame Grabber", "YOLOv5/v8 Detector", "DeepSORT Kalman ID Tracker", "MediaPipe Landmark Overlay", "Real-Time Annotated HUD"],
    archNotes: [
      "Producer thread ingests DirectShow/RTSP frames continuously into bounded queues so slow frames never lag camera I/O.",
      "Runs YOLO object inference producing calibrated person bounding boxes and confidence scores.",
      "Associates detections across frames using DeepSORT Kalman state prediction and cosine appearance descriptors.",
      "Extracts optional MediaPipe landmarks/pose regions inside tracked person ROIs.",
      "Renders live track IDs, trajectory trails, and diagnostic telemetry overlays at smooth interactive FPS."
    ],
    highlights: "Multi-threaded capture + inference pipeline sustaining persistent track IDs through occlusion using appearance embeddings and Kalman filtering." },

  { id: "ARCH-09", role: "ROS & SLAM Engineer", tracks: ["robotics"], labUrl: "slam.html", labLabel: "Launch Live 2D LiDAR SLAM",
    client: "Ducom Aerospace", icon: "fa-robot", domain: "Autonomous Mobile Robotics",
    title: "Robotic Mapping & Live Video",
    desc: "ROS-based land robot platform with SLAM mapping of robot movement and live video visualisation.",
    hw: ["ROS", "Gazebo", "RViz", "SLAM"],
    protocols: ["ROS Topics & TF Tree", "2D LiDAR /scan", "Odometry /odom + Camera Stream"],
    problem: "Land robotics validation needed synchronized 2D laser scan mapping, TF localization, Gazebo simulation parity, and operator video.",
    approach: "Integrated differential odometry, IMU, and 2D LiDAR `/scan` topics into ROS occupancy-grid SLAM with RViz trajectory & live video feeds.",
    result: "Unified simulation-to-platform ROS stack giving operators real-time map awareness alongside synced video.",
    archFlow: ["Differential Odometry & IMU", "2D LiDAR Scan Publisher", "SLAM Scan Matching & Map", "RViz Trajectory + Teleop UI", "Synced Live Video Telemetry"],
    archNotes: [
      "Publishes wheel encoder odometry + IMU yaw updates onto /odom and TF base_link transforms.",
      "Streams 360-degree planar range vectors on /scan identically from Gazebo simulation or physical LiDAR.",
      "Performs scan matching and Bayesian occupancy-grid probability updates into /map.",
      "Visualizes live robot footprint, map inflation, and planned paths inside RViz alongside operator teleop.",
      "Muxes onboard camera stream onto the operator panel for combined situational awareness."
    ],
    highlights: "End-to-end simulation-to-platform ROS stack unifying occupancy-grid SLAM mapping, TF frames, Gazebo validation, and low-latency operator video." }
];

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- Role-Tailored Focus Switcher (?focus=ate|vision|robotics) ---------------- */
const TRACK_LABELS = {
  all: 'Full Engineering Stack',
  ate: 'LabVIEW · ATE · Fieldbus Track',
  vision: 'AI & Computer Vision Track',
  robotics: 'ROS & Mobile Robotics Track'
};
let curRoleFocus = 'all';

function getOrderedProjects() {
  const indexed = clientProjects.map((p, idx) => ({ p, idx }));
  if (curRoleFocus === 'all') return indexed;
  return indexed.sort((a, b) => {
    const aHit = (a.p.tracks || []).includes(curRoleFocus) ? 0 : 1;
    const bHit = (b.p.tracks || []).includes(curRoleFocus) ? 0 : 1;
    return aHit - bHit || a.idx - b.idx;
  });
}

function setRoleFocus(track, pushUrl) {
  const valid = TRACK_LABELS[track] ? track : 'all';
  curRoleFocus = valid;
  document.querySelectorAll('.focus-pill[data-focus]').forEach(b => b.classList.toggle('active', b.dataset.focus === valid));
  const banner = document.getElementById('q60FocusTag');
  if (banner) banner.textContent = TRACK_LABELS[valid];
  document.querySelectorAll('.lab-card[data-tracks]').forEach(card => {
    const t = (card.dataset.tracks || '').split(/\s+/);
    const match = valid !== 'all' && t.includes(valid);
    card.classList.toggle('focus-match', match);
    card.classList.toggle('focus-dim', valid !== 'all' && !match);
  });
  const aiCard = document.querySelector('.flagship-ai-card');
  if (aiCard) {
    aiCard.classList.toggle('focus-match', valid === 'vision' || valid === 'ate');
  }
  renderClients();
  attachGlow();
  if (pushUrl) {
    try {
      const u = new URL(window.location.href);
      if (valid === 'all') u.searchParams.delete('focus');
      else u.searchParams.set('focus', valid);
      window.history.replaceState({}, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }
}
window.setRoleFocus = setRoleFocus;

async function copyRoleFocusLink() {
  const st = document.getElementById('focusCopyStatus');
  const url = curRoleFocus === 'all'
    ? 'https://kiranshivakumar.com/'
    : `https://kiranshivakumar.com/?focus=${encodeURIComponent(curRoleFocus)}`;
  try {
    await navigator.clipboard.writeText(url);
    if (st) st.textContent = `Copied: ${url}`;
  } catch (e) {
    if (st) st.textContent = `Share URL: ${url}`;
  }
  setTimeout(() => { if (st) st.textContent = ''; }, 3500);
}
window.copyRoleFocusLink = copyRoleFocusLink;

function exportExecutivePortfolioPacket() {
  if (!window.KsReportKit) return;
  const topFour = getOrderedProjects().map(x => x.p).slice(0, 4);
  const html = window.KsReportKit.buildExecutivePacket(topFour, TRACK_LABELS[curRoleFocus] || 'Full Stack');
  window.KsReportKit.openOrDownload(html, `kiran-shivakumar-executive-packet-${curRoleFocus}.html`);
}
window.exportExecutivePortfolioPacket = exportExecutivePortfolioPacket;

function renderClients() {
  const ordered = getOrderedProjects();
  const grid = document.getElementById('clientGrid');
  if (!grid) return;
  grid.innerHTML = ordered.map(({ p, idx }) => {
    const matched = curRoleFocus !== 'all' && (p.tracks || []).includes(curRoleFocus);
    return `
   <div class="card glass reveal show clickable${matched ? ' focus-match' : ''}" role="button" tabindex="0" onclick="openProjectModal(${idx})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProjectModal(${idx})}">
     <span class="glow"></span><i class="fas ${p.icon} icon" aria-hidden="true"></i>
     <div style="display:flex;justify-content:space-between;align-items:center;gap:.4rem;flex-wrap:wrap">
       <div class="client"><i class="fas ${p.icon}"></i>${p.client}</div>
       ${matched ? `<span class="focus-badge"><i class="fas fa-bullseye"></i> ${esc(curRoleFocus.toUpperCase())}</span>` : ''}
     </div>
     <h3>${p.title}</h3><p>${p.desc}</p>
     <div class="tags">${p.hw.map(h => `<span class="tag v">${h}</span>`).join('')}</div>
     <div class="arch-hint"><i class="fas fa-sitemap"></i> ${p.id} · Architecture Report &amp; Signal Flow</div>
   </div>`;
  }).join('');
}

let curArchProj = null;
function splitNodeLbl(txt) {
  const w = String(txt || '').split(/\s+/);
  if (w.length <= 2) return [txt, ''];
  const mid = Math.ceil(w.length / 2);
  return [w.slice(0, mid).join(' '), w.slice(mid).join(' ')];
}
function buildArchSvgMarkup(flow, interactive) {
  const list = flow || [];
  const nodes = list.map((step, idx) => {
    const x = 6 + idx * 152, lines = splitNodeLbl(step);
    const arrow = idx < list.length - 1 ? `<path class="arch-wire" d="M${x + 136} 58 L${x + 150} 58 M${x + 144} 52 L${x + 151} 58 L${x + 144} 64"/>` : '';
    const attrs = interactive
      ? `class="arch-node-g${idx === 0 ? ' active' : ''}" tabindex="0" role="button" aria-label="Stage ${idx + 1}: ${esc(step)}" onclick="selectArchNode(${idx})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectArchNode(${idx})}"`
      : `class="arch-node-g"`;
    return `<g ${attrs}>
      <rect class="arch-node-rect" x="${x}" y="12" width="136" height="90" rx="10"/>
      <rect class="arch-node-bar" x="${x}" y="12" width="136" height="5" rx="3"/>
      <text class="arch-node-step" x="${x + 11}" y="35">STAGE 0${idx + 1}</text>
      <text class="arch-node-lbl" x="${x + 11}" y="57">${esc(lines[0])}${lines[1] ? `<tspan x="${x + 11}" dy="16">${esc(lines[1])}</tspan>` : ''}</text>
    </g>${arrow}`;
  }).join('');
  return `<svg class="arch-svg" viewBox="0 0 760 116" role="img" aria-label="Interactive 5-Stage Signal Flow Diagram">${nodes}</svg>`;
}
function selectArchNode(idx) {
  if (!curArchProj) return;
  const flow = curArchProj.archFlow || [], notes = curArchProj.archNotes || [];
  const safeIdx = Math.max(0, Math.min(flow.length - 1, idx));
  document.querySelectorAll('#paSvgWrap .arch-node-g').forEach((g, k) => g.classList.toggle('active', k === safeIdx));
  document.querySelectorAll('#paStagePills .pa-stage-pill').forEach((b, k) => b.classList.toggle('active', k === safeIdx));
  document.getElementById('paNodeDetailTitle').textContent = `STAGE 0${safeIdx + 1} · ${(flow[safeIdx] || '').toUpperCase()}`;
  document.getElementById('paNodeDetailText').textContent = notes[safeIdx] || curArchProj.highlights || '';
}
window.selectArchNode = selectArchNode;

function openProjectModal(i) {
  const p = clientProjects[i]; if (!p) return;
  curArchProj = p;
  const hwCount = (p.hw || []).length, busCount = (p.protocols || []).length;
  document.getElementById('paRefBadge').textContent = p.id || 'ARCH-BRIEF';
  document.getElementById('paClientBadge').textContent = p.client;
  document.getElementById('paDomainBadge').textContent = p.domain || 'SYSTEM ARCHITECTURE';
  document.getElementById('paTitle').textContent = p.title;
  document.getElementById('paDesc').textContent = p.desc;
  document.getElementById('paMetaClient').textContent = p.client;
  document.getElementById('paMetaDomain').textContent = p.domain || 'Industrial ATE';
  document.getElementById('paMetaRole').textContent = p.role || 'Lead Systems Engineer';
  document.getElementById('paMetaCount').textContent = `${hwCount} HW Nodes · ${busCount} Buses`;
  document.getElementById('paProblem').textContent = p.problem || '';
  document.getElementById('paApproach').textContent = p.approach || '';
  document.getElementById('paResult').textContent = p.result || '';
  const flow = p.archFlow || [];
  const pillsEl = document.getElementById('paStagePills');
  if (pillsEl) {
    pillsEl.innerHTML = flow.map((step, idx) => `<button type="button" class="pa-stage-pill${idx === 0 ? ' active' : ''}" onclick="selectArchNode(${idx})">0${idx + 1} · ${esc(step)}</button>`).join('');
  }
  document.getElementById('paSvgWrap').innerHTML = buildArchSvgMarkup(flow, true);
  selectArchNode(0);
  document.getElementById('paProtocols').innerHTML = (p.protocols || []).map(x => `<span class="tag">${esc(x)}</span>`).join('');
  document.getElementById('paHardware').innerHTML = (p.hw || []).map(x => `<span class="tag v">${esc(x)}</span>`).join('');
  document.getElementById('paHighlights').textContent = p.highlights || '';
  const labLink = document.getElementById('paLabLink'), labLabel = document.getElementById('paLabLabel');
  if (labLink && labLabel) {
    labLink.href = p.labUrl || 'labs.html';
    labLabel.textContent = p.labLabel || 'Launch Matching Live Lab';
  }
  document.getElementById('projectArchModal').classList.add('open');
}
window.openProjectModal = openProjectModal;

function closeProjectModal() {
  document.getElementById('projectArchModal').classList.remove('open');
}
window.closeProjectModal = closeProjectModal;

function buildProjectReportHtml(p) {
  const flow = p.archFlow || [], notes = p.archNotes || [];
  const svgHtml = buildArchSvgMarkup(flow, false);
  const stageRows = flow.map((step, idx) => `<tr>
    <td class="st-num">STAGE 0${idx + 1}</td>
    <td class="st-name">${esc(step)}</td>
    <td>${esc(notes[idx] || '')}</td>
  </tr>`).join('');
  const protoTags = (p.protocols || []).map(x => `<span class="bom-tag bus">${esc(x)}</span>`).join('');
  const hwTags = (p.hw || []).map(x => `<span class="bom-tag hw">${esc(x)}</span>`).join('');
  const liveLabUrl = `https://kiranshivakumar.com/${p.labUrl || 'labs.html'}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.id || 'ARCH')} — ${esc(p.title)} | Architecture Brief</title>
<style>
@page{size:A4 portrait;margin:10mm 11mm}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0f172a;background:#e2e8f0;line-height:1.42;font-size:9.3pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.topbar{position:sticky;top:0;z-index:20;background:#0f172a;color:#f8fafc;padding:10px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid #0284c7}
.topbar-t{font-weight:700;font-size:13px}
.topbar-btns{display:flex;gap:8px}
.tb-btn{padding:6px 13px;border-radius:7px;border:1px solid rgba(148,163,184,.35);background:rgba(255,255,255,.1);color:#fff;font-size:12px;font-weight:600;cursor:pointer;text-decoration:none}
.tb-btn.pri{background:linear-gradient(135deg,#0284c7,#4f46e5);border-color:transparent}
.sheet{width:210mm;min-height:276mm;margin:8mm auto;background:#fff;box-shadow:0 16px 42px -12px rgba(15,23,42,.3);overflow:hidden}
.hdr{background:linear-gradient(135deg,#0f172a,#172554 70%,#1e1b4b);color:#fff;padding:7.5mm 10mm 6mm;border-bottom:3px solid #0284c7;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm}
.hdr-ref{font-family:'JetBrains Mono',Consolas,monospace;font-size:7.5pt;font-weight:700;color:#38bdf8;letter-spacing:.9px;text-transform:uppercase;margin-bottom:1.2mm}
.hdr h1{font-size:17pt;font-weight:700;line-height:1.12;color:#fff}
.hdr-sub{font-size:8.6pt;color:#cbd5e1;margin-top:1.4mm;max-width:130mm}
.hdr-author{text-align:right;font-size:7.6pt;color:#cbd5e1;flex-shrink:0}
.hdr-author b{display:block;color:#fff;font-size:8.6pt}
.meta-strip{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid #cbd5e1;background:#f8fafc}
.meta-cell{padding:2.6mm 3.5mm;border-right:1px solid #cbd5e1}
.meta-cell:last-child{border-right:none}
.meta-cell small{display:block;font-family:'JetBrains Mono',Consolas,monospace;font-size:6.5pt;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.5px}
.meta-cell b{display:block;font-size:8.4pt;color:#0f172a;margin-top:.5mm}
.body{padding:5.5mm 10mm 7mm}
.sec-h{font-size:9pt;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#0f172a;display:flex;align-items:center;gap:2.5mm;margin:4mm 0 2.2mm}
.sec-h:first-child{margin-top:0}
.sec-h::before{content:'';width:3px;height:3.2mm;background:linear-gradient(180deg,#0284c7,#4f46e5)}
.sec-h::after{content:'';flex:1;height:1px;background:#cbd5e1}
.par-row{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-bottom:3mm}
.par-card{border:1px solid #e2e8f0;border-top:2.5px solid #0284c7;border-radius:1.8mm;padding:2.6mm 3mm;background:#f8fafc}
.par-card.p{border-top-color:#e11d48}
.par-card.a{border-top-color:#0284c7}
.par-card.r{border-top-color:#059669}
.par-card h4{font-family:'JetBrains Mono',Consolas,monospace;font-size:7.2pt;text-transform:uppercase;letter-spacing:.5px;margin-bottom:1mm}
.par-card.p h4{color:#be123c}
.par-card.a h4{color:#0369a1}
.par-card.r h4{color:#047857}
.par-card p{font-size:8.2pt;color:#334155;line-height:1.38}
.svg-box{border:1px solid #cbd5e1;border-radius:2mm;padding:2.5mm;background:#f8fafc;margin-bottom:3mm}
.arch-svg{width:100%;height:auto;display:block}
.arch-node-rect{fill:#fff;stroke:#0284c7;stroke-width:1.4}
.arch-node-bar{fill:#0284c7}
.arch-node-step{font-family:'JetBrains Mono',Consolas,monospace;font-size:9.5px;fill:#0369a1;font-weight:700}
.arch-node-lbl{font-family:'Inter',sans-serif;font-size:11px;fill:#0f172a;font-weight:600}
.arch-wire{stroke:#4f46e5;stroke-width:1.8;fill:none}
.stage-tbl{width:100%;border-collapse:collapse;border:1px solid #cbd5e1;margin-bottom:3.5mm;font-size:8pt}
.stage-tbl th{background:#f1f5f9;text-align:left;padding:1.8mm 2.5mm;font-size:7.2pt;text-transform:uppercase;color:#0f172a;border-bottom:1px solid #cbd5e1}
.stage-tbl td{padding:1.7mm 2.5mm;border-bottom:1px solid #e2e8f0;color:#334155;vertical-align:top}
.stage-tbl tr:last-child td{border-bottom:none}
.st-num{width:20mm;font-family:'JetBrains Mono',Consolas,monospace;font-weight:700;color:#0369a1;white-space:nowrap}
.st-name{width:42mm;font-weight:700;color:#0f172a}
.bom-grid{display:grid;grid-template-columns:1fr 1fr;gap:3.2mm;margin-bottom:3.5mm}
.bom-box{border:1px solid #cbd5e1;border-radius:1.8mm;padding:2.6mm 3mm;background:#fff}
.bom-box h5{font-family:'JetBrains Mono',Consolas,monospace;font-size:7pt;color:#4f46e5;text-transform:uppercase;margin-bottom:1.5mm}
.bom-tags{display:flex;flex-wrap:wrap;gap:1.4mm}
.bom-tag{font-size:7.4pt;padding:.7mm 2mm;border-radius:1.2mm;font-weight:600}
.bom-tag.bus{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe}
.bom-tag.hw{background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe}
.hi-box{border:1px solid #a7f3d0;border-left:3px solid #059669;background:#ecfdf5;border-radius:1.8mm;padding:2.6mm 3.2mm}
.hi-box small{display:block;font-family:'JetBrains Mono',Consolas,monospace;font-size:6.8pt;font-weight:700;color:#047857;text-transform:uppercase;margin-bottom:.7mm}
.hi-box p{font-size:8.3pt;color:#064e3b;line-height:1.4}
.doc-foot{margin-top:4mm;padding-top:2.2mm;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-family:'JetBrains Mono',Consolas,monospace;font-size:6.9pt;color:#64748b}
.doc-foot a{color:#0369a1;text-decoration:none;font-weight:600}
@media print{body{background:#fff}.topbar{display:none!important}.sheet{margin:0;box-shadow:none;width:100%;min-height:auto}}
</style>
</head>
<body>
<div class="topbar">
  <div class="topbar-t">${esc(p.id || 'ARCH')} · ${esc(p.title)} — Architecture Case-Study Report</div>
  <div class="topbar-btns">
    <a class="tb-btn" href="${esc(liveLabUrl)}" target="_blank">Open Matching Live Lab</a>
    <button type="button" class="tb-btn pri" onclick="window.print()">Print / Save PDF</button>
    <button type="button" class="tb-btn" onclick="window.close()">Close</button>
  </div>
</div>
<article class="sheet">
  <header class="hdr">
    <div>
      <div class="hdr-ref">Engineering Architecture Brief · ${esc(p.id || 'ARCH')}</div>
      <h1>${esc(p.title)}</h1>
      <div class="hdr-sub">${esc(p.desc)}</div>
    </div>
    <div class="hdr-author">
      <b>Kiran Shivakumar</b>
      <span>Application Engineer · Bengaluru</span><br>
      <span>kiran10299@gmail.com</span><br>
      <span>kiranshivakumar.com</span>
    </div>
  </header>
  <div class="meta-strip">
    <div class="meta-cell"><small>Client / Organization</small><b>${esc(p.client)}</b></div>
    <div class="meta-cell"><small>Engineering Domain</small><b>${esc(p.domain || 'ATE & DAQ')}</b></div>
    <div class="meta-cell"><small>Delivery Role</small><b>${esc(p.role || 'Lead Systems Engineer')}</b></div>
    <div class="meta-cell"><small>Interactive Proof</small><b>${esc((p.labUrl || 'labs.html').replace('.html', ''))}</b></div>
  </div>
  <div class="body">
    <h2 class="sec-h">Executive Summary (Problem · Approach · Result)</h2>
    <div class="par-row">
      <div class="par-card p"><h4>Problem Statement</h4><p>${esc(p.problem || '')}</p></div>
      <div class="par-card a"><h4>Architecture &amp; Approach</h4><p>${esc(p.approach || '')}</p></div>
      <div class="par-card r"><h4>Delivered Outcome</h4><p>${esc(p.result || '')}</p></div>
    </div>
    <h2 class="sec-h">5-Stage System Signal Flow Diagram</h2>
    <div class="svg-box">${svgHtml}</div>
    <h2 class="sec-h">Stage-by-Stage Signal Flow Specification</h2>
    <table class="stage-tbl">
      <thead><tr><th>Stage</th><th>Subsystem Block</th><th>Deterministic Operation &amp; Dataflow</th></tr></thead>
      <tbody>${stageRows}</tbody>
    </table>
    <h2 class="sec-h">Protocols, Hardware &amp; Key Highlights</h2>
    <div class="bom-grid">
      <div class="bom-box"><h5>Protocols &amp; Fieldbuses</h5><div class="bom-tags">${protoTags}</div></div>
      <div class="bom-box"><h5>Hardware &amp; Software Stack</h5><div class="bom-tags">${hwTags}</div></div>
    </div>
    <div class="hi-box">
      <small>Key Architectural Highlight</small>
      <p>${esc(p.highlights || '')}</p>
    </div>
    <div class="doc-foot">
      <span>Prepared by Kiran Shivakumar · LabVIEW ATE, AI Vision &amp; Robotics Portfolio</span>
      <span>Live Lab: <a href="${esc(liveLabUrl)}" target="_blank">${esc(liveLabUrl)}</a></span>
    </div>
  </div>
</article>
</body>
</html>`;
}
window.buildProjectReportHtml = buildProjectReportHtml;

function downloadProjectArchitectureBrief() {
  if (!curArchProj) return;
  const html = buildProjectReportHtml(curArchProj);
  const slug = String(curArchProj.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const fname = `${String(curArchProj.id || 'ARCH').toLowerCase()}-${slug}-architecture-brief.html`;
  if (window.KsReportKit) {
    window.KsReportKit.downloadHtml(html, fname);
    return;
  }
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fname;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
window.downloadProjectArchitectureBrief = downloadProjectArchitectureBrief;

function exportProjectArchitectureReport() {
  if (!curArchProj) return;
  const html = buildProjectReportHtml(curArchProj);
  const w = window.open('', '_blank');
  if (!w) { downloadProjectArchitectureBrief(); return; }
  w.document.open(); w.document.write(html); w.document.close(); w.focus();
}
window.exportProjectArchitectureReport = exportProjectArchitectureReport;

async function sendQuickInquiry(e) {
  e.preventDefault();
  const btn = document.getElementById('qfBtn'), st = document.getElementById('qfStatus');
  const name = document.getElementById('qfName').value.trim(), email = document.getElementById('qfEmail').value.trim(), msg = document.getElementById('qfMsg').value.trim();
  if (!name || !email || !msg) return false;
  btn.disabled = true; st.style.color = '#38bdf8'; st.textContent = 'Sending private message via email gateway…';
  const safeTitle = ('Portfolio Inquiry from ' + name).replace(/[^\x20-\x7E]/g, '').slice(0, 65);
  try {
    const res = await fetch('https://formsubmit.co/ajax/kiran10299@gmail.com', {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message: msg, _subject: safeTitle, _captcha: 'false' })
    });
    if (res && res.ok) {
      try {
        fetch(NTFY_ALERTS_URL, {
          method: 'POST',
          headers: {
            Title: 'New Portfolio Lead: ' + safeTitle.slice(0, 50),
            Priority: 'high',
            Tags: 'briefcase,sparkles'
          },
          body: 'From: ' + name + ' (' + email + ')\n' + msg.slice(0, 260)
        }).catch(() => {});
      } catch (pushErr) {}
      st.style.color = '#34d399';
      st.textContent = 'Message delivered directly to kiran10299@gmail.com + mobile alert sent!';
      document.getElementById('quickContactForm').reset();
    } else {
      throw 0;
    }
  } catch (err) {
    st.style.color = '#fbbf24';
    st.innerHTML = 'Gateway unavailable — please email <a href="mailto:kiran10299@gmail.com" style="color:#38bdf8">kiran10299@gmail.com</a>.';
  }
  btn.disabled = false;
  return false;
}
window.sendQuickInquiry = sendQuickInquiry;

/* ---------------- 60-Second Executive Interviewer Mode ---------------- */
function toggleQuick60Mode(force) {
  const active = typeof force === 'boolean' ? force : !document.body.classList.contains('quick-60s');
  document.body.classList.toggle('quick-60s', active);
  const btn = document.getElementById('quickModeBtn');
  if (btn) {
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.innerHTML = active ? '<i class="fas fa-arrow-left"></i> Full Portfolio' : '<i class="fas fa-bolt"></i> 60s View';
  }
  if (active) window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.toggleQuick60Mode = toggleQuick60Mode;

/* ---------------- 15-Second Guided Recruiter Spotlight Tour (Click-Only) ---------------- */
const TOUR_STEPS = [
  {
    sel: '.flagship-ai-card',
    badge: 'STEP 1 / 3 · LIVE AI IN BROWSER',
    title: 'Real Trained YOLOv5s Wear-Scar Metrology',
    desc: 'Custom best.pt neural weights converted to 13.8 MB ONNX running natively in browser WASM with Richardson–Lucy deconvolution & 96-ray RANSAC matching Python within ±0.003 mm.',
    ctaText: 'Open Live YOLOv5 Lab ↗',
    ctaHref: 'vision.html'
  },
  {
    sel: '#projects',
    badge: 'STEP 2 / 3 · INDUSTRIAL ARCHITECTURES',
    title: 'ISRO, Tata Power, NPCIL & A4 Brief Exporter',
    desc: 'Click any industrial card to inspect its 5-stage Signal Flow Diagram, protocols, hardware BOM, and export a 1-click white-paper A4 Engineering Case-Study Report.',
    ctaText: 'Open ISRO SAC Brief',
    ctaFn: () => { closeRecruiterTour(); openProjectModal(0); }
  },
  {
    sel: '.hero .cta',
    badge: 'STEP 3 / 3 · RESUME & INTERACTIVE PACKET',
    title: 'ATS-Safe 2-Page Resume & Multi-Page Dossier',
    desc: 'Download the freshly redesigned 2-page PDF resume, switch roles (?focus=ate / vision / robotics), or generate an Executive Multi-Page Portfolio Packet.',
    ctaText: 'Generate Executive Packet',
    ctaFn: () => { closeRecruiterTour(); exportExecutivePortfolioPacket(); }
  }
];
let curTourStep = 0;

function clearTourHighlight() {
  document.querySelectorAll('.tour-spotlight').forEach(el => el.classList.remove('tour-spotlight'));
}
function renderTourStep() {
  const card = document.getElementById('recruiterTourCard');
  if (!card) return;
  const st = TOUR_STEPS[curTourStep];
  clearTourHighlight();
  const target = document.querySelector(st.sel);
  if (target) {
    target.classList.add('show', 'tour-spotlight');
    target.closest('section')?.querySelectorAll('.reveal').forEach(el => el.classList.add('show'));
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  document.getElementById('tourBadge').textContent = st.badge;
  document.getElementById('tourTitle').textContent = st.title;
  document.getElementById('tourDesc').textContent = st.desc;
  const act = document.getElementById('tourActionBtn');
  if (act) {
    act.textContent = st.ctaText;
    act.onclick = () => {
      if (st.ctaFn) st.ctaFn();
      else if (st.ctaHref) window.location.href = st.ctaHref;
    };
  }
  const nxt = document.getElementById('tourNextBtn');
  if (nxt) nxt.innerHTML = curTourStep === TOUR_STEPS.length - 1 ? 'Finish <i class="fas fa-check"></i>' : 'Next <i class="fas fa-arrow-right"></i>';
  const prv = document.getElementById('tourPrevBtn');
  if (prv) prv.disabled = curTourStep === 0;
  card.classList.add('open');
}
function startRecruiterTour() {
  if (document.body.classList.contains('quick-60s')) toggleQuick60Mode(false);
  curTourStep = 0;
  renderTourStep();
}
function nextTourStep() {
  if (curTourStep >= TOUR_STEPS.length - 1) { closeRecruiterTour(); return; }
  curTourStep++;
  renderTourStep();
}
function prevTourStep() {
  if (curTourStep <= 0) return;
  curTourStep--;
  renderTourStep();
}
function closeRecruiterTour() {
  clearTourHighlight();
  document.getElementById('recruiterTourCard')?.classList.remove('open');
}
window.startRecruiterTour = startRecruiterTour;
window.nextTourStep = nextTourStep;
window.prevTourStep = prevTourStep;
window.closeRecruiterTour = closeRecruiterTour;

/* ---------------- Multi-Language UI Translation (EN · हिन्दी · ಕನ್ನಡ · தமிழ்) ---------------- */
let currentLang = 'en';
const ORIG_COPY = {
  heroLead: document.getElementById('heroLead')?.innerHTML || '',
  aboutEyebrow: document.getElementById('aboutEyebrow')?.textContent || '',
  aboutTitle: document.getElementById('aboutTitle')?.textContent || '',
  aboutBody: document.getElementById('aboutBody')?.innerHTML || '',
  expTitle: document.getElementById('expTitle')?.textContent || '',
  projTitle: document.getElementById('projTitle')?.textContent || '',
  labsTitle: document.getElementById('labsTitle')?.textContent || '',
  blogTitle: document.getElementById('blogTitle')?.textContent || '',
  skillsTitle: document.getElementById('skillsTitle')?.textContent || '',
  contactTitle: document.getElementById('contactTitle')?.innerHTML || '',
  heroBadge: document.getElementById('heroBadge')?.innerHTML || '',
  ctaWork: document.getElementById('heroCtaWork')?.innerHTML || '',
  ctaLabs: document.getElementById('heroCtaLabs')?.innerHTML || ''
};
const SITE_I18N = {
  hi: {
    heroBadge: '<i class="fas fa-location-dot"></i> बेंगलुरु, भारत',
    heroLead: 'एप्लिकेशन इंजीनियर — एयरोस्पेस, न्यूक्लियर, पावर और स्पेस क्लाइंट्स के लिए <strong>LabVIEW टेस्ट और मेज़रमेंट सिस्टम</strong>, साथ ही <strong>Python, ROS और कंप्यूटर विज़न</strong> पाइपलाइन का निर्माण।',
    ctaWork: '<i class="fas fa-rocket"></i> मेरे प्रोजेक्ट्स देखें',
    ctaLabs: '<i class="fas fa-flask"></i> 14 लाइव लैब्स &rarr;',
    aboutEyebrow: '// परिचय',
    aboutTitle: 'हार्डवेयर सिग्नल से इंटेलिजेंट सॉफ्टवेयर तक',
    aboutBody: '<p>मैं <strong>मेक्ट्रॉनिक्स इंजीनियर</strong> हूँ जिसके पास LabVIEW-आधारित ऑटोमेटेड टेस्ट सिस्टम बनाने का <strong><span class="yrs">5+</span> वर्षों का अनुभव</strong> है — जिनमें <strong>ISRO (SAC), NPCIL, Tata Power और LG India</strong> के प्रोजेक्ट्स शामिल हैं।</p><p><strong>Ducom Aerospace</strong> में मैं ट्रिबोलॉजी टेस्ट एवं मेज़रमेंट सॉफ्टवेयर (फोर्स, तापमान, ह्यूमिडिटी, वाइब्रेशन और AE सेंसर), मानव ट्रैकिंग कंप्यूटर विज़न पाइपलाइन और ROS आधारित रोबोटिक SLAM मैपिंग पर काम करता हूँ।</p>',
    expTitle: 'कार्य अनुभव',
    projTitle: 'इंडस्ट्रियल प्रोजेक्ट्स',
    labsTitle: 'प्रमुख इंटरैक्टिव लैब्स',
    blogTitle: 'इंजीनियरिंग ब्लॉग एवं केस स्टडीज़',
    skillsTitle: 'कौशल एवं तकनीकें',
    contactTitle: 'आइए साथ मिलकर कुछ <span class="grad">शानदार बनाएं</span>'
  },
  kn: {
    heroBadge: '<i class="fas fa-location-dot"></i> ಬೆಂಗಳೂರು, ಭಾರತ',
    heroLead: 'ಏರೋಸ್ಪೇಸ್, ಪರಮಾಣು, ವಿದ್ಯುತ್ ಮತ್ತು ಬಾಹ್ಯಾಕಾಶ ಕ್ಷೇತ್ರಗಳಿಗಾಗಿ <strong>LabVIEW ಟೆಸ್ಟ್ ಮತ್ತು ಮೆಜರ್‌ಮೆಂಟ್ ವ್ಯವಸ್ಥೆಗಳು</strong> ಹಾಗೂ <strong>Python, ROS ಮತ್ತು ಕಂಪ್ಯೂಟರ್ ವಿಷನ್</strong> ಅಭಿವೃದ್ಧಿಪಡಿಸುವ ಅಪ್ಲಿಕೇಶನ್ ಎಂಜಿನಿಯರ್.',
    ctaWork: '<i class="fas fa-rocket"></i> ನನ್ನ ಕೆಲಸ ನೋಡಿ',
    ctaLabs: '<i class="fas fa-flask"></i> 14 ಲೈವ್ ಲ್ಯಾಬ್‌ಗಳು &rarr;',
    aboutEyebrow: '// ಪರಿಚಯ',
    aboutTitle: 'ಹಾರ್ಡ್‌ವೇರ್ ಸಿಗ್ನಲ್‌ಗಳಿಂದ ಬುದ್ಧಿವಂತ ಸಾಫ್ಟ್‌ವೇರ್‌ವರೆಗೆ',
    aboutBody: '<p>ನಾನು <strong>ಮೆಕಾಟ್ರಾನಿಕ್ಸ್ ಎಂಜಿನಿಯರ್</strong> ಆಗಿದ್ದು, <strong>ISRO (SAC), NPCIL, Tata Power ಮತ್ತು LG India</strong> ಮುಂತಾದ ಸಂಸ್ಥೆಗಳಿಗೆ LabVIEW ಆಧಾರಿತ ಸ್ವಯಂಚಾಲಿತ ಪರೀಕ್ಷಾ ವ್ಯವಸ್ಥೆಗಳನ್ನು ನಿರ್ಮಿಸುವಲ್ಲಿ <strong><span class="yrs">5+</span> ವರ್ಷಗಳ ಅನುಭವ</strong> ಹೊಂದಿದ್ದೇನೆ.</p><p><strong>Ducom Aerospace</strong> ನಲ್ಲಿ ಟ್ರೈಬಾಲಜಿ ಪರೀಕ್ಷಾ ಸಾಫ್ಟ್‌ವೇರ್, ಮಾನವ ಚಲನೆ ಪತ್ತೆಹಚ್ಚುವ ಕಂಪ್ಯೂಟರ್ ವಿಷನ್ ಪೈಪ್‌ಲೈನ್‌ಗಳು ಮತ್ತು ROS ಆಧಾರಿತ ರೋಬೋಟ್ SLAM ಮ್ಯಾಪಿಂಗ್ ಮೇಲೆ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ.</p>',
    expTitle: 'ಕೆಲಸದ ಅನುಭವ',
    projTitle: 'ಕೈಗಾರಿಕಾ ಯೋಜನೆಗಳು',
    labsTitle: 'ಪ್ರಮುಖ ಇಂಟರಾಕ್ಟಿವ್ ಲ್ಯಾಬ್‌ಗಳು',
    blogTitle: 'ಎಂಜಿನಿಯರಿಂಗ್ ಬ್ಲಾಗ್ ಮತ್ತು ಕೇಸ್ ಸ್ಟಡೀಸ್',
    skillsTitle: 'ಕೌಶಲ್ಯಗಳು ಮತ್ತು ತಂತ್ರಜ್ಞಾನಗಳು',
    contactTitle: 'ಒಟ್ಟಾಗಿ ಹೊಸದನ್ನು <span class="grad">ನಿರ್ಮಿಸೋಣ</span>'
  },
  ta: {
    heroBadge: '<i class="fas fa-location-dot"></i> பெங்களூரு, இந்தியா',
    heroLead: 'விண்வெளி, அணுசக்தி, மின் மற்றும் விண்வெளி ஆய்வுத் துறைகளுக்கான <strong>LabVIEW சோதனை மற்றும் அளவீட்டு அமைப்புகளையும்</strong>, <strong>Python, ROS மற்றும் கணினி பார்வை</strong> தீர்வுகளையும் உருவாக்கும் அப்ளிகேஷன் பொறியாளர்.',
    ctaWork: '<i class="fas fa-rocket"></i> என் திட்டங்களைப் பார்க்க',
    ctaLabs: '<i class="fas fa-flask"></i> 14 நேரடி ஆய்வகங்கள் &rarr;',
    aboutEyebrow: '// என்னைப் பற்றி',
    aboutTitle: 'வன்பொருள் சிக்னல்களிலிருந்து நுண்ணறிவு மென்பொருள் வரை',
    aboutBody: '<p><strong>ISRO (SAC), NPCIL, Tata Power மற்றும் LG India</strong> போன்ற நிறுவனங்களுக்காக LabVIEW அடிப்படையிலான தானியங்கி சோதனை அமைப்புகளை உருவாக்குவதில் <strong><span class="yrs">5+</span> ஆண்டுகள் அனுபவம்</strong> கொண்ட <strong>மெக்கட்ரானிக்ஸ் பொறியாளர்</strong>.</p><p><strong>Ducom Aerospace</strong> நிறுவனத்தில் விசை, வெப்பநிலை, ஈரப்பதம், அதிர்வு மற்றும் AE சென்சார்களுக்கான டிரைபாலஜி மென்பொருள், YOLO/DeepSORT மனித கண்காணிப்பு மற்றும் ROS SLAM ரோபோடிக்ஸ் ஆகியவற்றில் பணியாற்றுகிறேன்.</p>',
    expTitle: 'பணி அனுபவம்',
    projTitle: 'தொழில்துறை திட்டங்கள்',
    labsTitle: 'சிறப்பு நேரடி ஆய்வகங்கள்',
    blogTitle: 'பொறியியல் கட்டுரைகள் &amp; ஆய்வுகள்',
    skillsTitle: 'திறன்கள் மற்றும் தொழில்நுட்பங்கள்',
    contactTitle: 'ஒன்றிணைந்து <span class="grad">சிறப்பானதை உருவாக்குவோம்</span>'
  }
};
function setSiteLang(lang) {
  currentLang = lang || 'en';
  try { localStorage.setItem('ks_site_lang', currentLang); } catch (e) {}
  document.documentElement.setAttribute('lang', currentLang);
  document.querySelectorAll('#langSwitcher .lang-btn, #videoLangBar .video-lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === currentLang));
  if (typeof window.applyVideoLanguage === 'function') window.applyVideoLanguage(currentLang);
  if (currentLang === 'en') {
    document.getElementById('heroBadge').innerHTML = ORIG_COPY.heroBadge;
    document.getElementById('heroLead').innerHTML = ORIG_COPY.heroLead;
    document.getElementById('heroCtaWork').innerHTML = ORIG_COPY.ctaWork;
    document.getElementById('heroCtaLabs').innerHTML = ORIG_COPY.ctaLabs;
    document.getElementById('aboutEyebrow').textContent = ORIG_COPY.aboutEyebrow;
    document.getElementById('aboutTitle').textContent = ORIG_COPY.aboutTitle;
    document.getElementById('aboutBody').innerHTML = ORIG_COPY.aboutBody;
    document.getElementById('expTitle').textContent = ORIG_COPY.expTitle;
    document.getElementById('projTitle').textContent = ORIG_COPY.projTitle;
    document.getElementById('labsTitle').textContent = ORIG_COPY.labsTitle;
    document.getElementById('blogTitle').textContent = ORIG_COPY.blogTitle;
    document.getElementById('skillsTitle').textContent = ORIG_COPY.skillsTitle;
    document.getElementById('contactTitle').innerHTML = ORIG_COPY.contactTitle;
    setAudienceMode('engineer');
    return;
  }
  const d = SITE_I18N[currentLang]; if (!d) return;
  document.getElementById('heroBadge').innerHTML = d.heroBadge;
  document.getElementById('heroLead').innerHTML = d.heroLead;
  document.getElementById('heroCtaWork').innerHTML = d.ctaWork;
  document.getElementById('heroCtaLabs').innerHTML = d.ctaLabs;
  document.getElementById('aboutEyebrow').textContent = d.aboutEyebrow;
  document.getElementById('aboutTitle').textContent = d.aboutTitle;
  document.getElementById('aboutBody').innerHTML = d.aboutBody;
  document.getElementById('expTitle').textContent = d.expTitle;
  document.getElementById('projTitle').textContent = d.projTitle;
  document.getElementById('labsTitle').textContent = d.labsTitle;
  document.getElementById('blogTitle').textContent = d.blogTitle;
  document.getElementById('skillsTitle').textContent = d.skillsTitle;
  document.getElementById('contactTitle').innerHTML = d.contactTitle;
}
window.setSiteLang = setSiteLang;

/* ---------------- Ctrl+K Command Palette & Stack Matcher ---------------- */
const CMD_ITEMS = [
  { kind: 'Flagship AI', title: '🔬 Live YOLOv5 Wear-Scar AI Inspector (Real best.pt ONNX + 96-Ray RANSAC)', sub: 'Runs trained best.pt in browser WASM · Richardson-Lucy deconvolution · Batch folder/webcam QA', href: 'vision.html' },
  { kind: 'Packet', title: '📑 Export Multi-Page Executive Portfolio Packet (A4 PDF)', sub: 'Combines verified benchmarks + top 4 Signal-Flow Architecture Briefs tailored to active track', action: () => { closeCmdPalette(); exportExecutivePortfolioPacket(); } },
  ...clientProjects.map((p, idx) => ({ kind: 'Project', title: `${p.client} — ${p.title}`, sub: `${p.domain} · ${p.hw.concat(p.protocols || []).join(', ')}`, action: () => { closeCmdPalette(); openProjectModal(idx); } })),
  { kind: 'Tools', title: '🧮 Offline Bench Calculators & Cheat-Sheet', sub: '4-20 mA scaling, PT100 IEC 60751 & Type-K, RF dBm/Vrms, Modbus CRC-16, Nyquist FFT', href: 'tools.html' },
  { kind: 'Executive', title: '⚡ Toggle 60-Second Interviewer Executive View', sub: 'Collapse portfolio into one crisp summary screen with Problem -> Approach -> Result proof cards', action: () => { closeCmdPalette(); toggleQuick60Mode(); } },
  { kind: 'Tour', title: '🧭 Start 15-Second Guided Recruiter Spotlight Tour', sub: 'Walks through Live YOLOv5 AI, ISRO Architecture Report, and Executive Portfolio Packet', action: () => { closeCmdPalette(); startRecruiterTour(); } },
  { kind: 'Story', title: '🧭 About Kiran — Engineering Journey, Now & Interactive Debug Story', sub: 'Oxford Bengaluru -> Access Automation -> Ducom Aerospace + 4-step hardware fault walkthrough', href: 'about.html' },
  { kind: 'Hub', title: 'Interactive Labs & Crew Arcade Hub (All 15 Labs + Daily Puzzle)', sub: 'Grand Line Quest, 15 Workbenches, 6-Crew Companion, Daily Challenge, Arcade Leaderboard & Poster', href: 'labs.html' },
  { kind: 'Live Lab', title: 'LabVIEW Diff Studio v7 — Binary .vi Diff, SVG Flowcharts & VI Analyzer', sub: 'Zero-license 2-VI browser diff & grep, 47s walkthrough video, SVG reports & NI LVCompare bridge', href: 'labview-diff.html' },
  { kind: 'Live Lab', title: 'Debug My Broken ATE Bench — 4-Level Fault-Finding Game', sub: 'Diagnose 5 kV FX5U PLC trips, 19x GM10 Modbus stalls, Keysight SCPI -113 & YOLOv5 oil-bulge QA', href: 'bench-debug.html' },
  { kind: 'Live Lab', title: '19-Inch 6U ATE Rack Configurator & Bus Builder', sub: 'Snap PNA-X, FX5U PLC, GM10, cDAQ & Vision modules to auto-generate SVG bus topology & .txt spec', href: 'rack-builder.html' },
  { kind: 'Live Lab', title: 'Split-Screen Virtual HIL Rack — Dataflow ↔ SLAM ↔ OmniComm + 5-Step Walkthrough', sub: '3 docked simulators sharing live BroadcastChannel SCPI frames + guided system design tour', href: 'hil-rack.html' },
  { kind: 'Live Lab', title: 'Dataflow Playground — LabVIEW Structures & DSP', sub: 'While/For/Case/Event/Sequence, Shift Registers, Formula Node, Live Mic/Serial DAQ, HIL Bus', href: 'dataflow.html' },
  { kind: 'Live Lab', title: 'PID Thermal Control Loop (Ctrl+E Front Panel)', sub: 'Closed-loop PID + anti-windup + 1st-order plant + dual BD/FP sync', href: 'dataflow.html?preset=pid_loop&view=fp' },
  { kind: 'Live Lab', title: '3-Mission Broken ATE Debug Challenge Lab', sub: 'Diagnose PID oscillation, 60 Hz hum interference & 4-20 mA formula fault + Certificate', href: 'dataflow.html?mode=challenge' },
  { kind: 'Live Lab', title: 'OmniComm Studio — Universal Protocol & HIL Console', sub: 'SCPI/VISA, RS-232/485, Modbus RTU/TCP, CAN Bus 2.0, USB Cam & Browser HIL Bus', href: 'omnicomm.html' },
  { kind: 'Live Lab', title: '2D LiDAR & Occupancy Grid SLAM Sandbox', sub: '360° LiDAR raycaster, Bayesian log-odds SLAM, frontier auto-explore & inflated A*', href: 'slam.html' },
  { kind: 'Live Lab', title: 'Live YOLOv5 Wear-Scar AI Inspector — Optical Metrology + RANSAC', sub: 'Trained best.pt ONNX WASM inference, R-L Deconv, 96-Ray RANSAC, scar_gain mm & batch folder QA', href: 'vision.html' },
  { kind: 'Live Lab', title: 'Smart Posture & Drowsiness AI Monitor', sub: 'EAR/MAR fatigue biometrics, solvePnP 3D head pose, cervical spine load & opt-in MediaPipe cam', href: 'posture.html' },
  { kind: 'Live Lab', title: 'AI Hand Gesture PC Controller & Virtual OS Sandbox', sub: '21-landmark hand kinematics, yellow-zone air scroll, pinch click, EMA smoother & SLAM HIL bridge', href: 'gesture.html' },
  { kind: 'Live Lab', title: 'AI Trajectory & Speed-Trap Radar Lab', sub: 'Euclidean centroid tracker, draggable Gate A/B (km/h), trajectory trails, JET heatmap & Thousand Sunny', href: 'speed-trap.html' },
  { kind: 'Live Lab', title: 'OpenATE-Engine Production Test Sequencer', sub: '8-step PDU DC-DC qualification executive, editable limits, Lab Gremlin injector & A4/HTML/CSV export', href: 'openate.html' },
  { kind: 'Live Lab', title: 'EdgeVibe-Pro Vibration & Live Mic FFT Lab', sub: '512-pt Radix-2 FFT, Waterfall spectrogram, BPFO bearing faults, Modbus 40001-40008 & A4 Audit export', href: 'edgevibe.html' },
  { kind: 'Live Lab', title: 'FX5U PLC Ladder Logic & 5 kV Interlock Lab', sub: 'Live 5-rung safety circuit, TON precharge timer, 5 kV HV Chamber Twin & A4 Cert export', href: 'plc-ladder.html' },
  { kind: 'Live Lab', title: 'NI .tdms & Big-CSV Zero-Backend Oscilloscope', sub: 'Binary TDSm & CSV parser, LTTB downsampling, Delta-t/y cursors & Radix-2 FFT overlay', href: 'tdms-plotter.html' },
  { kind: 'Live Lab', title: '19-Inch ATE Hardware Rack Tour', sub: 'Clickable 6-unit EIA-310 chassis (PNA-X, OpenATE, FX5U 5 kV PLC, GM10, Vision & SLAM Bay)', href: 'rack-tour.html' },
  { kind: 'Live Lab', title: 'Dost.ai — Visual Personal Assistant & EngiLab', sub: 'Visual AI, live multi-engine search, oscilloscope plotter & 4-20mA calculators', href: 'dost-ai.html' },
  { kind: 'Arcade / CLI', title: 'Daily Engineering Puzzle, Drop-Down CLI & Luffy Mini-Arcade', sub: 'Solve daily bench puzzles, run scpi/modbus shell (`), and compete on the Arcade Leaderboard', href: 'labs.html#arcade' },
  { kind: 'Theme / Quest', title: '☁️ Toggle Secret Gear 5 Gold/Cloud Theme', sub: 'Unlocks via 3/3 Grand Line Quest, Meat Meter 100%, Konami Code or theme gear5 in Labs CLI', action: () => { closeCmdPalette(); if (window.toggleGear5Theme) window.toggleGear5Theme(); } },
  { kind: 'Blog', title: 'Engineering Blog & Case Studies Directory', sub: 'All technical case studies with pipeline diagrams and companion browser labs', href: 'blog.html' },
  { kind: 'Blog', title: 'Building a LabVIEW Dataflow Engine in Vanilla JS', sub: 'Kahn topological sort, Shift Registers, PID anti-windup & 60 fps Front Panel', href: 'blog-labview-dataflow-browser.html' },
  { kind: 'Blog', title: 'Designing a Hardware Abstraction Layer (HAL) for Mixed-Vendor ATE', sub: 'Decoupling Keysight, Yokogawa, HIOKI, Modbus PLCs & simulated CI drivers', href: 'blog-hal-mixed-vendor-ate.html' },
  { kind: 'Blog', title: 'Wear Scar Detection with YOLO, Python & LabVIEW', sub: 'Ducom tribology automated optical measurement replacing manual microscopy', href: 'blog-wear-scar-yolo-labview.html' },
  { kind: 'Resume', title: 'Executive 2-Page Engineering Resume', sub: 'ATS-clean A4 view with core competency matrix, client projects & live tool QR', href: 'resume.html' }
];
function switchCmdTab(tab) {
  ['search', 'jd', 'crisis'].forEach(k => {
    const cap = k === 'search' ? 'Search' : k === 'jd' ? 'Jd' : 'Crisis';
    document.getElementById('cpBtn' + cap)?.classList.toggle('active', tab === k);
    const pane = document.getElementById('cpTab' + cap);
    if (pane) pane.style.display = tab === k ? 'block' : 'none';
  });
  if (tab === 'crisis') renderCrisisCards();
}
function openCmdPalette(tab = 'search') {
  document.getElementById('cmdPaletteModal')?.classList.add('open');
  switchCmdTab(tab);
  if (tab === 'search') { renderCmdSearch(); setTimeout(() => document.getElementById('cpSearchInput')?.focus(), 60); }
  else if (tab === 'jd') setTimeout(() => document.getElementById('jdInput')?.focus(), 60);
}
function closeCmdPalette() { document.getElementById('cmdPaletteModal')?.classList.remove('open'); }
function renderCmdSearch() {
  const q = (document.getElementById('cpSearchInput')?.value || '').toLowerCase().trim();
  const terms = q.split(/\s+/).filter(Boolean);
  const hits = CMD_ITEMS.filter(it => !terms.length || terms.every(t => (it.kind + ' ' + it.title + ' ' + it.sub).toLowerCase().includes(t)));
  const box = document.getElementById('cpSearchResults');
  if (!hits.length) { box.innerHTML = '<div style="padding:1rem;color:var(--muted);font-family:JetBrains Mono;font-size:.8rem">No matches — try "Modbus", "PNA-X", "SLAM", "DQMH", "60s", or switch to the Stack Matcher tab!</div>'; return; }
  box.innerHTML = hits.map((it, ix) => it.href
    ? `<a href="${it.href}" class="cp-item" onclick="closeCmdPalette()"><div><b>${esc(it.title)}</b><small>${esc(it.sub)}</small></div><span class="tag">${esc(it.kind)} ↗</span></a>`
    : `<div class="cp-item" data-cp="${ix}"><div><b>${esc(it.title)}</b><small>${esc(it.sub)}</small></div><span class="tag v">${esc(it.kind)} →</span></div>`
  ).join('');
  box.querySelectorAll('[data-cp]').forEach(el => el.addEventListener('click', () => hits[+el.dataset.cp].action()));
}
window.switchCmdTab = switchCmdTab;
window.openCmdPalette = openCmdPalette;
window.closeCmdPalette = closeCmdPalette;
window.renderCmdSearch = renderCmdSearch;

const JD_MATRIX = [
  { skill: 'LabVIEW & Architectures (QMH / DQMH / JKI)', keys: ['labview', 'qmh', 'dqmh', 'jki', 'state machine', 'queued message', 'g language'], proof: '5+ yrs production LabVIEW across 9 client ATE/DAQ systems (ISRO, NPCIL, Tata Power, Ducom).', link: 'dataflow.html', linkLbl: 'Launch Dataflow Engine' },
  { skill: 'SCPI / VISA / GPIB / Mixed-Vendor HAL', keys: ['scpi', 'visa', 'pyvisa', 'gpib', 'keysight', 'yokogawa', 'hioki', 'anritsu', 'exfo', 'hal', 'hardware abstraction', 'pna-x'], proof: 'Integrated PNA-X, MXG, WT500, GM10 (19 nodes), PW3335, DSO-X 2012A & OTDRs via modular HAL.', link: 'blog-hal-mixed-vendor-ate.html', linkLbl: 'Read HAL Guide', projIdx: 0 },
  { skill: 'Automated Test Equipment (ATE) & 4–20 mA', keys: ['ate', 'automated test', 'test executive', 'test sequence', '4-20', '4–20', 'limit check', 'parametric'], proof: 'Built OpenATE-Engine + Transformer, Frequency Response & ConnectOTDR production test benches.', link: 'dataflow.html?mode=challenge', linkLbl: 'Try ATE Debug Lab', projIdx: 2 },
  { skill: 'Industrial Fieldbus (Modbus RTU/TCP, RS-485, RS-232, CAN)', keys: ['modbus', 'rs485', 'rs-485', 'rs232', 'rs-232', 'can bus', 'canbus', 'serial', 'uart', 'tcp/ip', 'udp', 'fieldbus', 'scada'], proof: 'Delivered NPCIL ADAM-4050/4060 RS-485 & GACL 19× GM10 TCP/IP SCADA + OmniComm Studio.', link: 'omnicomm.html', linkLbl: 'Open OmniComm Studio', projIdx: 1 },
  { skill: 'PLC Interlocks & Industrial DAQ', keys: ['plc', 'fx5u', 'mitsubishi', 'adam', 'interlock', 'daq', 'data acquisition', 'sensor'], proof: 'Integrated Mitsubishi FX5U PLCs & Advantech ADAM modules for Tata Power & LG India safety interlocks.', link: 'plc-ladder.html', linkLbl: 'Launch PLC Ladder Lab', projIdx: 2 },
  { skill: 'Python Automation & Desktop UI (PyQt5)', keys: ['python', 'pyqt', 'pyqt5', 'desktop', 'ctypes', 'ipc', 'scripting'], proof: 'Built OpenATE-Engine, EdgeVibe-Pro, Ducom PyQt5 camera daemons & Straw-Hat Reminders.', link: 'omnicomm.html', linkLbl: 'Inspect Python SDK', projIdx: 7 },
  { skill: 'Computer Vision & Optical Metrology (OpenCV, YOLOv5 ONNX)', keys: ['opencv', 'yolo', 'yolov5', 'yolov8', 'onnx', 'ransac', 'deconvolution', 'lab-iq', 'scar', 'deepsort', 'computer vision', 'vision', 'wear scar', 'metrology', 'camera', 'centroid', 'speed estimation', 'trajectory', 'heatmap'], proof: 'Deployed production YOLOv5s (best.pt) + R-L deconvolution + 96-ray RANSAC wear-scar pipeline (live ONNX in browser!), plus DeepSORT & centroid speed-trap tracking.', link: 'vision.html', linkLbl: 'Launch Live YOLOv5 AI', projIdx: 7 },
  { skill: 'MediaPipe Biometrics & Gesture HCI (FaceMesh, Hand Landmarks)', keys: ['mediapipe', 'facemesh', 'hand tracking', 'gesture', 'posture', 'drowsiness', 'ear', 'head pose', 'ergonomics', 'pyautogui'], proof: 'Built real-time EAR/MAR drowsiness monitor with solvePnP 3D head pose & 21-landmark AI Hand Gesture OS controller.', link: 'posture.html', linkLbl: 'Try Posture & Gesture Labs', projIdx: 7 },
  { skill: 'Autonomous Robotics (ROS, SLAM, LiDAR, Gazebo, RViz)', keys: ['ros', 'slam', 'lidar', 'gazebo', 'rviz', 'navigation', 'path planning', 'a*', 'robotics'], proof: 'Built ROS land-robot SLAM mapping/video stack + live browser 2D LiDAR & Occupancy Grid SLAM.', link: 'slam.html', linkLbl: 'Launch 2D LiDAR SLAM', projIdx: 8 },
  { skill: 'Multi-Device Edge AI, Kotlin Android & Cloudflare Workers', keys: ['android', 'kotlin', 'cloudflare', 'worker', 'kv', 'llm', 'groq', 'gemini', 'assistant', 'voice', 'spotify', 'edge', 'pwa', 'sse'], proof: 'Engineered Dost.ai OS v1.5: Native Kotlin Digital Assistant APK + Windows Python daemon + SHA-256 Fleet Bus + Cloudflare KV Sync & Spotify Connect.', link: 'dost-ai.html', linkLbl: 'Launch Dost.ai OS' },
  { skill: 'Signal Processing, Vibration FFT & Closed-Loop PID', keys: ['fft', 'dsp', 'vibration', 'signal processing', 'pid', 'control loop', 'filtering', 'kurtosis'], proof: 'Implemented 1 kS/s FFT spectrum analyzers, EdgeVibe-Pro predictive DSP & closed-loop PID controller.', link: 'dataflow.html?preset=pid_loop&view=fp', linkLbl: 'Try Live PID Loop' }
];
const SAMPLE_JDS = {
  ate: 'LabVIEW Test Automation Engineer with 4+ years building ATE systems: LabVIEW (DQMH / QMH / State Machines), SCPI, VISA, GPIB, Keysight oscilloscopes/PNA-X, Python scripting, modular Hardware Abstraction Layer (HAL), and automated test reporting.',
  robotics: 'Robotics & Computer Vision Engineer experienced with Python, OpenCV, YOLOv5/v8 detection, ROS, Gazebo, RViz, 2D LiDAR SLAM mapping, sensor fusion, and real-time optical inspection.',
  plc: 'Industrial Automation & DAQ Engineer: Modbus RTU/TCP, RS-485, RS-232 serial protocols, Mitsubishi FX5U PLC interfacing, Advantech ADAM modules, high-speed vibration FFT DSP, and PID closed-loop control.',
  edgeai: 'Applied AI & Systems Engineer: LLM integration (Groq/Gemini), Cloudflare Workers & KV storage, Kotlin Android voice assistant APIs, Python background daemons, REST/SSE multi-device sync, and OpenCV vision.'
};
function fillSampleJd(k) { document.getElementById('jdInput').value = SAMPLE_JDS[k] || ''; analyzeJdMatch(); }
function analyzeJdMatch() {
  const txt = (document.getElementById('jdInput')?.value || '').toLowerCase().trim();
  const out = document.getElementById('jdMatchResults'), sc = document.getElementById('jdScoreOut');
  if (!txt) { sc.textContent = 'Paste a stack spec first'; out.innerHTML = ''; return; }
  const hits = JD_MATRIX.filter(m => m.keys.some(k => txt.includes(k)));
  const pct = Math.min(100, hits.length ? Math.max(78, Math.min(100, 55 + hits.length * 8)) : 0);
  sc.textContent = hits.length ? `Verified Capability Overlap: ${pct}% (${hits.length} core pillars matched)` : '0 keyword hits — try including LabVIEW, Python, ATE, Modbus, Vision, or ROS';
  if (hits.length && typeof trackPortfolioEvent === 'function') {
    trackPortfolioEvent('JD Proof Matcher Run', `${pct}% overlap (${hits.length} pillars)`, true);
  }
  out.innerHTML = hits.map(m => `<div class="jd-match-card">
    <div style="font-family:'Space Grotesk';font-weight:700;font-size:.92rem;color:#34d399;margin-bottom:.3rem"><i class="fas fa-check-circle"></i> ${esc(m.skill)}</div>
    <p style="font-size:.82rem;color:#cbd5e1;line-height:1.45;margin-bottom:.55rem">${esc(m.proof)}</p>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap">
      <a href="${m.link}" class="btn btn-primary" style="padding:.28rem .65rem;font-size:.74rem" onclick="closeCmdPalette()">${esc(m.linkLbl)} ↗</a>
      ${m.projIdx !== undefined ? `<button type="button" class="btn btn-ghost" style="padding:.26rem .62rem;font-size:.74rem" onclick="closeCmdPalette();openProjectModal(${m.projIdx})">Architecture</button>` : ''}
    </div>
  </div>`).join('');
}
async function copyJdBrief() {
  const txt = (document.getElementById('jdInput')?.value || '').toLowerCase().trim();
  const hits = JD_MATRIX.filter(m => m.keys.some(k => txt.includes(k)));
  const summary = `Kiran Shivakumar — Engineering Proof Summary (kiranshivakumar.com)\n` +
    hits.map(h => `• ${h.skill}: ${h.proof} [Live: https://kiranshivakumar.com/${h.link}]`).join('\n');
  try { await navigator.clipboard.writeText(summary); document.getElementById('jdScoreOut').textContent = 'Copied Proof Brief to clipboard!'; }
  catch { document.getElementById('jdScoreOut').textContent = 'Select text to copy (clipboard restricted).'; }
}
window.fillSampleJd = fillSampleJd;
window.analyzeJdMatch = analyzeJdMatch;
window.copyJdBrief = copyJdBrief;
window.generateAiJdPitch = async function() {
  const txt = (document.getElementById('jdInput')?.value || '').trim();
  const box = document.getElementById('jdAiPitchOut');
  const btn = document.getElementById('jdAiPitchBtn');
  if (!txt) {
    document.getElementById('jdScoreOut').textContent = 'Paste a JD or click a Sample Spec first';
    return;
  }
  if (!document.getElementById('jdMatchResults')?.innerHTML.trim()) analyzeJdMatch();
  const hits = JD_MATRIX.filter(m => m.keys.some(k => txt.toLowerCase().includes(k))).map(h => h.skill);
  if (box) { box.style.display = 'block'; box.innerHTML = '⏳ Synthesizing tailored candidate pitch via live Dost.ai Cloudflare Worker...'; }
  if (btn) btn.disabled = true;
  try {
    const prompt = `In 3 concise, high-impact recruiter sentences, explain why Kiran Shivakumar (5+ yrs Application Engineer: LabVIEW ATE for ISRO SAC, Tata Power 5kV FX5U, NPCIL RS-485, GACL 19x GM10, Ducom YOLOv5s ONNX + 96-ray RANSAC, ROS SLAM, and Dost.ai Kotlin/Cloudflare OS) is an ideal match for this JD. Matched pillars: ${hits.join(', ') || 'General Automation'}. JD excerpt: ${txt.slice(0, 650)}`;
    const r = await fetch('https://dost-ai-proxy.kiran10299.workers.dev', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: prompt, history: [] })
    });
    const d = await r.json();
    if (!r.ok || !d?.reply_markdown) throw new Error(d?.error || `HTTP ${r.status}`);
    if (box) {
      box.innerHTML = `<div style="font-family:'JetBrains Mono';font-size:.72rem;color:#38bdf8;margin-bottom:.35rem">✨ AI FIT SUMMARY (${esc(d.engine_used || 'Cloudflare Worker')})</div><div>${esc(d.reply_markdown).replace(/\n+/g, '<br/>')}</div>`;
    }
  } catch (e) {
    if (box) box.innerHTML = `Could not reach live AI worker (${esc(e.message)}). All ${hits.length} deterministic proof cards below are verified offline!`;
  } finally {
    if (btn) btn.disabled = false;
  }
};

/* ---------------- Audience Translator (Engineer · Plain English · Straw-Hat) ---------------- */
const BASE_HERO_HTML = document.getElementById('heroLead')?.innerHTML || '';
const BASE_ABOUT_TITLE = document.getElementById('aboutTitle')?.textContent || '';
const BASE_ABOUT_HTML = document.getElementById('aboutBody')?.innerHTML || '';
function setAudienceMode(mode) {
  document.querySelectorAll('#modeTranslator .mode-opt').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  const badge = document.getElementById('heroBadge'), lead = document.getElementById('heroLead');
  const aTitle = document.getElementById('aboutTitle'), aBody = document.getElementById('aboutBody');
  const core = document.querySelector('.orbit .core .grad'), banner = document.getElementById('pirateBanner');
  if (banner) banner.classList.toggle('open', mode === 'pirate');
  if (core) core.textContent = mode === 'pirate' ? '🏴‍☠️' : 'KS';
  if (mode === 'engineer') {
    if (currentLang !== 'en' && SITE_I18N[currentLang]) { setSiteLang(currentLang); return; }
    if (badge) badge.innerHTML = '<i class="fas fa-location-dot"></i> Bengaluru, India';
    if (lead) lead.innerHTML = BASE_HERO_HTML;
    if (aTitle) aTitle.textContent = BASE_ABOUT_TITLE;
    if (aBody) aBody.innerHTML = BASE_ABOUT_HTML;
  } else if (mode === 'plain') {
    if (badge) badge.innerHTML = '<i class="fas fa-bolt"></i> Hardware + Software Builder · Bengaluru';
    if (lead) lead.innerHTML = 'I connect <strong>real-world machines, high-voltage power benches, and autonomous robots</strong> to clean visual software — making complex lab instruments talk, see through microscopes, and navigate rooms on their own.';
    if (aTitle) aTitle.textContent = 'Making real machines smart & self-testing';
    if (aBody) aBody.innerHTML = '<p>Instead of writing purely abstract web apps, I work where physical wires meet code: automated benches that qualify satellite antennas and giant electrical transformers, AI cameras that measure microscopic wear scars in seconds, and wheeled robots that map unknown rooms with lasers.</p><p>Jump into the Interactive Labs hub to wire a live control diagram, drive a SLAM robot, or inspect a microscope specimen yourself.</p>';
  } else {
    if (badge) badge.innerHTML = '🏴‍☠️ Thousand Sunny Research Bay · Grand Line';
    if (lead) lead.innerHTML = 'Grand Line Chief Engineer &mdash; tames <strong>5,000-Volt Lightning Transformers</strong>, guides robots with <strong>360° Observation Haki LiDAR</strong>, locks Sanji\'s Thermal Chamber PID to exact cooking temp, and slices <strong>2014 Spaghetti Diagrams</strong> with Santoryu!';
    if (aTitle) aTitle.textContent = 'From Observation Haki signals to Devil-Fruit software';
    if (aBody) aBody.innerHTML = '<p>With <b>5+ years surviving high-voltage test labs</b> from Vegapunk-grade satellite dishes (ISRO SAC) to nuclear perimeter shields (NPCIL), I build automated test rigs that refuse to let a single volt step out of line.</p><p>Current mission: teaching Franky\'s cyborg rigs to hold 5 kV safety interlocks, Nami to plot TDMS data anomalies, Chopper to watch posture biometrics, and never letting Zoro hold the main oscilloscope probes.</p>';
  }
}
window.setAudienceMode = setAudienceMode;

/* ---------------- Throw a Lab Crisis (30s Simulator) ---------------- */
const LAB_CRISES = [
  { id: 'c1', q: 'Keysight discontinued our RF analyzer 2 weeks before ISRO antenna delivery!', resp: 'Deployed Mixed-Vendor HAL Adapter (VISA/SCPI swap via JSON config — test sequences untouched, 0 downtime).', cta: 'blog-hal-mixed-vendor-ate.html', ctaLbl: 'Read HAL Architecture' },
  { id: 'c2', q: 'Two lab shifts are arguing over manual optical wear-scar microscope readings!', resp: 'Deployed YOLOv5 + PyQt5 + 96-ray RANSAC pipeline cutting inspection variance & cycle time by 85%.', cta: 'vision.html', ctaLbl: 'Launch Vision Lab' },
  { id: 'c3', q: 'Thermal chamber PID is violently hunting ±12 °C during test qualification!', resp: 'Engaged conditional anti-windup PID inside Wait-paced While Loop Shift Registers.', cta: 'dataflow.html?challenge=m1_pid', ctaLbl: 'Solve Live PID Rescue' }
];
const crisisSolved = new Set();
function renderCrisisCards() {
  const box = document.getElementById('crisisCards'); if (!box) return;
  box.innerHTML = LAB_CRISES.map(c => {
    const done = crisisSolved.has(c.id);
    return `<div class="cp-item" style="flex-direction:column;align-items:stretch;cursor:default">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap">
        <strong style="font-size:.88rem;color:#fdba74">🚨 ${esc(c.q)}</strong>
        <button type="button" class="btn btn-primary" style="padding:.32rem .75rem;font-size:.76rem" onclick="solveCrisis('${c.id}')">${done ? '✅ Handled' : '⚡ Deploy Fix'}</button>
      </div>
      ${done ? `<div style="margin-top:.45rem;font-size:.8rem;color:#6ee7b7">→ ${esc(c.resp)} <a href="${c.cta}" style="color:#38bdf8;text-decoration:underline;margin-left:.4rem">${esc(c.ctaLbl)} ↗</a></div>` : ''}
    </div>`;
  }).join('');
}
function solveCrisis(id) {
  crisisSolved.add(id); renderCrisisCards();
  document.getElementById('crisisStatusOut').textContent = `${crisisSolved.size} / ${LAB_CRISES.length} crises contained`;
  if (crisisSolved.size === LAB_CRISES.length) printFieldTicket();
}
function printFieldTicket() {
  const rec = document.getElementById('crisisReceipt'); if (!rec) return;
  rec.classList.add('open');
  rec.textContent = `==========================================\n  KIRAN'S LAB STRESS-TEST FIELD TICKET\n==========================================\nCRISES SURVIVED      : ${crisisSolved.size} / ${LAB_CRISES.length}\nMAGIC SMOKE RETAINED : 100.00%\nSPAGHETTI DETOX      : READY (Ctrl+U)\nLAB STATUS           : CERTIFIED CHAOS-PROOF\nSIDE EFFECT          : May silently refactor your\n                       2014 VIs & add PLC interlocks\n                       to the office coffee maker.\n==========================================`;
}
async function copyFieldTicket() {
  printFieldTicket();
  try { await navigator.clipboard.writeText(document.getElementById('crisisReceipt').textContent); document.getElementById('crisisStatusOut').textContent = 'Field Ticket copied!'; }
  catch { document.getElementById('crisisStatusOut').textContent = 'Select text in ticket above to copy.'; }
}
window.solveCrisis = solveCrisis;
window.printFieldTicket = printFieldTicket;
window.copyFieldTicket = copyFieldTicket;

/* ---------------- Konami Gear 5 Mode & Shortcuts ---------------- */
let konamiBuf = [];
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
function triggerGear5Mode() {
  document.querySelector('.orbit')?.classList.add('turbo');
  if (window.toggleGear5Theme) window.toggleGear5Theme('gear5');
}
function restoreSeriousMode() {
  document.querySelector('.orbit')?.classList.remove('turbo');
  if (window.toggleGear5Theme) window.toggleGear5Theme('dark');
}
window.triggerGear5Mode = triggerGear5Mode;
window.restoreSeriousMode = restoreSeriousMode;

window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdPalette('search'); }
  if (e.key === 'Escape') { closeCmdPalette(); closeProjectModal(); closeRecruiterTour(); }
  konamiBuf.push(e.key.toLowerCase());
  if (konamiBuf.length > 10) konamiBuf.shift();
  if (KONAMI.every((k, i) => konamiBuf[i] === k)) { konamiBuf = []; triggerGear5Mode(); }
});

/* ---------- typing effect ---------- */
const roles = ["LabVIEW Developer", "Test & Measurement Engineer", "Robotics · ROS · SLAM", "Computer Vision Engineer", "Automation Specialist"];
let ri = 0, ci = 0, del = false;
const typedEl = document.getElementById('typed');
const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (typedEl) {
  if (reducedMotion) {
    typedEl.textContent = "> " + roles[0];
  } else {
    (function type() {
      const w = roles[ri]; typedEl.textContent = "> " + w.slice(0, ci);
      if (!del && ci < w.length) { ci++; setTimeout(type, 70); }
      else if (!del) { del = true; setTimeout(type, 1600); }
      else if (ci > 0) { ci--; setTimeout(type, 35); }
      else { del = false; ri = (ri + 1) % roles.length; setTimeout(type, 300); }
    })();
  }
}

/* ---------- reveal + counters ---------- */
function observe() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('show');
    e.target.querySelectorAll('[data-count]').forEach(countUp); io.unobserve(e.target);
  }), { threshold: .06 });
  document.querySelectorAll('.reveal:not(.show)').forEach(el => io.observe(el));
}
function countUp(el) {
  const end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, suf = el.dataset.suffix || '';
  if (reducedMotion) { el.textContent = end.toFixed(dec) + suf; return; }
  let t0 = null;
  const step = ts => {
    t0 = t0 || ts; const p = Math.min((ts - t0) / 1600, 1), v = end * (1 - Math.pow(1 - p, 3));
    el.textContent = v.toFixed(dec) + (p === 1 ? suf : ''); if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function attachGlow() {
  document.querySelectorAll('.card').forEach(c => c.onmousemove = e => {
    const r = c.getBoundingClientRect(), g = c.querySelector('.glow');
    if (g) { g.style.left = (e.clientX - r.left) + 'px'; g.style.top = (e.clientY - r.top) + 'px'; }
  });
}

/* ---------- deferred network canvas ---------- */
const cv = document.getElementById('net'), ctx = cv?.getContext('2d');
let pts = [], mouse = { x: -999, y: -999 }, netRaf = 0;
function size() {
  if (!cv) return;
  cv.width = innerWidth; cv.height = innerHeight;
  const n = Math.min(72, Math.floor(innerWidth * innerHeight / 19000));
  pts = Array.from({ length: n }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, vx: (Math.random() - .5) * .38, vy: (Math.random() - .5) * .38 }));
}
function draw(once) {
  if (!cv || !ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (const p of pts) {
    if (!once) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > cv.width) p.vx *= -1; if (p.y < 0 || p.y > cv.height) p.vy *= -1; }
    ctx.fillStyle = 'rgba(34,211,238,.58)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
  }
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < 130) { ctx.strokeStyle = `rgba(167,139,250,${.17 * (1 - d / 130)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  for (const p of pts) {
    const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
    if (d < 180) { ctx.strokeStyle = `rgba(34,211,238,${.32 * (1 - d / 180)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
  }
  if (!once && !document.hidden) netRaf = requestAnimationFrame(() => draw(false));
}
addEventListener('resize', () => { size(); if (reducedMotion) draw(true); });
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !reducedMotion && !netRaf) draw(false); else if (document.hidden && netRaf) { cancelAnimationFrame(netRaf); netRaf = 0; } });

/* ---------- nav, theme, scroll & spotlight ---------- */
addEventListener('scroll', () => document.getElementById('nav')?.classList.toggle('scrolled', scrollY > 40), { passive: true });
const menuEl = document.getElementById('menu'), menuBtn = document.getElementById('menuBtn');
if (menuBtn && menuEl) {
  menuBtn.onclick = () => { const open = menuEl.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  document.querySelectorAll('#menu a').forEach(a => a.onclick = () => { menuEl.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
}
const yrEl = document.getElementById('yr');
if (yrEl) yrEl.textContent = new Date().getFullYear();

(function () {
  document.getElementById('themeBtn')?.addEventListener('click', function () {
    var r = document.documentElement, n = r.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    r.setAttribute('data-theme', n); try { localStorage.setItem('theme', n); } catch (e) {}
  });
  var bar = document.getElementById('progress'), topBtn = document.getElementById('toTop'), spot = document.getElementById('spot');
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
    if (topBtn) topBtn.classList.toggle('show', h.scrollTop > 600);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  topBtn?.addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });
  addEventListener('mousemove', function (e) {
    if (spot) { spot.style.left = e.clientX + 'px'; spot.style.top = e.clientY + 'px'; }
    var g = e.target.closest && e.target.closest('.glass');
    if (g) { var r = g.getBoundingClientRect(); g.style.setProperty('--mx', (e.clientX - r.left) + 'px'); g.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
  }, { passive: true });
  var links = [].slice.call(document.querySelectorAll('nav ul a[href^="#"]')).filter(function (a) { return a.getAttribute('href').length > 1; });
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) {
          var i = secs.indexOf(en.target);
          links.forEach(function (l, j) { l.classList.toggle('active', j === i); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { s && io.observe(s); });
  }
})();

/* ---------- Init ---------- */
const qParams = new URLSearchParams(window.location.search);
const initFocus = (qParams.get('focus') || '').toLowerCase();
setRoleFocus(TRACK_LABELS[initFocus] ? initFocus : 'all', false);
observe();
attachGlow();
(function () { try { const s = localStorage.getItem('ks_site_lang'); if (s && SITE_I18N[s]) setSiteLang(s); } catch (e) {} })();
(window.requestIdleCallback || ((fn) => setTimeout(fn, 120)))(() => { size(); draw(reducedMotion); });
if (qParams.get('open') === 'crisis') { setTimeout(() => openCmdPalette('crisis'), 220); }
if (qParams.get('fit') === '1' || qParams.get('open') === 'jd') { setTimeout(() => openCmdPalette('jd'), 220); }
if (qParams.get('packet') === '1') { setTimeout(() => exportExecutivePortfolioPacket(), 280); }
if ((qParams.get('owner') || '').toLowerCase() === 'kiran') { setTimeout(() => openOwnerConsole(), 260); }

/* ---------- Recruiter Push Alerts, Lab Heatmap & Private Owner Console ---------- */
const OWNER_HEAT_KEY = 'ks_owner_heatmap_v1';
const NTFY_ALERTS_URL = 'https://ntfy.sh/kiran_shivakumar_portfolio_alerts_99a7';
const NTFY_LOG_URL = 'https://ntfy.sh/kiran_shivakumar_portfolio_log_99a7';

function trackPortfolioEvent(kind, detail, highPriority = false) {
  try {
    const data = JSON.parse(localStorage.getItem(OWNER_HEAT_KEY) || '{}') || {};
    data.counts = data.counts || {};
    data.counts[kind] = (data.counts[kind] || 0) + 1;
    data.events = Array.isArray(data.events) ? data.events : [];
    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    data.events.unshift({ ts, kind, detail: String(detail || '').slice(0, 90) });
    data.events = data.events.slice(0, 20);
    localStorage.setItem(OWNER_HEAT_KEY, JSON.stringify(data));

    if (highPriority) {
      const dedupeKey = 'ks_alert_' + kind;
      if (!sessionStorage.getItem(dedupeKey)) {
        sessionStorage.setItem(dedupeKey, '1');
        fetch(NTFY_ALERTS_URL, {
          method: 'POST',
          headers: { 'Title': `Portfolio Alert: ${kind}`, 'Priority': 'high', 'Tags': 'briefcase,rocket' },
          body: `${kind}${detail ? ' — ' + detail : ''} (${window.innerWidth <= 768 ? 'Mobile' : 'Desktop'} · kiranshivakumar.com)`
        }).catch(() => {});
        fetch(NTFY_LOG_URL, {
          method: 'POST',
          body: JSON.stringify({ event: kind, detail: detail || '', ts: new Date().toISOString() })
        }).catch(() => {});
      }
    }
  } catch {}
}
window.trackPortfolioEvent = trackPortfolioEvent;

// Attach engagement listeners to Resume PDF downloads, Lab launches & A4 Packet exports
document.addEventListener('click', (e) => {
  const a = e.target?.closest ? e.target.closest('a') : null;
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (href.includes('KIRAN_SHIVAKUMAR_RESUME.pdf')) {
    trackPortfolioEvent('Resume PDF Downloaded', a.textContent.trim().slice(0, 40), true);
  } else if (/^(?:vision|hil-rack|plc-ladder|dataflow|openate|edgevibe|tdms-plotter|omnicomm|slam|dost-ai|labs|rack-tour)\.html/.test(href)) {
    const labName = href.split('?')[0].replace('.html', '');
    trackPortfolioEvent(`Lab Click: ${labName}`, a.textContent.trim().slice(0, 40), false);
  }
}, { passive: true });

if (typeof exportExecutivePortfolioPacket === 'function') {
  const origExportPacket = exportExecutivePortfolioPacket;
  window.exportExecutivePortfolioPacket = function() {
    trackPortfolioEvent('Executive A4 Packet', `Track: ${curRoleFocus}`, true);
    return origExportPacket();
  };
}

function openOwnerConsole() {
  const m = document.getElementById('ownerConsoleModal');
  if (!m) return;
  m.classList.add('open');
  if (sessionStorage.getItem('ks_owner_unlocked') === '1') {
    document.getElementById('ownerPinGate').style.display = 'none';
    document.getElementById('ownerConsoleBody').style.display = 'block';
    refreshOwnerConsole();
  } else {
    document.getElementById('ownerPinGate').style.display = 'flex';
    document.getElementById('ownerConsoleBody').style.display = 'none';
    setTimeout(() => document.getElementById('ownerPinInput')?.focus(), 80);
  }
}
function closeOwnerConsole() {
  document.getElementById('ownerConsoleModal')?.classList.remove('open');
}
async function unlockOwnerConsole() {
  const inp = document.getElementById('ownerPinInput');
  const val = (inp?.value || '').trim();
  if (!val) return;
  if (inp) inp.placeholder = 'Verifying PIN...';
  let ok = false;
  try {
    // Verify against server-side DOST_SYNC_PIN (zero hardcoded passwords in client JS!)
    const r = await fetch('https://dost-ai-proxy.kiran10299.workers.dev/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Dost-Pin': val },
      body: JSON.stringify({ sync_action: 'status', pin: val })
    });
    // Worker returns 403 on wrong PIN, 400 (missing topic) or 200 when PIN matches
    ok = r.status !== 403 && r.status !== 401;
  } catch {
    ok = false;
  }
  if (ok) {
    sessionStorage.setItem('ks_owner_unlocked', '1');
    document.getElementById('ownerPinGate').style.display = 'none';
    document.getElementById('ownerConsoleBody').style.display = 'block';
    refreshOwnerConsole();
  } else {
    if (inp) {
      inp.value = '';
      inp.placeholder = 'Incorrect PIN — please try again';
    }
  }
}
async function refreshOwnerConsole() {
  const barsEl = document.getElementById('ownerHeatmapBars');
  const logsEl = document.getElementById('ownerRecentLogs');
  const stEl = document.getElementById('ownerConsoleStatus');
  if (stEl) stEl.textContent = 'Loading telemetry...';
  const localData = (() => { try { return JSON.parse(localStorage.getItem(OWNER_HEAT_KEY) || '{}') || {}; } catch { return {}; } })();
  const entries = Object.entries(localData.counts || {}).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxVal = entries[0]?.[1] || 1;
  if (barsEl) {
    barsEl.innerHTML = entries.length
      ? entries.map(([k, v]) => `<div><div style="display:flex;justify-content:space-between"><span>${esc(k)}</span><b>${v}</b></div><div style="height:6px;border-radius:99px;background:rgba(255,255,255,.08);margin-top:3px"><div style="height:100%;width:${Math.round(v / maxVal * 100)}%;border-radius:99px;background:linear-gradient(90deg,#38bdf8,#10b981)"></div></div></div>`).join('')
      : '<span style="color:var(--muted)">Click labs or download Resume PDF to populate local heatmap.</span>';
  }
  const combinedLogs = [...(localData.events || []).map(ev => `${ev.ts} · ${ev.kind} (${ev.detail})`)];
  try {
    const resp = await fetch(`${NTFY_LOG_URL}/json?poll=1&since=48h`);
    if (resp.ok) {
      const txt = await resp.text();
      txt.trim().split('\n').reverse().slice(0, 8).forEach(line => {
        try {
          const ev = JSON.parse(line);
          if (ev.event === 'message' && ev.message) {
            const p = JSON.parse(ev.message);
            combinedLogs.unshift(`📡 LIVE: ${p.event || 'Visit'} ${p.detail ? '— ' + p.detail : ''}`);
          }
        } catch {}
      });
    }
  } catch {}
  if (logsEl) {
    logsEl.innerHTML = combinedLogs.length
      ? combinedLogs.slice(0, 12).map(l => `<div style="padding:.28rem .45rem;border-radius:6px;background:rgba(255,255,255,.04)">${esc(l)}</div>`).join('')
      : '<span style="color:var(--muted)">No live recruiter alerts recorded yet.</span>';
  }
  if (stEl) stEl.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}
async function sendTestRecruiterAlert() {
  const stEl = document.getElementById('ownerConsoleStatus');
  if (stEl) stEl.textContent = 'Sending test push...';
  try {
    await fetch(NTFY_ALERTS_URL, {
      method: 'POST',
      headers: { 'Title': 'Dost.ai Portfolio Test Alert', 'Priority': 'high', 'Tags': 'white_check_mark' },
      body: 'Recruiter Phone Push Alerts are ACTIVE on kiranshivakumar.com!'
    });
    if (stEl) stEl.textContent = '✅ Sent push alert to your ntfy topic!';
  } catch (e) {
    if (stEl) stEl.textContent = '❌ Push failed: ' + e.message;
  }
}
window.openOwnerConsole = openOwnerConsole;
window.closeOwnerConsole = closeOwnerConsole;
window.unlockOwnerConsole = unlockOwnerConsole;
window.refreshOwnerConsole = refreshOwnerConsole;
window.sendTestRecruiterAlert = sendTestRecruiterAlert;

addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') {
    e.preventDefault();
    openOwnerConsole();
  } else if (e.key === 'Escape') {
    closeOwnerConsole();
  }
});

/* Interactive Straw-Hat Crew Cinema v3 — 4-Language Audio + Live Unicode Karaoke */
let CREW_BRANCHES = {
  full:      { label: 'Full Crew Tour · 4 Guides Active', segments: [[0.0, 180.79]] },
  recruiter: { label: 'Recruiter Fast-Track', segments: [[0.0, 13.579], [37.173, 105.404], [162.169, 180.79]] },
  engineer:  { label: 'Engineer Deep-Dive', segments: [[29.548, 68.481], [84.924, 105.404], [113.519, 156.118]] },
  fun:       { label: 'Just Here for Fun', segments: [[0.0, 29.348], [68.481, 77.01], [147.58, 161.969], [169.798, 180.79]] }
};
let CREW_TURN_SPEAKERS = [
  { start: 0.0, crew: 'luffy' },
  { start: 29.548, crew: 'zoro' },
  { start: 77.21, crew: 'nami' },
  { start: 105.604, crew: 'franky' },
  { start: 147.58, crew: 'franky' },
  { start: 162.169, crew: 'nami' },
  { start: 169.798, crew: 'luffy' }
];
let CREW_JUMPS = { luffy: 0.0, zoro: 29.548, nami: 77.21, franky: 105.604 };
let CREW_HOTSPOTS = [
  { start: 0.0, end: 29.35, label: 'Play Grand Line Quest →', href: 'labs.html#quest', accent: '#facc15' },
  { start: 29.55, end: 54.8, label: 'Inspect 9 Client Systems →', href: '#projects', accent: '#10b981' },
  { start: 54.8, end: 77.01, label: 'Test FX5U 5 kV Interlock →', href: 'plc-ladder.html', accent: '#10b981', href2: 'rack-builder.html', label2: 'Build 6U Rack →' },
  { start: 77.21, end: 105.4, label: 'Run Live YOLOv5s AI →', href: 'vision.html', accent: '#fb923c', href2: 'blog-wear-scar-yolo-labview.html', label2: 'Read YOLO Case Study →' },
  { start: 105.6, end: 128.42, label: 'Launch LabVIEW Diff v7 →', href: 'labview-diff.html', accent: '#38bdf8', href2: 'hil-rack.html', label2: '3-Bay HIL Rack →' },
  { start: 128.47, end: 147.38, label: 'Play Debug ATE Game →', href: 'bench-debug.html', accent: '#a78bfa', href2: 'slam.html', label2: 'Drive 2D SLAM →' },
  { start: 147.58, end: 161.97, label: 'Launch Dost.ai OS →', href: 'dost-ai.html', accent: '#22d3ee' },
  { start: 162.17, end: 180.79, label: 'Match Your JD (?fit=1) →', href: '#projects', js: "openCmdPalette('jd')", accent: '#facc15', href2: 'KIRAN_SHIVAKUMAR_RESUME.pdf', label2: 'Resume PDF →' }
];
const SPEAKER_ACCENT = { luffy: '#facc15', zoro: '#10b981', nami: '#fb923c', franky: '#22d3ee' };
const TOUR_SPEEDS = [1.0, 1.25, 1.5];
let tourSpeedIdx = 0;

let tourI18nData = null;
let activeVideoBranch = 'full';
let activeBranchSegIdx = 0;
let lastHotspotKey = '';
let lastRenderedCueKey = '';
let crewReactionTotal = 0;
let pendingSeekTarget = null;
let captionsEnabled = true;
let userAudioMuted = false;
let isInternalVideoMute = false;
let karaokeRafId = 0;

function formatMmSs(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function getActiveVideoLang() {
  return (tourI18nData?.locales?.[currentLang]) ? currentLang : 'en';
}

function syncAudioTrackState(shouldPlay) {
  const vid = document.getElementById('portfolioTourVideo');
  const aud = document.getElementById('portfolioTourAudio');
  if (!vid || !aud) return;
  const lg = (typeof currentLang === 'string' && ['hi', 'kn', 'ta'].includes(currentLang)) ? currentLang : 'en';
  if (lg === 'en') {
    aud.pause();
    isInternalVideoMute = true;
    vid.muted = userAudioMuted;
    setTimeout(() => { isInternalVideoMute = false; }, 60);
    return;
  }
  isInternalVideoMute = true;
  vid.muted = true;
  setTimeout(() => { isInternalVideoMute = false; }, 120);
  const srcRel = `assets/tour/tour-${lg}.mp3?v=55`;
  const applyAudTime = () => {
    try {
      const tgt = vid.currentTime || 0;
      if (Math.abs((aud.currentTime || 0) - tgt) > 0.16) aud.currentTime = tgt;
      aud.playbackRate = vid.playbackRate || 1.0;
      aud.volume = vid.volume ?? 1.0;
      aud.muted = userAudioMuted;
      if (shouldPlay && !vid.paused) {
        const p = aud.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch {}
  };
  if (aud.dataset.lang !== lg) {
    aud.pause();
    aud.dataset.lang = lg;
    aud.src = srcRel;
    aud.addEventListener('loadedmetadata', function onAudMeta() {
      aud.removeEventListener('loadedmetadata', onAudMeta);
      applyAudTime();
    });
    aud.load();
  } else {
    applyAudTime();
  }
}

function renderKaraokeSubtitles(t) {
  const dock = document.getElementById('videoSubDock');
  const vid = document.getElementById('portfolioTourVideo');
  if (!dock) return;
  const lg = getActiveVideoLang();
  const cues = tourI18nData?.locales?.[lg]?.cues;
  const idleAtStart = vid && vid.paused && t < 0.08;
  if (!captionsEnabled || !cues || idleAtStart) {
    dock.hidden = true;
    lastRenderedCueKey = '';
    return;
  }
  const cue = cues.find(c => t >= (c.start_s - 0.04) && t <= (c.end_s + 0.12));
  if (!cue || !cue.words || !cue.words.length) {
    dock.hidden = true;
    lastRenderedCueKey = '';
    return;
  }
  dock.hidden = false;
  const accent = SPEAKER_ACCENT[cue.speaker] || '#facc15';
  const cueKey = `${lg}:${cue.id}`;
  if (cueKey !== lastRenderedCueKey) {
    lastRenderedCueKey = cueKey;
    dock.innerHTML = `<div class="video-sub-pill" style="--sub-accent:${accent}">${cue.words.map((w, idx) => `<span class="vsub-w" data-wi="${idx}">${esc(w.t)}</span>`).join(' ')}</div>`;
  }
  const spans = dock.querySelectorAll('.vsub-w');
  let activeFound = false;
  cue.words.forEach((w, idx) => {
    const sp = spans[idx];
    if (!sp) return;
    const isCur = !activeFound && (t >= w.s - 0.04 && t <= w.e + 0.06);
    if (isCur) activeFound = true;
    sp.classList.toggle('cur', isCur);
    sp.classList.toggle('past', !isCur && t > w.e);
  });
}

function updateActiveHighlights(t) {
  const chapWrap = document.getElementById('videoTourChapters');
  if (chapWrap) {
    const cBtns = Array.from(chapWrap.querySelectorAll('.video-chap-btn'));
    let activeChap = cBtns[0];
    for (const b of cBtns) {
      if (t >= (parseFloat(b.dataset.start || '0') - 0.1)) activeChap = b;
    }
    cBtns.forEach(b => b.classList.toggle('active', b === activeChap));
  }
  const crewWrap = document.getElementById('videoCrewSelector');
  if (crewWrap) {
    let spk = 'luffy';
    for (const turn of CREW_TURN_SPEAKERS) {
      if (t >= turn.start - 0.1) spk = turn.crew;
    }
    crewWrap.querySelectorAll('.video-crew-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.crew === spk);
    });
  }
  const dock = document.getElementById('videoHotspotDock');
  if (dock) {
    const hit = CREW_HOTSPOTS.find(h => t >= h.start && t <= h.end);
    const key = hit ? `${currentLang}:${hit.label}:${hit.label2 || ''}` : '';
    if (key !== lastHotspotKey) {
      lastHotspotKey = key;
      if (!hit) {
        dock.innerHTML = '';
      } else {
        const primary = hit.js
          ? `<button type="button" class="video-hotspot-pill" style="--hs-accent:${hit.accent}" onclick="${hit.js}">${esc(hit.label)}</button>`
          : `<a href="${hit.href}" class="video-hotspot-pill" style="--hs-accent:${hit.accent}">${esc(hit.label)}</a>`;
        const secondary = (hit.href2 && hit.label2)
          ? `<a href="${hit.href2}" class="video-hotspot-pill secondary" style="--hs-accent:${hit.accent}">${esc(hit.label2)}</a>`
          : '';
        dock.innerHTML = primary + secondary;
      }
    }
  }
  renderKaraokeSubtitles(t);
}

window.applyVideoLanguage = function (lang) {
  const lg = (lang && ['en', 'hi', 'kn', 'ta'].includes(lang)) ? lang : 'en';
  document.querySelectorAll('#videoLangBar .video-lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lg);
  });
  const loc = tourI18nData?.locales?.[lg];
  if (loc) {
    const ey = document.getElementById('videoTourEyebrow');
    const ti = document.getElementById('videoTourTitle');
    const hi = document.getElementById('videoTourHint');
    const ek = document.getElementById('videoEndKicker');
    const eh = document.getElementById('videoEndHeading');
    if (ey) ey.textContent = loc.eyebrow;
    if (ti) ti.textContent = loc.title;
    if (hi) hi.innerHTML = `<i class="fas fa-film" style="color:#facc15"></i> ${esc(loc.hint)}`;
    if (ek) ek.textContent = loc.end_kicker;
    if (eh) eh.textContent = loc.end_heading;

    document.querySelectorAll('#videoBranchBar .video-branch-btn').forEach(b => {
      const k = b.dataset.branch;
      if (loc.branches?.[k]) b.textContent = loc.branches[k];
      if (CREW_BRANCHES[k] && loc.branches?.[k]) CREW_BRANCHES[k].label = loc.branches[k];
    });
    const stEl = document.getElementById('videoBranchStatus');
    if (stEl && CREW_BRANCHES[activeVideoBranch]) {
      const segs = CREW_BRANCHES[activeVideoBranch].segments;
      stEl.textContent = segs.length > 1
        ? `${CREW_BRANCHES[activeVideoBranch].label} · ${activeBranchSegIdx + 1}/${segs.length}`
        : CREW_BRANCHES[activeVideoBranch].label;
    }
    document.querySelectorAll('#videoCrewSelector .video-crew-btn').forEach(b => {
      const cid = b.dataset.crew;
      const sm = b.querySelector('small');
      if (sm && loc.crew_roles?.[cid]) sm.textContent = loc.crew_roles[cid];
    });
    const chapStarts = tourI18nData.chapter_starts || [];
    document.querySelectorAll('#videoTourChapters .video-chap-btn').forEach((b, idx) => {
      if (chapStarts[idx] !== undefined) {
        b.dataset.start = String(chapStarts[idx]);
        b.setAttribute('onclick', `playPortfolioTour(${chapStarts[idx]})`);
      }
      if (loc.chapters?.[idx]) {
        const tsTxt = formatMmSs(chapStarts[idx] ?? parseFloat(b.dataset.start || '0'));
        b.innerHTML = `${esc(loc.chapters[idx])} <span>${tsTxt}</span>`;
      }
    });
    if (tourI18nData.hotspots_meta && loc.hotspots) {
      CREW_HOTSPOTS = tourI18nData.hotspots_meta.map((m, idx) => ({
        ...m,
        label: loc.hotspots[idx] || CREW_HOTSPOTS[idx]?.label || 'Explore →'
      }));
    }
    const rl = document.getElementById('videoReactionsLabel');
    if (rl && loc.reactions_lbl) rl.innerHTML = `<i class="fas fa-sparkles"></i> ${esc(loc.reactions_lbl)}`;
    document.querySelectorAll('#videoReactionBar .vr-btn').forEach(b => {
      const k = b.dataset.react;
      if (k && loc.reaction_btns?.[k]) b.textContent = loc.reaction_btns[k];
    });
  }
  const vid = document.getElementById('portfolioTourVideo');
  lastHotspotKey = '';
  lastRenderedCueKey = '';
  syncAudioTrackState(Boolean(vid && !vid.paused));
  updateActiveHighlights(vid ? (vid.currentTime || 0) : 0);
};

window.toggleVideoCaptions = function () {
  captionsEnabled = !captionsEnabled;
  const btn = document.getElementById('videoCcBtn');
  if (btn) {
    btn.classList.toggle('active', captionsEnabled);
    btn.setAttribute('aria-pressed', captionsEnabled ? 'true' : 'false');
  }
  const vid = document.getElementById('portfolioTourVideo');
  renderKaraokeSubtitles(vid ? (vid.currentTime || 0) : 0);
};

window.toggleVideoAudioMute = function () {
  userAudioMuted = !userAudioMuted;
  const vid = document.getElementById('portfolioTourVideo');
  const aud = document.getElementById('portfolioTourAudio');
  const btn = document.getElementById('videoMuteBtn');
  if (btn) {
    btn.textContent = userAudioMuted ? '🔇' : '🔊';
    btn.classList.toggle('active', !userAudioMuted);
    btn.setAttribute('aria-pressed', userAudioMuted ? 'true' : 'false');
  }
  if (aud) aud.muted = userAudioMuted;
  if (vid && currentLang === 'en') {
    isInternalVideoMute = true;
    vid.muted = userAudioMuted;
    setTimeout(() => { isInternalVideoMute = false; }, 60);
  }
};

window.hideVideoEndScreen = function () {
  const es = document.getElementById('videoEndScreen');
  if (es) es.hidden = true;
};

window.playPortfolioTour = function (sec, keepBranch) {
  const secEl = document.getElementById('portfolioVideoTour');
  const vid = document.getElementById('portfolioTourVideo');
  if (secEl) secEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  window.hideVideoEndScreen();
  if (!keepBranch && activeVideoBranch !== 'full') {
    window.setVideoBranch('full', false);
  }
  const target = Number(sec) || 0;
  pendingSeekTarget = target > 0.5 ? target : null;
  updateActiveHighlights(target);
  if (!vid) return;
  const applySeek = () => {
    try {
      if (Math.abs((vid.currentTime || 0) - target) > 0.5) vid.currentTime = target;
    } catch {}
  };
  try {
    if (vid.readyState >= 1) applySeek();
    else vid.addEventListener('loadedmetadata', function onMeta() {
      vid.removeEventListener('loadedmetadata', onMeta);
      applySeek();
    });
    const p = vid.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch {}
  try {
    if (typeof trackPortfolioEvent === 'function') {
      trackPortfolioEvent('Portfolio Video Tour', `Seek @ ${target}s`, 'play');
    }
  } catch {}
};

window.jumpToCrewMember = function (crewId) {
  window.playPortfolioTour(CREW_JUMPS[crewId] ?? 0, false);
};

window.setVideoBranch = function (branchId, autoPlay) {
  const cfg = CREW_BRANCHES[branchId] || CREW_BRANCHES.full;
  activeVideoBranch = CREW_BRANCHES[branchId] ? branchId : 'full';
  activeBranchSegIdx = 0;
  document.querySelectorAll('.video-branch-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.branch === activeVideoBranch);
  });
  const stEl = document.getElementById('videoBranchStatus');
  if (stEl) {
    stEl.textContent = cfg.segments.length > 1
      ? `${cfg.label} · ${activeBranchSegIdx + 1}/${cfg.segments.length}`
      : cfg.label;
  }
  if (autoPlay) {
    window.playPortfolioTour(cfg.segments[0][0], true);
  }
};

window.toggleVideoPlaybackSpeed = function () {
  const vid = document.getElementById('portfolioTourVideo');
  const aud = document.getElementById('portfolioTourAudio');
  const btn = document.getElementById('videoSpeedBtn');
  tourSpeedIdx = (tourSpeedIdx + 1) % TOUR_SPEEDS.length;
  const rate = TOUR_SPEEDS[tourSpeedIdx];
  if (vid) vid.playbackRate = rate;
  if (aud) aud.playbackRate = rate;
  if (btn) {
    btn.textContent = `${rate === 1 ? '1' : rate}×`;
    btn.classList.toggle('active', rate !== 1);
  }
};

window.triggerActiveSpeakerEasterEgg = function () {
  const vid = document.getElementById('portfolioTourVideo');
  const t = vid ? (vid.currentTime || 0) : 0;
  let spk = 'luffy';
  for (const turn of CREW_TURN_SPEAKERS) {
    if (t >= turn.start - 0.1) spk = turn.crew;
  }
  const map = { luffy: 'coffee', zoro: 'zoro', nami: 'berries', franky: 'suuper' };
  const reactKind = map[spk] || 'gear5';
  window.triggerCrewReaction(reactKind);
  if (spk === 'luffy' && crewReactionTotal % 2 === 0) {
    window.triggerCrewReaction('gear5');
  }
};

window.triggerCrewReaction = function (kind) {
  const layer = document.getElementById('videoBurstLayer');
  const cntEl = document.getElementById('videoReactionCount');
  const lg = getActiveVideoLang();
  const locQuips = tourI18nData?.locales?.[lg]?.quips;
  const fallback = {
    coffee: ['☕ Hot Filter Coffee Boost!', '☕ Silk Board Slows, Kiran Never!'],
    zoro:   ['⚔️ Zero Lost Signals Inside HAL!', '⚔️ 5 kV Safety Interlocks Armed!'],
    berries:['💰 ±0.003 mm ONNX Parity!', '🧭 85% Faster Vision QA!'],
    suuper: ['⭐ SUUUUPER · 15 Live Labs!', '🤖 Dost.ai + Diff Studio Synced!'],
    gear5:  ['⚡ Gear 5 Awakening · Full Power!', '⚡ 15 Zero-Backend Labs Unleashed!']
  };
  const arr = (locQuips && locQuips[kind]) || fallback[kind] || fallback.suuper;
  const text = arr[crewReactionTotal % arr.length];
  crewReactionTotal += 1;
  if (cntEl) cntEl.textContent = `${crewReactionTotal} reaction${crewReactionTotal === 1 ? '' : 's'}`;
  if (!layer) return;
  const pill = document.createElement('div');
  pill.className = kind === 'gear5' ? 'video-burst-item gear5-spark' : 'video-burst-item';
  pill.textContent = text;
  pill.style.left = `${14 + ((crewReactionTotal * 23) % 62)}%`;
  layer.appendChild(pill);
  setTimeout(() => pill.remove(), 2200);
  if (kind === 'gear5') {
    const syms = ['⚡', '✨', '★', '✦'];
    for (let i = 0; i < 8; i++) {
      const sp = document.createElement('span');
      sp.className = 'video-burst-spark';
      sp.textContent = syms[i % syms.length];
      sp.style.left = `${12 + ((crewReactionTotal * 17 + i * 11) % 74)}%`;
      sp.style.bottom = `${22 + (i % 3) * 14}%`;
      sp.style.setProperty('--sx', `${(i % 2 === 0 ? 1 : -1) * (24 + i * 7)}px`);
      sp.style.setProperty('--sy', `${-55 - (i % 4) * 18}px`);
      layer.appendChild(sp);
      setTimeout(() => sp.remove(), 1100);
    }
  }
};

(function initVideoTourSync() {
  updateActiveHighlights(0);
  const vid = document.getElementById('portfolioTourVideo');
  const aud = document.getElementById('portfolioTourAudio');

  fetch('assets/tour/tour-i18n.json?v=55')
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data) return;
      tourI18nData = data;
      if (data.turns) CREW_TURN_SPEAKERS = data.turns;
      if (data.crew_jumps) {
        data.crew_jumps.forEach(j => { CREW_JUMPS[j.id] = j.start; });
        document.querySelectorAll('#videoCrewSelector .video-crew-btn').forEach(b => {
          if (CREW_JUMPS[b.dataset.crew] !== undefined) b.dataset.start = String(CREW_JUMPS[b.dataset.crew]);
        });
      }
      if (data.branches) {
        Object.keys(data.branches).forEach(k => {
          if (CREW_BRANCHES[k]) CREW_BRANCHES[k].segments = data.branches[k];
        });
      }
      window.applyVideoLanguage(currentLang);
    })
    .catch(() => {});

  if (!vid) return;

  const stopKaraokeLoop = () => {
    if (karaokeRafId) { cancelAnimationFrame(karaokeRafId); karaokeRafId = 0; }
  };
  const startKaraokeLoop = () => {
    stopKaraokeLoop();
    const tick = () => {
      if (vid.paused || vid.ended) { karaokeRafId = 0; return; }
      renderKaraokeSubtitles(vid.currentTime || 0);
      karaokeRafId = requestAnimationFrame(tick);
    };
    karaokeRafId = requestAnimationFrame(tick);
  };

  vid.addEventListener('timeupdate', () => {
    const t = vid.currentTime || 0;
    if (pendingSeekTarget !== null) {
      if (Math.abs(t - pendingSeekTarget) <= 1.2) {
        pendingSeekTarget = null;
      } else {
        try { vid.currentTime = pendingSeekTarget; } catch {}
        return;
      }
    }
    if (aud && ['hi', 'kn', 'ta'].includes(currentLang) && !vid.paused) {
      if (aud.paused && aud.readyState >= 2) aud.play().catch(() => {});
      if (Math.abs((aud.currentTime || 0) - t) > 0.22) {
        try { aud.currentTime = t; } catch {}
      }
    }
    updateActiveHighlights(t);
    const branch = CREW_BRANCHES[activeVideoBranch];
    if (branch && branch.segments.length > 1 && !vid.paused) {
      const seg = branch.segments[activeBranchSegIdx];
      if (seg && t >= seg[1]) {
        if (activeBranchSegIdx + 1 < branch.segments.length) {
          activeBranchSegIdx += 1;
          const nextSeg = branch.segments[activeBranchSegIdx];
          const stEl = document.getElementById('videoBranchStatus');
          if (stEl) stEl.textContent = `${branch.label} · ${activeBranchSegIdx + 1}/${branch.segments.length}`;
          try {
            vid.currentTime = nextSeg[0];
            if (aud && ['hi', 'kn', 'ta'].includes(currentLang)) aud.currentTime = nextSeg[0];
          } catch {}
        } else {
          vid.pause();
          const es = document.getElementById('videoEndScreen');
          if (es) es.hidden = false;
        }
      }
    }
  });
  vid.addEventListener('seeked', () => {
    const t = vid.currentTime || 0;
    if (pendingSeekTarget !== null && Math.abs(t - pendingSeekTarget) > 1.2) return;
    pendingSeekTarget = null;
    if (aud && ['hi', 'kn', 'ta'].includes(currentLang)) {
      try { aud.currentTime = t; } catch {}
    }
    updateActiveHighlights(t);
  });
  vid.addEventListener('play', () => {
    window.hideVideoEndScreen();
    syncAudioTrackState(true);
    startKaraokeLoop();
  });
  vid.addEventListener('pause', () => {
    if (aud) aud.pause();
    stopKaraokeLoop();
  });
  vid.addEventListener('waiting', () => { if (aud) aud.pause(); });
  vid.addEventListener('playing', () => {
    syncAudioTrackState(true);
    startKaraokeLoop();
  });
  vid.addEventListener('ratechange', () => {
    if (aud) aud.playbackRate = vid.playbackRate || 1.0;
  });
  vid.addEventListener('volumechange', () => {
    if (isInternalVideoMute) return;
    if (['hi', 'kn', 'ta'].includes(currentLang)) {
      // Keep original English MP4 audio track muted while letting volume slider adjust dubbing track
      isInternalVideoMute = true;
      vid.muted = true;
      setTimeout(() => { isInternalVideoMute = false; }, 80);
      if (aud) aud.volume = vid.volume ?? 1.0;
    } else {
      userAudioMuted = vid.muted;
      const btn = document.getElementById('videoMuteBtn');
      if (btn) {
        btn.textContent = userAudioMuted ? '🔇' : '🔊';
        btn.classList.toggle('active', !userAudioMuted);
        btn.setAttribute('aria-pressed', userAudioMuted ? 'true' : 'false');
      }
    }
  });
  vid.addEventListener('ended', () => {
    if (aud) aud.pause();
    stopKaraokeLoop();
    const es = document.getElementById('videoEndScreen');
    if (es) es.hidden = false;
  });
})();
