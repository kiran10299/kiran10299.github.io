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
