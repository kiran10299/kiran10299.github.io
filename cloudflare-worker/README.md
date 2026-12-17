# Dost.ai Cloudflare Worker Proxy (Visitor AI + Spotify Connect + Cloud Memory Sync)

Deploy [`dost-proxy-worker.js`](./dost-proxy-worker.js) on Cloudflare Workers **Free Tier (100,000 requests/day)** to power three cloud capabilities for **Dost.ai** across your Phone, Windows PC, and Web Browser — while keeping every API key 100% hidden inside Cloudflare encrypted secrets:

1. **Zero-Key Visitor AI (`/`)** — Lets portfolio visitors chat with Dost.ai using your `GROQ_API_KEY` or `GEMINI_API_KEY` with built-in IP rate limiting.
2. **Cross-Device Spotify Connect (`/api/spotify`)** — Plays playlists/tracks, pauses, skips, and switches speakers across your **phone, Windows PC, TV, and Google Home / Nest speakers**.
3. **Two-Way Cloud Memory & Task Sync (`/api/sync`)** — Synchronizes your memories, learned shortcuts, and active tasks between **Android (`DostAI-Assistant.apk`)** and **Web (`dost-ai.html`)** using your private `dost_fleet_<hex>` channel.

---

## Step 1: Deploy Worker Code & AI Secrets (1 Minute)

1. Sign in to **[dash.cloudflare.com](https://dash.cloudflare.com/)** → **Workers & Pages** → **Create** → **Create Worker** (e.g. `dost-ai-proxy`) → **Deploy**.
2. Click **Edit code**, paste the entire contents of [`dost-proxy-worker.js`](./dost-proxy-worker.js), and click **Deploy**.
3. Open **Settings → Variables and Secrets** → **Add**:
   - Name: `GROQ_API_KEY` (**Type: Secret**), Value: your Groq `gsk_...` key — *and/or* `GEMINI_API_KEY` (`AIzaSy...`) for automatic failover.
4. Copy your Worker URL (`https://dost-ai-proxy.<your-subdomain>.workers.dev`) and paste it into:
   - Web OS: **`dost-ai.html` → ⚙️ Engine Settings → Backend / Worker Proxy URL**
   - Android App: **Dost.ai OS app → Optional Cloudflare Worker URL**

---

## Step 2: Persistent Cloud Sync via Cloudflare KV (`/api/sync`, 30 Seconds)

Even without KV, `/api/sync` works inside an active Worker isolate (`ephemeral_memory`). To make synced memories and tasks **100% permanent across restarts**, bind a free **Cloudflare KV Namespace**:

1. In Cloudflare Dashboard sidebar, open **Storage & Databases → KV** → **Create a namespace** → name it `DOST_SYNC_KV`.
2. Return to your Worker (`dost-ai-proxy`) → **Settings → Bindings → Add → KV Namespace**:
   - **Variable name:** `DOST_SYNC_KV` *(must match exact spelling)*
   - **KV namespace:** select `DOST_SYNC_KV` → **Save / Deploy**.
3. *(Recommended Security)* Under **Settings → Variables and Secrets**, add **`DOST_SYNC_PIN`** (**Type: Secret**) matching your private **Fleet Sync Passphrase** so only your devices can read/write your sync vault.

---

## Step 3: Optional Cross-Device Spotify Connect (`/api/spotify`)

1. Run our 1-click PC helper once to get your token:
   ```powershell
   python C:\Users\Admin\.gemini\antigravity\scratch\portfolio_website\device-agent\get_spotify_refresh_token.py
   ```
2. Under **Settings → Variables and Secrets**, add 4 **Secrets**:
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `SPOTIFY_REFRESH_TOKEN`
   - `DOST_SPOTIFY_PIN` *(your private Fleet Sync Passphrase)*

---

## Step 4: Verify Live Capabilities in 1 Click (`/health`)

- Open `https://<your-worker-url>.workers.dev/health` directly in your browser (or click **🧪 Test Connection** inside **`dost-ai.html` → ⚙️ Engine Settings**).
- You should see live JSON showing which modules are active:
  ```json
  {
    "ok": true,
    "service": "Dost.ai Cloudflare Proxy",
    "version": "2.0",
    "capabilities": {
      "groq": true,
      "gemini": true,
      "spotify": true,
      "sync_kv": true,
      "sync_ephemeral": true
    }
  }
  ```
