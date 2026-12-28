#!/usr/bin/env python3
"""
bench_bridge.py — Minimal Local Hardware Bridge (Serial / SCPI TCP / Modbus TCP -> Browser HTTP)

Connects real bench instruments to kiranshivakumar.com/omnicomm.html (or any local web app)
over strictly localhost-bound HTTP (127.0.0.1:8765) with zero arbitrary shell execution.

Modes:
  python bench_bridge.py --sim            # Zero-hardware simulator (Keysight DMM + GM10 Modbus)
  python bench_bridge.py --port 8765      # Real hardware mode (auto-uses pyserial if installed)
  python bench_bridge.py --sim --self-test# Runs automated verification suite and exits 0

Safety controls:
  - Bound strictly to 127.0.0.1 (never exposed to LAN/WAN)
  - Strict CORS allowlist (kiranshivakumar.com + localhost)
  - Command length & timeout guards; read-only port enumeration
"""

from __future__ import annotations

import argparse
import json
import math
import random
import socket
import struct
import sys
import threading
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

try:
    import serial  # type: ignore
    import serial.tools.list_ports  # type: ignore
    HAS_SERIAL = True
except Exception:
    HAS_SERIAL = False

ALLOWED_ORIGINS = {
    "https://kiranshivakumar.com",
    "https://www.kiranshivakumar.com",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
}

STATE: dict[str, Any] = {
    "sim": False,
    "started_at": time.time(),
    "tx_count": 0,
    "rx_count": 0,
    "last_error": "",
    "sim_output_on": False,
}


def sim_scpi_reply(cmd: str) -> str:
    c = cmd.strip().upper()
    t = time.time() - STATE["started_at"]
    if c == "*IDN?":
        return "KEYSIGHT TECHNOLOGIES,34461A,MY57201948,A.03.01-03.15-03.01 (SIM)"
    if c == "*RST":
        STATE["sim_output_on"] = False
        return "OK"
    if c == "OUTP ON":
        STATE["sim_output_on"] = True
        return "OK"
    if c == "OUTP OFF":
        STATE["sim_output_on"] = False
        return "OK"
    if c in ("MEAS:VOLT:DC?", "READ?"):
        base = 24.0 if STATE["sim_output_on"] else 0.002
        return f"{base + 0.015 * math.sin(t * 2.1) + random.uniform(-0.003, 0.003):.6f}"
    if c == "MEAS:CURR:DC?":
        base = 1.42 if STATE["sim_output_on"] else 0.0001
        return f"{base + 0.02 * math.cos(t * 1.4) + random.uniform(-0.002, 0.002):.6f}"
    if c == "MEAS:FREQ?":
        return f"{50.0 + 0.03 * math.sin(t * 0.8):.4f}"
    if c == "SYST:ERR?":
        return '+0,"No error"'
    return f'-113,"Undefined header: {cmd[:32]}"'


def send_tcp_scpi(host: str, port: int, cmd: str, timeout: float = 1.5) -> str:
    if len(cmd) > 256:
        raise ValueError("SCPI command exceeds 256-char guard")
    payload = (cmd.strip() + "\n").encode("ascii", errors="replace")
    with socket.create_connection((host, port), timeout=timeout) as sock:
        sock.settimeout(timeout)
        sock.sendall(payload)
        if "?" not in cmd:
            return "OK"
        chunks: list[bytes] = []
        while True:
            b = sock.recv(1024)
            if not b:
                break
            chunks.append(b)
            if b"\n" in b:
                break
        return b"".join(chunks).decode("ascii", errors="replace").strip()


def read_modbus_tcp(host: str, port: int, unit_id: int, addr: int, count: int, timeout: float = 1.2) -> list[int]:
    if not (1 <= count <= 32):
        raise ValueError("count must be 1..32")
    if STATE["sim"]:
        t = time.time() - STATE["started_at"]
        return [int(2300 + 25 * math.sin(t + i * 0.5)) for i in range(count)]
    # MBAP Header (7 bytes) + PDU (Read Holding Registers FC=0x03)
    tid = random.randint(1, 65000)
    req = struct.pack(">HHHBBHH", tid, 0, 6, unit_id & 0xFF, 0x03, addr & 0xFFFF, count & 0xFFFF)
    with socket.create_connection((host, port), timeout=timeout) as sock:
        sock.settimeout(timeout)
        sock.sendall(req)
        hdr = sock.recv(9)
        if len(hdr) < 9:
            raise IOError("Short Modbus TCP header")
        byte_count = hdr[8]
        data = sock.recv(byte_count)
        regs = [struct.unpack(">H", data[i : i + 2])[0] for i in range(0, len(data) - 1, 2)]
        return regs


def list_serial_ports() -> list[dict[str, str]]:
    if STATE["sim"]:
        return [{"device": "SIM-COM1", "description": "Simulated Keysight 34461A (115200 8N1)"}]
    if not HAS_SERIAL:
        return []
    return [{"device": p.device, "description": p.description or ""} for p in serial.tools.list_ports.comports()]


class BridgeHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt: str, *args: Any) -> None:
        return  # quiet clean console

    def _headers(self, status: int = 200) -> None:
        origin = self.headers.get("Origin", "")
        allow = origin if (origin in ALLOWED_ORIGINS or origin.startswith("http://127.0.0.1:") or origin.startswith("http://localhost:")) else "https://kiranshivakumar.com"
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", allow)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def _send_json(self, obj: dict[str, Any], status: int = 200) -> None:
        self._headers(status)
        self.wfile.write(json.dumps(obj).encode("utf-8"))

    def do_OPTIONS(self) -> None:
        self._headers(204)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/status":
            self._send_json({
                "ok": True,
                "service": "bench_bridge",
                "version": "1.0.0",
                "sim": STATE["sim"],
                "has_pyserial": HAS_SERIAL,
                "uptime_s": round(time.time() - STATE["started_at"], 1),
                "tx_count": STATE["tx_count"],
                "rx_count": STATE["rx_count"],
            })
            return
        if parsed.path == "/api/ports":
            self._send_json({"ok": True, "ports": list_serial_ports()})
            return
        self._send_json({"ok": False, "error": "Not found"}, 404)

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        length = min(8192, int(self.headers.get("Content-Length", "0") or "0"))
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
        except Exception as exc:
            self._send_json({"ok": False, "error": f"Invalid JSON: {exc}"}, 400)
            return

        if parsed.path == "/api/scpi":
            cmd = str(body.get("cmd", "")).strip()
            if not cmd:
                self._send_json({"ok": False, "error": "Missing cmd"}, 400)
                return
            STATE["tx_count"] += 1
            try:
                if STATE["sim"] or body.get("mode") == "sim":
                    reply = sim_scpi_reply(cmd)
                elif body.get("mode") == "serial":
                    if not HAS_SERIAL:
                        raise RuntimeError("pyserial not installed (pip install pyserial)")
                    port_name = str(body.get("port", "COM1"))
                    baud = int(body.get("baud", 115200))
                    with serial.Serial(port_name, baudrate=baud, timeout=1.2) as ser:
                        ser.write((cmd + "\n").encode("ascii", errors="replace"))
                        reply = ser.readline().decode("ascii", errors="replace").strip() if "?" in cmd else "OK"
                else:
                    host = str(body.get("host", "127.0.0.1"))
                    port = int(body.get("port", 5025))
                    reply = send_tcp_scpi(host, port, cmd)
                STATE["rx_count"] += 1
                self._send_json({"ok": True, "cmd": cmd, "reply": reply})
            except Exception as exc:
                STATE["last_error"] = str(exc)
                self._send_json({"ok": False, "error": str(exc)}, 502)
            return

        if parsed.path == "/api/modbus":
            try:
                host = str(body.get("host", "127.0.0.1"))
                port = int(body.get("port", 502))
                unit = int(body.get("unit_id", 1))
                addr = int(body.get("addr", 0))
                count = int(body.get("count", 4))
                regs = read_modbus_tcp(host, port, unit, addr, count)
                STATE["tx_count"] += 1
                STATE["rx_count"] += 1
                self._send_json({"ok": True, "registers": regs, "addr": addr, "unit_id": unit})
            except Exception as exc:
                STATE["last_error"] = str(exc)
                self._send_json({"ok": False, "error": str(exc)}, 502)
            return

        self._send_json({"ok": False, "error": "Not found"}, 404)


def run_self_test(port: int) -> int:
    import urllib.request
    base = f"http://127.0.0.1:{port}"
    def req(path: str, data: dict[str, Any] | None = None) -> dict[str, Any]:
        payload = json.dumps(data).encode("utf-8") if data is not None else None
        r = urllib.request.Request(base + path, data=payload, headers={"Content-Type": "application/json"} if payload else {})
        with urllib.request.urlopen(r, timeout=3) as resp:
            return json.loads(resp.read().decode("utf-8"))

    st = req("/api/status")
    assert st["ok"] and st["sim"] is True, st
    idn = req("/api/scpi", {"cmd": "*IDN?"})
    assert idn["ok"] and "KEYSIGHT" in idn["reply"], idn
    req("/api/scpi", {"cmd": "OUTP ON"})
    v = req("/api/scpi", {"cmd": "MEAS:VOLT:DC?"})
    assert float(v["reply"]) > 23.0, v
    mb = req("/api/modbus", {"addr": 0, "count": 4})
    assert mb["ok"] and len(mb["registers"]) == 4, mb
    ports = req("/api/ports")
    assert ports["ok"] and len(ports["ports"]) >= 1, ports
    print("BENCH_BRIDGE_SELF_TEST_OK", json.dumps({"idn": idn["reply"], "volt": v["reply"], "regs": mb["registers"]}))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Localhost SCPI / Serial / Modbus TCP Bridge")
    ap.add_argument("--port", type=int, default=8765, help="Localhost HTTP port (default 8765)")
    ap.add_argument("--sim", action="store_true", help="Zero-hardware simulator mode")
    ap.add_argument("--self-test", action="store_true", help="Run self-test against --sim and exit")
    args = ap.parse_args()

    STATE["sim"] = args.sim or args.self_test
    bind_port = 0 if args.self_test and args.port == 8765 else args.port
    srv = ThreadingHTTPServer(("127.0.0.1", bind_port), BridgeHandler)
    actual_port = srv.server_address[1]
    if args.self_test:
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        try:
            return run_self_test(actual_port)
        finally:
            srv.shutdown()
            srv.server_close()

    print(f"bench_bridge v1.0 listening on http://127.0.0.1:{actual_port} (sim={STATE['sim']}, pyserial={HAS_SERIAL})")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped cleanly.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
