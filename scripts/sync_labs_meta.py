#!/usr/bin/env python3
"""Auto-sync portfolio lab counts, sitemap.xml, GitHub About description,
and the kiran10299/kiran10299 profile README from labs.html & assets/cad/.

Uses only Python 3 standard library. Run locally without flags to update
repo files, or pass --sync-github with REPO_META_TOKEN (or GH_PAT) set in
the environment to also update GitHub metadata and profile README.
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import json
import os
import pathlib
import re
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORTFOLIO_REPO = "kiran10299/kiran10299.github.io"
PROFILE_REPO = "kiran10299/kiran10299"
SITE_URL = "https://kiranshivakumar.com"


def read_text_preserve_eol(path: pathlib.Path) -> tuple[str, str]:
    raw = path.read_bytes()
    eol = "\r\n" if b"\r\n" in raw else "\n"
    text = raw.decode("utf-8").replace("\r\n", "\n")
    return text, eol


def write_text_preserve_eol(path: pathlib.Path, text: str, eol: str) -> None:
    out = text.replace("\n", eol)
    path.write_bytes(out.encode("utf-8"))


def apply_patterns(text: str, patterns: list[tuple[str, str]]) -> tuple[str, int]:
    total = 0
    for pattern, repl in patterns:
        text, n = re.subn(pattern, repl, text)
        total += n
    return text, total


def count_labs_and_cad() -> tuple[int, int, list[str]]:
    labs_path = ROOT / "labs.html"
    if not labs_path.exists():
        raise RuntimeError(f"Missing {labs_path}")
    labs_html, _ = read_text_preserve_eol(labs_path)

    lab_count = len(re.findall(r'class="lab-card\b', labs_html))
    if lab_count < 10:
        raise RuntimeError(
            f"Safety abort: found only {lab_count} lab-card entries in labs.html (expected >= 10)."
        )

    cad_dir = ROOT / "assets" / "cad"
    cad_count = len(list(cad_dir.glob("*.step"))) if cad_dir.exists() else 0

    linked_pages = sorted(
        {
            fn
            for fn in re.findall(r'href="([a-zA-Z0-9_-]+\.html)"', labs_html)
            if (ROOT / fn).is_file()
        }
    )
    return lab_count, cad_count, linked_pages


def sync_local_files(lab_count: int, cad_count: int, linked_pages: list[str]) -> list[str]:
    n = str(lab_count)
    m = str(cad_count)

    file_patterns: dict[str, list[tuple[str, str]]] = {
        "labs.html": [
            (r"(Launch )\d+( zero-backend)", rf"\g<1>{n}\g<2>"),
            (r"(// )\d+( zero-backend)", rf"\g<1>{n}\g<2>"),
            (r"(All )\d+( Workbenches)", rf"\g<1>{n}\g<2>"),
            (r"(All )\d+( Standalone Workbenches)", rf"\g<1>{n}\g<2>"),
            (r"(All Labs \()\d+(\))", rf"\g<1>{n}\g<2>"),
            (r"(\b)\d+( client-side engineering &amp; arcade browser labs)", rf"\g<1>{n}\g<2>"),
            (r"(Search )\d+( labs)", rf"\g<1>{n}\g<2>"),
        ],
        "index.html": [
            (r'(<span class="nav-labs-badge">)\d+(</span>)', rf"\g<1>{n}\g<2>"),
            (r"\b\d+( Browser Labs\b)", rf"{n}\g<1>"),
            (r"\b\d+( Live Labs\b)", rf"{n}\g<1>"),
            (r"\b\d+( Interactive Labs\b)", rf"{n}\g<1>"),
            (r"(Explore All )\d+( Labs)", rf"\g<1>{n}\g<2>"),
            (r"(SUUUPER )\d+( Labs!)", rf"\g<1>{n}\g<2>"),
            (r"(<small>)\d+( Labs &amp;)", rf"\g<1>{n}\g<2>"),
            (r"(04 &middot; )\d+( Labs &amp;)", rf"\g<1>{n}\g<2>"),
            (r'(fa-flask"></i> )\d+( Labs</a>)', rf"\g<1>{n}\g<2>"),
        ],
        "fun.html": [
            (r'(href="labs\.html">[^<]*?)\d+( Labs</a>)', rf"\g<1>{n}\g<2>"),
            (r"\b\d+( Labs Hub\b)", rf"{n}\g<1>"),
        ],
        "about.html": [
            (r"\b\d+( Browser Labs\b)", rf"{n}\g<1>"),
        ],
        "cases.html": [
            (r'(href="labs\.html">)\d+( Labs</a>)', rf"\g<1>{n}\g<2>"),
        ],
        "blog.html": [
            (r"(Explore All )\d+( Interactive Labs)", rf"\g<1>{n}\g<2>"),
        ],
        "README.md": [
            (r"(&amp; )\d+( Live Browser &amp; Arcade Labs)", rf"\g<1>{n}\g<2>"),
            (r"(Browser%20Labs-)\d+(%20Live%20Workbenches)", rf"\g<1>{n}\g<2>"),
            (r"(Interactive Browser Workbench \()\d+( Labs\))", rf"\g<1>{n}\g<2>"),
            (r"(All \*\*)\d+( standalone engineering &amp; arcade labs\*\*)", rf"\g<1>{n}\g<2>"),
            (r"(\*\*)\d+( real Build123d / OpenCASCADE)", rf"\g<1>{m}\g<2>"),
        ],
    }

    changed: list[str] = []
    for rel_name, patterns in file_patterns.items():
        path = ROOT / rel_name
        if not path.exists():
            continue
        orig, eol = read_text_preserve_eol(path)
        updated, _ = apply_patterns(orig, patterns)
        if updated != orig:
            write_text_preserve_eol(path, updated, eol)
            changed.append(rel_name)

    # Global sub-page navbar badge auto-sync across all root *.html files
    global_nav_patterns = [
        (r'(<span class="nav-labs-badge">)\d+(</span>)', rf"\g<1>{n}\g<2>"),
        (r'(href="labs\.html">)\d+( Labs</a>)', rf"\g<1>{n}\g<2>"),
    ]
    for html_path in sorted(ROOT.glob("*.html")):
        orig, eol = read_text_preserve_eol(html_path)
        updated, _ = apply_patterns(orig, global_nav_patterns)
        if updated != orig:
            write_text_preserve_eol(html_path, updated, eol)
            if html_path.name not in changed:
                changed.append(html_path.name)

    # Auto-sync sitemap.xml for any new .html lab linked from labs.html
    sitemap_path = ROOT / "sitemap.xml"
    if sitemap_path.exists():
        sm_orig, sm_eol = read_text_preserve_eol(sitemap_path)
        existing_locs = set(re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", sm_orig))
        today = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")
        additions = []
        for fn in linked_pages:
            if fn == "index.html":
                continue
            loc = f"{SITE_URL}/{fn}"
            if loc not in existing_locs:
                additions.append(
                    f"  <url>\n"
                    f"    <loc>{loc}</loc>\n"
                    f"    <lastmod>{today}</lastmod>\n"
                    f"    <changefreq>monthly</changefreq>\n"
                    f"    <priority>0.8</priority>\n"
                    f"  </url>\n"
                )
        if additions and "</urlset>" in sm_orig:
            sm_updated = sm_orig.replace("</urlset>", "".join(additions) + "</urlset>", 1)
            write_text_preserve_eol(sitemap_path, sm_updated, sm_eol)
            changed.append("sitemap.xml")

    return changed


def github_request(
    method: str,
    url: str,
    token: str,
    payload: dict | None = None,
) -> dict:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "kiran10299-labs-auto-sync",
    }
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as resp:
        body = resp.read().decode("utf-8")
        return json.loads(body) if body else {}


def sync_github(lab_count: int, cad_count: int) -> tuple[str, str]:
    token = (os.environ.get("REPO_META_TOKEN") or os.environ.get("GH_PAT") or "").strip()
    if not token:
        print("WARN: REPO_META_TOKEN / GH_PAT not set; skipping GitHub API sync.")
        return "skipped (no token)", "skipped (no token)"

    # 1. Update kiran10299.github.io About description
    target_desc = (
        f"Application Engineer Portfolio · {lab_count} Zero-Backend Browser & Arcade Labs, "
        f"{cad_count} Build123d 3D CAD Twins, Live YOLOv5s ONNX AI (±0.003 mm), "
        f"Living Portfolio Soul & 2-Page ATS Resume."
    )
    repo_url = f"https://api.github.com/repos/{PORTFOLIO_REPO}"
    repo_meta = github_request("GET", repo_url, token)
    if (repo_meta.get("description") or "") != target_desc or (
        repo_meta.get("homepage") or ""
    ) != SITE_URL:
        github_request(
            "PATCH",
            repo_url,
            token,
            {"description": target_desc, "homepage": SITE_URL},
        )
        about_status = f"updated -> {target_desc}"
    else:
        about_status = "unchanged"

    # 2. Update kiran10299/kiran10299 Profile README.md lab count
    n = str(lab_count)
    readme_url = f"https://api.github.com/repos/{PROFILE_REPO}/contents/README.md"
    readme_meta = github_request("GET", readme_url, token)
    sha = readme_meta["sha"]
    raw_bytes = base64.b64decode(readme_meta["content"])
    eol = "\r\n" if b"\r\n" in raw_bytes else "\n"
    orig_readme = raw_bytes.decode("utf-8").replace("\r\n", "\n")

    profile_patterns = [
        (r'(alt=")\d+( Live Labs")', rf"\g<1>{n}\g<2>"),
        (r"(badge/)\d+(%20Browser%20%26%20Arcade%20Labs)", rf"\g<1>{n}\g<2>"),
        (r"(### 🧪 )\d+( Live Zero-Backend Browser &amp; Arcade Labs)", rf"\g<1>{n}\g<2>"),
        (r"(Portfolio &amp; )\d+( Browser &amp; Arcade Labs)", rf"\g<1>{n}\g<2>"),
    ]
    updated_readme, _ = apply_patterns(orig_readme, profile_patterns)
    if updated_readme != orig_readme:
        encoded = base64.b64encode(updated_readme.replace("\n", eol).encode("utf-8")).decode("ascii")
        github_request(
            "PUT",
            readme_url,
            token,
            {
                "message": f"chore(auto-sync): update portfolio lab count to {lab_count}",
                "content": encoded,
                "sha": sha,
            },
        )
        profile_status = f"updated to {lab_count} labs"
    else:
        profile_status = "unchanged"

    return about_status, profile_status


def main() -> int:
    parser = argparse.ArgumentParser(description="Auto-sync lab counts, sitemap, and GitHub metadata.")
    parser.add_argument(
        "--sync-github",
        action="store_true",
        help="Also update GitHub repo About description and kiran10299 profile README via API.",
    )
    args = parser.parse_args()

    lab_count, cad_count, linked_pages = count_labs_and_cad()
    changed_files = sync_local_files(lab_count, cad_count, linked_pages)

    print(f"lab_count={lab_count}")
    print(f"cad_count={cad_count}")
    print(f"changed_files={changed_files}")

    if args.sync_github:
        try:
            about_status, profile_status = sync_github(lab_count, cad_count)
            print(f"github_about={about_status}")
            print(f"profile_readme={profile_status}")
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="ignore")
            print(f"ERROR: GitHub API {exc.code}: {err_body}", file=sys.stderr)
            return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
