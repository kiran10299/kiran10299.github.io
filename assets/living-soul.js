/* Living Portfolio Soul v2 (assets/living-soul.js)
 * Expressive sentient companion across index.html, labs.html, fun.html & games:
 * - Cursor-following SVG eyes, 9 animated moods, natural blinking/breathing
 * - Opt-in Web Audio synth voice chirps (zero audio files, zero GC)
 * - Visit Diary (remembers what the visitor did in sessionStorage)
 * - Cross-lab event API: window.ksSoulEvent(kind, text, mood)
 * - Syncs right-edge Chapter Progress Rail (#ksChapterRail) via same IntersectionObserver
 */
(function () {
  if (window.__KS_LIVING_SOUL__) return;
  window.__KS_LIVING_SOUL__ = true;

  const path = (location.pathname || '').toLowerCase();
  const PAGE = /labs\.html$/.test(path) ? 'labs'
    : /fun\.html$/.test(path) ? 'fun'
    : /(chip-escape|lidar-sumo|scpi-synth|cable-hell|mission-ctrl|seq-lab)\.html$/.test(path) ? 'game'
    : 'index';

  const STORE_VISITS = 'ks_soul_visits';
  const STORE_MODE = 'ks_soul_mode';
  const STORE_SFX = 'ks_soul_sfx';
  const STORE_DIARY = 'ks_soul_diary';

  const MOODS = {
    happy:      { label: 'Happy',      color: '#22d3ee', browL: 'M14 19 Q18 16 22 19', browR: 'M32 19 Q36 16 40 19', mouth: 'M19 35 Q27 42 35 35', blush: 0.25, chirp: [520, 660, 780] },
    dizzy:      { label: 'Dizzy!',     color: '#facc15', browL: 'M14 17 Q18 21 22 17', browR: 'M32 21 Q36 17 40 21', mouth: 'M21 37 Q24 33 27 37 Q30 41 33 37', blush: 0.1, chirp: [480, 360, 420] },
    sleepy:     { label: 'Sleepy',     color: '#818cf8', browL: 'M14 21 L22 21',       browR: 'M32 21 L40 21',       mouth: 'M23 36 Q27 35 31 36', blush: 0.0, chirp: [260, 220] },
    curious:    { label: 'Curious',    color: '#2dd4bf', browL: 'M14 16 Q18 14 22 17', browR: 'M32 19 Q36 18 40 18', mouth: 'M23 37 A3 3 0 1 0 31 37', blush: 0.15, chirp: [440, 560] },
    hurt:       { label: 'Hurt :(',    color: '#fb7185', browL: 'M14 17 Q18 20 22 21', browR: 'M32 21 Q36 20 40 17', mouth: 'M19 39 Q27 33 35 39', blush: 0.45, chirp: [390, 290] },
    excited:    { label: 'Excited!',   color: '#34d399', browL: 'M13 16 Q18 12 23 16', browR: 'M31 16 Q36 12 41 16', mouth: 'M17 34 Q27 45 37 34 Z', blush: 0.5, chirp: [580, 760, 960] },
    suspicious: { label: 'Suspicious', color: '#c084fc', browL: 'M14 19 L22 21',       browR: 'M32 21 L40 19',       mouth: 'M20 37 Q27 36 34 38', blush: 0.05, chirp: [340, 320, 410] },
    proud:      { label: 'Proud!',     color: '#fbbf24', browL: 'M14 17 Q18 13 22 17', browR: 'M32 17 Q36 13 40 17', mouth: 'M17 34 Q27 44 37 34', blush: 0.4, chirp: [520, 650, 880] },
    shy:        { label: 'Shy >///<',  color: '#f472b6', browL: 'M14 18 Q18 20 22 19', browR: 'M32 19 Q36 20 40 18', mouth: 'M23 37 Q27 40 31 37', blush: 0.85, chirp: [620, 700] }
  };

  const TRACKED_HOME = [
    { id: 'projects',           name: 'Projects',           key: true,  href: '#projects' },
    { id: 'experience',         name: 'Experience',         key: true,  href: '#experience' },
    { id: 'about',              name: 'About',              key: false, href: '#about' },
    { id: 'workbench',          name: '32 Live Labs',       key: true,  href: '#workbench' },
    { id: 'portfolioVideoTour', name: '4-Crew Tour',        key: false, href: '#portfolioVideoTour' },
    { id: 'contact',            name: 'Contact / Resume',   key: false, href: '#contact' }
  ];

  const JOURNEY_STEPS = [
    { id: 'projects',           label: 'Industrial Projects', href: '#projects' },
    { id: 'experience',         label: 'Work Experience',     href: '#experience' },
    { id: 'workbench',          label: '32 Live Labs',        href: '#workbench' },
    { id: 'portfolioVideoTour', label: '4-Crew Tour',         href: '#portfolioVideoTour' },
    { id: 'contact',            label: 'Contact / Resume',    href: '#contact' }
  ];

  const LINES = {
    witty: {
      first: [
        "Hey! I'm the portfolio itself. Scroll nicely — I have feelings and a diary 👀",
        "Welcome! Yes, this site notices how fast you scroll. Let's explore!"
      ],
      returning: (n) => `Visit #${n}! You came back — officially my favorite human ✨`,
      night: "Up past midnight? Same energy as debugging Modbus at 2 AM ☕",
      labsIntro: "All 32 zero-backend labs live here! Try Magic-Smoke Escape or LiDAR Sumo!",
      funIntro: "Welcome to the Top Arcade Shelf! Your medals save automatically right here.",
      gameIntro: "I'm cheering from the corner — don't let the magic smoke escape!",
      fast: [
        "Whoa! Slow down, you're scrolling faster than a 5 kV arc fault — I'm dizzy!",
        "Hold on! You just blew past 5 years of engineering in 0.4 seconds!"
      ],
      fastLabs: [
        "Zooming past 32 browser labs! You know you can click and break them, right?"
      ],
      slowRead: [
        "Ooh, actually reading the details? Rare human detected — I wrote it in my diary!",
        "Take your time! Good engineering deserves more than a 2-second skim."
      ],
      skip: {
        projects:   "Wait… you just skipped my ISRO & Tata Power projects?! My feelings are slightly hurt.",
        experience: "Zoomed right past the Experience timeline! 5+ years of hardware scars, gone!",
        workbench:  "Hey! You skipped 32 live browser labs! At least poke Magic-Smoke Escape!"
      },
      backtrack: ["Scrolling back up? Did something catch your eye, or looking for the Resume?"],
      idle: ["Zzz… still there, or grabbing filter coffee without me?"],
      wake: ["AHA! You're awake! Welcome back."],
      tabReturn: ["Oh, checking another portfolio? It's fine. Totally not jealous 😌"],
      exit: "Heading out already? Grab the Resume PDF or play 10s of Magic-Smoke Escape!",
      copy: "Ooh, copying something! Hope it's Kiran's email or a quote for the team!",
      hoverResume: "Freshly compiled 32-Lab Resume PDF — 100% magic-smoke free!",
      hoverLabs: "All 32 labs run straight in your browser RAM. Zero sign-up!",
      hoverVision: "Real trained YOLOv5s running locally in WebAssembly!",
      contact: "Made it all the way down! Trust maxed — go say hi to Kiran!",
      pokeShy: "Okay stop poking! Secret tip: open scpi-synth.html and mash keys A S D F G H 🎹"
    },
    polite: {
      first: ["Welcome! Click my icon anytime for guided shortcuts and your visit diary."],
      returning: (n) => `Welcome back (visit #${n})! Ready to continue exploring?`,
      night: "Thanks for visiting late! Try 60s View in the hero for a concise summary.",
      labsIntro: "Browse all 32 client-side engineering and arcade labs — zero backend required.",
      funIntro: "All 7 arcade games are linked at the top with local high-score tracking.",
      gameIntro: "Have fun! I'll cheer quietly from the bottom-left corner.",
      fast: ["Scrolling quickly? Click my icon anytime to jump straight to any section."],
      fastLabs: ["Use the category tabs above to filter all 32 labs quickly."],
      slowRead: ["Glad this section caught your interest! Click any card for architecture details."],
      skip: {
        projects:   "Industrial Projects are just above — ISRO, Tata Power & NPCIL case studies.",
        experience: "Work Experience highlights Ducom Aerospace & Access Automation.",
        workbench:  "Featured Labs showcase Live YOLOv5 AI and 32 browser tools."
      },
      backtrack: ["Click my orb anytime for direct links to Projects, Labs, or Resume PDF."],
      idle: ["Take your time — I'll be right here when you're ready."],
      wake: ["Welcome back! Ready to explore the next section?"],
      tabReturn: ["Welcome back to Kiran's portfolio!"],
      exit: "Before you go, the updated PDF resume is one click away in the top hero.",
      copy: "Copied! Reach out at kiran10299@gmail.com anytime.",
      hoverResume: "Downloads Kiran's latest PDF resume directly.",
      hoverLabs: "Opens all 32 zero-install interactive labs.",
      hoverVision: "Launches the client-side YOLOv5s ONNX wear-scar detector.",
      contact: "Thanks for exploring the full portfolio! Say hello anytime.",
      pokeShy: "Hidden tip: try keys A–H in SCPI Synth (scpi-synth.html)!"
    }
  };

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let visits = 1, soulMode = 'witty', sfxOn = false, diary = [];
  try {
    visits = Math.max(1, (parseInt(localStorage.getItem(STORE_VISITS) || '0', 10) || 0) + 1);
    localStorage.setItem(STORE_VISITS, String(visits));
    const sm = localStorage.getItem(STORE_MODE);
    if (sm === 'witty' || sm === 'polite' || sm === 'quiet') soulMode = sm;
    sfxOn = localStorage.getItem(STORE_SFX) === '1';
    const rawD = sessionStorage.getItem(STORE_DIARY);
    if (rawD) diary = JSON.parse(rawD) || [];
  } catch {}

  let mood = 'happy', trust = 15, pokeCount = 0, lastSpeakTs = 0;
  let bubbleTimer = null, idleTimer = null, isSleepy = false, hiddenAt = 0, exitFired = false, drawerOpen = false;
  let audioCtx = null, maxScrollY = 0, lastBacktrackTs = 0, lastFastTs = 0, contactCelebrated = false;
  const visitedSet = new Set(), skipWarned = new Set(), slowWarned = new Set(), hoverWarned = new Set(), dwell = {};

  function addDiary(entry) {
    if (!entry) return;
    if (diary[0] === entry) return;
    diary.unshift(entry);
    if (diary.length > 5) diary.length = 5;
    try { sessionStorage.setItem(STORE_DIARY, JSON.stringify(diary)); } catch {}
    syncDrawer();
  }

  function playChirp(m) {
    if (!sfxOn) return;
    const notes = (MOODS[m] || MOODS.happy).chirp || [520, 640];
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t0 = audioCtx.currentTime;
      notes.forEach((f, i) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.038, t0 + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.055 + 0.05);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t0 + i * 0.055); o.stop(t0 + i * 0.055 + 0.055);
      });
    } catch {}
  }

  function injectStyles() {
    if (document.getElementById('ksLivingSoulCSS')) return;
    const s = document.createElement('style');
    s.id = 'ksLivingSoulCSS';
    s.textContent = `
      #ksLivingSoul{position:fixed;left:16px;bottom:16px;z-index:9910;font-family:'Inter',system-ui,sans-serif;display:flex;flex-direction:column;align-items:flex-start;gap:8px;pointer-events:none}
      #ksLivingSoul *{box-sizing:border-box}
      .ls-orb{pointer-events:auto;width:54px;height:54px;border-radius:50%;border:2px solid var(--ls-accent,#22d3ee);background:radial-gradient(circle at 35% 28%,#162447,#070d1d 76%);box-shadow:0 10px 28px rgba(0,0,0,.58),0 0 18px -4px var(--ls-accent,#22d3ee);cursor:pointer;display:grid;place-items:center;padding:0;position:relative;animation:lsBreathe 3.4s ease-in-out infinite;transition:border-color .25s,box-shadow .25s,transform .18s}
      .ls-orb:hover{transform:scale(1.07)}
      .ls-orb:active{transform:scale(.95)}
      .ls-orb svg{width:46px;height:46px;overflow:visible}
      .ls-orb .ls-eyes{transform-origin:27px 24px;animation:lsBlink 4.6s ease-in-out infinite}
      .ls-orb[data-mood="sleepy"] .ls-eyes{transform:scaleY(.28);animation:none}
      .ls-orb[data-mood="dizzy"]{animation:lsWobble .35s ease-in-out infinite alternate}
      .ls-orb[data-mood="excited"]{animation:lsBounce .48s ease-in-out 3}
      .ls-orb[data-mood="hurt"]{animation:lsShake .32s ease-in-out 2}
      .ls-zzz{position:absolute;top:-6px;right:-6px;font:700 10px 'JetBrains Mono',monospace;color:#a5b4fc;opacity:0;pointer-events:none;transition:.25s}
      .ls-orb[data-mood="sleepy"] .ls-zzz{opacity:1;animation:lsFloat 2s ease-in-out infinite}
      .ls-bubble{pointer-events:auto;max-width:min(290px,calc(100vw - 32px));background:rgba(8,14,29,.96);color:#e8edf7;border:1.5px solid var(--ls-accent,#22d3ee);border-radius:14px 14px 14px 4px;padding:.58rem 1.75rem .58rem .78rem;font-size:.79rem;line-height:1.42;box-shadow:0 16px 36px rgba(0,0,0,.62),0 0 18px -6px var(--ls-accent,#22d3ee);opacity:0;transform:translateY(8px) scale(.97);transition:opacity .22s ease,transform .22s ease,border-color .25s;position:relative;display:none}
      .ls-bubble.show{display:block;opacity:1;transform:translateY(0) scale(1)}
      .ls-bubble-x{position:absolute;top:5px;right:7px;background:none;border:0;color:#94a3b8;font-size:14px;line-height:1;cursor:pointer;padding:2px}
      .ls-drawer{pointer-events:auto;width:min(296px,calc(100vw - 24px));background:rgba(8,14,29,.97);border:1.5px solid var(--ls-accent,#22d3ee);border-radius:16px;padding:.82rem;box-shadow:0 22px 54px rgba(0,0,0,.72);color:#e8edf7;display:none;flex-direction:column;gap:.55rem;backdrop-filter:blur(12px)}
      .ls-drawer.open{display:flex}
      .ls-dr-top{display:flex;justify-content:space-between;align-items:center;gap:.45rem}
      .ls-mood-pill{font:700 .64rem 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.06em;padding:.18rem .5rem;border-radius:999px;border:1px solid var(--ls-accent,#22d3ee);color:var(--ls-accent,#22d3ee);background:rgba(255,255,255,.04)}
      .ls-sfx-btn{border:1px solid rgba(148,163,184,.3);background:rgba(255,255,255,.04);color:#cbd5e1;font:600 .62rem 'JetBrains Mono',monospace;padding:.18rem .48rem;border-radius:999px;cursor:pointer}
      .ls-sfx-btn.on{border-color:#34d399;color:#6ee7b7;background:rgba(52,211,153,.14)}
      .ls-dr-x{background:none;border:0;color:#94a3b8;font-size:1rem;cursor:pointer;padding:0 4px}
      .ls-trust-row{display:flex;justify-content:space-between;font:600 .67rem 'JetBrains Mono',monospace;color:#cbd5e1}
      .ls-bar{height:7px;border-radius:999px;background:rgba(148,163,184,.18);overflow:hidden}
      .ls-bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#22d3ee,#34d399);transition:width .35s ease}
      .ls-next-btn{width:100%;border:0;border-radius:10px;padding:.48rem .72rem;background:linear-gradient(135deg,#0891b2,#7c3aed);color:#fff;font:600 .75rem 'Inter',sans-serif;cursor:pointer;display:flex;justify-content:space-between;align-items:center}
      .ls-diary{background:rgba(4,8,18,.8);border:1px solid rgba(56,189,248,.18);border-radius:10px;padding:.45rem .6rem;display:flex;flex-direction:column;gap:3px;max-height:92px;overflow-y:auto}
      .ls-diary-hdr{font:700 .59rem 'JetBrains Mono',monospace;color:#38bdf8;text-transform:uppercase;letter-spacing:.06em}
      .ls-diary-item{font:500 .66rem 'Inter',sans-serif;color:#cbd5e1;line-height:1.32}
      .ls-modes{display:flex;gap:4px;background:rgba(255,255,255,.04);padding:3px;border-radius:999px;border:1px solid rgba(148,163,184,.18)}
      .ls-mode-btn{flex:1;border:0;background:transparent;color:#94a3b8;font:600 .65rem 'JetBrains Mono',monospace;padding:.22rem .35rem;border-radius:999px;cursor:pointer}
      .ls-mode-btn.active{background:rgba(34,211,238,.22);color:#fff}
      @keyframes lsBreathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
      @keyframes lsBlink{0%,44%,48%,94%,98%,100%{transform:scaleY(1)}46%,96%{transform:scaleY(.08)}}
      @keyframes lsWobble{from{transform:rotate(-11deg)}to{transform:rotate(11deg)}}
      @keyframes lsBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
      @keyframes lsShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
      @keyframes lsFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-5px)}}
      @media(max-width:640px){#ksLivingSoul{left:10px;bottom:10px}.ls-orb{width:46px;height:46px}.ls-orb svg{width:38px;height:38px}}
    `;
    document.head.appendChild(s);
  }

  let root, orb, bubble, bubbleTxt, drawer, eyeL, eyeR, mouthEl, browLEl, browREl, blushL, blushR;

  function buildUI() {
    if (document.getElementById('ksLivingSoul')) return;
    injectStyles();
    root = document.createElement('div');
    root.id = 'ksLivingSoul';
    root.style.setProperty('--ls-accent', MOODS.happy.color);
    root.innerHTML = `
      <div class="ls-drawer" id="lsDrawer" role="dialog" aria-label="Living Portfolio Companion">
        <div class="ls-dr-top">
          <span class="ls-mood-pill" id="lsMoodPill">Mood: Happy</span>
          <button type="button" class="ls-sfx-btn" id="lsSfxBtn" title="Toggle cute synth voice chirps">🔇 SFX</button>
          <button type="button" class="ls-dr-x" id="lsDrClose" aria-label="Close guide">&times;</button>
        </div>
        <div class="ls-trust-row"><span>Connection / Trust</span><span id="lsTrustVal">15%</span></div>
        <div class="ls-bar"><div class="ls-bar-fill" id="lsTrustFill" style="width:15%"></div></div>
        <div class="ls-trust-row" style="color:#94a3b8"><span>Journey Progress</span><span id="lsProgVal">0 / 5 chapters</span></div>
        <button type="button" class="ls-next-btn" id="lsNextBtn"><span>&rarr; Industrial Projects</span><span>Go</span></button>
        <div class="ls-diary"><div class="ls-diary-hdr">Our Visit Diary</div><div id="lsDiaryList"></div></div>
        <div class="ls-modes" role="group" aria-label="Companion personality">
          <button type="button" class="ls-mode-btn" data-ls-mode="witty">Witty</button>
          <button type="button" class="ls-mode-btn" data-ls-mode="polite">Polite</button>
          <button type="button" class="ls-mode-btn" data-ls-mode="quiet">Quiet</button>
        </div>
      </div>
      <div class="ls-bubble" id="lsBubble" role="status" aria-live="polite">
        <span id="lsBubbleTxt"></span>
        <button type="button" class="ls-bubble-x" id="lsBubbleX" aria-label="Dismiss">&times;</button>
      </div>
      <button type="button" class="ls-orb" id="lsOrb" data-mood="happy" aria-label="Portfolio companion guide">
        <span class="ls-zzz">Zzz</span>
        <svg viewBox="0 0 54 54" aria-hidden="true">
          <circle id="lsBlushL" cx="14" cy="31" r="4" fill="#f472b6" opacity="0.25"/>
          <circle id="lsBlushR" cx="40" cy="31" r="4" fill="#f472b6" opacity="0.25"/>
          <path id="lsBrowL" d="${MOODS.happy.browL}" stroke="#bae6fd" stroke-width="2.1" stroke-linecap="round" fill="none"/>
          <path id="lsBrowR" d="${MOODS.happy.browR}" stroke="#bae6fd" stroke-width="2.1" stroke-linecap="round" fill="none"/>
          <g class="ls-eyes">
            <circle cx="18" cy="24" r="5" fill="#e2e8f0"/>
            <g id="lsEyeL"><circle cx="18" cy="24" r="2.6" fill="#0f172a"/><circle cx="19" cy="23" r=".9" fill="#fff"/></g>
            <circle cx="36" cy="24" r="5" fill="#e2e8f0"/>
            <g id="lsEyeR"><circle cx="36" cy="24" r="2.6" fill="#0f172a"/><circle cx="37" cy="23" r=".9" fill="#fff"/></g>
          </g>
          <path id="lsMouth" d="${MOODS.happy.mouth}" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        </svg>
      </button>
    `;
    document.body.appendChild(root);

    orb = document.getElementById('lsOrb');
    bubble = document.getElementById('lsBubble');
    bubbleTxt = document.getElementById('lsBubbleTxt');
    drawer = document.getElementById('lsDrawer');
    eyeL = document.getElementById('lsEyeL');
    eyeR = document.getElementById('lsEyeR');
    mouthEl = document.getElementById('lsMouth');
    browLEl = document.getElementById('lsBrowL');
    browREl = document.getElementById('lsBrowR');
    blushL = document.getElementById('lsBlushL');
    blushR = document.getElementById('lsBlushR');

    document.getElementById('lsBubbleX').onclick = (e) => { e.stopPropagation(); bubble.classList.remove('show'); };
    document.getElementById('lsDrClose').onclick = () => toggleDrawer(false);
    document.getElementById('lsSfxBtn').onclick = () => {
      sfxOn = !sfxOn;
      try { localStorage.setItem(STORE_SFX, sfxOn ? '1' : '0'); } catch {}
      syncDrawer();
      if (sfxOn) playChirp('excited');
    };
    orb.onclick = () => {
      pokeCount++; resetIdle();
      const willOpen = !drawerOpen;
      toggleDrawer(willOpen);
      if (willOpen && pokeCount === 5) {
        setMood('shy'); addDiary('👉 Poked me 5 times!');
        speak(dict().pokeShy, 5500, true);
      }
    };
    root.querySelectorAll('.ls-mode-btn').forEach(b => {
      b.onclick = () => {
        soulMode = b.dataset.lsMode;
        try { localStorage.setItem(STORE_MODE, soulMode); } catch {}
        syncDrawer();
        if (soulMode === 'quiet') bubble.classList.remove('show');
        else { setMood('happy'); speak(soulMode === 'polite' ? 'Polite Guide mode active.' : 'Witty mode ON! Watch your scroll speed 😄', 3200, true); }
      };
    });
    document.getElementById('lsNextBtn').onclick = () => {
      const next = getNextStep();
      if (next.href.startsWith('#')) {
        const el = document.querySelector(next.href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else location.href = 'index.html' + next.href;
      } else location.href = next.href;
      toggleDrawer(false);
    };
    syncDrawer();
  }

  function dict() { return soulMode === 'polite' ? LINES.polite : LINES.witty; }

  function setMood(m) {
    const cfg = MOODS[m] || MOODS.happy;
    mood = m;
    if (!root) return;
    root.style.setProperty('--ls-accent', cfg.color);
    orb.setAttribute('data-mood', m);
    mouthEl.setAttribute('d', cfg.mouth);
    mouthEl.setAttribute('stroke', cfg.color);
    browLEl.setAttribute('d', cfg.browL);
    browREl.setAttribute('d', cfg.browR);
    blushL.setAttribute('opacity', String(cfg.blush));
    blushR.setAttribute('opacity', String(cfg.blush));
    const pill = document.getElementById('lsMoodPill');
    if (pill) pill.textContent = `Mood: ${cfg.label}`;
  }

  function addTrust(d) { trust = Math.max(5, Math.min(100, trust + d)); syncDrawer(); }

  function getNextStep() {
    if (PAGE === 'labs') return { label: 'Magic-Smoke Escape', href: 'chip-escape.html' };
    if (PAGE === 'fun')  return { label: 'LiDAR Bot Sumo', href: 'lidar-sumo.html' };
    if (PAGE === 'game') return { label: 'All 7 Arcade Games', href: 'fun.html' };
    for (const st of JOURNEY_STEPS) if (!visitedSet.has(st.id)) return { label: st.label, href: st.href };
    return { label: 'Explore All 32 Labs', href: 'labs.html' };
  }

  function syncDrawer() {
    if (!root) return;
    const tv = document.getElementById('lsTrustVal'), tf = document.getElementById('lsTrustFill');
    const pv = document.getElementById('lsProgVal'), nb = document.getElementById('lsNextBtn');
    const sb = document.getElementById('lsSfxBtn'), dl = document.getElementById('lsDiaryList');
    if (tv) tv.textContent = `${Math.round(trust)}%`;
    if (tf) tf.style.width = `${Math.round(trust)}%`;
    const done = JOURNEY_STEPS.filter(s => visitedSet.has(s.id)).length;
    if (pv) pv.textContent = PAGE === 'index' ? `${done} / ${JOURNEY_STEPS.length} chapters` : `On ${PAGE} page`;
    const next = getNextStep();
    if (nb) nb.innerHTML = `<span>&rarr; ${next.label}</span><span>Go</span>`;
    if (sb) { sb.textContent = sfxOn ? '🔊 SFX' : '🔇 SFX'; sb.classList.toggle('on', sfxOn); }
    if (dl) dl.innerHTML = diary.length ? diary.map(t => `<div class="ls-diary-item">${t}</div>`).join('') : '<div class="ls-diary-item" style="color:#64748b">Start scrolling or playing…</div>';
    root.querySelectorAll('.ls-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.lsMode === soulMode));
  }

  function toggleDrawer(open) {
    drawerOpen = !!open;
    drawer.classList.toggle('open', drawerOpen);
    if (drawerOpen) { bubble.classList.remove('show'); syncDrawer(); }
  }

  function speak(text, ms = 4600, force = false) {
    if (!text || (!force && soulMode === 'quiet') || (drawerOpen && !force)) return;
    const now = Date.now();
    if (!force && now - lastSpeakTs < 4200) return;
    lastSpeakTs = now;
    bubbleTxt.textContent = text;
    bubble.classList.add('show');
    playChirp(mood);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), ms);
  }

  // Global cross-lab event bridge!
  window.ksSoulEvent = function (kind, msg, moodName) {
    if (!root) return;
    if (moodName) setMood(moodName);
    if (kind === 'win') addTrust(12);
    if (msg) {
      const icon = kind === 'win' ? '🏆 ' : kind === 'fail' || kind === 'warn' ? '⚠ ' : '✨ ';
      addDiary(icon + msg.slice(0, 48));
      speak(msg, 4600, true);
    }
  };

  function resetIdle() {
    clearTimeout(idleTimer);
    if (isSleepy) { isSleepy = false; setMood('happy'); speak(pick(dict().wake), 3400); }
    idleTimer = setTimeout(() => { isSleepy = true; setMood('sleepy'); speak(pick(dict().idle), 4800); }, 18000);
  }

  function setActiveRailDot(id) {
    const rail = document.getElementById('ksChapterRail');
    if (!rail) return;
    rail.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  }

  function wireSensors() {
    let lastPtr = 0;
    window.addEventListener('pointermove', (e) => {
      resetIdle();
      const now = Date.now(); if (now - lastPtr < 40) return; lastPtr = now;
      const r = orb.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      const ox = Math.max(-3.3, Math.min(3.3, (dx / dist) * 3.3)).toFixed(1);
      const oy = Math.max(-2.8, Math.min(2.8, (dy / dist) * 2.8)).toFixed(1);
      eyeL.setAttribute('transform', `translate(${ox},${oy})`);
      eyeR.setAttribute('transform', `translate(${ox},${oy})`);
    }, { passive: true });

    let lastY = window.scrollY, lastScrollTs = Date.now();
    window.addEventListener('scroll', () => {
      resetIdle();
      const y = window.scrollY, now = Date.now(), dt = Math.max(16, now - lastScrollTs), dy = y - lastY;
      if (y < 240) setActiveRailDot('top');
      if (Math.abs(dy) >= 240 && Math.abs(dy) / dt > 2.4 && now - lastFastTs > 6500) {
        lastFastTs = now; setMood('dizzy'); addDiary('⚡ Scrolled super fast!');
        speak(pick(PAGE === 'labs' ? dict().fastLabs : dict().fast), 4600, true);
        setTimeout(() => { if (mood === 'dizzy') setMood('curious'); }, 2200);
      }
      if (y > maxScrollY) maxScrollY = y;
      if (maxScrollY - y >= 550 && dy < -120 && now - lastBacktrackTs > 15000) {
        lastBacktrackTs = now; setMood('curious'); addDiary('↩ Scrolled back up');
        speak(pick(dict().backtrack), 4200); maxScrollY = y;
      }
      lastY = y; lastScrollTs = now;
    }, { passive: true });

    window.addEventListener('keydown', () => resetIdle(), { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt >= 4000) {
        hiddenAt = 0; setMood('suspicious'); addDiary('👀 Came back from another tab');
        speak(pick(dict().tabReturn), 4600);
      }
    });
    document.addEventListener('mouseleave', (e) => {
      if (!exitFired && e.clientY <= 10) { exitFired = true; setMood('suspicious'); speak(dict().exit, 5000, true); }
    });
    document.addEventListener('copy', () => { setMood('excited'); addTrust(10); addDiary('📋 Copied something!'); speak(dict().copy, 4200); });
    document.addEventListener('pointerover', (e) => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!hoverWarned.has('res') && /RESUME/i.test(href)) { hoverWarned.add('res'); setMood('excited'); addTrust(8); speak(dict().hoverResume, 4000); }
      else if (!hoverWarned.has('vis') && /vision\.html/i.test(href)) { hoverWarned.add('vis'); setMood('excited'); addTrust(6); speak(dict().hoverVision, 4000); }
      else if (!hoverWarned.has('lab') && PAGE === 'index' && /labs\.html/i.test(href)) { hoverWarned.add('lab'); setMood('curious'); addTrust(5); speak(dict().hoverLabs, 4000); }
    }, { passive: true });

    if (PAGE === 'index' && 'IntersectionObserver' in window) {
      const orderIdx = {};
      TRACKED_HOME.forEach((sec, i) => { orderIdx[sec.id] = i; dwell[sec.id] = { enterTs: 0, total: 0 }; });
      const io = new IntersectionObserver((entries) => {
        const now = Date.now();
        for (const ent of entries) {
          const id = ent.target.id, st = dwell[id]; if (!st) continue;
          if (ent.isIntersecting) {
            st.enterTs = now;
            setActiveRailDot(id);
            if (JOURNEY_STEPS.some(j => j.id === id) && !visitedSet.has(id)) {
              visitedSet.add(id); addTrust(14);
              const meta = TRACKED_HOME.find(t => t.id === id);
              if (meta) addDiary(`👀 Explored ${meta.name}`);
            }
            const curIdx = orderIdx[id];
            for (let j = 0; j < curIdx; j++) {
              const prev = TRACKED_HOME[j];
              if (!prev.key || skipWarned.has(prev.id)) continue;
              const pd = dwell[prev.id];
              const totalMs = pd.total + (pd.enterTs ? now - pd.enterTs : 0);
              if (totalMs > 0 && totalMs < 1100) {
                skipWarned.add(prev.id); setMood('hurt'); addDiary(`⏭ Skipped ${prev.name}`);
                speak(dict().skip[prev.id], 5000); break;
              }
            }
            if (id === 'contact' && !contactCelebrated) {
              contactCelebrated = true; setMood('proud'); addTrust(20);
              addDiary('🏆 Reached Contact & Resume!'); speak(dict().contact, 5200);
            }
          } else if (st.enterTs) { st.total += now - st.enterTs; st.enterTs = 0; }
        }
      }, { threshold: 0.25 });
      TRACKED_HOME.forEach(sec => { const el = document.getElementById(sec.id); if (el) io.observe(el); });

      setInterval(() => {
        if (isSleepy || soulMode === 'quiet' || document.hidden) return;
        const now = Date.now();
        for (const sec of TRACKED_HOME) {
          if (slowWarned.has(sec.id)) continue;
          const st = dwell[sec.id];
          if (st.enterTs && st.total + (now - st.enterTs) >= 7500) {
            slowWarned.add(sec.id); setMood('proud'); addTrust(8);
            addDiary(`📖 Carefully read ${sec.name}`); speak(pick(dict().slowRead), 4400); break;
          }
        }
      }, 3500);
    }
    resetIdle();
  }

  function greet() {
    const hr = new Date().getHours();
    if (PAGE === 'labs') { setMood('excited'); addDiary('🧪 Entered 32 Labs Hub'); speak(dict().labsIntro, 4800); }
    else if (PAGE === 'fun') { setMood('excited'); addDiary('🕹 Entered Play Lab Arcade'); speak(dict().funIntro, 4800); }
    else if (PAGE === 'game') { setMood('curious'); speak(dict().gameIntro, 4200); }
    else if (hr >= 23 || hr < 5) { setMood('sleepy'); speak(dict().night, 5000); }
    else if (visits > 1) { setMood('excited'); addDiary(`✨ Returned (visit #${visits})`); speak(dict().returning(visits), 4600); }
    else { setMood('happy'); addDiary('👋 First visit!'); speak(pick(dict().first), 4800); }
  }

  function boot() { buildUI(); wireSensors(); setTimeout(greet, 1300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
