/**
 * Dost.ai OS — Advanced 5-Subsystem Engine (dost-advanced.js)
 *  1. Autonomous Multi-Step Planner & Tool Directives
 *  2. Multimodal Image / Clipboard & CSV / JSON Inline Telemetry Plotter
 *  3. Live Microphone Web Audio FFT & ElevenLabs Neural Voice Relay
 *  4. Interactive 2D Force-Directed Memory & Skill Knowledge Graph
 *  5. Lazy-Loaded In-Browser Python WebAssembly Sandbox (Pyodide)
 */
(() => {
  'use strict';

  const TOOL_SIG_RE = /\b(weather|forecast|temperature|tech news|headlines|convert\s+\d+|usd|inr|eur|gbp|bitcoin|btc|ethereum|crypto|search github|github\s+[a-z0-9-]+|paper\s+on|research\s+|molecule\s+|pubchem\s+|where is\s+|locate\s+|define\s+|web\s+search|tavily|crawl\s+https?:|4[\s\-]*20\s*ma|pt100|crc\s+[0-9a-f]+|dbm\s+-?\d+|rc\s+\d+|calc\s+|run code\s+|run python\s+|py\s+|open\s+(?:vision|plc|openate|edgevibe|omnicomm|slam|posture|gesture|speed|tdms|hil|labs|resume|netflix|youtube|prime|amazon|hotstar|jiocinema|disney|sonyliv|zee5|apple\s*tv|spotify|whatsapp|telegram|discord|vlc|https?:)|play\s+.+\s+on\s+spotify|spotify\s+(?:play|pause|devices)|pause\s+spotify|next\s+track|ping\s+devices|linked\s+devices|media\s+(?:play|pause|next|prev|mute|vol)|diagnostics|traces|reflect now|export notes)/i;

  function extractMultiToolTasks(prompt) {
    const raw = String(prompt || '').trim();
    if (!raw || /^(save skill|save py skill|run code|run python|py\s+)/i.test(raw)) return null;
    // Split on explicit multi-step delimiters cleanly without breaking math expressions
    const parts = raw
      .split(/\s*(?:;|\band then\b|\bthen\b|,\s*and\s+|\s+\band\b\s+|,\s+(?=[a-z]))\s*/i)
      .map(s => s.trim())
      .filter(s => s.length >= 4);
    if (parts.length < 2) return null;
    const matched = parts.filter(p => TOOL_SIG_RE.test(p));
    if (matched.length < 2) return null;
    return matched.slice(0, 5);
  }

  function parseAgentToolDirective(text) {
    const m = String(text || '').match(/\[\[TOOL:\s*([^\]]+)\]\]/i);
    return m ? m[1].trim() : null;
  }

  // -------------------- 2. MULTIMODAL IMAGE & CSV / JSON TELEMETRY --------------------
  function parseCsvOrJsonTelemetry(filename, text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return null;
    const series = [];

    if (/\.json$/i.test(filename) || trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        const rows = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.data) ? parsed.data : null);
        if (rows && rows.length >= 2) {
          if (typeof rows[0] === 'number') {
            series.push({ name: 'Signal', vals: rows.filter(Number.isFinite).slice(0, 1200) });
          } else if (typeof rows[0] === 'object' && rows[0] !== null) {
            const keys = Object.keys(rows[0]).filter(k => typeof rows[0][k] === 'number' && !/^(time|t|idx|index|timestamp)$/i.test(k)).slice(0, 4);
            keys.forEach(k => {
              const vals = rows.map(r => Number(r[k])).filter(Number.isFinite).slice(0, 1200);
              if (vals.length >= 2) series.push({ name: k, vals });
            });
          }
        }
      } catch {}
    }

    if (!series.length) {
      const lines = trimmed.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'));
      if (lines.length >= 2) {
        const delim = lines[0].includes(';') ? ';' : (lines[0].includes('\t') ? '\t' : ',');
        const firstCells = lines[0].split(delim).map(c => c.trim().replace(/^"|"$/g, ''));
        const hasHeader = firstCells.some(c => c && Number.isNaN(Number(c)));
        const startIdx = hasHeader ? 1 : 0;
        const headers = hasHeader ? firstCells : firstCells.map((_, i) => `Ch ${i + 1}`);
        const cols = headers.map(() => []);
        for (let r = startIdx; r < Math.min(lines.length, startIdx + 1200); r++) {
          const cells = lines[r].split(delim).map(c => Number(c.trim().replace(/^"|"$/g, '')));
          cells.forEach((v, cIdx) => {
            if (cIdx < cols.length && Number.isFinite(v)) cols[cIdx].push(v);
          });
        }
        headers.forEach((h, idx) => {
          if (series.length < 4 && cols[idx].length >= 2 && !/^(time|t|ms|sec|timestamp|index|idx)$/i.test(h)) {
            series.push({ name: h || `Ch ${idx + 1}`, vals: cols[idx] });
          }
        });
      }
    }

    if (!series.length) return null;
    const stats = series.map(s => {
      let min = Infinity, max = -Infinity, sum = 0, sq = 0;
      s.vals.forEach(v => {
        if (v < min) min = v;
        if (v > max) max = v;
        sum += v;
        sq += v * v;
      });
      const n = s.vals.length;
      const mean = sum / n;
      const rms = Math.sqrt(sq / n);
      let varSum = 0;
      s.vals.forEach(v => { const d = v - mean; varSum += d * d; });
      return { name: s.name, count: n, min, max, p2p: max - min, mean, rms, std: Math.sqrt(varSum / n) };
    });
    return { filename, series, stats };
  }

  function renderInlineTelemetryChart(canvas, telemetry) {
    if (!canvas || !telemetry?.series?.length) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = 720, H = 220;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = '100%';
    canvas.style.height = 'auto';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#070c1a';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(56,189,248,0.10)';
    ctx.lineWidth = 1;
    for (let x = 44; x < W - 12; x += 64) { ctx.beginPath(); ctx.moveTo(x, 26); ctx.lineTo(x, H - 24); ctx.stroke(); }
    for (let y = 26; y < H - 24; y += 34) { ctx.beginPath(); ctx.moveTo(44, y); ctx.lineTo(W - 12, y); ctx.stroke(); }

    const PALETTE = ['#38bdf8', '#34d399', '#fbbf24', '#c084fc'];
    const padL = 44, padR = 14, padT = 28, padB = 26;
    const pw = W - padL - padR, ph = H - padT - padB;

    telemetry.series.forEach((s, sIdx) => {
      const st = telemetry.stats[sIdx];
      const span = Math.max(1e-9, st.max - st.min);
      const col = PALETTE[sIdx % PALETTE.length];
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const n = s.vals.length;
      for (let i = 0; i < n; i++) {
        const x = padL + (i / Math.max(1, n - 1)) * pw;
        const y = padT + ph - ((s.vals[i] - st.min) / span) * (ph - 8) - 4;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Legend badge
      ctx.fillStyle = col;
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText(`● ${s.name} (${st.min.toFixed(2)}..${st.max.toFixed(2)})`, padL + sIdx * 170, 16);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(`0`, padL, H - 8);
    ctx.fillText(`${telemetry.stats[0].count} samples · Normalized per-channel plot`, W - 260, H - 8);
  }

  function resizeImageFileToDataUrl(file, maxDim = 1024) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = cv.toDataURL('image/jpeg', 0.85);
          resolve({ name: file.name || 'pasted-image.jpg', mimeType: 'image/jpeg', width: img.width, height: img.height, scaledW: w, scaledH: h, dataUrl });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // -------------------- 3. LIVE MIC FFT ANALYZER & ELEVENLABS TTS --------------------
  let micCtx = null, micAnalyser = null, micStream = null, micBins = null;

  async function startMicAnalyser() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      stopMicAnalyser();
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      micCtx = new AC();
      const src = micCtx.createMediaStreamSource(micStream);
      micAnalyser = micCtx.createAnalyser();
      micAnalyser.fftSize = 64;
      src.connect(micAnalyser);
      micBins = new Uint8Array(micAnalyser.frequencyBinCount);
      return true;
    } catch {
      stopMicAnalyser();
      return false;
    }
  }

  function stopMicAnalyser() {
    if (micStream) {
      micStream.getTracks().forEach(t => t.stop());
      micStream = null;
    }
    if (micCtx) {
      try { micCtx.close(); } catch {}
      micCtx = null;
    }
    micAnalyser = null;
    micBins = null;
  }

  function getMicSpectrum(count = 28) {
    if (!micAnalyser || !micBins) return null;
    micAnalyser.getByteFrequencyData(micBins);
    const out = new Array(count);
    for (let i = 0; i < count; i++) {
      const idx = Math.min(micBins.length - 1, Math.floor((i / count) * micBins.length));
      out[i] = micBins[idx] / 255;
    }
    return out;
  }

  async function speakWithElevenLabs(text, apiKey, voiceId) {
    if (!apiKey || !text) return false;
    const vid = (voiceId && voiceId.trim()) ? voiceId.trim() : 'JBFqnCBsd6RMkjVDRZzb';
    try {
      const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vid)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'xi-api-key': apiKey },
        body: JSON.stringify({ text: text.slice(0, 400), model_id: 'eleven_flash_v2_5' })
      });
      if (!resp.ok) return false;
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      await new Promise((res) => {
        audio.onended = res;
        audio.onerror = res;
        audio.play().catch(res);
      });
      URL.revokeObjectURL(url);
      return true;
    } catch { return false; }
  }

  // -------------------- 4. INTERACTIVE 2D KNOWLEDGE GRAPH --------------------
  let kgCanvas = null, kgCtx = null, kgInspector = null, kgGetData = null;
  let kgNodes = [], kgEdges = [], kgActive = false, kgRaf = null;
  let kgDragNode = null, kgSelected = null, kgHover = null;

  function buildKnowledgeNodes() {
    if (!kgCanvas || !kgGetData) return;
    const W = kgCanvas.width, H = kgCanvas.height, cx = W * 0.5, cy = H * 0.5;
    const data = kgGetData();
    const nodes = [{ id: 'hub', label: 'Dost.ai OS', kind: 'Core Hub', detail: `${data.plugins.length} enabled plugins · Direct Multi-LLM & Local Engine`, x: cx, y: cy, vx: 0, vy: 0, r: 24, col: '#38bdf8', fixed: true }];
    const edges = [];

    const addCluster = (items, kind, col, radius, getLabel, getDetail) => {
      items.slice(0, 6).forEach((item, idx) => {
        const ang = (idx / Math.max(1, Math.min(6, items.length))) * Math.PI * 2 + (kind === 'Task' ? 0.2 : kind === 'Skill' ? 1.1 : 0.6);
        const rDist = radius + (idx % 2) * 24;
        const id = `${kind}-${idx}`;
        nodes.push({
          id, label: getLabel(item), kind, detail: getDetail(item),
          x: cx + Math.cos(ang) * rDist, y: cy + Math.sin(ang) * rDist,
          vx: 0, vy: 0, r: 12, col
        });
        edges.push({ a: 'hub', b: id, col });
      });
    };

    addCluster(data.tasks.filter(t => t.status !== 'done'), 'Task', '#34d399', 110,
      t => t.title.slice(0, 18) + (t.title.length > 18 ? '…' : ''), t => `[${t.priority}] ${t.title} (${t.due})`);
    addCluster(data.memories, 'Memory', '#c084fc', 155,
      m => (m.topic || 'Memory').slice(0, 16), m => `${m.topic}: ${m.content}`);
    addCluster(data.skills, 'Skill', '#fbbf24', 128,
      s => s.name, s => `Saved ${s.lang || 'JS'} Skill: ${s.code}`);
    addCluster(data.plugins.slice(0, 6), 'Plugin', '#60a5fa', 180,
      p => p.name.split('(')[0].trim().slice(0, 16), p => `[${p.scope}] ${p.desc}`);

    kgNodes = nodes;
    kgEdges = edges;
    if (!kgSelected && nodes.length) kgSelected = nodes[0];
  }

  function stepAndDrawKnowledgeGraph() {
    if (!kgActive || document.hidden || !kgCanvas || !kgCtx) { kgRaf = null; return; }
    const W = kgCanvas.width, H = kgCanvas.height;

    // Gentle spring + repulsion physics
    for (let i = 0; i < kgNodes.length; i++) {
      const a = kgNodes[i];
      if (a.fixed || a === kgDragNode) continue;
      for (let j = 0; j < kgNodes.length; j++) {
        if (i === j) continue;
        const b = kgNodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = Math.max(120, dx * dx + dy * dy);
        const rep = 420 / d2;
        a.vx += (dx / Math.sqrt(d2)) * rep;
        a.vy += (dy / Math.sqrt(d2)) * rep;
      }
      a.vx += (W * 0.5 - a.x) * 0.0025;
      a.vy += (H * 0.5 - a.y) * 0.0025;
      a.vx *= 0.85; a.vy *= 0.85;
      a.x = Math.max(36, Math.min(W - 36, a.x + a.vx));
      a.y = Math.max(28, Math.min(H - 28, a.y + a.vy));
    }

    kgCtx.fillStyle = '#060a16';
    kgCtx.fillRect(0, 0, W, H);
    kgCtx.strokeStyle = 'rgba(56,189,248,0.06)';
    kgCtx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) { kgCtx.beginPath(); kgCtx.moveTo(x, 0); kgCtx.lineTo(x, H); kgCtx.stroke(); }
    for (let y = 0; y < H; y += 48) { kgCtx.beginPath(); kgCtx.moveTo(0, y); kgCtx.lineTo(W, y); kgCtx.stroke(); }

    const byId = Object.fromEntries(kgNodes.map(n => [n.id, n]));
    kgEdges.forEach(e => {
      const a = byId[e.a], b = byId[e.b];
      if (!a || !b) return;
      kgCtx.strokeStyle = b === kgSelected ? '#f8fafc' : 'rgba(148,163,184,0.24)';
      kgCtx.lineWidth = b === kgSelected ? 1.8 : 1;
      kgCtx.beginPath(); kgCtx.moveTo(a.x, a.y); kgCtx.lineTo(b.x, b.y); kgCtx.stroke();
    });

    kgNodes.forEach(n => {
      const isSel = n === kgSelected || n === kgHover;
      kgCtx.save();
      kgCtx.beginPath();
      kgCtx.arc(n.x, n.y, n.r + (isSel ? 3 : 0), 0, Math.PI * 2);
      kgCtx.fillStyle = n.col;
      kgCtx.globalAlpha = isSel ? 0.95 : 0.78;
      kgCtx.fill();
      kgCtx.lineWidth = isSel ? 2.5 : 1.2;
      kgCtx.strokeStyle = isSel ? '#ffffff' : 'rgba(255,255,255,0.35)';
      kgCtx.stroke();
      kgCtx.globalAlpha = 1;
      kgCtx.font = n.fixed ? 'bold 11px "Space Grotesk", sans-serif' : '10px "JetBrains Mono", monospace';
      kgCtx.fillStyle = '#e2e8f0';
      kgCtx.textAlign = 'center';
      kgCtx.fillText(n.label, n.x, n.y + n.r + 13);
      kgCtx.restore();
    });

    kgRaf = requestAnimationFrame(stepAndDrawKnowledgeGraph);
  }

  function updateInspector(node) {
    if (!kgInspector || !node) return;
    kgInspector.innerHTML = `<strong style="color:${node.col}">[${node.kind}] ${node.label}</strong> — <span style="color:#cbd5e1">${node.detail}</span>`;
  }

  function mountKnowledgeGraph(canvasId, inspectorId, getDataFn) {
    kgCanvas = document.getElementById(canvasId);
    kgInspector = document.getElementById(inspectorId);
    kgGetData = getDataFn;
    if (!kgCanvas) return;
    kgCtx = kgCanvas.getContext('2d');
    buildKnowledgeNodes();
    updateInspector(kgSelected);

    const getPos = (ev) => {
      const r = kgCanvas.getBoundingClientRect();
      return { x: ((ev.clientX - r.left) / r.width) * kgCanvas.width, y: ((ev.clientY - r.top) / r.height) * kgCanvas.height };
    };
    kgCanvas.addEventListener('pointerdown', ev => {
      const p = getPos(ev);
      const hit = kgNodes.find(n => Math.hypot(n.x - p.x, n.y - p.y) <= n.r + 8);
      if (hit) {
        kgSelected = hit;
        kgDragNode = hit;
        updateInspector(hit);
      }
    });
    kgCanvas.addEventListener('pointermove', ev => {
      const p = getPos(ev);
      if (kgDragNode && !kgDragNode.fixed) {
        kgDragNode.x = Math.max(32, Math.min(kgCanvas.width - 32, p.x));
        kgDragNode.y = Math.max(28, Math.min(kgCanvas.height - 28, p.y));
      } else {
        kgHover = kgNodes.find(n => Math.hypot(n.x - p.x, n.y - p.y) <= n.r + 6) || null;
      }
    });
    window.addEventListener('pointerup', () => { kgDragNode = null; });
  }

  function setKnowledgeGraphActive(on) {
    kgActive = !!on;
    if (kgActive) {
      buildKnowledgeNodes();
      if (!kgRaf) kgRaf = requestAnimationFrame(stepAndDrawKnowledgeGraph);
    } else if (kgRaf) {
      cancelAnimationFrame(kgRaf);
      kgRaf = null;
    }
  }

  function refreshKnowledgeGraph() {
    if (!kgCanvas) return;
    buildKnowledgeNodes();
    updateInspector(kgSelected);
  }

  // -------------------- 5. LAZY-LOADED PYODIDE PYTHON WASM SANDBOX --------------------
  let pyodideInst = null, pyodideLoading = null;

  async function ensurePyodide() {
    if (pyodideInst) return pyodideInst;
    if (!pyodideLoading) {
      pyodideLoading = (async () => {
        if (typeof window.loadPyodide !== 'function') {
          await new Promise((resolve, reject) => {
            const sc = document.createElement('script');
            sc.src = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.js';
            sc.onload = resolve;
            sc.onerror = () => reject(new Error('Failed to load Pyodide CDN'));
            document.head.appendChild(sc);
          });
        }
        pyodideInst = await window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/' });
        return pyodideInst;
      })();
    }
    return pyodideLoading;
  }

  async function runPythonWasm(code) {
    try {
      const py = await ensurePyodide();
      await py.runPythonAsync(`
import sys, io
__dost_out = io.StringIO()
__orig_out = sys.stdout
sys.stdout = __dost_out
`);
      let resultVal;
      try {
        resultVal = await py.runPythonAsync(code);
      } finally {
        await py.runPythonAsync(`sys.stdout = __orig_out`);
      }
      const stdout = String(await py.runPythonAsync(`__dost_out.getvalue()`)) || '';
      const retStr = (resultVal !== undefined && resultVal !== null) ? String(resultVal) : '';
      return { ok: true, stdout: stdout.trim(), result: retStr };
    } catch (e) {
      return { ok: false, stdout: '', result: '', error: e?.message || String(e) };
    }
  }

  // -------------------- 6. ACCOUNT-KEYED MULTI-DEVICE FLEET BUS --------------------
  let fleetRxSource = null;
  let fleetRxTopic = '';
  const fleetOnlineMap = new Map();
  const fleetSeenIds = new Set();

  async function deriveFleetTopic(email, passphrase) {
    const normEmail = String(email || 'kiran10299@gmail.com').trim().toLowerCase();
    const normPass = String(passphrase || '').trim();
    const raw = `dost-fleet-v1:${normEmail}:${normPass}`;
    const bytes = new TextEncoder().encode(raw);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    return 'dost_fleet_' + hex.slice(0, 24);
  }

  function resolveOttCommand(rawPrompt) {
    const raw = String(rawPrompt || '').trim();
    const q = raw.toLowerCase();
    if (!/^(?:open|launch|watch|stream|browse)\s+/i.test(q)) return null;
    if (/^open\s+(?:vision|plc|openate|edgevibe|omnicomm|slam|posture|gesture|speed|tdms|hil|labs|resume)\b/i.test(q)) return null;

    let browser = 'auto';
    if (/\b(?:in|using|via|with)\s+(?:microsoft\s+)?edge\b/i.test(q)) browser = 'edge';
    else if (/\b(?:in|using|via|with)\s+(?:google\s+)?chrome\b/i.test(q)) browser = 'chrome';
    else if (/\b(?:in|using|via|with)\s+browser\b/i.test(q)) browser = 'default';

    let target = 'all';
    const tgtM = q.match(/\bon\s+(all|every\s*device|phone|mobile|android|pc|laptop|desktop|windows|mac|macos|linux|browser|[a-z0-9][a-z0-9._-]{1,24})\s*$/i);
    if (tgtM) {
      target = tgtM[1].toLowerCase().replace(/^every\s*device$/, 'all');
    }

    let cleaned = raw
      .replace(/^(?:open|launch|watch|stream|browse)\s+/i, '')
      .replace(/\s+\b(?:in|using|via|with)\s+(?:(?:google\s+)?chrome|(?:microsoft\s+)?edge|browser)\b/gi, '')
      .replace(/\s+\bon\s+(?:all|every\s*device|phone|mobile|android|pc|laptop|desktop|windows|mac|macos|linux|browser|[a-z0-9][a-z0-9._-]{1,24})\s*$/i, '')
      .replace(/\s+\bapp\b\s*$/i, '')
      .trim();

    const preferApp = browser === 'auto';

    const urlM = cleaned.match(/^(https?:\/\/\S+)$/i);
    if (urlM) {
      return { app: 'web', label: urlM[1], url: urlM[1], browser, target, preferApp: false, appUri: '' };
    }
    if (/^netflix\b/i.test(cleaned)) {
      const sub = cleaned.replace(/^netflix\s*(?:search\s+)?/i, '').trim();
      const url = sub ? `https://www.netflix.com/search?q=${encodeURIComponent(sub)}` : 'https://www.netflix.com/browse';
      return { app: 'netflix', label: sub ? `Netflix (${sub})` : 'Netflix', url, browser, target, preferApp, appUri: 'netflix://' };
    }
    if (/^youtube\b|^yt\b/i.test(cleaned)) {
      const sub = cleaned.replace(/^(?:youtube|yt)\s*(?:search\s+|for\s+|play\s+)?/i, '').trim();
      const url = sub ? `https://www.youtube.com/results?search_query=${encodeURIComponent(sub)}` : 'https://www.youtube.com';
      return { app: 'youtube', label: sub ? `YouTube (${sub})` : 'YouTube', url, browser, target, preferApp, appUri: '' };
    }
    if (/^(?:amazon\s+prime(?:\s*video)?|prime\s*video|amazon|prime)\b/i.test(cleaned)) {
      const sub = cleaned.replace(/^(?:amazon\s+prime(?:\s*video)?|prime\s*video|amazon|prime)\s*/i, '').trim();
      const url = sub ? `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(sub)}` : 'https://www.primevideo.com';
      return { app: 'prime', label: sub ? `Prime Video (${sub})` : 'Prime Video', url, browser, target, preferApp, appUri: 'primevideo://' };
    }
    if (/^(?:jio\s*)?hotstar\b|^jiocinema\b/i.test(cleaned)) {
      const sub = cleaned.replace(/^(?:(?:jio\s*)?hotstar|jiocinema)\s*/i, '').trim();
      const url = sub ? `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(sub)}` : 'https://www.hotstar.com';
      return { app: 'hotstar', label: sub ? `JioHotstar (${sub})` : 'JioHotstar', url, browser, target, preferApp, appUri: '' };
    }
    if (/^disney(?:\s*\+|\s*plus)?\b/i.test(cleaned)) {
      const sub = cleaned.replace(/^disney(?:\s*\+|\s*plus)?\s*/i, '').trim();
      const url = sub ? `https://www.disneyplus.com/search/${encodeURIComponent(sub)}` : 'https://www.disneyplus.com';
      return { app: 'disney', label: sub ? `Disney+ (${sub})` : 'Disney+', url, browser, target, preferApp, appUri: 'disneyplus://' };
    }
    if (/^sonyliv\b/i.test(cleaned)) {
      return { app: 'sonyliv', label: 'SonyLIV', url: 'https://www.sonyliv.com', browser, target, preferApp, appUri: '' };
    }
    if (/^zee5\b/i.test(cleaned)) {
      return { app: 'zee5', label: 'ZEE5', url: 'https://www.zee5.com', browser, target, preferApp, appUri: '' };
    }
    if (/^apple\s*tv\b|^appletv\b/i.test(cleaned)) {
      return { app: 'appletv', label: 'Apple TV', url: 'https://tv.apple.com', browser, target, preferApp, appUri: 'com.apple.tv://' };
    }
    if (/^spotify\b/i.test(cleaned)) {
      const sub = cleaned.replace(/^spotify\s*/i, '').trim();
      const url = sub ? `https://open.spotify.com/search/${encodeURIComponent(sub)}` : 'https://open.spotify.com';
      const appUri = sub ? `spotify:search:${encodeURIComponent(sub)}` : 'spotify:';
      return { app: 'spotify', label: sub ? `Spotify (${sub})` : 'Spotify', url, browser, target, preferApp, appUri };
    }
    if (/^whatsapp\b/i.test(cleaned)) {
      return { app: 'whatsapp', label: 'WhatsApp', url: 'https://web.whatsapp.com', browser, target, preferApp, appUri: 'whatsapp://' };
    }
    if (/^telegram\b/i.test(cleaned)) {
      return { app: 'telegram', label: 'Telegram', url: 'https://web.telegram.org', browser, target, preferApp, appUri: 'tg://' };
    }
    if (/^discord\b/i.test(cleaned)) {
      return { app: 'discord', label: 'Discord', url: 'https://discord.com/app', browser, target, preferApp, appUri: 'discord://' };
    }
    if (/^vlc\b/i.test(cleaned)) {
      return { app: 'vlc', label: 'VLC Media Player', url: 'https://www.videolan.org/vlc/', browser, target, preferApp: true, appUri: 'vlc://' };
    }
    if (/^(?:chrome|google\s+chrome)\b/i.test(cleaned)) {
      return { app: 'chrome', label: 'Google Chrome', url: 'https://www.google.com', browser: 'chrome', target, preferApp: false, appUri: '' };
    }
    if (/^(?:edge|microsoft\s+edge)\b/i.test(cleaned)) {
      return { app: 'edge', label: 'Microsoft Edge', url: 'https://www.bing.com', browser: 'edge', target, preferApp: false, appUri: '' };
    }
    if (/\s+app$/i.test(raw.replace(/\s+\bon\s+.+$/i, '').trim()) && /^[a-z0-9._ -]{2,30}$/i.test(cleaned)) {
      return { app: cleaned.toLowerCase(), label: cleaned, url: `https://www.google.com/search?q=${encodeURIComponent(cleaned)}`, browser, target, preferApp: true, appUri: '' };
    }
    return null;
  }

  async function dispatchFleetCommand(email, passphrase, payload) {
    if (!passphrase || !String(passphrase).trim()) {
      return { ok: false, error: 'Missing Sync Passphrase' };
    }
    const topic = await deriveFleetTopic(email, passphrase);
    try {
      const resp = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Title': 'Dost.ai Fleet' },
        body: JSON.stringify({ ...payload, ts: Date.now() })
      });
      if (!resp.ok) return { ok: false, topic, error: `ntfy HTTP ${resp.status}` };
      return { ok: true, topic };
    } catch (e) {
      return { ok: false, topic, error: e?.message || 'Network error' };
    }
  }

  function browserMatchesTarget(target, myName) {
    const t = String(target || 'all').trim().toLowerCase();
    if (!t || ['all', 'every', 'any', 'browser', '*'].includes(t)) return true;
    const mn = String(myName || 'Browser-Tab').toLowerCase();
    return mn.includes(t) || t.includes(mn);
  }

  function stopBrowserReceiver() {
    if (fleetRxSource) {
      try { fleetRxSource.close(); } catch {}
      fleetRxSource = null;
    }
    fleetRxTopic = '';
  }

  async function startBrowserReceiver(email, passphrase, deviceName, onEvent) {
    stopBrowserReceiver();
    if (!passphrase || !String(passphrase).trim() || typeof EventSource !== 'function') return null;
    const topic = await deriveFleetTopic(email, passphrase);
    fleetRxTopic = topic;
    const myName = deviceName || 'Browser-Tab';
    const src = new EventSource(`https://ntfy.sh/${encodeURIComponent(topic)}/sse`);
    fleetRxSource = src;

    src.onmessage = (ev) => {
      try {
        const outer = JSON.parse(ev.data || '{}');
        if (outer.event !== 'message' || !outer.message) return;
        if (outer.id) {
          if (fleetSeenIds.has(outer.id)) return;
          fleetSeenIds.add(outer.id);
          if (fleetSeenIds.size > 300) fleetSeenIds.clear();
        }
        const cmd = JSON.parse(outer.message);
        if (!cmd || typeof cmd !== 'object') return;
        if (cmd.type === 'pong_fleet' && cmd.name) {
          fleetOnlineMap.set(cmd.name, { name: cmd.name, role: cmd.role || 'pc', os: cmd.os || 'unknown', seenAt: Date.now() });
          if (onEvent) onEvent('pong', cmd);
          return;
        }
        if (cmd.type === 'ping_fleet') {
          dispatchFleetCommand(email, passphrase, { type: 'pong_fleet', name: myName, role: 'browser', os: 'browser' });
          return;
        }
        if (cmd.type === 'open_url' && cmd.url && browserMatchesTarget(cmd.target, myName)) {
          if (!/^https?:\/\//i.test(cmd.url)) return;
          window.open(cmd.url, '_blank', 'noopener');
          if (onEvent) onEvent('open_url', cmd);
        }
      } catch {}
    };
    return topic;
  }

  function isBrowserReceiverActive() {
    return Boolean(fleetRxSource && fleetRxSource.readyState !== 2);
  }

  function getOnlineDevices() {
    const cutoff = Date.now() - 5 * 60 * 1000;
    return Array.from(fleetOnlineMap.values()).filter(d => d.seenAt >= cutoff);
  }

  window.DostAdvanced = {
    extractMultiToolTasks,
    parseAgentToolDirective,
    parseCsvOrJsonTelemetry,
    renderInlineTelemetryChart,
    resizeImageFileToDataUrl,
    startMicAnalyser,
    stopMicAnalyser,
    getMicSpectrum,
    speakWithElevenLabs,
    mountKnowledgeGraph,
    setKnowledgeGraphActive,
    refreshKnowledgeGraph,
    runPythonWasm,
    deriveFleetTopic,
    resolveOttCommand,
    dispatchFleetCommand,
    startBrowserReceiver,
    stopBrowserReceiver,
    isBrowserReceiverActive,
    getOnlineDevices
  };
})();
