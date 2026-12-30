<div align="center">

# ⚡ Kiran Shivakumar — Interactive Engineering Portfolio &amp; 42 Live Browser &amp; Arcade Labs

**LabVIEW ATE · Embedded Fieldbus · 3D Parametric CAD · Robotics &amp; 2D SLAM · Optical &amp; Biometric AI**

[![Live Site](https://img.shields.io/badge/Live%20Portfolio-kiranshivakumar.com-38bdf8?style=for-the-badge&logo=googlepages&logoColor=white)](https://kiranshivakumar.com/)
[![Interactive Labs](https://img.shields.io/badge/Browser%20Labs-42%20Live%20Workbenches-10b981?style=for-the-badge)](#interactive-browser-workbench-42-labs)
[![LabVIEW Arcade](https://img.shields.io/badge/LabVIEW%20Suite-13%20Browser%20Labs-facc15?style=for-the-badge)](#labview-browser-arcade--engineering-suite-13-live-labs)
[![Play Lab v3](https://img.shields.io/badge/Play%20Lab-12%20Flagship%20Games-f97316?style=for-the-badge)](#play-lab-v3--grand-line-arcade)
[![Architecture](https://img.shields.io/badge/Stack-Zero--Backend%20Vanilla%20JS-a78bfa?style=for-the-badge)](#architecture--live-buses)
[![Auto PDF](https://img.shields.io/badge/Resume%20PDF-GitHub%20Actions-f59e0b?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/kiran10299/kiran10299.github.io/blob/master/.github/workflows/resume.yml)

<br/>

[![Portfolio Preview](og-preview.png)](https://kiranshivakumar.com/)

</div>

---

## 👋 Overview

Welcome to the source repository for **[kiranshivakumar.com](https://kiranshivakumar.com/)** — a zero-backend interactive engineering showcase and live simulation workbench built by **Kiran Shivakumar** (*B.E. Mechatronics, Bengaluru* · *Application Engineer at Ducom Aerospace*, formerly *LabVIEW Developer at Access Automation* with **5+ years** across aerospace, nuclear, power, and tribology test systems for **ISRO (SAC)**, **NPCIL**, **Tata Power**, **GACL**, **LG India**, and **Oman Fiber Optics**).

Instead of static screenshots alone, every core discipline includes a real, inspectable tool running **directly in your browser**: compare binary LabVIEW `.vi` files, explode a real **Build123d / OpenCASCADE 3D CAD assembly**, scan an ISO QR code to **drive the portfolio from your phone**, measure real mic audio with a **dual-trace FFT oscilloscope**, test **YOLOv5s ONNX** wear-scar metrology, wire a **5 kV FX5U PLC ladder**, or race a friend in real time.

---

## 🧪 Interactive Browser Workbench (42 Labs)

All **42 standalone engineering &amp; arcade labs** are committed and synced in this repository and run directly in Chrome/Edge/Safari/mobile with zero server install required:

| # | Live Lab | File | What It Does &amp; How to Use It |
| :-: | :--- | :--- | :--- |
| 1 | **[Split-Screen Virtual HIL Rack](https://kiranshivakumar.com/hil-rack.html)** | `hil-rack.html` | Docks **Dataflow Playground**, **2D SLAM**, and **OmniComm** side-by-side over `BroadcastChannel`. Rotate the knob to drive the rover while sniffing live SCPI frames, or hit **HIL E-Stop**. |
| 2 | **[19-Inch ATE Hardware Rack Tour](https://kiranshivakumar.com/rack-tour.html)** | `rack-tour.html` | Clickable 6-unit 3D chassis (**Keysight PNA-X**, **OpenATE**, **FX5U 5 kV PLC**, **EdgeVibe/GM10**, **Ducom Vision**, **SLAM Dock**) with live SCPI/Modbus probing &amp; fault injection. |
| 3 | **[Dataflow Playground](https://kiranshivakumar.com/dataflow.html)** | `dataflow.html` | LabVIEW-style Block Diagram &amp; `Ctrl+E` Front Panel, **While/For/Case/Event/Sequence** structures, Shift Registers, PID + Thermal Plant, Mic/WebSerial DAQ &amp; **Spaghetti VI Detox (`Ctrl+U`)**. |
| 4 | **[OpenATE-Engine Test Sequencer](https://kiranshivakumar.com/openate.html)** | `openate.html` | 8-step **DC-DC PDU Qualification** executive with editable limits, **Lab Gremlins**, live SCPI HAL log &amp; HTML/CSV test reports ([OpenATE-Engine](https://github.com/kiran10299/OpenATE-Engine)). |
| 5 | **[EdgeVibe-Pro FFT &amp; Spectrogram](https://kiranshivakumar.com/edgevibe.html)** | `edgevibe.html` | **512-pt Radix-2 FFT**, Inferno **Waterfall Spectrogram**, BPFO bearing faults, **ISO 10816-3**, **Modbus Holding Regs (`40001–40008`)**, audio synth &amp; opt-in Live Mic FFT. |
| 6 | **[FX5U PLC Ladder &amp; 5 kV Interlock](https://kiranshivakumar.com/plc-ladder.html)** | `plc-ladder.html` | Live-energized 5-rung **Mitsubishi FX5U ladder diagram**, editable `TON` precharge timer, dual-channel E-Stop, **5 kV HV Chamber Twin** &amp; Door-Bypass arc fault simulator. |
| 7 | **[NI `.tdms` &amp; Big-CSV Oscilloscope](https://kiranshivakumar.com/tdms-plotter.html)** | `tdms-plotter.html` | Drop binary LabVIEW **`.tdms`** or huge `.csv` logs directly in browser RAM with **60 fps LTTB downsampling** (50k–65k pts), dual `Δt/Δy` cursors &amp; FFT overlay. |
| 8 | **[OmniComm Studio](https://kiranshivakumar.com/omnicomm.html)** | `omnicomm.html` | Universal device console for **SCPI/VISA**, **RS-232**, **Modbus RTU/TCP**, **TCP/UDP/Telnet**, **CAN 2.0A/B**, **USB/TCP Camera**, CRC-16 calculator &amp; WebSerial. |
| 9 | **[2D LiDAR &amp; SLAM Sandbox](https://kiranshivakumar.com/slam.html)** | `slam.html` | **360° Raycast 2D LiDAR**, **Bayesian Log-Odds Occupancy Grid**, **Frontier Exploration**, inflated **A\* path planning**, obstacle painting, WASD teleop &amp; **Phone Remote control**. |
| 10 | **[Live YOLOv5 Wear-Scar AI](https://kiranshivakumar.com/vision.html)** | `vision.html` | Runs custom-trained **`best.pt` (13.8 MB FP16 ONNX in WASM)** in browser + **Richardson–Lucy deconvolution**, **96-ray elliptical RANSAC** oil-bulge rejection &amp; 3-panel PNG export. |
| 11 | **[Smart Posture &amp; Drowsiness AI](https://kiranshivakumar.com/posture.html)** | `posture.html` | Zero-camera **3D FaceMesh** + `solvePnP` head pose, **EAR** microsleep / **MAR** yawn alerts, **C1–C7 spine load** &amp; opt-in MediaPipe webcam mode. |
| 12 | **[AI Hand Gesture PC Controller](https://kiranshivakumar.com/gesture.html)** | `gesture.html` | **21-landmark** hand kinematics steering a **Virtual Desktop OS** (pinch click, right-click, peace-sign air scroll, fist drag) + opt-in MediaPipe webcam + SLAM HIL bridge. |
| 13 | **[AI Trajectory &amp; Speed-Trap Radar](https://kiranshivakumar.com/speed-trap.html)** | `speed-trap.html` | Euclidean centroid tracker, draggable calibrated **Gate A / B (`Δd/Δt`)**, trajectory trails, **JET heatmap**, `km/h` histogram &amp; opt-in video upload. |
| 14 | **[Dost.ai Personal AI OS](https://kiranshivakumar.com/dost-ai.html)** | `dost-ai.html` | Cross-device assistant with Cloudflare Edge proxy, live search, voice wake, EngiLab calculators &amp; KV sync ([NexusAI-Android-Assistant](https://github.com/kiran10299/NexusAI-Android-Assistant)). |
| 15 | **[LabVIEW Diff Studio v7](https://kiranshivakumar.com/labview-diff.html)** | `labview-diff.html` | Zero-license **2-VI side-by-side binary `.vi`/`.ctl` diff &amp; grep** directly in browser (`BDHb`/`FPHb`/SubVIs/SCPI/Enums), plus walkthrough video &amp; SVG reports ([LabVIEW-Diff-Studio](https://github.com/kiran10299/LabVIEW-Diff-Studio)). |
| 16 | **[Debug My Broken ATE Bench](https://kiranshivakumar.com/bench-debug.html)** | `bench-debug.html` | Playable **4-level fault-finding escape room**: Tata Power 5 kV coil, GACL 19× GM10 Modbus freeze, ISRO PNA-X `-113` SCPI error, and Ducom oil-bulge focus. |
| 17 | **[19-Inch ATE Rack Configurator](https://kiranshivakumar.com/rack-builder.html)** | `rack-builder.html` | Drag-and-snap **6U hardware rack builder** auto-generating a live SVG wiring bus diagram, power/U budget &amp; downloadable `.txt` engineering spec. |
| 18 | **[Phone → Desktop QR Wireless Remote](https://kiranshivakumar.com/remote.html)** | `remote.html` | Offline ISO/IEC 18004 pure-JS QR code (OpenCV verified) turning **any phone into a wireless Joystick, Rotary Dial &amp; 5 kV E-Stop** driving `slam.html`, `twin3d.html`, and `scope.html` across tabs **and across Wi-Fi/5G** via Cloudflare Worker KV (`/api/remote`). |
| 19 | **[3D Exploded Mechatronics Twin](https://kiranshivakumar.com/twin3d.html)** | `twin3d.html` | **4 real Build123d / OpenCASCADE 7.9.3 assemblies** with downloadable `.STEP` files: **Tribology Fixture** (`tribology_fixture.step`, 12 solids, analytical Euler–Bernoulli bending stress `σ = M·c/I`), **ISRO-Style Dual-Axis RF Antenna Gimbal** (`rf_gimbal.step`, 9 parts, Az/El kinematics, Polar Sky Plot, LEO/GEO pass &amp; Friis link budget), and **Parallel-Jaw Servo Gripper** (`gripper.step`, 8 parts, jaw stroke &amp; pinch force). Zero-CDN back-face-culled viewer (`0%` idle CPU). |
| 20 | **[Pocket Oscilloscope &amp; Live Mic FFT](https://kiranshivakumar.com/scope.html)** | `scope.html` | Real Web Audio API dual-trace oscilloscope with **rising/falling Trigger Lock**, **2048-pt Hann FFT**, **THD %**, musical pitch readout, built-in function generator, PNG capture &amp; **Sonic Echo Chirp** distance ping. |
| 21 | **[Field Engineer Rush (60s Chaos Game)](https://kiranshivakumar.com/field-rush.html)** | `field-rush.html` | WarioWare-style **8 frantic 5-second emergencies** (5 kV arc flash, dropped COM4, frozen Modbus node, SCPI `-113`, oil-bulge focus, ground torque, client walk-in, filter coffee save) with Web Audio SFX &amp; downloadable **Field Survivor Badge PNG**. |
| 22 | **[Instant ATE Architecture Generator](https://kiranshivakumar.com/arch-gen.html)** | `arch-gen.html` | Type *any* test problem (e.g., *800 V EV battery*, *ISRO RF sweep*, *automated masala chai*) → generates a **6-tier signal-flow SVG**, Rack-U &amp; power budget, BOM markdown &amp; SVG/PNG export. |
| 23 | **[Live Instrument Bench Console](https://kiranshivakumar.com/bench-live.html)** | `bench-live.html` | Pairs with localhost `device-agent/bench_bridge.py` (`127.0.0.1:8765`) or built-in Keysight 34461A / GM10 SIM: SCPI terminal, Modbus FC03 register poller, strip chart, alarms &amp; CSV/JSON export. |
| 24 | **[PID &amp; Control-Loop Tuning Lab](https://kiranshivakumar.com/pid-lab.html)** | `pid-lab.html` | Real RK2 midpoint ODE solver (`dt=10 ms`) for RF Gimbal Servo, 5 kV Thermal Chamber &amp; DC Motor with anti-windup, derivative filter, plant animation &amp; LabVIEW/ST/Python codegen. |
| 25 | **[Mini TestStand — ATE Test Sequencer](https://kiranshivakumar.com/seq-lab.html)** | `seq-lab.html` | Zero-backend **Setup → Main → Cleanup** sequencer with live SCPI/Modbus execution, safe Cleanup-on-Fail/Abort, batch 10× **Cpk &amp; First-Pass Yield** histogram, and downloadable HTML/JSON test reports. |
| 26 | **[Logic Analyzer &amp; Protocol Decoder](https://kiranshivakumar.com/logic-lab.html)** | `logic-lab.html` | Digital timing diagram &amp; hex-to-waveform encoder decoding **UART 8N1**, **SPI Mode 0**, **I2C ACK/NACK**, and **Modbus RTU CRC-16** with fault injection &amp; timing cursors. |
| 27 | **[RF Smith Chart &amp; Touchstone Studio](https://kiranshivakumar.com/rf-smith.html)** | `rf-smith.html` | Drop real `.s1p`/`.s2p` VNA files (or X-band patch / coax demos) → interactive **Smith Chart**, S11 return loss, VSWR, impedance `Z = R+jX`, and live **L-section L/C matcher**. |
| 28 | **[Cable Hell — EMI Routing Arcade](https://kiranshivakumar.com/cable-hell.html)** | `cable-hell.html` | 3-level 19-inch ATE rack cable-routing puzzle: route 5 kV HV, RF SMA, RS-485 &amp; 24 V DC without EMI crosstalk sparks! |
| 29 | **[SCPI Synth &amp; Relay Beatbox](https://kiranshivakumar.com/scpi-synth.html)** | `scpi-synth.html` | 16-step Web Audio hardware drum machine (5 kV Contactor, Keysight `-113`, Relay Hi-Hat, NEMA Stepper) with live scope &amp; 16-bit `.WAV` export. |
| 30 | **[Mission Control Room (Launch Sim)](https://kiranshivakumar.com/mission-ctrl.html)** | `mission-ctrl.html` | ISRO-style `T−60 s` terminal countdown arcade: clear random `T−22 s` faults across `PROP / RF-LOCK / AVIONICS / RANGE` for **LIFTOFF**, or slam **ABORT + Pad Deluge**. |
| 31 | **[LiDAR Bot Sumo Arena](https://kiranshivakumar.com/lidar-sumo.html)** | `lidar-sumo.html` | Zero-latency **60 Hz fixed-timestep** sumo duel (1P vs LiDAR AI or 2P local `WASD` vs Arrows) with boost rings, elastic knockback &amp; best-of-3 rounds. |
| 32 | **[Magic-Smoke Escape Room](https://kiranshivakumar.com/chip-escape.html)** | `chip-escape.html` | 90-second 4-puzzle hardware escape room (`RESET#`, RS-485 A/B polarity, 3.3V→5V jumper, Modbus float endianness) with **Zero Magic Smoke** PNG certificate. |
| 33 | **[Wire the VI](https://kiranshivakumar.com/wire-vi.html)** | `wire-vi.html` | 6-level LabVIEW Block Diagram wiring puzzle with strict wire type checking, broken wires, 💡 Highlight Execution, Error-In bypass &amp; Clean-Wire score. |
| 34 | **[LabVIEW Performance &amp; Buffer Allocation Lab](https://kiranshivakumar.com/lv-perf.html)** | `lv-perf.html` | Toggle 4 classic bottlenecks (`Build Array`, `Property Node`, `Local Var`, inline disk I/O) and watch live Buffer Dots, RAM growth, `µs` jitter &amp; `-200279` risk. |
| 35 | **[QMH vs DQMH Live Architecture Simulator](https://kiranshivakumar.com/lv-arch.html)** | `lv-arch.html` | Compare Flat Loop, Producer/Consumer, QMH &amp; DQMH under live Modbus timeouts, UI click storms, disk stalls &amp; 5 kV E-Stop fault injection + `.md` export. |
| 36 | **[LabVIEW Error-Code &amp; VISA/DAQmx Debugger](https://kiranshivakumar.com/lv-errors.html)** | `lv-errors.html` | Instant decimal/hex lookup &amp; guided triage for 24 real NI errors (`-200279`, `-1073807339`, `-350000`, `56/66`, `1055`, `1097`, SCPI `-113`) with retry patterns. |
| 37 | **[Quick Drop Speedrun — Keyboard Ninja](https://kiranshivakumar.com/lv-quickdrop.html)** | `lv-quickdrop.html` | 60-second arcade trainer covering **18 real LabVIEW shortcuts &amp; Quick Drop combos** with browser-safe command deck, `×5` combo multiplier, reaction-time telemetry &amp; Sensei ranks. |
| 38 | **[Spaghetti VI Surgeon — Refactoring Boss](https://kiranshivakumar.com/lv-surgeon.html)** | `lv-surgeon.html` | Rescue `Main_FINAL_v9_DO_NOT_TOUCH.vi` before a **90s Customer FAT deadline**! Surgically fix 7 smells (coercion dots, 12-frame sequence, 99% CPU spin, race, Build Array leak). |
| 39 | **[VI Icon Editor &amp; 4-2-2-4 Connector Pane Studio](https://kiranshivakumar.com/lv-icon.html)** | `lv-icon.html` | Authentic **32×32 pixel editor** with 3×5 bitmap header banners, industrial glyph stamps, NI palette, interactive **4-2-2-4 Connector Pane**, `32/256px PNG` &amp; SubVI spec `.md` export. |
| 40 | **[JKI / Enum State Machine Builder](https://kiranshivakumar.com/lv-fsm.html)** | `lv-fsm.html` | Visual state graph &amp; live stepper (**5 kV Chamber**, **ISRO RF Sweep**, **Vision QA**) with FIFO queue, **LIFO Priority E-Stop**, deadlock linter, Mermaid &amp; JKI macro export. |
| 41 | **[NI CLAD / CLD Visual Trap Arena](https://kiranshivakumar.com/lv-clad.html)** | `lv-clad.html` | Timed `10:00` 10-question exam of authentic SVG Block Diagram traps (auto-indexing, FGV shift registers, `Merge Errors`, U8 wrap, Event lockup) with **💡 Highlight Execution** &amp; PNG badge. |
| 42 | **[LabVIEW Dataflow Beat &amp; Synth Sequencer](https://kiranshivakumar.com/lv-synth.html)** | `lv-synth.html` | Playable **While Loop BPM clock**, auto-indexing 8-step **For Loop**, **Case Structure** scales (incl. Carnatic!) &amp; live Web Audio oscilloscope with glowing `DBL/I32/BOOL` tokens. |

> **Plus Bonus Experiences:**
> - **[LabVIEW Block Diagram Quiz &amp; Cert (`lv-quiz.html`)](https://kiranshivakumar.com/lv-quiz.html)** — 12 visual SVG traps (Junior / Mid / Senior / Full Gauntlet) with explanations &amp; downloadable **LabVIEW Readiness Certificate PNG**.
> - **[Live 2P Bench Race Arena (`bench-race.html`)](https://kiranshivakumar.com/bench-race.html)** — Head-to-head 5-sprint ATE race (Solo vs AI Rival or live 2-tab / cross-device multiplayer via `/api/remote`).

---

## 🎮 LabVIEW Browser Arcade &amp; Engineering Suite (13 Live Labs)

A zero-license, zero-install browser collection built specifically for **LabVIEW developers, NI certification candidates, and test engineers**:

| Live Experience | Mode / Format | Key LabVIEW Concepts Covered |
| :--- | :--- | :--- |
| **[Quick Drop Speedrun](https://kiranshivakumar.com/lv-quickdrop.html)** | 60s Arcade / Practice | 18 shortcuts (`Ctrl+U/E/B/H/Space`, Quick Drop `I/R/W/D/P/T`), browser-safe deck, `ms` reaction |
| **[Spaghetti VI Surgeon](https://kiranshivakumar.com/lv-surgeon.html)** | 90s FAT Boss / Audit | Coercion dots, Stacked Sequence→State Machine, 0 ms spin loop, Local Var race, `Build Array` leak |
| **[32×32 Icon &amp; 4-2-2-4 Studio](https://kiranshivakumar.com/lv-icon.html)** | Creative Studio + Export | Pixel art, 3×5 header font, industrial glyphs, wire-typed connector pane, PNG + Markdown spec |
| **[JKI / Enum State Machine Lab](https://kiranshivakumar.com/lv-fsm.html)** | Interactive Stepper | FIFO vs LIFO front-of-queue E-Stop, deadlock/orphan linter, Mermaid `stateDiagram-v2` &amp; JKI export |
| **[NI CLAD / CLD Trap Arena](https://kiranshivakumar.com/lv-clad.html)** | 10:00 Exam / Study | Auto-indexing `min(N,len)`, FGV shift registers, `N=0`, hollow tunnels, `Merge Errors`, U8 wrap |
| **[Dataflow Beat &amp; Synth](https://kiranshivakumar.com/lv-synth.html)** | Web Audio Toy | `While Loop` BPM clock, auto-indexing `For Loop`, `Case Structure` scales, Highlight Execution |
| **[Wire the VI](https://kiranshivakumar.com/wire-vi.html)** | 6-Level Puzzle | Strict wire typing, broken wires, Error-In bypass, Clean-Wire crossing score |
| **[LV Perf &amp; Buffer Dots](https://kiranshivakumar.com/lv-perf.html)** | Interactive Profiler | Buffer Allocation Dots, Property Nodes, UI-thread switches, `-200279` overflow risk |
| **[QMH vs DQMH Simulator](https://kiranshivakumar.com/lv-arch.html)** | Fault Injection Sim | Flat Loop vs P/C vs QMH vs DQMH under Modbus stalls, UI storms &amp; E-Stop |
| **[NI Error-Code Debugger](https://kiranshivakumar.com/lv-errors.html)** | Triage Console | 24 decimal/hex DAQmx, VISA, TCP, SCPI &amp; CLI error codes with retry snippets |
| **[Dataflow Playground](https://kiranshivakumar.com/dataflow.html)** | Full Sandbox | Block Diagram ↔ `Ctrl+E` Front Panel, loops, PID plant &amp; WebSerial DAQ |
| **[LabVIEW Diff Studio](https://kiranshivakumar.com/labview-diff.html)** | Browser Inspector | Zero-license 2-VI binary RSRC diff, call graph &amp; `.ctl` TypeDef codegen |
| **[LabVIEW Visual Quiz](https://kiranshivakumar.com/lv-quiz.html)** | Quiz + PNG Cert | 12 visual traps across Junior/Mid/Senior tiers |

---

## 🎮 Play Lab v3 &amp; Grand Line Arcade

Open **[kiranshivakumar.com/fun.html](https://kiranshivakumar.com/fun.html)** for a full game &amp; adventure playground:
- **🏴‍☠️ Grand Line: Lab Adventure RPG** — 6-island SVG voyage (*Vidhana Harbor → Silk Board Strait → ISRO RF Isle → 5 kV Storm Island → Oil-Bulge Cavern → Laugh Tale Boss*), moving sailing ship, inventory items, HP/Caffeine bars, branching choices &amp; turn-based boss fight vs. **The Spaghetti VI Kraken**.
- **🚗 Silk Board Drift** — 3-lane endless night-Bengaluru highway racer dodging autos, potholes &amp; 5 kV cones while grabbing coffee nitro &amp; berries.
- **⚡ 5 kV Simon Relay** — 4-quadrant PLC interlock memory sequence with Web Audio synth chimes.
- **🐛 Whack-a-Bug! Server Rack** — 25s reflex frenzy (*don't whack Luffy!*).
- **🎨 Real Anime Crew Wanted Poster Maker** — Uses all 4 crew portraits (`assets/crew/crew-*.png`), custom bounty slider &amp; PNG download.
- **🏆 Persistent Adventure XP (`Lv 1 → Lv 10`) &amp; 8 Collectible Badges** saved locally in `localStorage`.

---

## ✨ Site-Wide Features

- **Living Portfolio Soul v2 (`assets/living-soul.js`):** Cursor-following SVG companion orb with 9 animated moods (`happy`, `dizzy`, `sleepy`, `curious`, `hurt`, `excited`, `suspicious`, `proud`, `shy`), 12 zero-lag behavioral sensors (scroll speed, slow reading, skipped sections, backtracking, idle, tab-switch, exit-intent, copy, CTA hovers, poking), opt-in Web Audio synth voice chirps, **Visit Diary**, `Witty / Polite / Quiet` toggle, and cross-lab event bridge (`window.ksSoulEvent`).
- **6-Act Proof-First Reorganization &amp; Right-Edge Chapter Rail (`index.html`):** Single-row hero controls, Guided 3-Path Strip above stats, proof-first ordering (`Projects → Experience → About → 4 Flagship Labs`), clean Corporate mode (hides `#luffyBotFab` by default), and a 6-dot glowing chapter rail (`#ksChapterRail`).
- **Unified Top Arcade Shelf (`fun.html`):** Features all **12 flagship playable games** (`Magic-Smoke Escape`, `LiDAR Bot Sumo`, `SCPI Synth`, `Cable Hell`, `Mission Control`, `Field Rush`, `2P Bench Race`, `Wire the VI`, `Quick Drop Speedrun`, `Spaghetti VI Surgeon`, `CLAD/CLD Arena`, `Dataflow Synth`) with saved local high-score medals.
- **4-Crew Interactive Video Tour (`index.html#portfolioVideoTour`):** `3:01` animated cinema featuring Luffy, Zoro, Nami &amp; Franky with neural voiceovers in **English, Hindi, Kannada &amp; Tamil**, word-by-word karaoke subtitles, speed toggle (`1×/1.25×/1.5×`), clickable active speaker guide, `⚡ Gear 5 Spark!` reactions, and dual on-video hotspots.
- **Executive ↔ 2 AM War Story X-Ray Curtain (`assets/xray-curtain.js`):** Full `0%–100%` draggable before/after slider on `index.html` &amp; `cases.html` with `Executive` / `50/50` / `2 AM Story` quick-snap pills and keyboard arrows.
- **Voice-Controlled Navigation (`assets/voice-nav.js`):** Floating **`🎙️`** mic pill on `index.html`, `labs.html`, and `fun.html` (Web Speech API + typed fallback). Say *"Open 3D twin"*, *"LabVIEW quiz"*, *"Bench race"*, *"Show ISRO"*, or *"Match my JD"*.
- **Privacy First:** Webcams, microphones, WebSerial, and synthesized audio SFX are **strictly opt-in and off by default**.

---

## 🔗 Architecture &amp; Live Buses

1. **Same-Device Cross-Tab HIL Bus:** `BroadcastChannel('ks_hil_bus_v1')` connects `dataflow.html`, `gesture.html`, `slam.html`, and `omnicomm.html` in real time.
2. **Cross-Network Phone ↔ Desktop Relay:** `assets/remote-bus.js` pairs local `BroadcastChannel` with Cloudflare Worker KV endpoint `https://dost-ai-proxy.kiran10299.workers.dev/api/remote` (`cloudflare-worker/dost-proxy-worker.js`) so a real phone on 5G/Wi-Fi can drive `remote.html`, `slam.html`, `twin3d.html`, `scope.html`, and `bench-race.html` live.

---

## 📁 Key Files

```text
kiranshivakumar.com/
├── index.html                        # Portfolio home (4-Crew Video Tour, X-Ray Curtain, JD Matcher)
├── labs.html                         # Directory hub for all 42 standalone browser & arcade labs
├── fun.html                          # Play Lab v3 (Grand Line RPG, 12 Flagship Games, Leaderboard, Daily Puzzle)
├── twin3d.html                       # 4 real Build123d 3D CAD twins (Tribology, RF Gimbal, Gripper, X-Y-Z Gantry)
├── assets/cad/tribology_fixture.step # Real ISO 10303-21 STEP CAD assembly (12 solids)
├── assets/cad/rf_gimbal.step         # Dual-axis RF antenna gimbal STEP (9 parts)
├── assets/cad/gripper.step           # Parallel-jaw servo gripper STEP (8 parts)
├── assets/cad/gantry_stage.step      # Optical wear-scar X-Y-Z inspection gantry STEP (9 parts)
├── assets/cad/*.json                 # Compact meshes + real OCCT volume/mass metadata
├── device-agent/bench_bridge.py      # Localhost SCPI/Serial/Modbus TCP HTTP bridge (127.0.0.1:8765)
├── bench-live.html                   # Live SCPI/Modbus instrument console + strip chart + CSV
├── pid-lab.html                      # RK2 ODE PID tuning lab + LabVIEW/ST/Python codegen
├── seq-lab.html                      # Mini TestStand Setup/Main/Cleanup sequencer + Cpk reports
├── logic-lab.html                    # UART / SPI / I2C / Modbus RTU CRC-16 logic analyzer
├── rf-smith.html                     # RF Smith Chart & Touchstone .s1p/.s2p L-match studio
├── cable-hell.html                   # 3-level 19-inch ATE rack EMI cable-routing arcade
├── scpi-synth.html                   # 16-step low-latency Web Audio beatbox + .WAV export
├── mission-ctrl.html                 # T-60s Launch Sim with T-22s anomalies & deluge abort
├── lidar-sumo.html                   # 60 Hz fixed-timestep 1P AI / 2P robot sumo arena
├── chip-escape.html                  # 90s Magic-Smoke hardware escape room + PNG cert
├── wire-vi.html                      # 6-level LabVIEW Dataflow & Clean-Wire puzzle game
├── lv-perf.html                      # LabVIEW Buffer Allocation Dots & RT jitter profiler
├── lv-arch.html                      # Flat Loop vs P/C vs QMH vs DQMH fault simulator
├── lv-errors.html                    # 24 NI DAQmx/VISA/TCP/CLI/SCPI error debugger
├── lv-quickdrop.html                 # 60s Quick Drop Speedrun (18 LabVIEW shortcuts, ×5 combo)
├── lv-surgeon.html                   # Spaghetti VI Surgeon (90s FAT boss fight, 7 live fixes)
├── lv-icon.html                      # 32×32 VI Icon Editor & 4-2-2-4 Connector Pane Studio
├── lv-fsm.html                       # JKI / Enum State Machine Builder & LIFO E-Stop stepper
├── lv-clad.html                      # NI CLAD / CLD Visual Trap Arena (10 SVG traps + PNG badge)
├── lv-synth.html                     # LabVIEW Dataflow Beat & Synth Sequencer (Web Audio + scope)
├── assets/living-soul.js             # Sentient companion v2 (moods, diary, chirps, cross-lab bridge)
├── assets/lv-graph.js                # Interactive SubVI & .ctl call-graph / blast-radius explorer
├── remote.html                       # OpenCV-verified QR Phone ↔ Desktop remote controller
├── assets/remote-bus.js              # BroadcastChannel + Cloudflare Worker KV relay client
├── scope.html                        # Live Mic dual-trace oscilloscope, FFT, THD% & echo chirp
├── field-rush.html                   # 60s Field Engineer chaos micro-game + badge PNG
├── arch-gen.html                     # Prompt → 6-tier ATE architecture SVG generator
├── lv-quiz.html                      # 12-question visual LabVIEW Quiz + Certificate PNG
├── bench-race.html                   # 2-player live ATE debugging sprint race (or AI rival)
├── assets/voice-nav.js               # Floating Web Speech API site navigator
├── assets/xray-curtain.js            # 0–100% Executive ↔ 2 AM War Story curtain
├── assets/og-*.png                   # Custom 1200×630 Open Graph preview cards
├── assets/kiran-card-qr.png          # OpenCV-verified QR for kiranshivakumar.com/card.html
├── scripts/sync_labs_meta.py         # Auto-sync lab/CAD counts, sitemap, GitHub About & profile README
├── .github/workflows/sync-labs-meta.yml # Runs sync_labs_meta.py automatically on pushes to master
├── cloudflare-worker/dost-proxy-worker.js # Edge AI + KV Sync + /api/remote relay worker
├── lab-nav.js / sw.js / sitemap.xml  # Cross-lab switcher, PWA cache (ks-labs-v77) & SEO map
└── resume.html / resume.pdf / KIRAN_SHIVAKUMAR_RESUME.pdf
```

---

## 🚀 Run Locally

Serve over HTTP (required for `BroadcastChannel`, `Web Audio`, `getUserMedia`, and `fetch`):

```bash
git clone https://github.com/kiran10299/kiran10299.github.io.git
cd kiran10299.github.io
python -m http.server 8000
```

Open **`http://localhost:8000`** in Chrome or Edge.

To deploy your own cross-network Phone Remote relay, paste `cloudflare-worker/dost-proxy-worker.js` into a Cloudflare Worker (with optional `DOST_SYNC_KV` namespace binding) and update `WORKER_BASE` in `assets/remote-bus.js`.
