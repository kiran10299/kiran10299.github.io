#!/usr/bin/env python3
"""
Dost.ai OS — Always-On "Hey Dost" Voice Wakeup & Floating Desktop Popup (Windows)
Listens locally via Windows built-in .NET SpeechRecognition (zero extra pip packages)
for "Hey Dost", opens a floating always-on-top HUD popup, captures your spoken or typed
command, and dispatches native apps, YouTube playback, fleet devices, or Antigravity SDK!
"""

from __future__ import annotations

import argparse
import json
import os
import platform
import re
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
from typing import Dict, Optional

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import dost_device_agent as agent  # noqa: E402


WAKE_PS_SCRIPT = r'''
Add-Type -AssemblyName System.Speech
$rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine
$ch = New-Object System.Speech.Recognition.Choices
$ch.Add([string[]]@("Hey Dost", "OK Dost", "Hello Dost", "Hi Dost"))
$gb = New-Object System.Speech.Recognition.GrammarBuilder
$gb.Append($ch)
$g = New-Object System.Speech.Recognition.Grammar($gb)
$rec.LoadGrammar($g)
$rec.SetInputToDefaultAudioDevice()
while ($true) {
    $res = $rec.Recognize()
    if ($res -ne $null -and $res.Confidence -ge 0.45) {
        Write-Output ("WAKE:" + $res.Text)
        [Console]::Out.Flush()
    }
}
'''

DICTATION_PS_SCRIPT = r'''
Add-Type -AssemblyName System.Speech
$rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine
$rec.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
$rec.SetInputToDefaultAudioDevice()
$rec.InitialSilenceTimeout = [TimeSpan]::FromSeconds(6)
$rec.EndSilenceTimeout = [TimeSpan]::FromSeconds(1.2)
$res = $rec.Recognize([TimeSpan]::FromSeconds(9))
if ($res -ne $null) {
    Write-Output ("CMD:" + $res.Text)
}
'''


def parse_natural_command(raw: str) -> Optional[Dict[str, str]]:
    """Parse natural 'open netflix and play ...' or 'play X on youtube' desktop commands."""
    s = (raw or "").strip()
    if not s:
        return None
    ql = s.lower()

    target = "all"
    tgt_m = re.search(r"\bon\s+(all|phone|mobile|android|pc|laptop|windows|mac|linux)\s*$", ql)
    if tgt_m:
        target = tgt_m.group(1)

    browser = "auto"
    if re.search(r"\b(?:in|using|with)\s+(?:microsoft\s+)?edge\b", ql):
        browser = "edge"
    elif re.search(r"\b(?:in|using|with)\s+(?:google\s+)?chrome\b", ql):
        browser = "chrome"

    # Reverse form: "play X on netflix/youtube/prime/hotstar"
    rev_m = re.match(
        r"^(?:play|watch|stream|search)\s+(.+?)\s+(?:on|in)\s+(netflix|youtube|yt|amazon\s+prime(?:\s*video)?|prime(?:\s*video)?|amazon|jio\s*hotstar|hotstar|disney\+?)\b",
        s,
        re.I,
    )
    if rev_m:
        app_raw = rev_m.group(2).lower()
        query = rev_m.group(1).strip()
        s = f"open {app_raw} {query}"

    if not re.match(r"^(?:open|launch|watch|stream)\s+", s, re.I):
        return None

    cleaned = re.sub(r"^(?:open|launch|watch|stream)\s+", "", s, flags=re.I)
    cleaned = re.sub(r"\s+\b(?:in|using|with)\s+(?:(?:google\s+)?chrome|(?:microsoft\s+)?edge)\b", "", cleaned, flags=re.I)
    cleaned = re.sub(r"\s+\bon\s+(?:all|phone|mobile|android|pc|laptop|windows|mac|linux)\s*$", "", cleaned, flags=re.I).strip()

    def strip_conn(txt: str) -> str:
        t = (txt or "").strip()
        return re.sub(r"^(?:app\s+)?(?:(?:and|then)\s+)*(?:play|watch|stream|search(?:\s+for)?|find)\s+", "", t, flags=re.I).strip()

    ott_specs = [
        ("netflix", r"^netflix\b", "https://www.netflix.com/browse", "https://www.netflix.com/search?q="),
        ("youtube", r"^(?:youtube|yt)\b", "https://www.youtube.com", "https://www.youtube.com/results?search_query="),
        ("prime", r"^(?:amazon\s+prime(?:\s*video)?|prime(?:\s*video)?|amazon)\b", "https://www.primevideo.com", "https://www.primevideo.com/search/ref=atv_nb_sr?phrase="),
        ("hotstar", r"^(?:(?:jio\s*)?hotstar|jiocinema)\b", "https://www.hotstar.com", "https://www.hotstar.com/in/explore?search_query="),
        ("disney", r"^disney(?:\s*\+|\s*plus)?\b", "https://www.disneyplus.com", "https://www.disneyplus.com/search/"),
        ("sonyliv", r"^sonyliv\b", "https://www.sonyliv.com", "https://www.sonyliv.com/search?q="),
        ("zee5", r"^zee5\b", "https://www.zee5.com", "https://www.zee5.com/search?q="),
        ("spotify", r"^spotify\b", "https://open.spotify.com", "https://open.spotify.com/search/"),
    ]
    for app_key, pat, home_url, search_prefix in ott_specs:
        if re.match(pat, cleaned, re.I):
            q = strip_conn(re.sub(pat, "", cleaned, flags=re.I))
            u = f"{search_prefix}{urllib.parse.quote(q)}" if q else home_url
            return {"app": app_key, "action": "play" if q else "open", "query": q, "url": u, "browser": browser, "target": target}
    return None


def call_antigravity_or_reply(prompt: str, bridge_url: str = "http://127.0.0.1:8765") -> str:
    """Route general tasks cleanly to Dost's Google Antigravity SDK bridge."""
    try:
        req = urllib.request.Request(
            f"{bridge_url.rstrip('/')}/api/chat",
            data=json.dumps({"message": prompt}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=45) as resp:
            d = json.loads(resp.read().decode("utf-8"))
            return str(d.get("reply_markdown") or d.get("error") or "Done.")
    except Exception as exc:
        return f"Start dost_antigravity_server.py for full AI replies ({exc})."


def execute_instruction(text: str, email: str, passphrase: str, bridge_url: str) -> str:
    parsed = parse_natural_command(text)
    os_name, _ = agent.detect_os_and_role()
    if parsed:
        if parsed["target"] in ("phone", "mobile", "android", "all") and passphrase:
            topic = agent.derive_fleet_topic(email, passphrase)
            agent.publish_ntfy(topic, {
                "type": "open_url",
                "app": parsed["app"],
                "action": parsed["action"],
                "query": parsed["query"],
                "url": parsed["url"],
                "browser": parsed["browser"],
                "prefer_app": parsed["browser"] == "auto",
                "target": parsed["target"],
            })
        if parsed["target"] in ("all", "pc", "laptop", "windows"):
            mode, ok = agent.open_app_or_url(
                parsed["app"],
                parsed["url"],
                parsed["browser"],
                os_name,
                prefer_app=(parsed["browser"] == "auto"),
                action=parsed["action"],
                query=parsed["query"],
            )
            return f"Executed {parsed['app']} ({mode}, ok={ok})"
        return f"Sent {parsed['app']} to {parsed['target']}."
    return call_antigravity_or_reply(text, bridge_url)


def show_floating_popup(email: str, passphrase: str, bridge_url: str, listen_voice: bool = True) -> None:
    import tkinter as tk

    root = tk.Tk()
    root.title("Dost.ai OS")
    root.attributes("-topmost", True)
    root.configure(bg="#090d1a")
    root.geometry("470x210+420+240")

    status_var = tk.StringVar(value="⚡ HEY KIRAN — LISTENING..." if listen_voice else "⚡ DOST.AI READY")
    tk.Label(root, textvariable=status_var, fg="#38bdf8", bg="#090d1a", font=("Consolas", 11, "bold")).pack(pady=(14, 6))

    entry = tk.Entry(root, width=48, bg="#0f172a", fg="#f8fafc", insertbackground="#38bdf8", font=("Segoe UI", 11))
    entry.pack(padx=18, pady=6, ipady=6)
    entry.focus_set()

    out_var = tk.StringVar(value='Say or type e.g. "open netflix and play india got latent"')
    tk.Label(root, textvariable=out_var, fg="#94a3b8", bg="#090d1a", wraplength=430, font=("Segoe UI", 9)).pack(pady=4)

    def run_cmd(event: object = None) -> None:
        cmd_txt = entry.get().strip()
        if not cmd_txt:
            return
        status_var.set("⚙️ EXECUTING...")
        root.update()
        res = execute_instruction(cmd_txt, email, passphrase, bridge_url)
        out_var.set(res[:220])
        status_var.set("✅ DONE")
        if parse_natural_command(cmd_txt):
            root.after(1400, root.destroy)

    btn_row = tk.Frame(root, bg="#090d1a")
    btn_row.pack(pady=8)
    tk.Button(btn_row, text="Run ↗", command=run_cmd, bg="#0284c7", fg="#ffffff", relief="flat", padx=14).pack(side="left", padx=6)
    tk.Button(btn_row, text="Close", command=root.destroy, bg="#1e293b", fg="#cbd5e1", relief="flat", padx=12).pack(side="left", padx=6)
    entry.bind("<Return>", run_cmd)

    if listen_voice and platform.system().lower().startswith("win"):
        def capture_speech() -> None:
            try:
                out = subprocess.check_output(
                    ["powershell", "-NoProfile", "-Command", DICTATION_PS_SCRIPT],
                    stderr=subprocess.DEVNULL,
                    text=True,
                    timeout=11,
                ).strip()
                m = re.search(r"CMD:(.+)", out)
                if m:
                    spoken = m.group(1).strip()
                    root.after(0, lambda: (entry.delete(0, "end"), entry.insert(0, spoken), run_cmd()))
                else:
                    root.after(0, lambda: status_var.set("⚡ TYPE COMMAND OR TRY AGAIN"))
            except Exception:
                root.after(0, lambda: status_var.set("⚡ TYPE COMMAND BELOW"))

        threading.Thread(target=capture_speech, daemon=True).start()

    root.mainloop()


def run_self_test() -> int:
    p1 = parse_natural_command("open netflix and play india got latent")
    assert p1 and p1["app"] == "netflix" and p1["action"] == "play" and p1["query"] == "india got latent", p1
    p2 = parse_natural_command("play india got latent on youtube on phone")
    assert p2 and p2["app"] == "youtube" and p2["action"] == "play" and p2["target"] == "phone", p2
    assert parse_natural_command("open vision") is None
    print("WAKEUP_SELF_TEST_OK sapi_ready_on_windows=" + str(platform.system().lower().startswith("win")))
    return 0


def main() -> int:
    saved = agent.load_saved_config()
    parser = argparse.ArgumentParser(description='Dost.ai "Hey Dost" Desktop Voice Wakeup & Popup')
    parser.add_argument("--email", default=os.environ.get("DOST_EMAIL", saved.get("email", agent.DEFAULT_EMAIL)))
    parser.add_argument("--passphrase", default=os.environ.get("DOST_PASSPHRASE", saved.get("passphrase", "")))
    parser.add_argument("--bridge-url", default="http://127.0.0.1:8765")
    parser.add_argument("--popup-now", action="store_true", help="Open voice popup immediately once and exit")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()

    if args.self_test:
        return run_self_test()

    if args.popup_now:
        show_floating_popup(args.email, args.passphrase, args.bridge_url, listen_voice=True)
        return 0

    if not platform.system().lower().startswith("win"):
        print("Desktop SAPI wake listener is built for Windows. On Android/macOS, use Dost.ai Web Wake or --popup-now.")
        return 1

    print('[Dost.ai Voice] Listening in background for "Hey Dost" / "OK Dost"... (Ctrl+C to stop)')
    while True:
        proc = subprocess.Popen(
            ["powershell", "-NoProfile", "-Command", WAKE_PS_SCRIPT],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        try:
            assert proc.stdout is not None
            for line in proc.stdout:
                if line.strip().startswith("WAKE:"):
                    print(f"[Dost.ai Voice] Wake triggered: {line.strip()}")
                    proc.terminate()
                    show_floating_popup(args.email, args.passphrase, args.bridge_url, listen_voice=True)
                    break
        except KeyboardInterrupt:
            proc.terminate()
            print("\n[Dost.ai Voice] Stopped.")
            return 0
        finally:
            try:
                proc.terminate()
            except Exception:
                pass
        time.sleep(0.3)


if __name__ == "__main__":
    raise SystemExit(main())
