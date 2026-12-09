<div align="center">

# ⚡ Kiran Shivakumar — Interactive Engineering Portfolio & Live Browser Labs

**LabVIEW ATE · Embedded Fieldbus · Robotics & 2D SLAM · Optical & Biometric Computer Vision**

[![Live Site](https://img.shields.io/badge/Live%20Portfolio-kiran10299.github.io-38bdf8?style=for-the-badge&logo=githubpages&logoColor=white)](https://kiran10299.github.io/)
[![Interactive Labs](https://img.shields.io/badge/Browser%20Labs-14%20Live%20Workbenches-10b981?style=for-the-badge)](#interactive-browser-workbench)
[![UI Audit CI](https://img.shields.io/github/actions/workflow/status/kiran10299/kiran10299.github.io/ci-audit.yml?branch=master&style=for-the-badge&logo=googlechrome&logoColor=white&label=UI%20Audit%20CI)](https://github.com/kiran10299/kiran10299.github.io/blob/master/.github/workflows/ci-audit.yml)
[![Architecture](https://img.shields.io/badge/Stack-Zero--Backend%20Vanilla%20JS-a78bfa?style=for-the-badge)](#architecture--cross-tab-hil-bus)
[![Auto PDF](https://img.shields.io/badge/Resume%20PDF-GitHub%20Actions-f59e0b?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/kiran10299/kiran10299.github.io/blob/master/.github/workflows/resume.yml)

<br/>

[![Portfolio Preview](og-preview.png)](https://kiran10299.github.io/)

</div>

---

## 👋 Overview

Welcome to the source repository for **[kiran10299.github.io](https://kiran10299.github.io/)** — a zero-backend interactive engineering showcase and live simulation workbench built by **Kiran Shivakumar** (*B.E. Mechatronics, Bengaluru* · *Application Engineer at Ducom Aerospace*, formerly *LabVIEW Developer at Access Automation* with **5+ years** across aerospace, nuclear, power, and tribology test systems for organizations such as **ISRO (SAC)**, **NPCIL**, **Tata Power**, and **LG India**).

Rather than displaying only static project screenshots, almost every discipline on this site includes a real, inspectable in-browser engineering tool: wire up a LabVIEW block diagram, drive a Bayesian 2D LiDAR SLAM robot, inspect optical wear scars in micrometres, test EAR drowsiness biometrics, or steer a Virtual OS with 21-landmark hand tracking.

---

## 🧪 Interactive Browser Workbench

All **14 interactive web labs** run directly in your browser with zero server backend:

| # | Live Lab | Highlights &amp; Protocols | Source Project / Concept |
| :-: | :--- | :--- | :--- |
| 1 | **[Split-Screen Virtual HIL Rack](https://kiran10299.github.io/hil-rack.html)** | Docks **Dataflow Playground**, **2D SLAM**, and **OmniComm** side-by-side over `BroadcastChannel`, plus 1-click **HIL E-Stop**, speed sweep &amp; live pose queries | `hil-rack.html` |
| 2 | **[19-Inch ATE Hardware Rack Tour](https://kiran10299.github.io/rack-tour.html)** | Clickable 6-unit 2U lab chassis (**Keysight PNA-X**, **OpenATE Stack**, **FX5U 5 kV PLC**, **EdgeVibe/GM10**, **Ducom Vision**, **SLAM Dock**), live SCPI/Modbus probes &amp; Zoro GPIB cable trip | `rack-tour.html` |
| 3 | **[Dataflow Playground](https://kiran10299.github.io/dataflow.html)** | LabVIEW-style Block Diagram &amp; `Ctrl+E` Front Panel, **While / For / Case / Event / Flat Sequence** structures, **Shift Registers**, **PID + Thermal Plant**, **Mic / WebSerial DAQ**, **3-Mission ATE Debug Lab** (`?mode=challenge`), and **🍝 2014 Spaghetti VI Detox** (`Ctrl+U`) | `dataflow.html` |
| 4 | **[OpenATE-Engine Test Sequencer](https://kiran10299.github.io/openate.html)** | 8-step **PDU DC-DC Qualification** executive (`E3631A / 34401A / DSO-X 2012A`), editable Low/High limits, **Lab Gremlins** (Floating Ground, Dried Cap, Zoro GPIB Trip), live SCPI HAL log &amp; HTML/CSV reports | [OpenATE-Engine](https://github.com/kiran10299/OpenATE-Engine) |
| 5 | **[EdgeVibe-Pro FFT &amp; Spectrogram Lab](https://kiran10299.github.io/edgevibe.html)** | **512-pt Radix-2 FFT**, Inferno **Waterfall Spectrogram**, BPFO bearing faults, **ISO 10816-3**, live **Modbus TCP Holding Regs (`40001–40008`)**, opt-in Bearing Audio Synth &amp; **Live Mic FFT** | [EdgeVibe-Pro](https://github.com/kiran10299/EdgeVibe-Pro) |
| 6 | **[FX5U PLC Ladder &amp; 5 kV Interlock](https://kiran10299.github.io/plc-ladder.html)** | Live-energized **5-rung Mitsubishi FX5U ladder diagram**, editable `TON` precharge timer, **5 kV HV Chamber Twin**, live I/O bit table (`X0–Y2`), and **Intern Door-Bypass Arc Fault** simulator | Tata Power / LG FX5U Interlocks |
| 7 | **[NI `.tdms` &amp; Big-CSV Oscilloscope](https://kiran10299.github.io/tdms-plotter.html)** | Client-side binary **`TDSm` `.tdms`** &amp; large `.csv` parser, **60 fps LTTB downsampling** across 50k–65k pt traces, dual `Δt / Δy` measurement cursors, Radix-2 FFT overlay &amp; CSV slice export | LabVIEW TDMS &amp; Tribology Logs |
| 8 | **[OmniComm Studio](https://kiran10299.github.io/omnicomm.html)** | Universal device communicator for **SCPI/VISA**, **RS-232**, **Modbus RTU/TCP**, **TCP/UDP/Telnet**, **CAN Bus 2.0A/B**, **USB/TCP Camera**, CRC-16 calculator, WebSerial, and live HIL bus sniffer | [Universal-Device-Communicator](https://github.com/kiran10299/Universal-Device-Communicator) |
| 9 | **[2D LiDAR &amp; SLAM Sandbox](https://kiran10299.github.io/slam.html)** | **360° Raycast 2D LiDAR**, **Bayesian Log-Odds Occupancy Grid**, **Frontier Auto-Exploration**, inflated **A\* path planner**, obstacle painter &amp; WASD teleop | [2D-LiDAR-SLAM-Simulator](https://github.com/kiran10299/2D-LiDAR-SLAM-Simulator) |
| 10 | **[Live YOLOv5 Wear-Scar AI Inspector](https://kiran10299.github.io/vision.html)** | Runs trained **`best.pt` (13.8 MB FP16 ONNX in WASM)** in browser + **Richardson–Lucy optical deconvolution**, **96-ray elliptical RANSAC** oil-bulge rejection, batch folder queue, opt-in webcam &amp; 3-panel PNG export | Ducom Tribology YOLOv5 + LabVIEW |
| 11 | **[Smart Posture &amp; Drowsiness AI Monitor](https://kiran10299.github.io/posture.html)** | Zero-camera **3D FaceMesh** + `solvePnP` Pitch/Yaw/Roll simulator, **EAR** microsleep &amp; **MAR** yawn detection, **C1–C7 cervical spine load** profile, live oscilloscope &amp; opt-in **MediaPipe FaceLandmarker** webcam mode | [Smart-Posture-Drowsiness-Monitor](https://github.com/kiran10299/Smart-Posture-Drowsiness-Monitor) |
| 12 | **[AI Hand Gesture PC Controller](https://kiran10299.github.io/gesture.html)** | **21-landmark** interactive Virtual Hand &amp; clickable finger kinematics driving a **Virtual Desktop OS** (EMA cursor, pinch click, right-click menu, **yellow-zone Peace-Sign air scroll**, fist drag, volume HUD) + opt-in **MediaPipe HandLandmarker** + **SLAM HIL Bridge** | [AI-Hand-Gesture-Controller](https://github.com/kiran10299/AI-Hand-Gesture-Controller) |
| 13 | **[AI Trajectory &amp; Speed-Trap Radar](https://kiran10299.github.io/speed-trap.html)** | Euclidean multi-object centroid tracker, draggable calibrated **Gate A / Gate B (`v = Δd/Δt × 3.6`)**, gradient trajectory breadcrumbs, **JET Traffic Heatmap**, live `km/h` histogram, opt-in video/webcam motion tracker &amp; Thousand Sunny easter egg | [AI-Trajectory-Speed-Estimator](https://github.com/kiran10299/AI-Trajectory-Speed-Estimator) |
| 14 | **[Dost.ai Personal Assistant](https://kiran10299.github.io/dost-ai.html)** | Visual AI assistant, multi-engine web search, interactive signal/FFT oscilloscope, 4–20 mA / Ohm / RC filter calculators, Voice Mic &amp; TTS | [NexusAI-Android-Assistant](https://github.com/kiran10299/NexusAI-Android-Assistant) |

> **Hardware & Visitor Privacy Guarantee:** Webcam (`getUserMedia`), Microphone, WebSerial, synthesized audio alarms, and mobile haptics across all labs (`dataflow.html`, `edgevibe.html`, `vision.html`, `posture.html`, `gesture.html`, `speed-trap.html`) are strictly **opt-in and off by default**. The site collects zero IP/ISP/location telemetry or third-party tracking scripts; contact form submissions route privately only when explicitly sent.

---

## 🔗 Architecture &amp; Cross-Tab Virtual HIL Bus

Multiple labs communicate in real time across tabs (or across docked iframes inside `hil-rack.html`) using the native browser `BroadcastChannel('ks_hil_bus_v1')`:

```text
  ┌─────────────────────────┐       SCPI Frames        ┌──────────────────────────┐
  │   dataflow.html (G)     │ ───────────────────────► │      slam.html           │
  │   gesture.html (21-pt)  │                          │  2D LiDAR + Log-Odds     │
  └────────────┬────────────┘                          └────────────┬─────────────┘
               │                                                    │
               └──────────────────────►  ┌──────────────────────────▼─────────────┐
                                         │           omnicomm.html                │
                                         │   Live SCPI Packet & Register Sniffer  │
                                         └────────────────────────────────────────┘
```

| SCPI Frame | Originator | Action on `slam.html` |
| :--- | :--- | :--- |
| `SLM:SPEED <0.1..1.0>` | Dataflow Knob / Gesture Index Move | Sets closed-loop mobile robot drive velocity |
| `SLM:AUTO 1` / `0` | Gesture Peace Sign / HIL Rack | Toggles autonomous Frontier Exploration + A\* |
| `SLM:POSE?` | Dataflow Query / HIL Rack | Returns current `(x, y, heading_deg, map_pct)` telemetry |
| `SLM:PAUSE` | Gesture Open Palm | Pauses autonomous navigation cleanly |
| `SLM:ESTOP` | HIL Rack E-Stop / Gesture Fist | Triggers immediate emergency stop interlock |

---

## 📖 Engineering Blog &amp; Case Studies

- **[Wear Scar Detection with YOLO, Python and LabVIEW](https://kiran10299.github.io/blog-wear-scar-yolo-labview.html)** — Automating optical tribology wear-scar measurements using YOLOv5, PyQt5 camera daemons, and LabVIEW binary TCP sequencing.
- **[Designing a Hardware Abstraction Layer (HAL) for Mixed-Vendor Test Systems](https://kiran10299.github.io/blog-hal-mixed-vendor-ate.html)** — Decoupling Keysight, Yokogawa, HIOKI, Anritsu, EXFO, and Modbus PLCs from ATE sequences with simulated CI drivers.
- **[Building a LabVIEW Dataflow Engine in Vanilla JavaScript](https://kiran10299.github.io/blog-labview-dataflow-browser.html)** — Recursive Kahn topological execution, Shift Registers, discrete PID anti-windup, and `Ctrl+E` Front Panel synchronization.

---

## 🎮 Interactive Shortcuts &amp; Easter Eggs

| Shortcut / Control | Where | What Happens |
| :--- | :--- | :--- |
| `⚡ 60s View` / **EN \| हिन्दी \| ಕನ್ನಡ \| தமிழ்** | Hero Bar (`index.html`, `about.html`) | Switches to a 60-second Problem → Approach → Result executive digest and translates pages into English, Hindi, Kannada, or Tamil (persisted in `localStorage`) |
| **Clickable SVG System Diagrams** | Client Project Modals (`index.html`) | Interactive 5-stage SVG signal-flow diagrams across all 9 industrial projects explaining protocol timing &amp; failure modes per stage |
| **Bench Calculators &amp; Tools** | `tools.html` / `Ctrl+K` / Footer | Offline-capable `4–20 mA` loop, `IEC 60751 PT100 & Type-K`, `50 Ω/75 Ω RF dBm↔Vrms`, `Modbus CRC-16`, and `Nyquist FFT` calculators |
| **Printable Resume QR &amp; PDF** | `resume.html` / Auto GitHub PDF | Page 2 displays a live offline QR code linking reviewers straight to all 14 live browser labs |
| **RSS Feed &amp; Share Intents** | `feed.xml` / `blog.html` / QR Modal | Valid RSS 2.0 feed for engineering case studies plus 1-click LinkedIn &amp; X sharing inside `#qrShareModal` |
| **🧩 Daily Challenge, Scorecard PNG &amp; Leaderboard** | Crew Arcade (`labs.html`) / `?challenge=N` | Date-seeded bench puzzles, streak counter, shareable `?challenge=N` URLs, toggleable Wanted Poster / **Engineering Scorecard PNG**, and Arcade Leaderboard |
| `Ctrl+K` (or **Explore & Sim**) | Main Portfolio (`index.html`) | Global command palette, **Stack &amp; Spec Matcher**, and **Throw a Lab Crisis (30s Sim)** with printable Thermal Field Ticket |
| `⚙ Engineer / 💡 Plain English / 🏴‍☠️ Straw-Hat` | Hero Bar (`index.html`) | Live 3-mode perspective translator rewriting technical copy into plain English or One Piece engineering lore |
| **🎓 Walkthrough &amp; 📘 Learn** | `hil-rack.html` &amp; all 14 Labs (`lab-nav.js`) | 5-step guided HIL architecture tour + universal 3-step beginner Learn Mode explainer inside every workbench |
| `⚠ E-STOP (5 kV Interlock)` | Footer (`labs.html`) | Halts ambient particle field and opens an interactive Mitsubishi FX5U PLC discharge fault console |
| **Luffy 5× Click** or **Konami Code** | Crew Arcade (`labs.html`) / Anywhere | Triggers 60 fps **Gear 5** white-cloud &amp; Conqueror lightning aura &amp; trophy unlock |
| `` ` `` Backtick (or **`>_`** Button) | `labs.html` / Mobile Drawer | Slides down a Quake-style **Hardware CLI** supporting `neofetch`, `scpi *IDN?`, `modbus read 40001`, `open slam`, `play`, `qr`, `bounty`, `estop` |
| **👒 6-Member Straw-Hat Bot** | Floating Bottom-Right FAB (`index.html` &amp; `labs.html`) | Animated procedural crew guides (**Luffy**, **Zoro**, **Sanji**, **Nami**, **Franky**, **Chopper**), live **`zoro vs sanji`** argument, `where is zoro` walker &amp; Gear 5 Meat Meter |
| **🧩 Daily Challenge &amp; 🎮 Mini-Arcade Leaderboard** | Crew Arcade (`labs.html`) / Luffy Bot (`play`) | Deterministic daily test-engineering puzzle + streak counter + 30-second run-arrow arcade with local browser leaderboard &amp; copyable score card |
| **🏆 Explorer Passport &amp; Wanted Poster** | Navbar `🏆 0/16` Badge (`labs.html`) | Tracks 16 cross-tab lab achievements (`localStorage`) &amp; renders a downloadable custom PNG Berry Wanted Poster |
| **🏴‍☠️ Grand Line Quest &amp; Gear 5 Theme** | `labs.html` (`#questStrip`) / `theme gear5` | Completes 3 cross-tab missions (Spaghetti VI → Sunny Radar → OpenATE 8/8) to stamp an **Emperor Seal** on your Wanted Poster and unlock the **☁️ Gear 5 Gold/Cloud Theme** |
| **🧭 Away-Tab Title Gag** | Switch Browser Tabs | Switches your tab title dynamically (`⚠️ 5 kV Bus Left Armed! Come back!`, `🧭 Zoro wandered off!`) when navigating away and restores cleanly on return |
| **🧪 Switch Lab &amp; 📱 QR / Offline PWA** | All Lab Headers (incl. Dost.ai) / `📱` | Unified cross-lab switcher dropdown + scannable ISO/IEC 18004 QR code modal &amp; offline-capable Service Worker PWA |
| **🔌 Friday 5:55 PM Bench Fix-It** | Crew Arcade (`labs.html`) | 15-second hardware debug game (fix RS-485 A/B polarity, 10× probe &amp; floating 5 kV ground to stop oscilloscope noise &amp; magic smoke) |
| **🔊 Rack SFX / ☕ Telemetry Popover** | Navbar `🔇` &amp; Footer Health Chip (`labs.html`) | Opt-in muted-by-default Web Audio synth SFX (relays, 5 kV breaker, espresso hiss) + live Magic-Smoke &amp; Espresso Octane diagnostic popover |
| `Ctrl+E` | `dataflow.html` | Toggles seamlessly between Block Diagram and live Front Panel UI |
| `Ctrl+U` (Clean Up Diagram) | `dataflow.html?preset=spaghetti` | Refactors the deliberately chaotic *2014 Intern Spaghetti VI* into clean left-to-right dataflow with confetti toast |
| `H` / `Space` / `C` | `speed-trap.html` | Toggles JET traffic heatmap, pauses radar feed, or clears active speed-trap centroids &amp; citation feed |
| `C` Key | `posture.html` | Calibrates personal desk height (`Pitch / Yaw / Roll` zero baseline) |

---

## 📄 Automated Resume PDF &amp; Headless Chrome UI Audit

- **Auto Resume PDF ([`.github/workflows/resume.yml`](.github/workflows/resume.yml)):** Rebuilds `KIRAN_SHIVAKUMAR_RESUME.pdf` and `resume.pdf` from [`resume.html`](resume.html) via headless Google Chrome on pushes and on the 1st of every month.
- **Automated Chrome UI Audit ([`.github/workflows/ci-audit.yml`](.github/workflows/ci-audit.yml) &amp; [`scripts/ci_audit.py`](scripts/ci_audit.py)):** Checks all 19 HTML pages on every push/PR across mobile (`360×800`) and desktop (`1440×900`) viewports, XML feeds (`sitemap.xml` / `feed.xml`), Light &amp; Gear 5 theme WCAG contrast, mobile drawer toggles, zero runtime JS errors, and zero broken local links.

---

## 📁 Repository Map

```text
kiran10299.github.io/
├── .github/workflows/resume.yml       # Automated Chrome PDF build action
├── .github/workflows/ci-audit.yml     # Automated 19-page Chrome UI, theme & link CI audit
├── scripts/ci_audit.py                # Zero-dependency CDP audit runner
├── site.css                           # Shared design tokens, themes & responsive layout rules
├── index.html                         # Slim front door: 60s View, EN/HI/KN/TA, clickable SVG PAR modals
├── about.html                         # Dedicated Engineering Story, Now Snapshot & 4-Step Debug Log
├── labs.html                          # Dedicated 14-lab directory, Daily Puzzle, Quest, Crew Arcade
├── tools.html                         # Offline bench calculators (4-20 mA, PT100/Type-K, RF, CRC-16, Nyquist)
├── blog.html / feed.xml               # Dedicated Engineering Blog, Case Studies & RSS 2.0 feed
├── crew-hub.js                        # 6-member One Piece vector rigs, Daily Challenge, Leaderboard, SFX/haptics
├── lab-nav.js                         # Unified Switch Lab bar, 14-lab Learn Mode, pure-JS QR modal & SW bootstrap
├── manifest.json / sw.js              # Offline PWA manifest & cache-first service worker
├── robots.txt / sitemap.xml           # Search engine sitemap & crawler hints
├── hil-rack.html                      # 3-bay Split-Screen Virtual HIL Rack
├── rack-tour.html                     # Clickable 6-unit 19-Inch ATE Hardware Rack Tour
├── dataflow.html                      # LabVIEW-style block diagram & Front Panel engine
├── openate.html                       # OpenATE-Engine 8-step PDU Production Test Sequencer
├── edgevibe.html                      # EdgeVibe-Pro 512-pt FFT, Waterfall & Mic Analyzer
├── plc-ladder.html                    # Mitsubishi FX5U 5-rung PLC Ladder & 5 kV Interlock Lab
├── tdms-plotter.html                  # Zero-backend binary NI .tdms & Big-CSV Oscilloscope
├── omnicomm.html                      # OmniComm Studio (9 protocols + camera + HIL sniffer)
├── slam.html                          # 2D LiDAR & Bayesian Occupancy Grid SLAM sandbox
├── models/wear-scar-yolov5.onnx       # Exported FP16 ONNX YOLOv5s wear-scar model (~13.8 MB)
├── vision.html                        # Live YOLOv5s ONNX + R-L Deconv + 96-Ray RANSAC AI lab
├── posture.html                       # Smart Posture & Drowsiness AI Monitor (EAR + 3D pose)
├── gesture.html                       # AI Hand Gesture PC Controller (21-pt Virtual OS + HIL)
├── speed-trap.html                    # AI Trajectory & Speed-Trap Radar + JET Heatmap lab
├── dost-ai.html / nexus-ai.html       # Dost.ai Visual AI Assistant & EngiLab calculators
├── blog-wear-scar-yolo-labview.html   # Case study: YOLO + PyQt5 + LabVIEW TCP metrology
├── blog-hal-mixed-vendor-ate.html     # Guide: Mixed-vendor ATE Hardware Abstraction Layer
├── blog-labview-dataflow-browser.html # Architecture: JS topological dataflow & PID runtime
├── resume.html                        # Printable A4 engineering resume source
├── KIRAN_SHIVAKUMAR_RESUME.pdf        # Auto-built downloadable resume PDF
├── og-preview.png                     # Open Graph / README preview card (1200x630)
└── README.md                          # Repository documentation
```

---

## 🚀 Run Locally

Because `BroadcastChannel`, `WebSerial`, dynamic ES modules, and opt-in webcam tracking require an HTTP(S) origin rather than `file://`, serve the repository with any static HTTP server:

```bash
git clone https://github.com/kiran10299/kiran10299.github.io.git
cd kiran10299.github.io
python -m http.server 8000
```

Then open **`http://localhost:8000`** in Chrome or Edge.
