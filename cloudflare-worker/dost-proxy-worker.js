/**
 * Dost.ai Secure Edge Proxy — Cloudflare Worker (Free Tier Ready)
 *
 * Keeps your Groq (`GROQ_API_KEY`) and/or Google Gemini (`GEMINI_API_KEY`) secret
 * strictly server-side while letting portfolio visitors chat with Dost.ai directly.
 *
 * Security controls baked in:
 *  - CORS allowlist restricted to https://kiranshivakumar.com & localhost dev ports
 *  - Sliding-window per-IP rate limit (25 requests / hour per isolate)
 *  - Input length & history truncation guards
 */

const ALLOWED_ORIGINS = new Set([
  'https://kiranshivakumar.com',
  'https://www.kiranshivakumar.com',
  'https://kiran10299.github.io',
  'http://localhost:8000',
  'http://127.0.0.1:8000'
]);

const ipBuckets = new Map();
const MAX_REQ_PER_HOUR = 25;
const WINDOW_MS = 60 * 60 * 1000;

const memorySyncFallback = new Map();

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.has(origin) || /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin || '')
    ? origin
    : 'https://kiranshivakumar.com';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Dost-Pin',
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
    "You are Dost.ai OS, Kiran Shivakumar's poised, ultra-capable personal AI assistant & engineering co-pilot on https://kiranshivakumar.com/.",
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

async function callGroq(env, sysPrompt, history, message, image) {
  let model = image?.dataUrl
    ? (env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct')
    : (env.GROQ_MODEL || 'openai/gpt-oss-120b');
  const userContent = image?.dataUrl
    ? [{ type: 'text', text: message }, { type: 'image_url', image_url: { url: String(image.dataUrl).slice(0, 1200000) } }]
    : message;
  const messages = [
    { role: 'system', content: sysPrompt },
    ...history.map(h => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: String(h.text || h.content || '').slice(0, 600) })),
    { role: 'user', content: userContent }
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
  if (!resp.ok && image?.dataUrl && model !== 'meta-llama/llama-4-maverick-17b-128e-instruct') {
    model = 'meta-llama/llama-4-maverick-17b-128e-instruct';
    ({ r: resp, d: data } = await postGroq(model, false));
  }
  if (!resp.ok && !image?.dataUrl && /does not exist|not found|not have access|decommissioned|deprecated/i.test(data?.error?.message || '')) {
    const live = await discoverGroqModel(env.GROQ_API_KEY);
    if (live && live !== model) {
      model = live;
      ({ r: resp, d: data } = await postGroq(model, true));
    }
  }
  if (!resp.ok) throw new Error(data?.error?.message || `Groq HTTP ${resp.status}`);
  const msgObj = data?.choices?.[0]?.message || {};
  const reply = (msgObj.content || msgObj.reasoning || '').trim();
  return { engine: `Groq Proxy (${model})`, tool: image?.dataUrl ? 'cf_worker_groq_vision' : 'cf_worker_groq_relay', reply };
}

async function callGemini(env, sysPrompt, history, message, image) {
  const contents = history.map(h => ({
    role: h.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(h.text || h.content || '').slice(0, 600) }]
  }));
  const userParts = [{ text: message }];
  if (image?.dataUrl) {
    const rawUrl = String(image.dataUrl);
    const b64 = rawUrl.includes(',') ? rawUrl.split(',')[1] : rawUrl;
    if (b64 && b64.length <= 1200000) {
      userParts.push({ inlineData: { mimeType: String(image.mimeType || 'image/jpeg').slice(0, 40), data: b64 } });
    }
  }
  contents.push({ role: 'user', parts: userParts });

  const postGem = async (mdl) => {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sysPrompt }] }, contents })
      }
    );
    const data = await resp.json();
    return { resp, data };
  };

  let model = env.GEMINI_MODEL || 'gemini-2.5-flash';
  let { resp, data } = await postGem(model);
  if (!resp.ok && model !== 'gemini-2.0-flash') {
    model = 'gemini-2.0-flash';
    ({ resp, data } = await postGem(model));
  }
  if (!resp.ok) throw new Error(data?.error?.message || `Gemini HTTP ${resp.status}`);
  return { engine: `Gemini Proxy (${model})`, tool: image?.dataUrl ? 'cf_worker_gemini_vision' : 'cf_worker_gemini_relay', reply: data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('\n') || '' };
}

async function getSpotifyAccessToken(env) {
  if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_CLIENT_SECRET || !env.SPOTIFY_REFRESH_TOKEN) {
    return null;
  }
  const basic = btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`);
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: env.SPOTIFY_REFRESH_TOKEN
  });
  const resp = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: body.toString()
  });
  const data = await resp.json();
  if (!resp.ok || !data?.access_token) {
    throw new Error(data?.error_description || data?.error || `Spotify OAuth HTTP ${resp.status}`);
  }
  return data.access_token;
}

async function handleSpotifyAction(env, body) {
  if (env.DOST_SPOTIFY_PIN && String(body?.pin || '').trim() !== String(env.DOST_SPOTIFY_PIN).trim()) {
    return { status: 403, payload: { ok: false, error: 'Invalid or missing Dost Spotify PIN.' } };
  }
  const token = await getSpotifyAccessToken(env);
  if (!token) {
    return {
      status: 501,
      payload: {
        ok: false,
        needs_setup: true,
        error: 'Worker missing SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, or SPOTIFY_REFRESH_TOKEN secrets.'
      }
    };
  }
  const spHeaders = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
  const action = String(body?.spotify_action || body?.action || 'devices').toLowerCase();
  const query = String(body?.query || '').trim();
  const deviceFilter = String(body?.device_name || '').trim().toLowerCase();

  const devResp = await fetch('https://api.spotify.com/v1/me/player/devices', { headers: spHeaders });
  const devData = devResp.ok ? await devResp.json() : { devices: [] };
  const devices = Array.isArray(devData?.devices) ? devData.devices : [];

  if (action === 'devices') {
    return { status: 200, payload: { ok: true, action: 'devices', devices } };
  }

  let targetDev = null;
  if (deviceFilter && deviceFilter !== 'all') {
    targetDev = devices.find(d => String(d.name || '').toLowerCase().includes(deviceFilter) || String(d.type || '').toLowerCase().includes(deviceFilter)) || null;
  }
  if (!targetDev) {
    targetDev = devices.find(d => d.is_active) || devices[0] || null;
  }
  const devParam = targetDev?.id ? `?device_id=${encodeURIComponent(targetDev.id)}` : '';

  if (action === 'pause') {
    const r = await fetch(`https://api.spotify.com/v1/me/player/pause${devParam}`, { method: 'PUT', headers: spHeaders });
    if (!r.ok && r.status !== 204) throw new Error(`Spotify pause HTTP ${r.status}`);
    return { status: 200, payload: { ok: true, action: 'pause', device: targetDev?.name || 'Active Device' } };
  }
  if (action === 'next' || action === 'previous') {
    const endpoint = action === 'next' ? 'next' : 'previous';
    const r = await fetch(`https://api.spotify.com/v1/me/player/${endpoint}${devParam}`, { method: 'POST', headers: spHeaders });
    if (!r.ok && r.status !== 204) throw new Error(`Spotify ${endpoint} HTTP ${r.status}`);
    return { status: 200, payload: { ok: true, action: endpoint, device: targetDev?.name || 'Active Device' } };
  }

  // action === 'play'
  let playBody = {};
  let matchedTitle = query || 'Current Queue';
  if (query) {
    // 1. Check user's own playlists first
    const plResp = await fetch('https://api.spotify.com/v1/me/playlists?limit=50', { headers: spHeaders });
    const plData = plResp.ok ? await plResp.json() : { items: [] };
    const ql = query.toLowerCase();
    const plHit = (plData?.items || []).find(p => String(p?.name || '').toLowerCase().includes(ql));
    if (plHit?.uri) {
      playBody = { context_uri: plHit.uri };
      matchedTitle = plHit.name;
    } else {
      // 2. Fall back to Spotify Search (playlist or track)
      const sResp = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=playlist,track&limit=3`, { headers: spHeaders });
      const sData = sResp.ok ? await sResp.json() : {};
      const tr = sData?.tracks?.items?.[0];
      const pl = sData?.playlists?.items?.[0];
      if (pl?.uri && /playlist|mix|chill|lofi|workout/i.test(query)) {
        playBody = { context_uri: pl.uri };
        matchedTitle = pl.name;
      } else if (tr?.uri) {
        playBody = { uris: [tr.uri] };
        matchedTitle = `${tr.name} — ${tr.artists?.[0]?.name || 'Artist'}`;
      } else if (pl?.uri) {
        playBody = { context_uri: pl.uri };
        matchedTitle = pl.name;
      }
    }
  }

  const playResp = await fetch(`https://api.spotify.com/v1/me/player/play${devParam}`, {
    method: 'PUT',
    headers: spHeaders,
    body: JSON.stringify(playBody)
  });
  if (!playResp.ok && playResp.status !== 204) {
    const errTxt = await playResp.text();
    throw new Error(`Spotify play HTTP ${playResp.status}: ${errTxt.slice(0, 140)}`);
  }
  return {
    status: 200,
    payload: {
      ok: true,
      action: 'play',
      title: matchedTitle,
      device: targetDev?.name || 'Active Device',
      devices
    }
  };
}

async function handleSyncAction(env, body) {
  const expectedPin = String(env.DOST_SYNC_PIN || env.DOST_SPOTIFY_PIN || '').trim();
  if (expectedPin && String(body?.pin || '').trim() !== expectedPin) {
    return { status: 403, payload: { ok: false, error: 'Invalid or missing Dost Sync PIN / Passphrase.' } };
  }
  const topic = String(body?.topic || '').trim();
  if (!/^dost_fleet_[a-f0-9]{16,32}$/i.test(topic)) {
    return { status: 400, payload: { ok: false, error: 'Invalid or missing dost_fleet_<hex> topic.' } };
  }
  const action = String(body?.sync_action || 'merge').toLowerCase();
  const key = `vault:${topic.toLowerCase()}`;
  const kvAvailable = Boolean(env.DOST_SYNC_KV && typeof env.DOST_SYNC_KV.get === 'function');

  let remote = { memories: [], tasks: [], shortcuts: {}, routines: [], updated_at: 0 };
  if (kvAvailable) {
    const stored = await env.DOST_SYNC_KV.get(key, 'json');
    if (stored && typeof stored === 'object') remote = stored;
  } else if (memorySyncFallback.has(key)) {
    remote = memorySyncFallback.get(key);
  }

  const normMem = (arr) => (Array.isArray(arr) ? arr : [])
    .filter(m => m && typeof m === 'object' && String(m.content || '').trim().length > 0)
    .map(m => ({
      id: String(m.id || `m-${Date.now()}`),
      topic: String(m.topic || 'Note').slice(0, 60),
      content: String(m.content || '').trim().slice(0, 400),
      timestamp: String(m.timestamp || ''),
      ts: Number(m.ts) || Date.now()
    }));

  const normTask = (arr) => (Array.isArray(arr) ? arr : [])
    .filter(t => t && typeof t === 'object' && String(t.title || '').trim().length > 0)
    .map(t => ({
      id: String(t.id || `t-${Date.now()}`),
      title: String(t.title || '').trim().slice(0, 200),
      category: String(t.category || 'Active Tab').slice(0, 60),
      priority: String(t.priority || 'MEDIUM').toUpperCase(),
      status: t.status === 'done' ? 'done' : 'active',
      due: String(t.due || 'Tracked by Dost.ai').slice(0, 80),
      updatedAt: Number(t.updatedAt || t.ts) || Date.now()
    }));

  const normShortcuts = (obj) => {
    const out = {};
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      for (const [k, v] of Object.entries(obj)) {
        const kk = String(k || '').trim().toLowerCase().slice(0, 80);
        const vv = String(v || '').trim().slice(0, 180);
        if (kk && vv) out[kk] = vv;
      }
    }
    return out;
  };

  const normRoutines = (arr) => (Array.isArray(arr) ? arr : [])
    .filter(r => r && typeof r === 'object' && String(r.name || '').trim().length > 0 && Array.isArray(r.steps))
    .map(r => ({
      id: String(r.id || `rt-${Date.now()}`).slice(0, 48),
      name: String(r.name || '').trim().slice(0, 80),
      icon: String(r.icon || '⚡').slice(0, 8),
      trigger: String(r.trigger || '').trim().slice(0, 80),
      desc: String(r.desc || '').trim().slice(0, 160),
      steps: r.steps.slice(0, 10).map(st => ({
        kind: String(st?.kind || 'cmd').slice(0, 24),
        arg: String(st?.arg || '').slice(0, 180),
        label: String(st?.label || st?.arg || '').slice(0, 90)
      })),
      updatedAt: Number(r.updatedAt) || Date.now()
    }))
    .slice(0, 24);

  const normVisionLogs = (arr) => (Array.isArray(arr) ? arr : [])
    .filter(v => v && typeof v === 'object' && (String(v.reply || '').trim().length > 0 || String(v.prompt || '').trim().length > 0))
    .map(v => ({
      id: String(v.id || `vl-${Date.now()}`).slice(0, 64),
      name: String(v.name || 'frame.jpg').slice(0, 80),
      prompt: String(v.prompt || '').trim().slice(0, 260),
      reply: String(v.reply || '').trim().slice(0, 1200),
      thumbDataUrl: String(v.thumbDataUrl || '').startsWith('data:image/') ? String(v.thumbDataUrl).slice(0, 50000) : '',
      source: String(v.source || 'Web').slice(0, 24),
      ts: Number(v.ts) || Date.now()
    }))
    .slice(0, 24);

  if (action === 'pull') {
    return {
      status: 200,
      payload: {
        ok: true,
        action: 'pull',
        storage: kvAvailable ? 'cloudflare_kv' : 'ephemeral_memory',
        topic,
        updated_at: remote.updated_at || 0,
        memories: normMem(remote.memories).slice(0, 60),
        tasks: normTask(remote.tasks).slice(0, 60),
        shortcuts: normShortcuts(remote.shortcuts),
        routines: normRoutines(remote.routines),
        vision_logs: normVisionLogs(remote.vision_logs)
      }
    };
  }

  const inMem = normMem(body?.memories);
  const inTasks = normTask(body?.tasks);
  const inShortcuts = normShortcuts(body?.shortcuts);
  const inRoutines = normRoutines(body?.routines);
  const inVisionLogs = normVisionLogs(body?.vision_logs);

  let mergedMem = [];
  let mergedTasks = [];
  let mergedShortcuts = {};
  let mergedRoutines = [];
  let mergedVisionLogs = [];

  if (action === 'push') {
    mergedMem = inMem.slice(0, 60);
    mergedTasks = inTasks.slice(0, 60);
    mergedShortcuts = inShortcuts;
    mergedRoutines = inRoutines;
    mergedVisionLogs = inVisionLogs;
  } else {
    const memMap = new Map();
    for (const item of [...normMem(remote.memories), ...inMem]) {
      const sig = item.content.toLowerCase();
      const prev = memMap.get(sig);
      if (!prev || item.ts >= prev.ts) memMap.set(sig, item);
    }
    mergedMem = Array.from(memMap.values()).sort((a, b) => b.ts - a.ts).slice(0, 60);

    const taskMap = new Map();
    for (const item of [...normTask(remote.tasks), ...inTasks]) {
      const sig = (item.id || item.title.toLowerCase());
      const byTitle = Array.from(taskMap.values()).find(x => x.title.toLowerCase() === item.title.toLowerCase());
      const keySig = byTitle ? byTitle.id : sig;
      const prev = taskMap.get(keySig);
      if (!prev || item.updatedAt >= prev.updatedAt) taskMap.set(keySig, item);
    }
    mergedTasks = Array.from(taskMap.values()).slice(0, 60);

    mergedShortcuts = { ...normShortcuts(remote.shortcuts), ...inShortcuts };
    const scKeys = Object.keys(mergedShortcuts).slice(0, 50);
    const cappedSc = {};
    for (const k of scKeys) cappedSc[k] = mergedShortcuts[k];
    mergedShortcuts = cappedSc;

    const rtMap = new Map();
    for (const rt of [...normRoutines(remote.routines), ...inRoutines]) {
      const prev = rtMap.get(rt.id);
      if (!prev || rt.updatedAt >= prev.updatedAt) rtMap.set(rt.id, rt);
    }
    mergedRoutines = Array.from(rtMap.values()).slice(0, 24);

    const vlMap = new Map();
    for (const vl of [...normVisionLogs(remote.vision_logs), ...inVisionLogs]) {
      const prev = vlMap.get(vl.id);
      if (!prev || vl.ts >= prev.ts) vlMap.set(vl.id, vl);
    }
    mergedVisionLogs = Array.from(vlMap.values()).sort((a, b) => b.ts - a.ts).slice(0, 24);
  }

  const updated_at = Date.now();
  const nextVault = { memories: mergedMem, tasks: mergedTasks, shortcuts: mergedShortcuts, routines: mergedRoutines, vision_logs: mergedVisionLogs, updated_at };
  if (kvAvailable) {
    await env.DOST_SYNC_KV.put(key, JSON.stringify(nextVault));
  } else {
    memorySyncFallback.set(key, nextVault);
    if (memorySyncFallback.size > 500) memorySyncFallback.clear();
  }

  return {
    status: 200,
    payload: {
      ok: true,
      action,
      storage: kvAvailable ? 'cloudflare_kv' : 'ephemeral_memory',
      topic,
      updated_at,
      memories: mergedMem,
      tasks: mergedTasks,
      shortcuts: mergedShortcuts,
      routines: mergedRoutines,
      vision_logs: mergedVisionLogs
    }
  };
}

const guestbookFallback = [];

async function handleGuestbook(request, env) {
  const kvOk = Boolean(env.DOST_SYNC_KV && typeof env.DOST_SYNC_KV.get === 'function');
  const key = 'public_guestbook_v1';
  const load = async () => {
    if (kvOk) {
      const raw = await env.DOST_SYNC_KV.get(key);
      try { const arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : []; } catch { return []; }
    }
    return guestbookFallback;
  };
  if (request.method === 'GET') {
    const entries = await load();
    return { status: 200, payload: { ok: true, storage: kvOk ? 'cloudflare_kv' : 'ephemeral_memory', entries } };
  }
  const body = await request.json();
  const clean = (s, n) => String(s || '').replace(/[<>\r\n]+/g, ' ').trim().slice(0, n);
  const name = clean(body?.name, 32);
  const msg = clean(body?.msg, 200);
  if (!name || !msg) return { status: 400, payload: { ok: false, error: 'Name and message required.' } };
  const entry = {
    name,
    city: clean(body?.city, 36) || 'Visitor',
    msg,
    score: Math.max(0, Math.min(300, Number(body?.score) || 0)),
    beta: Boolean(body?.beta),
    ts: Date.now()
  };
  const next = [entry, ...(await load())].slice(0, 50);
  if (kvOk) {
    await env.DOST_SYNC_KV.put(key, JSON.stringify(next));
  } else {
    guestbookFallback.length = 0;
    guestbookFallback.push(...next);
  }
  return { status: 200, payload: { ok: true, entry, entries: next } };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { ...corsHeaders(origin), 'Content-Type': 'application/json' };
    const reqUrl = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (reqUrl.pathname.endsWith('/api/guestbook')) {
      if (request.method === 'GET') {
        const gb = await handleGuestbook(request, env);
        return new Response(JSON.stringify(gb.payload), { status: gb.status, headers });
      }
      if (request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (!checkRateLimit(ip)) {
          return new Response(JSON.stringify({ ok: false, error: 'Rate limit reached.' }), { status: 429, headers });
        }
        try {
          const gb = await handleGuestbook(request, env);
          return new Response(JSON.stringify(gb.payload), { status: gb.status, headers });
        } catch (err) {
          return new Response(JSON.stringify({ ok: false, error: err?.message || 'Guestbook error' }), { status: 400, headers });
        }
      }
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }
    if (reqUrl.pathname.endsWith('/api/remote')) {
      const kv = env.DOST_SYNC_KV && typeof env.DOST_SYNC_KV.get === 'function' ? env.DOST_SYNC_KV : null;
      const room = String(reqUrl.searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
      if (!room) return new Response(JSON.stringify({ ok: false, error: 'Missing room code' }), { status: 400, headers });
      const key = `remote_room_${room}`;
      if (request.method === 'GET') {
        const since = Number(reqUrl.searchParams.get('since') || '0');
        let raw = kv ? await kv.get(key) : memorySyncFallback.get(key);
        let events = [];
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            events = Array.isArray(parsed) ? parsed.filter(e => Number(e?.ts || 0) > since) : [];
          } catch {}
        }
        return new Response(JSON.stringify({ ok: true, room, events, ts: Date.now() }), { status: 200, headers });
      }
      if (request.method === 'POST') {
        try {
          const pkt = await request.json();
          const entry = {
            id: String(pkt?.id || '').slice(0, 24),
            room,
            sender: pkt?.sender === 'phone' ? 'phone' : 'desktop',
            type: String(pkt?.type || 'ping').slice(0, 24),
            payload: pkt?.payload && typeof pkt.payload === 'object' ? pkt.payload : {},
            ts: Date.now()
          };
          let prev = [];
          const raw = kv ? await kv.get(key) : memorySyncFallback.get(key);
          if (raw) { try { prev = JSON.parse(raw); } catch { prev = []; } }
          if (!Array.isArray(prev)) prev = [];
          prev.push(entry);
          if (prev.length > 20) prev = prev.slice(-20);
          const serialized = JSON.stringify(prev);
          if (kv) await kv.put(key, serialized, { expirationTtl: 1800 });
          else memorySyncFallback.set(key, serialized);
          return new Response(JSON.stringify({ ok: true, room, ts: entry.ts }), { status: 200, headers });
        } catch (err) {
          return new Response(JSON.stringify({ ok: false, error: err?.message || 'Remote relay error' }), { status: 400, headers });
        }
      }
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }
    if (reqUrl.pathname.endsWith('/api/poll')) {
      const kv = env.DOST_SYNC_KV && typeof env.DOST_SYNC_KV.get === 'function' ? env.DOST_SYNC_KV : null;
      const key = 'portfolio_poll_v1';
      let data = { counts: { ros2: 42, lv_ci: 58, webgpu: 37, opcua: 29 }, vi_inspected: 312 };
      if (kv) {
        const raw = await kv.get(key);
        if (raw) try { data = JSON.parse(raw); } catch {}
      }
      if (request.method === 'GET') {
        return new Response(JSON.stringify({ ok: true, ...data }), { status: 200, headers });
      }
      if (request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (!checkRateLimit(ip)) {
          return new Response(JSON.stringify({ ok: false, error: 'Rate limit reached.' }), { status: 429, headers });
        }
        try {
          const body = await request.json();
          if (body?.option && data.counts[body.option] !== undefined) {
            data.counts[body.option] = (data.counts[body.option] || 0) + 1;
            if (kv) await kv.put(key, JSON.stringify(data));
          }
          return new Response(JSON.stringify({ ok: true, ...data }), { status: 200, headers });
        } catch (err) {
          return new Response(JSON.stringify({ ok: false, error: err?.message || 'Poll error' }), { status: 400, headers });
        }
      }
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }
    if (reqUrl.pathname.endsWith('/api/leaderboard')) {
      const kv = env.DOST_SYNC_KV && typeof env.DOST_SYNC_KV.get === 'function' ? env.DOST_SYNC_KV : null;
      const key = 'portfolio_leaderboard_v1';
      const CAPS = { drift: 25000, whack: 3000, simon: 50, catch: 2000, rpg: 5000 };
      const SEED = {
        drift: [
          { name: 'KIRAN', score: 640, ts: 1735400000000 },
          { name: 'ZORO', score: 480, ts: 1735390000000 },
          { name: 'LUFFY', score: 360, ts: 1735380000000 }
        ],
        whack: [
          { name: 'KIRAN', score: 320, ts: 1735400000000 },
          { name: 'NAMI', score: 240, ts: 1735390000000 },
          { name: 'SANJI', score: 185, ts: 1735380000000 }
        ],
        simon: [
          { name: 'FRANKY', score: 8, ts: 1735400000000 },
          { name: 'KIRAN', score: 7, ts: 1735390000000 },
          { name: 'USOPP', score: 5, ts: 1735380000000 }
        ],
        catch: [
          { name: 'CTR', score: 190, ts: 1735400000000 },
          { name: 'KIRAN', score: 150, ts: 1735390000000 },
          { name: 'BLR', score: 110, ts: 1735380000000 }
        ],
        rpg: [
          { name: 'KIRAN', score: 2150, ts: 1735400000000 },
          { name: 'NAKAMA', score: 1890, ts: 1735390000000 },
          { name: 'ATEPRO', score: 1520, ts: 1735380000000 }
        ]
      };
      let board = JSON.parse(JSON.stringify(SEED));
      const raw = kv ? await kv.get(key) : memorySyncFallback.get(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            for (const g of Object.keys(CAPS)) {
              if (Array.isArray(parsed[g]) && parsed[g].length) board[g] = parsed[g];
            }
          }
        } catch {}
      }
      if (request.method === 'GET') {
        const g = (reqUrl.searchParams.get('game') || '').toLowerCase();
        if (g && CAPS[g]) {
          return new Response(JSON.stringify({ ok: true, game: g, entries: board[g].slice(0, 10), source: kv ? 'cloudflare_kv' : 'memory' }), { status: 200, headers });
        }
        return new Response(JSON.stringify({ ok: true, boards: board, source: kv ? 'cloudflare_kv' : 'memory' }), { status: 200, headers });
      }
      if (request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (!checkRateLimit(ip)) {
          return new Response(JSON.stringify({ ok: false, error: 'Rate limit reached.' }), { status: 429, headers });
        }
        try {
          const body = await request.json();
          const g = String(body?.game || '').toLowerCase();
          if (!CAPS[g]) return new Response(JSON.stringify({ ok: false, error: 'Unknown game id.' }), { status: 400, headers });
          const score = Math.floor(Number(body?.score));
          if (!Number.isFinite(score) || score <= 0 || score > CAPS[g]) {
            return new Response(JSON.stringify({ ok: false, error: `Score must be 1..${CAPS[g]}.` }), { status: 400, headers });
          }
          const name = String(body?.name || 'NAKAMA').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 10) || 'NAKAMA';
          const list = Array.isArray(board[g]) ? board[g].slice() : [];
          list.push({ name, score, ts: Date.now() });
          list.sort((a, b) => b.score - a.score || a.ts - b.ts);
          board[g] = list.slice(0, 10);
          const serialized = JSON.stringify(board);
          if (kv) await kv.put(key, serialized);
          else memorySyncFallback.set(key, serialized);
          return new Response(JSON.stringify({ ok: true, game: g, entries: board[g], source: kv ? 'cloudflare_kv' : 'memory' }), { status: 200, headers });
        } catch (err) {
          return new Response(JSON.stringify({ ok: false, error: err?.message || 'Leaderboard error' }), { status: 400, headers });
        }
      }
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }
    if (request.method === 'GET') {
      return new Response(JSON.stringify({
        ok: true,
        service: 'Dost.ai Cloudflare Proxy',
        version: '2.5',
        capabilities: {
          groq: Boolean(env.GROQ_API_KEY),
          gemini: Boolean(env.GEMINI_API_KEY),
          vision: Boolean(env.GEMINI_API_KEY || env.GROQ_API_KEY),
          vision_log_sync: true,
          guestbook_kv: true,
          leaderboard_kv: true,
          spotify: Boolean(env.SPOTIFY_CLIENT_ID && env.SPOTIFY_CLIENT_SECRET && env.SPOTIFY_REFRESH_TOKEN),
          sync_kv: Boolean(env.DOST_SYNC_KV && typeof env.DOST_SYNC_KV.get === 'function'),
          routines_sync: true,
          sync_ephemeral: true
        }
      }), { status: 200, headers });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(ip)) {
      return new Response(JSON.stringify({ error: 'Rate limit reached (25 requests/hour). Paste your own free key in Settings for unlimited use.' }), { status: 429, headers });
    }

    try {
      const body = await request.json();
      if (reqUrl.pathname.endsWith('/api/spotify') || body?.spotify_action) {
        const spRes = await handleSpotifyAction(env, body);
        return new Response(JSON.stringify(spRes.payload), { status: spRes.status, headers });
      }
      if (reqUrl.pathname.endsWith('/api/sync') || body?.sync_action) {
        const syncRes = await handleSyncAction(env, body);
        return new Response(JSON.stringify(syncRes.payload), { status: syncRes.status, headers });
      }

      const message = String(body?.message || '').trim().slice(0, 1200);
      if (!message) return new Response(JSON.stringify({ error: 'Empty message' }), { status: 400, headers });

      const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];
      const image = body?.image?.dataUrl ? body.image : null;
      const sysPrompt = buildSystemPrompt(body?.client_state);

      let result = null;
      if (image && env.GEMINI_API_KEY) {
        try { result = await callGemini(env, sysPrompt, history, message, image); } catch (e) { if (!env.GROQ_API_KEY) throw e; }
      }
      if (!result && env.GROQ_API_KEY) {
        try { result = await callGroq(env, sysPrompt, history, message, image); } catch (e) { if (!env.GEMINI_API_KEY) throw e; }
      }
      if (!result && env.GEMINI_API_KEY) {
        result = await callGemini(env, sysPrompt, history, message, image);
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
