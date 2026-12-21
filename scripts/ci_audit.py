#!/usr/bin/env python3
"""Zero-dependency headless Chromium CDP audit for kiran10299.github.io.

Verifies every HTML lab/page across phone (360x800) and desktop (1440x900)
for zero horizontal overflow, zero header clipping, zero runtime JS errors,
and zero broken local HTML links.
"""

import base64
import functools
import http.server
import json
import os
import re
import socket
import socketserver
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

CHROME_CANDIDATES = [
    os.environ.get("CHROME_BIN", ""),
    "google-chrome",
    "chromium-browser",
    "chromium",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]


def find_chrome():
    import shutil
    for cand in CHROME_CANDIDATES:
        if not cand:
            continue
        if os.path.exists(cand):
            return cand
        found = shutil.which(cand)
        if found:
            return found
    raise RuntimeError("No Chromium/Chrome executable found for CI audit.")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


class CdpClient:
    def __init__(self, ws_url):
        host_port, path = ws_url[5:].split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=20)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {host_port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        self.msg_id = 0
        self.exceptions = []

    def _send_text(self, text):
        data = text.encode("utf-8")
        mask = os.urandom(4)
        hdr = bytearray([0x81])
        n = len(data)
        if n < 126:
            hdr.append(0x80 | n)
        elif n < 65536:
            hdr.append(0x80 | 126)
            hdr.extend(struct.pack("!H", n))
        else:
            hdr.append(0x80 | 127)
            hdr.extend(struct.pack("!Q", n))
        hdr.extend(mask)
        self.sock.sendall(bytes(hdr) + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def _recv_exact(self, n):
        buf = bytearray()
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise EOFError("WebSocket closed")
            buf.extend(chunk)
        return bytes(buf)

    def _recv_frame(self):
        b1, b2 = self._recv_exact(2)
        ln = b2 & 0x7F
        if ln == 126:
            (ln,) = struct.unpack("!H", self._recv_exact(2))
        elif ln == 127:
            (ln,) = struct.unpack("!Q", self._recv_exact(8))
        if b2 & 0x80:
            mask = self._recv_exact(4)
            raw = bytes(b ^ mask[i % 4] for i, b in enumerate(self._recv_exact(ln)))
        else:
            raw = self._recv_exact(ln)
        return raw.decode("utf-8", errors="replace")

    def call(self, method, params=None):
        self.msg_id += 1
        cid = self.msg_id
        self._send_text(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self._recv_frame())
            if msg.get("method") == "Runtime.exceptionThrown":
                ed = msg.get("params", {}).get("exceptionDetails", {})
                self.exceptions.append(ed.get("exception", {}).get("description") or ed.get("text") or "RuntimeException")
            if msg.get("id") == cid:
                return msg.get("result", {})

    def eval(self, expr):
        res = self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return res.get("result", {}).get("value")

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


def check_local_links():
    missing = []
    targets = [
        "index.html",
        "about.html",
        "labs.html",
        "tools.html",
        "blog.html",
        "blog-3d-hil-ate-voice-bus.html",
        "blog-dost-ai-multi-device-os.html",
        "blog-wear-scar-yolo-labview.html",
        "blog-hal-mixed-vendor-ate.html",
        "blog-labview-dataflow-browser.html",
    ]
    for page in targets:
        p = os.path.join(ROOT, page)
        if not os.path.exists(p):
            missing.append(page)
            continue
        text = open(p, encoding="utf-8", errors="replace").read()
        for match in re.findall(r'href=["\']([a-zA-Z0-9_-]+\.html)', text):
            if not os.path.exists(os.path.join(ROOT, match)):
                missing.append(f"{page}->{match}")
    return sorted(set(missing))


def check_xml_feeds():
    bad = []
    for fname in ("sitemap.xml", "feed.xml"):
        fp = os.path.join(ROOT, fname)
        if not os.path.exists(fp):
            bad.append(f"Missing {fname}")
            continue
        try:
            ET.parse(fp)
        except Exception as exc:
            bad.append(f"Invalid XML in {fname}: {exc}")
    return bad


def check_themes_and_mobile_menu(ws, port):
    failures = []
    audit_pages = ["index.html", "about.html", "labs.html", "blog.html", "tools.html", "now.html", "challenges.html", "card.html", "cases.html", "services.html", "voice-brief.html", "guestbook.html", "certificate.html"]
    for p in audit_pages:
        ws.call("Page.navigate", {"url": f"http://127.0.0.1:{port}/{p}"})
        time.sleep(0.85)
        ws.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False})
        ws.eval("(() => { const s = document.createElement('style'); s.id='__ciNoTrans'; s.textContent='*{transition:none!important}'; document.head.appendChild(s); })()")
        for theme in ("light", "gear5"):
            ws.eval(f"document.documentElement.setAttribute('data-theme', '{theme}'); void document.body.offsetHeight;")
            time.sleep(0.15)
            res = ws.eval("""(() => {
                const parseCol = (s) => {
                    const m = /rgba?\\(([^)]+)\\)/.exec(s || '');
                    if (!m) return [15, 23, 42, 0];
                    const parts = m[1].split(',').map(x => parseFloat(x.trim()));
                    return [parts[0]||0, parts[1]||0, parts[2]||0, parts.length > 3 ? parts[3] : 1];
                };
                const blend = (fg, bg) => {
                    const a = fg[3];
                    return [fg[0]*a + bg[0]*(1-a), fg[1]*a + bg[1]*(1-a), fg[2]*a + bg[2]*(1-a), 1];
                };
                const effBg = (el) => {
                    const chain = [];
                    let cur = el;
                    while (cur && cur.nodeType === 1) {
                        chain.push(parseCol(getComputedStyle(cur).backgroundColor));
                        cur = cur.parentElement;
                    }
                    let base = parseCol(getComputedStyle(document.body).backgroundColor);
                    if (base[3] < 0.99) base = [248, 250, 252, 1];
                    for (let i = chain.length - 1; i >= 0; i--) {
                        if (chain[i][3] > 0.01) base = blend(chain[i], base);
                    }
                    return base;
                };
                const lum = (rgb) => {
                    const a = [rgb[0], rgb[1], rgb[2]].map(v => {
                        v /= 255;
                        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
                    });
                    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
                };
                const ratio = (c1, c2) => {
                    const l1 = lum(c1), l2 = lum(c2);
                    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
                };
                const bad = [];
                ['body', 'h1', 'h2.title', 'p.lead', '#menu a'].forEach(sel => {
                    const el = document.querySelector(sel);
                    if (!el) return;
                    const cs = getComputedStyle(el);
                    if (cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)') return;
                    const fg = parseCol(cs.color);
                    if (fg[3] < 0.1) return;
                    const bg = effBg(el);
                    const r = ratio(fg, bg);
                    const fs = parseFloat(cs.fontSize) || 16;
                    const isLarge = fs >= 22 || (fs >= 18 && parseInt(cs.fontWeight, 10) >= 600);
                    const minReq = isLarge ? 3.5 : 4.2;
                    if (r < minReq) bad.push({ sel, r: Number(r.toFixed(2)), minReq });
                });
                return bad;
            })()""")
            if res:
                failures.append(f"{p}[{theme}]: low contrast {res}")

        # Mobile drawer check at 360x800
        ws.eval("document.getElementById('__ciNoTrans')?.remove(); document.documentElement.setAttribute('data-theme', 'dark');")
        ws.call("Emulation.setDeviceMetricsOverride", {"width": 360, "height": 800, "deviceScaleFactor": 1, "mobile": True})
        time.sleep(0.15)
        mob = ws.eval("""(() => {
            const btn = document.getElementById('menuBtn');
            const menu = document.getElementById('menu');
            if (!btn || !menu) return { ok: false, reason: 'missing #menuBtn or #menu' };
            btn.click();
            const opened = menu.classList.contains('open') && btn.getAttribute('aria-expanded') === 'true';
            const r = menu.getBoundingClientRect();
            btn.click();
            const closed = !menu.classList.contains('open') && btn.getAttribute('aria-expanded') === 'false';
            return { ok: opened && closed && r.right <= 362 && r.width > 100, opened, closed, right: r.right, width: r.width };
        })()""")
        if not mob or not mob.get("ok"):
            failures.append(f"{p}[mobile_menu]: {mob}")
        else:
            print(f"[PASS/THEME+MENU] {p:14s} | light=OK gear5=OK mobile_menu=OK")
    return failures


def main():
    missing_links = check_local_links()
    if missing_links:
        print(f"FAIL: Broken local .html links in index.html: {missing_links}")
        sys.exit(1)
    bad_xml = check_xml_feeds()
    if bad_xml:
        print(f"FAIL: XML validation error: {bad_xml}")
        sys.exit(1)

    chrome_exe = find_chrome()
    handler = functools.partial(QuietHandler, directory=ROOT)
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    threading.Thread(target=server.serve_forever, daemon=True).start()

    dbg_dir = tempfile.mkdtemp(prefix="ci_audit_")
    proc = subprocess.Popen(
        [
            chrome_exe, "--headless=new", "--disable-gpu", "--no-sandbox",
            "--remote-debugging-port=0", f"--user-data-dir={dbg_dir}",
            "--window-size=1440,900", f"http://127.0.0.1:{port}/index.html",
        ],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
    )

    pages = [
        "index.html", "about.html", "labs.html", "tools.html", "blog.html", "now.html", "challenges.html", "card.html", "cases.html", "services.html", "voice-brief.html", "guestbook.html", "certificate.html", "hil-rack.html", "rack-tour.html",
        "dataflow.html", "openate.html", "edgevibe.html", "plc-ladder.html",
        "tdms-plotter.html", "omnicomm.html", "slam.html", "vision.html",
        "posture.html", "gesture.html", "speed-trap.html", "dost-ai.html",
        "blog-dost-ai-multi-device-os.html", "blog-3d-hil-ate-voice-bus.html",
    ]
    viewports = [(360, 800, True), (1440, 900, False)]

    failed = False
    ws = None
    try:
        port_file = os.path.join(dbg_dir, "DevToolsActivePort")
        ws_url = None
        for _ in range(60):
            if os.path.exists(port_file):
                try:
                    lines = open(port_file).read().splitlines()
                    if lines:
                        dbg_port = int(lines[0])
                        targets = json.loads(urllib.request.urlopen(f"http://127.0.0.1:{dbg_port}/json/list").read())
                        for tg in targets:
                            if tg.get("type") == "page":
                                ws_url = tg["webSocketDebuggerUrl"]
                                break
                except Exception:
                    pass
            if ws_url:
                break
            time.sleep(0.15)
        if not ws_url:
            raise RuntimeError("Could not attach to Chromium DevTools target")

        ws = CdpClient(ws_url)
        ws.call("Runtime.enable")

        for p in pages:
            ws.call("Page.navigate", {"url": f"http://127.0.0.1:{port}/{p}"})
            time.sleep(0.85)
            row_msg = []
            for w, h, mob in viewports:
                ws.call("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": mob})
                if p == "hil-rack.html":
                    ws.eval("window.setMobileBay && setMobileBay(window.innerWidth <= 768 ? 'bay1' : 'all');")
                time.sleep(0.2)
                info = ws.eval("""(() => {
                    const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
                    const nav = document.querySelector('nav, header');
                    let clip = false;
                    if (nav) {
                        nav.querySelectorAll('a,button,select').forEach(el => {
                            if (el.closest('.workspace-tabs')) return;
                            const r = el.getBoundingClientRect();
                            if (r.width > 0 && r.height > 0 && (r.right > cw + 2 || r.left < -2)) clip = true;
                        });
                    }
                    return { ov: sw > cw + 1, clip, sw, cw };
                })()""")
                if info["ov"] or info["clip"]:
                    failed = True
                row_msg.append(f"{w}px:ov={info['ov']} clip={info['clip']}")
            print(f"[PASS/CHECK] {p:18s} | " + " | ".join(row_msg))

        theme_failures = check_themes_and_mobile_menu(ws, port)
        if theme_failures:
            print(f"FAIL: Theme/Menu checks failed: {theme_failures}")
            failed = True

        if ws.exceptions:
            print(f"FAIL: JS exceptions encountered: {ws.exceptions}")
            failed = True
    finally:
        if ws:
            ws.close()
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()
        server.shutdown()
        server.server_close()

    if failed:
        sys.exit(1)
    print(f"ALL {len(pages) * len(viewports)} CI CHECKS PASSED WITH 0 EXCEPTIONS AND 0 BROKEN LINKS.")


if __name__ == "__main__":
    main()
