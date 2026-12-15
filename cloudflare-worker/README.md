# Dost.ai Cloudflare Worker Proxy (Zero-Key Visitor Mode)

Deploy [`dost-proxy-worker.js`](./dost-proxy-worker.js) on Cloudflare Workers **Free Tier (100,000 requests/day)** so any portfolio visitor can chat with **Dost.ai** without entering their own API key — while keeping your `GROQ_API_KEY` or `GEMINI_API_KEY` 100% hidden inside Cloudflare encrypted secrets.

## 4-Step Setup (No CLI Required)

1. Sign in to **[dash.cloudflare.com](https://dash.cloudflare.com/)** → **Workers & Pages** → **Create** → **Create Worker** (name it e.g. `dost-ai-proxy`) → **Deploy**.
2. Click **Edit code**, paste the entire contents of [`dost-proxy-worker.js`](./dost-proxy-worker.js), and click **Deploy**.
3. Open **Settings → Variables and Secrets** → **Add**:
   - Name: `GROQ_API_KEY` (Type: **Secret**), Value: your Groq `gsk_...` key — *or* Name: `GEMINI_API_KEY` with your Gemini `AIzaSy...` key (you can add both for automatic failover!).
4. Copy your Worker URL (`https://dost-ai-proxy.<your-subdomain>.workers.dev`):
   - Paste it into **⚙️ Gemini / Setup → Worker Proxy URL** in `dost-ai.html`, **or**
   - Paste the URL in chat with Antigravity (or set `DEFAULT_PROXY_URL` in `dost-ai.html`) so every visitor on `kiran10299.github.io/dost-ai.html` gets full AI automatically.

## Optional: Spotify Connect Across All Your Devices (`/api/spotify`)

To let Dost.ai play playlists, pause, skip tracks, and switch speakers across your **phone, Windows PCs, TV, and smart speakers**, add these extra **Encrypted Secrets** inside your same Cloudflare Worker (**Settings → Variables and Secrets**):

1. Create an app at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) (redirect URI `http://127.0.0.1:8888/callback`) to obtain `SPOTIFY_CLIENT_ID` & `SPOTIFY_CLIENT_SECRET`.
2. Authorize scopes `user-read-playback-state user-modify-playback-state playlist-read-private` once to get your `SPOTIFY_REFRESH_TOKEN`.
3. Add 3 Secrets (+ optional PIN) to Cloudflare Worker:
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `SPOTIFY_REFRESH_TOKEN`
   - `DOST_SPOTIFY_PIN` *(recommended — e.g., your private PIN or fleet passphrase so public visitors cannot control your Spotify playback)*.
