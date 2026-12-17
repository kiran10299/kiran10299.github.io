#!/usr/bin/env python3
"""
Dost.ai OS — Cross-Platform Linked Device Fleet Agent
Runs silently on Windows, macOS, Linux, and Android (Termux) using Python 3 stdlib.
All devices configured with the same email + passphrase deterministically join the
same private real-time ntfy.sh command bus (zero backend database, zero keys in git).
"""

from __future__ import annotations

import argparse
import ctypes
import hashlib
import json
import os
import platform
import re
import shutil
import socket
import subprocess
import sys
import time
from typing import Any, Dict, List, Optional, Tuple
import urllib.error
import urllib.parse
import urllib.request
import webbrowser

try:
    import winreg  # type: ignore
except ImportError:
    winreg = None


DEFAULT_EMAIL = "kiran10299@gmail.com"

# App-First Catalog: checks installed native OS apps first across Windows, Android, macOS, Linux,
# and falls back automatically to Chrome/Edge/default browser if not installed on that device.
APP_CATALOG: Dict[str, Dict[str, Any]] = {
    "netflix": {
        "win_names": [r"\bnetflix\b"],
        "win_protocols": ["netflix"],
        "win_exes": [],
        "android_pkgs": ["com.netflix.mediaclient"],
        "mac_apps": ["Netflix"],
        "linux_bins": [],
    },
    "prime": {
        "win_names": [r"prime\s*video", r"amazon\s*prime"],
        "win_protocols": ["primevideo"],
        "win_exes": [],
        "android_pkgs": ["com.amazon.avod.thirdpartyclient"],
        "mac_apps": ["Prime Video"],
        "linux_bins": [],
    },
    "youtube": {
        "win_names": [r"^youtube$", r"youtube\s*(?:music|tv|app)?\b"],
        "win_protocols": [],
        "win_exes": [],
        "android_pkgs": ["com.google.android.youtube"],
        "mac_apps": ["YouTube"],
        "linux_bins": [],
    },
    "hotstar": {
        "win_names": [r"hotstar", r"jiohotstar", r"jiocinema"],
        "win_protocols": [],
        "win_exes": [],
        "android_pkgs": ["in.startv.hotstar", "com.jio.media.ondemand"],
        "mac_apps": ["JioHotstar", "Hotstar"],
        "linux_bins": [],
    },
    "disney": {
        "win_names": [r"disney\+", r"disney\s*plus"],
        "win_protocols": ["disneyplus"],
        "win_exes": [],
        "android_pkgs": ["com.disney.disneyplus"],
        "mac_apps": ["Disney+"],
        "linux_bins": [],
    },
    "sonyliv": {
        "win_names": [r"sonyliv"],
        "win_protocols": [],
        "win_exes": [],
        "android_pkgs": ["com.sonyliv"],
        "mac_apps": ["SonyLIV"],
        "linux_bins": [],
    },
    "zee5": {
        "win_names": [r"\bzee5\b"],
        "win_protocols": [],
        "win_exes": [],
        "android_pkgs": ["com.graymatrix.did"],
        "mac_apps": ["ZEE5"],
        "linux_bins": [],
    },
    "appletv": {
        "win_names": [r"apple\s*tv"],
        "win_protocols": ["com.apple.tv"],
        "win_exes": [],
        "android_pkgs": ["com.apple.atve.androidtv.appletv"],
        "mac_apps": ["TV", "Apple TV"],
        "linux_bins": [],
    },
    "spotify": {
        "win_names": [r"\bspotify\b"],
        "win_protocols": ["spotify"],
        "win_exes": [
            r"%APPDATA%\Spotify\Spotify.exe",
            r"%LOCALAPPDATA%\Microsoft\WindowsApps\Spotify.exe",
        ],
        "android_pkgs": ["com.spotify.music"],
        "mac_apps": ["Spotify"],
        "linux_bins": ["spotify"],
    },
    "whatsapp": {
        "win_names": [r"whatsapp"],
        "win_protocols": ["whatsapp"],
        "win_exes": [r"%LOCALAPPDATA%\WhatsApp\WhatsApp.exe"],
        "android_pkgs": ["com.whatsapp", "com.whatsapp.w4b"],
        "mac_apps": ["WhatsApp"],
        "linux_bins": [],
    },
    "telegram": {
        "win_names": [r"telegram"],
        "win_protocols": ["tg"],
        "win_exes": [r"%APPDATA%\Telegram Desktop\Telegram.exe"],
        "android_pkgs": ["org.telegram.messenger"],
        "mac_apps": ["Telegram"],
        "linux_bins": ["telegram-desktop"],
    },
    "discord": {
        "win_names": [r"\bdiscord\b"],
        "win_protocols": ["discord"],
        "win_exes": [r"%LOCALAPPDATA%\Discord\Update.exe"],
        "android_pkgs": ["com.discord"],
        "mac_apps": ["Discord"],
        "linux_bins": ["discord"],
    },
    "vlc": {
        "win_names": [r"\bvlc\b"],
        "win_protocols": ["vlc"],
        "win_exes": [
            r"%ProgramFiles%\VideoLAN\VLC\vlc.exe",
            r"%ProgramFiles(x86)%\VideoLAN\VLC\vlc.exe",
        ],
        "android_pkgs": ["org.videolan.vlc"],
        "mac_apps": ["VLC"],
        "linux_bins": ["vlc"],
    },
}

_WIN_APPS_CACHE: Optional[List[Tuple[str, str]]] = None


def detect_os_and_role() -> Tuple[str, str]:
    """Detect normalized OS name and default device role."""
    if "TERMUX_VERSION" in os.environ or os.path.exists("/data/data/com.termux"):
        return "android", "phone"
    sys_name = platform.system().lower()
    if sys_name.startswith("win"):
        return "windows", "pc"
    if sys_name == "darwin":
        return "macos", "pc"
    return "linux", "pc"


def derive_fleet_topic(email: str, passphrase: str) -> str:
    """Derive deterministic private ntfy.sh topic matching JS WebCrypto SHA-256."""
    norm_email = (email or DEFAULT_EMAIL).strip().lower()
    norm_pass = (passphrase or "").strip()
    raw = f"dost-fleet-v1:{norm_email}:{norm_pass}".encode("utf-8")
    return "dost_fleet_" + hashlib.sha256(raw).hexdigest()[:24]


def matches_target(target: str, device_name: str, role: str, os_name: str) -> bool:
    """Return True if a command target addresses this device."""
    t = (target or "all").strip().lower()
    if t in ("", "all", "every", "any", "everyone", "*"):
        return True
    dn = (device_name or "").strip().lower()
    rl = (role or "").strip().lower()
    osn = (os_name or "").strip().lower()

    aliases = {
        "phone": {"phone", "mobile", "android", "handset"},
        "android": {"phone", "mobile", "android"},
        "pc": {"pc", "desktop", "computer", "workstation", "laptop", "windows", "mac", "macos", "linux"},
        "laptop": {"laptop", "pc", "desktop", "computer", "windows", "mac", "macos", "linux"},
        "windows": {"windows", "win", "pc", "desktop", "laptop"},
        "macos": {"mac", "macos", "pc", "desktop", "laptop"},
        "linux": {"linux", "pc", "desktop", "laptop"},
    }
    if t in (dn, rl, osn):
        return True
    if dn and t in dn:
        return True
    for group_vals in aliases.values():
        if t in group_vals and (rl in group_vals or osn in group_vals):
            return True
    return False


def find_browser_executable(browser: str, os_name: str) -> Optional[str]:
    """Locate Chrome or Edge binary path on desktop platforms."""
    b = (browser or "auto").strip().lower()
    if b in ("", "auto", "default"):
        return None
    if os_name == "windows":
        if b == "chrome":
            candidates = [
                shutil.which("chrome"),
                os.path.join(os.environ.get("ProgramFiles", ""), "Google", "Chrome", "Application", "chrome.exe"),
                os.path.join(os.environ.get("ProgramFiles(x86)", ""), "Google", "Chrome", "Application", "chrome.exe"),
                os.path.join(os.environ.get("LocalAppData", ""), "Google", "Chrome", "Application", "chrome.exe"),
            ]
        elif b == "edge":
            candidates = [
                shutil.which("msedge"),
                os.path.join(os.environ.get("ProgramFiles(x86)", ""), "Microsoft", "Edge", "Application", "msedge.exe"),
                os.path.join(os.environ.get("ProgramFiles", ""), "Microsoft", "Edge", "Application", "msedge.exe"),
            ]
        else:
            return None
        for path in candidates:
            if path and os.path.exists(path):
                return path
        return None
    if os_name == "linux":
        names = ["google-chrome", "chromium", "chromium-browser"] if b == "chrome" else ["microsoft-edge", "microsoft-edge-stable"]
        for n in names:
            found = shutil.which(n)
            if found:
                return found
    return None


def open_url_in_browser(url: str, browser: str, os_name: str) -> bool:
    """Open URL inside requested browser (chrome/edge/default) on Windows/macOS/Linux/Android."""
    b = (browser or "auto").strip().lower()
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in ("http", "https"):
        return False

    try:
        if os_name == "android":
            cmd = ["am", "start", "-a", "android.intent.action.VIEW", "-d", url]
            if b == "chrome":
                cmd.extend(["-p", "com.android.chrome"])
            elif b == "edge":
                cmd.extend(["-p", "com.microsoft.emmx"])
            subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True

        if os_name == "macos":
            if b == "chrome":
                subprocess.Popen(["open", "-a", "Google Chrome", url])
                return True
            if b == "edge":
                subprocess.Popen(["open", "-a", "Microsoft Edge", url])
                return True
            subprocess.Popen(["open", url])
            return True

        exe = find_browser_executable(b, os_name)
        if exe:
            subprocess.Popen([exe, url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True

        if os_name == "windows" and b in ("chrome", "edge"):
            target_cmd = "chrome" if b == "chrome" else "msedge"
            subprocess.Popen(["cmd", "/c", "start", "", target_cmd, url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True

        return bool(webbrowser.open(url, new=2))
    except Exception:
        return bool(webbrowser.open(url, new=2))


def _get_windows_start_apps(force_refresh: bool = False) -> List[Tuple[str, str]]:
    """Query installed Store/UWP/Win32 apps from Windows Start Apps (cached)."""
    global _WIN_APPS_CACHE
    if _WIN_APPS_CACHE is not None and not force_refresh:
        return _WIN_APPS_CACHE
    apps: List[Tuple[str, str]] = []
    try:
        out = subprocess.check_output(
            [
                "powershell",
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                "Get-StartApps | Select-Object Name,AppID | ConvertTo-Json -Compress",
            ],
            stderr=subprocess.DEVNULL,
            text=True,
            timeout=5,
        ).strip()
        if out:
            parsed = json.loads(out)
            if isinstance(parsed, dict):
                parsed = [parsed]
            if isinstance(parsed, list):
                for item in parsed:
                    if isinstance(item, dict) and item.get("Name") and item.get("AppID"):
                        apps.append((str(item["Name"]), str(item["AppID"])))
    except Exception:
        pass
    _WIN_APPS_CACHE = apps
    return apps


def _win_protocol_registered(scheme: str) -> bool:
    """Return True only if URI scheme is genuinely registered under HKEY_CLASSES_ROOT."""
    if winreg is None or not scheme:
        return False
    try:
        with winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, scheme):
            return True
    except OSError:
        return False


def _android_pkg_installed(pkg: str) -> bool:
    """Return True if Android package ID is installed on the device."""
    if not pkg:
        return False
    for cmd in (["pm", "path", pkg], ["cmd", "package", "path", pkg]):
        if not shutil.which(cmd[0]):
            continue
        try:
            res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, timeout=3)
            if res.returncode == 0 and "package:" in (res.stdout or ""):
                return True
        except Exception:
            pass
    return False


def find_native_app(app_key: str, os_name: str) -> Optional[Dict[str, str]]:
    """Detect whether an app is actually installed natively on this OS; return None if missing."""
    key = (app_key or "").strip().lower()
    if not key or key in ("web", "chrome", "edge"):
        return None
    spec = APP_CATALOG.get(key)

    if os_name == "windows":
        # 1. Verified direct EXE paths (most reliable for desktop Win32 apps)
        for raw_exe in (spec.get("win_exes", []) if spec else []):
            expanded = os.path.expandvars(raw_exe)
            if expanded and os.path.exists(expanded):
                return {"method": "exe", "target": expanded}

        # 2. Installed Start Apps (Microsoft Store UWP apps like Netflix, Prime Video, WhatsApp, etc.)
        win_apps = _get_windows_start_apps()
        patterns = spec.get("win_names", []) if spec else [rf"\b{re.escape(key)}\b"]
        for pat in patterns:
            rx = re.compile(pat, re.I)
            for name, app_id in win_apps:
                if rx.search(name):
                    return {"method": "startapp", "target": app_id, "name": name}

        # 3. Verified registered URI scheme
        for proto in (spec.get("win_protocols", []) if spec else []):
            if _win_protocol_registered(proto):
                return {"method": "protocol", "target": proto}
        return None

    if os_name == "android":
        pkgs = list(spec.get("android_pkgs", [])) if spec else []
        if "." in key:
            pkgs.insert(0, key)
        # Try explicit package visibility if permitted, else return first candidate so am start tries directly (Android 11+ compatibility)
        for pkg in pkgs:
            if _android_pkg_installed(pkg):
                return {"method": "android_pkg", "target": pkg, "candidates": pkgs}
        if pkgs:
            return {"method": "android_pkg", "target": pkgs[0], "candidates": pkgs}
        return None

    if os_name == "macos":
        names = list(spec.get("mac_apps", [])) if spec else [key.title()]
        for name in names:
            for base in ("/Applications", os.path.expanduser("~/Applications")):
                if os.path.exists(os.path.join(base, f"{name}.app")):
                    return {"method": "mac_app", "target": name}
        return None

    # Linux
    bins = list(spec.get("linux_bins", [])) if spec else [key]
    for b in bins:
        found = shutil.which(b)
        if found:
            return {"method": "linux_bin", "target": found}
    return None


def resolve_playable_url(app_key: str, query: str, url: str, action: str = "open") -> str:
    """Resolve top watch?v=<id> directly when asked to play on YouTube."""
    ak = (app_key or "").strip().lower()
    q = (query or "").strip()
    if ak == "youtube" and action == "play" and q:
        try:
            search_u = f"https://www.youtube.com/results?search_query={urllib.parse.quote(q)}"
            req = urllib.request.Request(search_u, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=4.5) as resp:
                html = resp.read(250000).decode("utf-8", errors="ignore")
            m = re.search(r'"videoId"\s*:\s*"([a-zA-Z0-9_-]{11})"', html)
            if m:
                return f"https://www.youtube.com/watch?v={m.group(1)}"
        except Exception:
            pass
    return url


def _android_try_package(pkg: str, url: str) -> bool:
    """Try launching an Android app directly via VIEW deep link or LAUNCHER without pm-visibility block."""
    if url and urllib.parse.urlparse(url).scheme in ("http", "https"):
        try:
            res = subprocess.run(
                ["am", "start", "-a", "android.intent.action.VIEW", "-d", url, "-p", pkg],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                timeout=5,
            )
            combined = f"{res.stdout or ''}\n{res.stderr or ''}".lower()
            if res.returncode == 0 and not any(bad in combined for bad in ("error:", "activity not found", "unable to resolve", "does not exist")):
                return True
        except Exception:
            pass
    try:
        res = subprocess.run(
            ["monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=5,
        )
        combined = f"{res.stdout or ''}\n{res.stderr or ''}".lower()
        if res.returncode == 0 and "no activities found" not in combined:
            return True
    except Exception:
        pass
    return False


def launch_native_app(app_key: str, app_uri: str, url: str, os_name: str, action: str = "open", query: str = "") -> bool:
    """Launch installed native app if present; return False cleanly when not installed."""
    found = find_native_app(app_key, os_name)
    if not found:
        return False

    method = found["method"]
    target = found["target"]
    try:
        if method == "android_pkg":
            candidates = found.get("candidates") or [target]
            for pkg in (candidates if isinstance(candidates, list) else [target]):
                if _android_try_package(pkg, url):
                    return True
            return False
        if method == "startapp":
            # Windows UWP Store OTT apps ignore search query strings when launched blank via AppsFolder
            if action == "play" and (query or "").strip() and app_key in ("netflix", "prime", "hotstar", "disney", "sonyliv", "zee5"):
                return False
            subprocess.Popen(
                ["explorer.exe", f"shell:AppsFolder\\{target}"],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            return True
        if method == "exe":
            if app_key == "discord" and target.lower().endswith("update.exe"):
                subprocess.Popen([target, "--processStart", "Discord.exe"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                subprocess.Popen([target], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
        if method == "protocol":
            uri = app_uri if (app_uri and app_uri.startswith(f"{target}:")) else f"{target}://"
            os.startfile(uri)  # type: ignore[attr-defined]
            return True
        if method == "mac_app":
            subprocess.Popen(["open", "-a", target], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
        if method == "linux_bin":
            subprocess.Popen([target], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
    except Exception:
        return False
    return False


def open_app_or_url(
    app_key: str,
    url: str,
    browser: str,
    os_name: str,
    prefer_app: bool = True,
    app_uri: str = "",
    action: str = "open",
    query: str = "",
) -> Tuple[str, bool]:
    """Resolve deep-link playback, try installed native app first, else fall back cleanly to browser."""
    b = (browser or "auto").strip().lower()
    final_url = resolve_playable_url(app_key, query, url, action)
    if prefer_app and b in ("", "auto", "default") and app_key and app_key.lower() not in ("web", "chrome", "edge"):
        if launch_native_app(app_key, app_uri, final_url, os_name, action=action, query=query):
            return ("app", True)
        if final_url:
            return ("browser_fallback", open_url_in_browser(final_url, "auto", os_name))
        return ("not_installed", False)

    if final_url:
        return ("browser", open_url_in_browser(final_url, b, os_name))
    return ("no_url", False)


def send_media_key(action: str, os_name: str) -> bool:
    """Trigger OS media key (play_pause, next, prev, vol_up, vol_down, mute)."""
    act = (action or "").strip().lower()
    if os_name == "windows":
        vk_map = {
            "play": 0xB3,
            "pause": 0xB3,
            "play_pause": 0xB3,
            "next": 0xB0,
            "prev": 0xB1,
            "previous": 0xB1,
            "vol_up": 0xAF,
            "vol_down": 0xAE,
            "mute": 0xAD,
        }
        vk = vk_map.get(act)
        if not vk:
            return False
        user32 = ctypes.windll.user32
        user32.keybd_event(vk, 0, 0, 0)
        user32.keybd_event(vk, 0, 2, 0)
        return True

    if os_name == "android":
        kc_map = {
            "play": "85",
            "pause": "85",
            "play_pause": "85",
            "next": "87",
            "prev": "88",
            "previous": "88",
            "vol_up": "24",
            "vol_down": "25",
            "mute": "164",
        }
        kc = kc_map.get(act)
        if not kc:
            return False
        subprocess.Popen(["input", "keyevent", kc], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True

    if os_name == "macos":
        script_map = {
            "play_pause": 'tell application "System Events" to key code 16 using {command down}',
            "play": 'tell application "Music" to play',
            "pause": 'tell application "Music" to pause',
            "mute": "set volume with output muted",
            "vol_up": "set volume output volume ((output volume of (get volume settings)) + 10)",
            "vol_down": "set volume output volume ((output volume of (get volume settings)) - 10)",
        }
        sc = script_map.get(act)
        if sc:
            subprocess.Popen(["osascript", "-e", sc], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
        return False

    # Linux
    p_map = {"play": "play-pause", "pause": "play-pause", "play_pause": "play-pause", "next": "next", "prev": "previous", "previous": "previous"}
    if act in p_map and shutil.which("playerctl"):
        subprocess.Popen(["playerctl", p_map[act]], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True
    if act in ("mute", "vol_up", "vol_down") and shutil.which("pactl"):
        arg = "toggle" if act == "mute" else ("+5%" if act == "vol_up" else "-5%")
        subcmd = "set-sink-mute" if act == "mute" else "set-sink-volume"
        subprocess.Popen(["pactl", subcmd, "@DEFAULT_SINK@", arg], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True
    return False


def lock_workstation(os_name: str) -> bool:
    """Lock the workstation screen across Windows, macOS, and Linux."""
    if os_name == "windows":
        try:
            ctypes.windll.user32.LockWorkStation()  # type: ignore[attr-defined]
            return True
        except Exception:
            subprocess.Popen(["rundll32.exe", "user32.dll,LockWorkStation"])
            return True
    if os_name == "macos":
        subprocess.Popen(["pmset", "displaysleepnow"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True
    if shutil.which("loginctl"):
        subprocess.Popen(["loginctl", "lock-session"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True
    return False


def set_clipboard_text(text: str, os_name: str) -> bool:
    """Write UTF-8 text onto the OS clipboard."""
    try:
        if os_name == "windows":
            subprocess.run(
                ["powershell", "-NoProfile", "-Command", "$input | Set-Clipboard"],
                input=text, text=True, timeout=5, check=False
            )
            return True
        if os_name == "macos" and shutil.which("pbcopy"):
            subprocess.run(["pbcopy"], input=text, text=True, timeout=5, check=False)
            return True
        if shutil.which("xclip"):
            subprocess.run(["xclip", "-selection", "clipboard"], input=text, text=True, timeout=5, check=False)
            return True
    except Exception:
        pass
    return False


def get_clipboard_text(os_name: str) -> str:
    """Read current plain text from the OS clipboard."""
    try:
        if os_name == "windows":
            r = subprocess.run(
                ["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"],
                capture_output=True, text=True, timeout=5, check=False
            )
            return (r.stdout or "").strip()
        if os_name == "macos" and shutil.which("pbpaste"):
            r = subprocess.run(["pbpaste"], capture_output=True, text=True, timeout=5, check=False)
            return (r.stdout or "").strip()
        if shutil.which("xclip"):
            r = subprocess.run(["xclip", "-selection", "clipboard", "-o"], capture_output=True, text=True, timeout=5, check=False)
            return (r.stdout or "").strip()
    except Exception:
        pass
    return ""


def publish_ntfy(topic: str, payload: dict) -> None:
    """Publish presence pong back to fleet topic."""
    req = urllib.request.Request(
        f"https://ntfy.sh/{urllib.parse.quote(topic)}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Title": "Dost.ai Fleet"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        resp.read()


def load_saved_config() -> dict:
    """Load optional local user config stored outside the git repository."""
    cfg_paths = [
        os.path.join(os.environ.get("APPDATA", ""), "DostAiAgent", "config.json"),
        os.path.expanduser("~/.config/dost-ai-agent/config.json"),
    ]
    for p in cfg_paths:
        if p and os.path.exists(p):
            try:
                with open(p, "r", encoding="utf-8") as fh:
                    data = json.load(fh)
                    if isinstance(data, dict):
                        return data
            except Exception:
                pass
    return {}


def run_self_test() -> int:
    """Verify deterministic topic derivation, target matching & browser lookup without launching apps."""
    os_name, role = detect_os_and_role()
    t1 = derive_fleet_topic("kiran10299@gmail.com", "my-secret-pass")
    t2 = derive_fleet_topic("  KIRAN10299@GMAIL.COM ", "my-secret-pass")
    assert t1 == t2 and t1.startswith("dost_fleet_") and len(t1) == 35, f"Topic error: {t1}"
    assert matches_target("all", "Kiran-PC", "pc", "windows")
    assert matches_target("phone", "OnePlus-12", "phone", "android")
    assert not matches_target("phone", "Kiran-PC", "pc", "windows")
    assert matches_target("edge-rig", "Kiran-Edge-Rig", "pc", "windows")
    chrome_path = find_browser_executable("chrome", os_name)
    edge_path = find_browser_executable("edge", os_name)
    missing_app = find_native_app("nonexistent_xyz_app_999", os_name)
    assert missing_app is None, f"Unexpected match: {missing_app}"
    assert resolve_playable_url("netflix", "", "https://www.netflix.com/browse", "open") == "https://www.netflix.com/browse"
    spotify_app = find_native_app("spotify", os_name)
    netflix_app = find_native_app("netflix", os_name)
    prime_app = find_native_app("prime", os_name)
    print(
        f"SELF_TEST_OK topic={t1} os={os_name} role={role} chrome={bool(chrome_path)} "
        f"edge={bool(edge_path)} apps={{spotify:{bool(spotify_app)},netflix:{bool(netflix_app)},prime:{bool(prime_app)}}}"
    )
    return 0


def listen_loop(topic: str, device_name: str, role: str, os_name: str) -> None:
    """Subscribe to ntfy SSE stream and execute targeted commands forever."""
    sse_url = f"https://ntfy.sh/{urllib.parse.quote(topic)}/sse"
    backoff = 2
    seen_ids: set[str] = set()
    print(f"[Dost.ai Fleet] Online as '{device_name}' ({role}/{os_name})")
    print(f"[Dost.ai Fleet] Listening on https://ntfy.sh/{topic}/sse")

    while True:
        try:
            req = urllib.request.Request(sse_url, headers={"Accept": "text/event-stream"})
            with urllib.request.urlopen(req, timeout=90) as stream:
                backoff = 2
                for raw_line in stream:
                    line = raw_line.decode("utf-8", errors="ignore").strip()
                    if not line.startswith("data:"):
                        continue
                    try:
                        outer = json.loads(line[5:].strip())
                    except Exception:
                        continue
                    if outer.get("event") != "message":
                        continue
                    msg_id = outer.get("id")
                    if msg_id and msg_id in seen_ids:
                        continue
                    if msg_id:
                        seen_ids.add(msg_id)
                        if len(seen_ids) > 500:
                            seen_ids.clear()

                    try:
                        cmd = json.loads(outer.get("message", "{}"))
                    except Exception:
                        continue
                    if not isinstance(cmd, dict):
                        continue

                    cmd_type = cmd.get("type")
                    if cmd_type == "pong_fleet":
                        continue
                    target = cmd.get("target", "all")

                    if cmd_type == "ping_fleet":
                        try:
                            publish_ntfy(topic, {
                                "type": "pong_fleet",
                                "name": device_name,
                                "role": role,
                                "os": os_name,
                                "ts": int(time.time()),
                            })
                        except Exception:
                            pass
                        continue

                    if not matches_target(target, device_name, role, os_name):
                        continue

                    if cmd_type in ("open_url", "open_app") and (cmd.get("url") or cmd.get("app")):
                        mode, ok = open_app_or_url(
                            str(cmd.get("app", "")),
                            str(cmd.get("url", "")),
                            str(cmd.get("browser", "auto")),
                            os_name,
                            bool(cmd.get("prefer_app", True)),
                            str(cmd.get("app_uri", "")),
                            str(cmd.get("action", "open")),
                            str(cmd.get("query", "")),
                        )
                        print(f"[Dost.ai Fleet] {cmd_type} [{mode}] ({cmd.get('app','web')} / {cmd.get('browser','auto')}): {cmd.get('url','')} -> {ok}")
                    elif cmd_type == "media_key" and cmd.get("key"):
                        ok = send_media_key(str(cmd["key"]), os_name)
                        print(f"[Dost.ai Fleet] media_key {cmd['key']} -> {ok}")
                    elif cmd_type == "lock_pc":
                        ok = lock_workstation(os_name)
                        print(f"[Dost.ai Fleet] lock_pc -> {ok}")
                    elif cmd_type == "clipboard_set" and cmd.get("text"):
                        ok = set_clipboard_text(str(cmd["text"]), os_name)
                        print(f"[Dost.ai Fleet] clipboard_set ({len(str(cmd['text']))} chars) -> {ok}")
                    elif cmd_type == "clipboard_get":
                        clip_txt = get_clipboard_text(os_name)
                        if clip_txt:
                            publish_ntfy(topic, {
                                "type": "clipboard_reply",
                                "text": clip_txt[:2000],
                                "name": device_name,
                                "target": "phone",
                                "ts": int(time.time()),
                            })
                            print(f"[Dost.ai Fleet] clipboard_get -> pushed {len(clip_txt)} chars to phone")
        except KeyboardInterrupt:
            print("\n[Dost.ai Fleet] Stopped.")
            return
        except Exception as exc:
            print(f"[Dost.ai Fleet] Reconnecting in {backoff}s ({exc})...")
            time.sleep(backoff)
            backoff = min(30, backoff * 2)


def main() -> int:
    saved = load_saved_config()
    auto_os, auto_role = detect_os_and_role()

    parser = argparse.ArgumentParser(description="Dost.ai OS Linked Device Fleet Agent")
    parser.add_argument("--email", default=os.environ.get("DOST_EMAIL", saved.get("email", DEFAULT_EMAIL)))
    parser.add_argument("--passphrase", default=os.environ.get("DOST_PASSPHRASE", saved.get("passphrase", "")))
    parser.add_argument("--name", default=os.environ.get("DOST_DEVICE_NAME", saved.get("name", socket.gethostname())))
    parser.add_argument("--role", default=os.environ.get("DOST_DEVICE_ROLE", saved.get("role", auto_role)))
    parser.add_argument("--print-topic", action="store_true", help="Print private derived topic hash and exit")
    parser.add_argument("--self-test", action="store_true", help="Run non-interactive self-test and exit")
    args = parser.parse_args()

    if args.self_test:
        return run_self_test()

    if not args.passphrase:
        print("Error: Provide --passphrase <SECRET> (or set DOST_PASSPHRASE).", file=sys.stderr)
        return 2

    topic = derive_fleet_topic(args.email, args.passphrase)
    if args.print_topic:
        print(f"TOPIC={topic}")
        print(f"SSE_URL=https://ntfy.sh/{topic}/sse")
        print(f"NTFY_ANDROID_TOPIC={topic}")
        return 0

    listen_loop(topic, args.name, args.role, auto_os)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
