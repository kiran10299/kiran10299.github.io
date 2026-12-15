#!/usr/bin/env python3
"""
Dost.ai OS — 1-Click Spotify Refresh Token Helper
Starts a tiny temporary HTTP listener on http://127.0.0.1:8888/callback,
opens the Spotify login page in your browser, and prints your 4 Cloudflare
Worker secret values once (writes zero secrets to disk).
"""

from __future__ import annotations

import argparse
import base64
import getpass
import http.server
import json
import secrets
import sys
import urllib.parse
import urllib.request
import webbrowser
from typing import Optional


REDIRECT_URI = "http://127.0.0.1:8888/callback"
SCOPES = "user-read-playback-state user-modify-playback-state playlist-read-private"


def build_authorize_url(client_id: str, state: str) -> str:
    """Build Spotify OAuth2 authorization URL with exact required Connect scopes."""
    qs = urllib.parse.urlencode({
        "client_id": client_id.strip(),
        "response_type": "code",
        "redirect_uri": REDIRECT_URI,
        "scope": SCOPES,
        "state": state,
        "show_dialog": "true",
    })
    return f"https://accounts.spotify.com/authorize?{qs}"


def exchange_code_for_token(client_id: str, client_secret: str, code: str) -> dict:
    """Exchange authorization code for access + refresh token at Spotify accounts API."""
    basic = base64.b64encode(f"{client_id.strip()}:{client_secret.strip()}".encode("utf-8")).decode("ascii")
    body = urllib.parse.urlencode({
        "grant_type": "authorization_code",
        "code": code.strip(),
        "redirect_uri": REDIRECT_URI,
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://accounts.spotify.com/api/token",
        data=body,
        headers={
            "Authorization": f"Basic {basic}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def run_self_test() -> int:
    """Verify authorize URL generation and parameters without launching browser."""
    url = build_authorize_url("demo_id_123", "demo_state")
    assert "accounts.spotify.com/authorize" in url
    assert "user-modify-playback-state" in url
    assert urllib.parse.quote(REDIRECT_URI, safe="") in url
    print("SPOTIFY_HELPER_OK redirect=http://127.0.0.1:8888/callback")
    return 0


def run_interactive() -> int:
    print("\n=== Dost.ai Spotify Connect Token Helper ===")
    client_id = input("1. Paste your Spotify Client ID: ").strip()
    if not client_id:
        print("Error: Client ID cannot be empty.", file=sys.stderr)
        return 2

    client_secret = getpass.getpass("2. Paste your Spotify Client Secret (hidden): ").strip()
    if not client_secret:
        print("Error: Client Secret cannot be empty.", file=sys.stderr)
        return 2

    expected_state = secrets.token_urlsafe(16)
    captured: dict[str, Optional[str]] = {"code": None, "error": None, "state": None}

    class CallbackHandler(http.server.BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            parsed = urllib.parse.urlparse(self.path)
            if parsed.path != "/callback":
                self.send_response(404)
                self.end_headers()
                return
            params = urllib.parse.parse_qs(parsed.query)
            captured["code"] = (params.get("code") or [None])[0]
            captured["error"] = (params.get("error") or [None])[0]
            captured["state"] = (params.get("state") or [None])[0]

            ok = bool(captured["code"]) and captured["state"] == expected_state
            html = (
                "<html><body style='font-family:sans-serif;background:#090d16;color:#e2e8f0;padding:40px;'>"
                f"<h2>{'Spotify Connected!' if ok else 'Spotify Authorization Failed'}</h2>"
                f"<p>{'You can close this browser tab and return to your PowerShell window.' if ok else 'Check your PowerShell window for details.'}</p>"
                "</body></html>"
            )
            self.send_response(200 if ok else 400)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(html.encode("utf-8"))

        def log_message(self, fmt: str, *args: object) -> None:
            return

    server = http.server.HTTPServer(("127.0.0.1", 8888), CallbackHandler)
    auth_url = build_authorize_url(client_id, expected_state)
    print("\nOpening Spotify login in your browser...")
    print(f"If Chrome does not open automatically, visit:\n  {auth_url}\n")
    webbrowser.open(auth_url)

    try:
        while captured["code"] is None and captured["error"] is None:
            server.handle_request()
    finally:
        server.server_close()

    if captured["error"]:
        print(f"Spotify authorization error: {captured['error']}", file=sys.stderr)
        return 1
    if captured["state"] != expected_state:
        print("Error: State mismatch during OAuth callback.", file=sys.stderr)
        return 1

    tok = exchange_code_for_token(client_id, client_secret, captured["code"] or "")
    refresh_token = tok.get("refresh_token", "")
    if not refresh_token:
        print(f"Error: No refresh_token returned: {tok}", file=sys.stderr)
        return 1

    print("\n=== Copy these 4 values into Cloudflare Worker -> Settings -> Variables and Secrets ===")
    print(f"SPOTIFY_CLIENT_ID     = {client_id}")
    print(f"SPOTIFY_CLIENT_SECRET = {client_secret}")
    print(f"SPOTIFY_REFRESH_TOKEN = {refresh_token}")
    print("DOST_SPOTIFY_PIN      = <the same Sync Passphrase you entered in Dost.ai Multi-Device Fleet>\n")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="1-Click Spotify Refresh Token Helper for Dost.ai")
    parser.add_argument("--self-test", action="store_true", help="Run offline sanity check and exit")
    args = parser.parse_args()
    if args.self_test:
        return run_self_test()
    return run_interactive()


if __name__ == "__main__":
    raise SystemExit(main())
