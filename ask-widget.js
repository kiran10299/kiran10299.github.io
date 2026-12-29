/* Ask Kiran's Portfolio — Ultra-light floating Q&A widget (zero backend required + optional Cloudflare Worker AI) */
(() => {
  if (document.getElementById('askWidgetRoot')) return;
  const WORKER = 'https://dost-ai-proxy.kiran10299.workers.dev';
  const style = document.createElement('style');
  style.textContent = `
    #askWidgetRoot{position:fixed;right:18px;bottom:94px;z-index:9900;font-family:'Inter',system-ui,sans-serif}
    .ask-fab{display:inline-flex;align-items:center;gap:.48rem;padding:.68rem 1.05rem;border-radius:99px;border:1px solid rgba(56,189,248,.55);background:linear-gradient(120deg,#0e7490,#4f46e5);color:#fff;font-weight:600;font-size:.84rem;box-shadow:0 14px 36px rgba(0,0,0,.48);cursor:pointer}
    .ask-fab:hover{transform:translateY(-2px)}
    .ask-panel{position:absolute;right:0;bottom:54px;width:min(350px,calc(100vw - 32px));max-height:460px;background:#0b1326;color:#e8edf7;border:1px solid rgba(56,189,248,.45);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.68);display:none;flex-direction:column;overflow:hidden}
    .ask-panel.open{display:flex}
    .ask-hdr{padding:.75rem .95rem;background:rgba(14,116,144,.25);border-bottom:1px solid rgba(255,255,255,.1);display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:.86rem}
    .ask-hdr button{background:none;border:0;color:#cbd5e1;font-size:1.1rem;cursor:pointer}
    .ask-body{padding:.75rem;overflow-y:auto;display:flex;flex-direction:column;gap:.55rem;flex:1;font-size:.82rem;line-height:1.45}
    .ask-msg{padding:.55rem .75rem;border-radius:12px;max-width:92%}
    .ask-msg.bot{background:rgba(255,255,255,.07);align-self:flex-start}
    .ask-msg.usr{background:#0284c7;color:#fff;align-self:flex-end}
    .ask-chips{display:flex;flex-wrap:wrap;gap:.35rem;padding:0 .75rem .55rem}
    .ask-chip{font-size:.7rem;padding:.26rem .55rem;border-radius:99px;border:1px solid rgba(56,189,248,.38);background:rgba(14,116,144,.16);color:#bae6fd;cursor:pointer}
    .ask-form{display:flex;gap:.4rem;padding:.6rem .75rem;border-top:1px solid rgba(255,255,255,.1)}
    .ask-form input{flex:1;min-width:0;padding:.48rem .65rem;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font-size:.8rem}
    .ask-form button{padding:.48rem .75rem;border-radius:10px;border:0;background:#22d3ee;color:#061224;font-weight:700;cursor:pointer;font-size:.8rem}
  `;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'askWidgetRoot';
  root.innerHTML = `
    <div class="ask-panel" id="askPanel" role="dialog" aria-label="Ask Kiran's Portfolio">
      <div class="ask-hdr"><span>⚡ Ask Kiran's Portfolio</span><button type="button" aria-label="Close" onclick="document.getElementById('askPanel').classList.remove('open')">✕</button></div>
      <div class="ask-body" id="askBody">
        <div class="ask-msg bot">Hi! Tap a quick prompt or ask anything about Kiran's LabVIEW ATE, AI Vision, ROS SLAM, 31 labs, LabVIEW Diff v7, or Dost.ai v1.16.</div>
      </div>
      <div class="ask-chips">
        <button type="button" class="ask-chip" data-q="Summarize Kiran in 30s">30s Summary</button>
        <button type="button" class="ask-chip" data-q="Good for Python/AI role?">Python / AI Fit</button>
        <button type="button" class="ask-chip" data-q="Show ISRO project">ISRO Project</button>
        <button type="button" class="ask-chip" data-q="5 kV safety?">5 kV Safety</button>
        <button type="button" class="ask-chip" data-q="Join Dost.ai Beta">Dost.ai Beta</button>
      </div>
      <form class="ask-form" id="askForm">
        <input type="text" id="askInput" placeholder="Ask a question…" maxlength="200">
        <button type="submit">Ask</button>
      </form>
    </div>
    <button type="button" class="ask-fab" onclick="document.getElementById('askPanel').classList.toggle('open')" aria-label="Open portfolio assistant">
      <span>💬</span><span>Ask Kiran</span>
    </button>`;
  document.body.appendChild(root);

  const FAQ = [
    [/30s|summar|who is|about/i, "Kiran Shivakumar is an Application Engineer in Bengaluru (5+ yrs) building NI LabVIEW ATE (ISRO SAC, Tata Power, NPCIL, GACL), YOLOv5s/ONNX vision (85% faster inspection), ROS 2D LiDAR SLAM, and Dost.ai Android v1.16. Try cases.html or voice-brief.html!"],
    [/python|ai|yolo|vision/i, "Yes! At Ducom Aerospace he built a production YOLOv5s + 96-ray RANSAC wear-scar metrology pipeline (±0.003 mm PyTorch↔ONNX parity, 85% faster). Try vision.html live in your browser!"],
    [/isro|rf|pna/i, "For ISRO SAC, Kiran engineered a non-blocking LabVIEW Queued State Machine driving Keysight PNA-X, MXG, spectrum analyzer & rotary positioners over SCPI/GPIB for automated antenna sweeps. See cases.html."],
    [/5\s?kv|tata|plc|safety/i, "For Tata Power's 5 kV transformer bay, he united Yokogawa & Motwani meters under a unified HAL with Mitsubishi FX5U PLC hardware safety interlocks — zero bypasses! Try plc-ladder.html."],
    [/beta|dost|android|apk/i, "Join Dost.ai v1.16 on Google Play Internal Beta: play.google.com/apps/internaltest/4700090980477932051 (hands-free voice AI, alarms, Vision Cam & Payment-Safe Mode)."],
    [/resume|hire|contact|email|phone/i, "Email: kiran10299@gmail.com · Phone: +91 74830 55665 · Resume: kiranshivakumar.com/KIRAN_SHIVAKUMAR_RESUME.pdf · Services: services.html · Card: card.html."]
  ];

  function addMsg(txt, cls) {
    const el = document.createElement('div');
    el.className = 'ask-msg ' + cls;
    el.textContent = txt;
    const body = document.getElementById('askBody');
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
  }

  async function ask(q) {
    const text = String(q || '').trim();
    if (!text) return;
    addMsg(text, 'usr');
    const local = FAQ.find(([rx]) => rx.test(text));
    if (local) { addMsg(local[1], 'bot'); return; }
    addMsg('Thinking…', 'bot');
    const botEl = document.getElementById('askBody').lastChild;
    try {
      const r = await fetch(WORKER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.slice(0, 200) })
      });
      if (r.ok) {
        const d = await r.json();
        botEl.textContent = String(d.reply_markdown || 'Visit cases.html or labs.html to explore!').replace(/[#*`]/g, '').slice(0, 380);
        return;
      }
    } catch {}
    botEl.textContent = 'Check out cases.html (Before→After), labs.html (31 live sims), or email kiran10299@gmail.com!';
  }

  root.querySelectorAll('.ask-chip').forEach(b => b.addEventListener('click', () => ask(b.dataset.q)));
  document.getElementById('askForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = document.getElementById('askInput');
    const q = inp.value; inp.value = '';
    ask(q);
  });
})();
