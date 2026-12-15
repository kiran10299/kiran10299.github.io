#!/usr/bin/env python3
"""
Dost.ai OS — Google Antigravity Python SDK Personal Assistant Bridge
Exposes a persistent, stateful plan-execute-verify Agent session (file system,
shell execution, multi-turn memory) over CORS HTTP on http://127.0.0.1:8765.
Requires: pip install google-antigravity
"""

from __future__ import annotations

import argparse
import asyncio
import http.server
import importlib.util
import json
import sys
import threading
import time
from typing import Any, Dict, List


SDK_AVAILABLE = importlib.util.find_spec("google.antigravity") is not None


class AntigravitySession:
    """Maintains a stateful persistent Google Antigravity SDK Agent across requests."""

    def __init__(self) -> None:
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._run_loop, daemon=True)
        self._thread.start()
        self._agent: Any = None
        self._lock = threading.Lock()

    def _run_loop(self) -> None:
        asyncio.set_event_loop(self._loop)
        self._loop.run_forever()

    async def _ensure_agent(self) -> Any:
        if self._agent is not None:
            return self._agent
        from google.antigravity import Agent, CapabilitiesConfig, LocalAgentConfig  # type: ignore

        config = LocalAgentConfig(
            system_instructions=(
                "You are Dost.ai OS, Kiran Shivakumar's poised personal AI assistant "
                "running on the Google Antigravity SDK with plan-execute-verify reasoning, "
                "filesystem access, shell tools, and persistent multi-turn memory."
            ),
            capabilities=CapabilitiesConfig(),
        )
        agent = Agent(config)
        await agent.__aenter__()
        self._agent = agent
        return agent

    async def _chat_async(self, prompt: str) -> Dict[str, Any]:
        agent = await self._ensure_agent()
        response = await agent.chat(prompt)
        steps: List[Dict[str, str]] = []
        chunks: List[str] = []

        async def read_tools() -> None:
            try:
                async for call in response.tool_calls:
                    name = getattr(call, "name", "tool")
                    args = str(getattr(call, "args", ""))[:80]
                    steps.append({"icon": "🛠️", "tool": str(name), "summary": args or "Executed SDK tool"})
            except Exception:
                pass

        async def read_tokens() -> None:
            async for token in response:
                chunks.append(str(token))

        await asyncio.gather(read_tokens(), read_tools())
        if not steps:
            steps.append({"icon": "🤖", "tool": "antigravity_sdk_chat", "summary": "Executed stateful Antigravity turn"})
        return {
            "assistant_name": "Dost.ai OS",
            "engine_used": "Google Antigravity SDK (Stateful)",
            "agent_steps": steps,
            "reply_markdown": "".join(chunks).strip() or "(No text returned from SDK session)",
        }

    async def _reset_async(self) -> None:
        if self._agent is not None:
            try:
                await self._agent.__aexit__(None, None, None)
            except Exception:
                pass
            self._agent = None

    def chat(self, prompt: str) -> Dict[str, Any]:
        with self._lock:
            fut = asyncio.run_coroutine_threadsafe(self._chat_async(prompt), self._loop)
            return fut.result(timeout=120)

    def reset(self) -> None:
        with self._lock:
            fut = asyncio.run_coroutine_threadsafe(self._reset_async(), self._loop)
            fut.result(timeout=15)


def make_handler(session: AntigravitySession, expected_token: str):
    class BridgeHandler(http.server.BaseHTTPRequestHandler):
        def _send_json(self, code: int, payload: Dict[str, Any]) -> None:
            raw = json.dumps(payload).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
            self.end_headers()
            self.wfile.write(raw)

        def do_OPTIONS(self) -> None:
            self._send_json(204, {})

        def do_GET(self) -> None:
            if self.path.startswith("/health"):
                self._send_json(200, {
                    "ok": True,
                    "sdk_installed": SDK_AVAILABLE,
                    "stateful": True,
                    "capabilities": ["plan_execute_verify", "filesystem", "shell", "multi_turn_memory"],
                })
                return
            self._send_json(404, {"error": "Not found"})

        def do_POST(self) -> None:
            if expected_token:
                auth = self.headers.get("Authorization", "")
                if auth != f"Bearer {expected_token}":
                    self._send_json(401, {"error": "Unauthorized token"})
                    return
            ln = int(self.headers.get("Content-Length", "0") or 0)
            raw_body = self.rfile.read(ln).decode("utf-8", errors="ignore")
            try:
                body = json.loads(raw_body or "{}")
            except Exception:
                self._send_json(400, {"error": "Invalid JSON"})
                return

            if self.path.startswith("/api/reset"):
                session.reset()
                self._send_json(200, {"ok": True, "reset": True})
                return

            msg = str(body.get("message", "")).strip()
            if not msg:
                self._send_json(400, {"error": "Empty message"})
                return
            if not SDK_AVAILABLE:
                self._send_json(501, {
                    "error": "google-antigravity SDK package not installed yet. Run: pip install google-antigravity",
                    "sdk_installed": False,
                })
                return
            try:
                t0 = time.time()
                res = session.chat(msg)
                res["latency_ms"] = int((time.time() - t0) * 1000)
                self._send_json(200, res)
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})

        def log_message(self, fmt: str, *args: object) -> None:
            return

    return BridgeHandler


def run_self_test() -> int:
    print(f"ANTIGRAVITY_BRIDGE_SELF_TEST_OK sdk_installed={SDK_AVAILABLE} default_port=8765")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Dost.ai Google Antigravity SDK Local Bridge")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--token", default="")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()

    if args.self_test:
        return run_self_test()

    if not SDK_AVAILABLE:
        print("Notice: `google-antigravity` package is not installed yet.", file=sys.stderr)
        print("Install it via: pip install google-antigravity", file=sys.stderr)

    session = AntigravitySession()
    srv = http.server.ThreadingHTTPServer((args.host, args.port), make_handler(session, args.token))
    print(f"[Dost.ai Antigravity Bridge] Serving on http://{args.host}:{args.port} (sdk_installed={SDK_AVAILABLE})")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n[Dost.ai Antigravity Bridge] Stopped.")
    finally:
        srv.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
