/**
 * Dost.ai Secure Edge Proxy — Cloudflare Worker (Free Tier Ready)
 *
 * Keeps your Groq (`GROQ_API_KEY`) and/or Google Gemini (`GEMINI_API_KEY`) secret
 * strictly server-side while letting portfolio visitors chat with Dost.ai directly.
 *
 * Security controls baked in:
 *  - CORS allowlist restricted to https://kiran10299.github.io & localhost dev ports
 *  - Sliding-window per-IP rate limit (25 requests / hour per isolate)
 *  - Input length & history truncation guards
 */

const ALLOWED_ORIGINS = new Set([
  'https://kiran10299.github.io',
  'https://www.kiran10299.github.io',
  'http://localhost:8000',
  'http://127.0.0.1:8000'
]);

const ipBuckets = new Map();
const MAX_REQ_PER_HOUR = 25;
const WINDOW_MS = 60 * 60 * 1000;

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.has(origin) || /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin || '')
    ? origin
    : 'https://kiran10299.github.io';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function checkRateLimit(ip) {
  const now = Date.now();
  const prev = (ipBuckets.get(ip) || []).filter(ts => now - ts < WINDOW_MS);
  if (prev.length >= MAX_REQ_PER_HOUR) {
    ipBuckets.set(ip, prev);
    return false;
  }
  prev.push(now);
  ipBuckets.set(ip, prev);
  if (ipBuckets.size > 2000) ipBuckets.clear();
  return true;
}

function buildSystemPrompt(clientState) {
  const tasks = Array.isArray(clientState?.tasks)
    ? clientState.tasks.filter(t => t.status !== 'done').slice(0, 5).map(t => `- [${t.priority || 'MED'}] ${String(t.title || '').slice(0, 120)}`).join('\n')
    : '';
  const memories = Array.isArray(clientState?.memories)
    ? clientState.memories.slice(0, 5).map(m => `- ${String(m.topic || 'Note')}: ${String(m.content || '').slice(0, 140)}`).join('\n')
    : '';
  return [
    "You are Dost.ai OS, Kiran Shivakumar's poised, ultra-capable personal AI assistant & engineering co-pilot on https://kiran10299.github.io/.",
    "Kiran is an Application & Automation Engineer specializing in NI LabVIEW (QMH/DQMH), OpenATE/SCPI hardware automation, Mitsubishi FX5U PLC safety interlocks, Yokogawa GM10 Modbus TCP telemetry, YOLOv5 wear-scar vision metrology, and ROS/SLAM.",
    tasks ? `Active User Tasks:\n${tasks}` : '',
    memories ? `User Memory Notes:\n${memories}` : '',
    "Respond cleanly, proactively, and concisely with exact engineering formulas, code blocks, or step-by-step plans in Markdown."
  ].filter(Boolean).join('\n\n');
}

async function discoverGroqModel(apiKey) {
  try {
    const r = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    if (!r.ok) return null;
    const j = await r.json();
    const list = (j?.data || []).map(x => x.id).filter(id => id && !/whisper|tts|guard|embed|audio|moderation|playai|orpheus|safeguard/i.test(id));
    const pref = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
    for (const p of pref) {
      const m = list.find(id => id === p || id.startsWith(p));
      if (m) return m;
    }
    return list[0] || null;
  } catch { return null; }
}

async function callGroq(env, sysPrompt, history, message) {
  let model = env.GROQ_MODEL || 'openai/gpt-oss-120b';
  const messages = [
    { role: 'system', content: sysPrompt },
    ...history.map(h => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: String(h.text || h.content || '').slice(0, 600) })),
    { role: 'user', content: message }
  ];
  const postGroq = async (mdl, useReasoningLow = true) => {
    const payload = { model: mdl, messages, temperature: 0.5, max_completion_tokens: 2048 };
    if (useReasoningLow && /gpt-oss|qwen/i.test(mdl)) payload.reasoning_effort = 'low';
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${env.GROQ_API_KEY}` },
      body: JSON.stringify(payload)
    });
    const d = await r.json();
    return { r, d };
  };
  let { r: resp, d: data } = await postGroq(model, true);
  if (!resp.ok && /reasoning_effort|unknown/i.test(data?.error?.message || '')) {
    ({ r: resp, d: data } = await postGroq(model, false));
  }
  if (!resp.ok && /does not exist|not found|not have access|decommissioned|deprecated/i.test(data?.error?.message || '')) {
    const live = await discoverGroqModel(env.GROQ_API_KEY);
    if (live && live !== model) {
      model = live;
      ({ r: resp, d: data } = await postGroq(model, true));
    }
  }
  if (!resp.ok) throw new Error(data?.error?.message || `Groq HTTP ${resp.status}`);
  const msgObj = data?.choices?.[0]?.message || {};
  const reply = (msgObj.content || msgObj.reasoning || '').trim();
  return { engine: `Groq Proxy (${model})`, tool: 'cf_worker_groq_relay', reply };
}

async function callGemini(env, sysPrompt, history, message) {
  const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
  const contents = history.map(h => ({
    role: h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(h.text || h.content || '').slice(0, 600) }]
  }));
  contents.push({ role: 'user', parts: [{ text: message }] });
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sysPrompt }] }, contents })
    }
  );
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.error?.message || `Gemini HTTP ${resp.status}`);
  return { engine: `Gemini Proxy (${model})`, tool: 'cf_worker_gemini_relay', reply: data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('\n') || '' };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { ...corsHeaders(origin), 'Content-Type': 'application/json' };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ ok: true, service: 'Dost.ai Cloudflare Proxy' }), { status: 200, headers });
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(ip)) {
      return new Response(JSON.stringify({ error: 'Rate limit reached (25 requests/hour). Paste your own free key in Settings for unlimited use.' }), { status: 429, headers });
    }

    try {
      const body = await request.json();
      const message = String(body?.message || '').trim().slice(0, 1200);
      if (!message) return new Response(JSON.stringify({ error: 'Empty message' }), { status: 400, headers });

      const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];
      const sysPrompt = buildSystemPrompt(body?.client_state);

      let result = null;
      if (env.GROQ_API_KEY) {
        try { result = await callGroq(env, sysPrompt, history, message); } catch (e) { if (!env.GEMINI_API_KEY) throw e; }
      }
      if (!result && env.GEMINI_API_KEY) {
        result = await callGemini(env, sysPrompt, history, message);
      }
      if (!result) {
        return new Response(JSON.stringify({ error: 'Worker missing GROQ_API_KEY or GEMINI_API_KEY secret.' }), { status: 500, headers });
      }

      return new Response(JSON.stringify({
        assistant_name: 'Dost.ai',
        engine_used: result.engine,
        agent_steps: [{ icon: '☁️', tool: result.tool, summary: `Served securely via ${result.engine}` }],
        reply_markdown: result.reply,
        suggestions: ['Explain Kiran’s YOLOv5 + RANSAC pipeline', 'How does the 5 kV FX5U interlock work?', 'Give me a full status briefing on all my open tabs']
      }), { status: 200, headers });
    } catch (err) {
      return new Response(JSON.stringify({ error: err?.message || 'Upstream proxy error' }), { status: 502, headers });
    }
  }
};
