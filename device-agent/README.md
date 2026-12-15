# Dost.ai OS — Multi-Device Linked Fleet Setup (`kiran10299@gmail.com`)

Control **Netflix**, **Amazon Prime Video**, **YouTube**, **JioHotstar**, **Disney+**, **SonyLIV**, **ZEE5**, **Apple TV**, **Spotify**, **WhatsApp**, **Chrome**, and **Microsoft Edge** across **all devices signed in by Kiran (`kiran10299@gmail.com`)** — Windows PCs, Android phones, macOS/Linux machines, and open browsers.

**Smart App-First Mode (Default):** Every device agent checks whether the **native app** (Microsoft Store / desktop app on Windows, Android package on phone, `.app` on macOS) is actually installed first and launches the native app immediately. If that app is not installed on a device (or you explicitly say `in edge` / `in chrome`), it falls back automatically to your browser!

## How Account-Keyed Fleet Sync Works (Zero Server Database, Zero Secrets in Git)

Every device derives the exact same private, unguessable real-time bus channel from:
- **Account Email:** `kiran10299@gmail.com`
- **Private Sync Passphrase:** any secret phrase you choose and enter locally on each device (`SHA-256` derived into `dost_fleet_<24-hex>` — never stored in GitHub).

---

## 1. Enable Inside Dost.ai (`dost-ai.html`)
1. Open **[Dost.ai OS](../dost-ai.html) → 🧩 Plugins → Multi-Device Fleet → ⚙️ Key/URL**.
2. Enter:
   - **Account Email:** `kiran10299@gmail.com`
   - **Private Sync Passphrase:** `<your-secret-phrase>`
3. Click **💾 Save in Browser**.
4. *(Optional, zero install)* Click **📡 Browser Receiver: ON** so this Chrome/Edge tab also receives remote open-tab commands directly.

---

## 2. Windows PCs / Laptops (Background Startup Agent)
Run once on each Windows machine linked to `kiran10299@gmail.com`:

```powershell
powershell -ExecutionPolicy Bypass -File .\device-agent\install_windows_startup.ps1
```

Or run manually in any terminal:

```powershell
python .\device-agent\dost_device_agent.py --email kiran10299@gmail.com --passphrase "<YOUR_SECRET>" --name "Kiran-Laptop"
```

---

## 3. Android Phone (Always-On Background)

### Option A — Termux + Termux:Boot (Full Agent Parity)
1. Install **Termux** & **Termux:Boot** (from F-Droid), plus Python:
   ```bash
   pkg update -y && pkg install -y python
   ```
2. Run in background:
   ```bash
   nohup python dost_device_agent.py --email kiran10299@gmail.com --passphrase "<YOUR_SECRET>" --name "Kiran-Phone" --role phone >/dev/null 2>&1 &
   ```
3. Copy the same launch line into `~/.termux/boot/start-dost-agent.sh` (`chmod +x`) so it restarts automatically after phone reboot.

### Option B — ntfy App + MacroDroid / Tasker (No Terminal Needed)
1. Run locally once to print your private derived topic:
   ```bash
   python dost_device_agent.py --email kiran10299@gmail.com --passphrase "<YOUR_SECRET>" --print-topic
   ```
   *(Or click **🔗 Show Topic** inside Dost.ai Plugins.)*
2. Install the official **ntfy** Android app and subscribe to that printed `dost_fleet_...` topic (or configure a Webhook/HTTP SSE trigger in **MacroDroid / Tasker**) to parse JSON `url` (`https://www.netflix.com`, `https://www.youtube.com`, etc.) and fire an Android `VIEW` Intent even when your screen is locked or running in the background.

---

## 4. macOS & Linux Devices
```bash
python3 dost_device_agent.py --email kiran10299@gmail.com --passphrase "<YOUR_SECRET>" --name "Kiran-Workstation"
```

---

## 5. True Cross-Device Spotify Playback (Phone, PC, TV, Speakers)
Follow [`../cloudflare-worker/README.md`](../cloudflare-worker/README.md) to add `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` as encrypted secrets inside your Cloudflare Worker. Then any Dost.ai voice or chat command like:
- `"play lofi chill on spotify"`
- `"play workout mix on spotify on phone"`
- `"pause spotify"` / `"next track"` / `"spotify devices"`

immediately controls active playback across every device signed into your Spotify account!

---

## 6. "Hey Dost" Hands-Free Voice Wakeup & Floating Popup
- **Android / Any Browser:** Turn on **🎙️ "Hey Dost" Wake: ON** inside Dost.ai (Chrome/Edge), or bookmark **`https://kiran10299.github.io/dost-ai.html?wake=1`** onto your Android home screen (or bind it to Power/Double-Tap in MacroDroid) so Dost pops up listening immediately and opens native apps via Android `intent://` deep links!
- **Windows Always-On Desktop Popup:** Run `python dost_voice_wakeup.py` (uses built-in Windows SAPI Speech Recognition with zero extra pip installs). Say **"Hey Dost"** from anywhere on your PC and it pops up a floating HUD window!

## 7. Google Antigravity Python SDK (Stateful Agent Loop)
Give Dost.ai a pre-built, stateful plan-execute-verify loop, filesystem access, shell tools, and multi-turn memory:
```bash
pip install google-antigravity
python dost_antigravity_server.py
```
Then select **Google Antigravity SDK** inside Dost.ai **⚙️ Gemini / Setup → Provider** (or prefix any chat message with `agent <task>`).

---

## Voice & Chat Command Examples
- `"Hey Dost, open netflix and play india got latent"`
- `"play india got latent on youtube"`
- `"open amazon prime on phone"`
- `"open netflix in edge on all"`
- `"play liked songs on spotify"` / `"pause spotify"`
- `"agent inspect logs in this folder and summarize errors"`
- `"ping devices"` / `"media play_pause on pc"`
