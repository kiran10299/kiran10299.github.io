/* Voice-Controlled Site Navigator (Zero Backend · Web Speech API + Typed Fallback)
 * Say: "Show me ISRO", "Open 3D twin", "Play Field Rush", "LabVIEW quiz",
 *      "Pocket scope", "Bench race", "QR remote", "Match my JD", "Play Lab"
 */
(function () {
  if (window.__KS_VOICE_NAV__) return;
  window.__KS_VOICE_NAV__ = true;

  const ROUTES = [
    { re: /3d|twin|cad|fixture|step/, msg: 'Opening 3D Exploded Mechatronics Twin', go: 'twin3d.html' },
    { re: /remote|qr|phone/, msg: 'Opening QR Wireless Remote', go: 'remote.html' },
    { re: /scope|oscilloscope|fft|mic|sonar/, msg: 'Opening Pocket Oscilloscope & FFT', go: 'scope.html' },
    { re: /rush|60|chaos game/, msg: 'Launching Field Engineer Rush!', go: 'field-rush.html' },
    { re: /quiz|interview|trainer|cert/, msg: 'Opening LabVIEW Block Diagram Quiz', go: 'lv-quiz.html' },
    { re: /race|multiplayer|rival/, msg: 'Opening Live 2P Bench Race', go: 'bench-race.html' },
    { re: /arch|diagram|generator/, msg: 'Opening ATE Architecture Generator', go: 'arch-gen.html' },
    { re: /play lab|fun|arcade|rpg|grand line/, msg: 'Opening Play Lab v2 Arcade', go: 'fun.html' },
    { re: /diff|vi /, msg: 'Opening LabVIEW Diff Studio v7', go: 'labview-diff.html' },
    { re: /slam|lidar|robot/, msg: 'Opening 2D LiDAR SLAM Rover', go: 'slam.html' },
    { re: /vision|yolo|wear/, msg: 'Opening Live YOLOv5s Wear-Scar AI', go: 'vision.html' },
    { re: /plc|ladder|5 kv/, msg: 'Opening FX5U 5 kV PLC Ladder', go: 'plc-ladder.html' },
    { re: /labs|all labs/, msg: 'Opening All 22 Interactive Labs', go: 'labs.html' },
    { re: /case|story|before|after/, msg: 'Opening Before→After Case Studies', go: 'cases.html' },
    { re: /isro|project/, msg: 'Jumping to Industrial Projects', fn: () => { const e = document.getElementById('projects'); if (e) e.scrollIntoView({ behavior:'smooth' }); else location.href = 'index.html#projects'; } },
    { re: /video|tour/, msg: 'Scrolling to 4-Crew Video Tour', fn: () => { const e = document.getElementById('portfolioVideoTour'); if (e) e.scrollIntoView({ behavior:'smooth' }); else location.href = 'index.html#portfolioVideoTour'; } },
    { re: /jd|match/, msg: 'Opening JD Matcher', fn: () => { if (typeof openCmdPalette === 'function') openCmdPalette('jd'); else location.href = 'index.html#projects'; } },
    { re: /home|top|portfolio/, msg: 'Going Home', go: 'index.html' }
  ];

  function handleCmd(raw) {
    const q = String(raw || '').toLowerCase().trim();
    if (!q) return;
    const hit = ROUTES.find(r => r.re.test(q));
    if (!hit) { toast(`Heard "${raw}" — try "open 3D twin" or "LabVIEW quiz"`); return; }
    toast(`🎙️ ${hit.msg}`);
    setTimeout(() => { if (hit.fn) hit.fn(); else location.href = hit.go; }, 350);
  }

  function toast(txt) {
    let t = document.getElementById('ksVnavToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ksVnavToast';
      t.style.cssText = 'position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:rgba(7,12,26,.96);color:#67e8f9;border:1.5px solid #22d3ee;border-radius:999px;padding:8px 16px;font:700 12px JetBrains Mono,monospace;z-index:9999;box-shadow:0 12px 28px rgba(0,0,0,.6);max-width:92vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = txt; t.style.display = 'block';
    clearTimeout(window.__vnt); window.__vnt = setTimeout(() => { t.style.display = 'none'; }, 2800);
  }

  function mount() {
    if (document.getElementById('ksVoiceNavBtn')) return;
    const b = document.createElement('button');
    b.id = 'ksVoiceNavBtn';
    b.type = 'button';
    b.title = 'Voice Navigation — Say "Open 3D twin", "LabVIEW quiz", "Show ISRO"...';
    b.setAttribute('aria-label', 'Voice Navigation');
    b.textContent = '🎙️';
    const isMob = window.innerWidth <= 640;
    b.style.cssText = isMob
      ? 'position:fixed;left:10px;bottom:14px;width:38px;height:38px;border-radius:50%;border:1.5px solid rgba(34,211,238,.55);background:rgba(9,16,32,.92);color:#e2e8f0;font-size:1rem;cursor:pointer;z-index:44;box-shadow:0 8px 20px rgba(0,0,0,.55);display:grid;place-items:center;opacity:.92'
      : 'position:fixed;left:16px;bottom:72px;width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(34,211,238,.55);background:rgba(9,16,32,.92);color:#e2e8f0;font-size:1.15rem;cursor:pointer;z-index:44;box-shadow:0 10px 26px rgba(0,0,0,.5);display:grid;place-items:center;transition:.16s';
    b.onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        const txt = prompt('Voice command (e.g. "open 3D twin", "LabVIEW quiz", "play field rush", "show ISRO"):');
        if (txt) handleCmd(txt);
        return;
      }
      const rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = false; rec.maxAlternatives = 1;
      b.style.borderColor = '#facc15'; b.textContent = '👂';
      toast('Listening… say "Open 3D twin", "LabVIEW quiz", or "Show ISRO"');
      rec.onresult = (e) => handleCmd(e.results?.[0]?.[0]?.transcript || '');
      rec.onerror = () => {
        const txt = prompt('Mic unavailable — type command ("3D twin", "LabVIEW quiz", "bench race", "ISRO"):');
        if (txt) handleCmd(txt);
      };
      rec.onend = () => { b.style.borderColor = 'rgba(34,211,238,.55)'; b.textContent = '🎙️'; };
      try { rec.start(); } catch { rec.onerror(); }
    };
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
