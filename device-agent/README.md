# Local Hardware Bridge (`bench_bridge.py`)

Minimal localhost-only Python bridge connecting real **Serial/COM SCPI instruments**, **TCP/IP SCPI (`5025`)**, and **Modbus TCP PLCs (`502`)** straight to `kiranshivakumar.com/omnicomm.html` (or any local browser tool).

## Quick Start

```bash
# Zero-hardware simulator (Keysight 34461A DMM + Yokogawa GM10 Modbus TCP)
python bench_bridge.py --sim

# Automated self-test
python bench_bridge.py --sim --self-test

# Real hardware mode (install pyserial only if using COM/USB-Serial ports)
pip install pyserial
python bench_bridge.py --port 8765
```

## Endpoints (`http://127.0.0.1:8765`)
- `GET /api/status` — uptime, mode, `pyserial` status, TX/RX counters
- `GET /api/ports` — list local COM / USB-Serial ports
- `POST /api/scpi` — `{"cmd":"*IDN?", "mode":"sim"|"tcp"|"serial", "host":"127.0.0.1", "port":5025}`
- `POST /api/modbus` — `{"host":"127.0.0.1", "port":502, "unit_id":1, "addr":0, "count":4}`

## Safety
- Bound strictly to `127.0.0.1` (never exposed to LAN/WAN)
- CORS allowlist restricted to `https://kiranshivakumar.com` & `http://localhost`
- Zero arbitrary shell execution; strict command & register-count bounds
