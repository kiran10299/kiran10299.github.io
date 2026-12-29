/* Living Portfolio Soul (assets/living-soul.js)
 * Gives Kiran's portfolio a subtle, living personality with real feelings,
 * cursor-following SVG eyes, mood/trust tracking, and zero-lag passive sensors
 * reacting to scroll speed, slow reading, skipped sections, backtracking, idle,
 * tab switches, exit-intent, copying text, CTA hovers, and poking.
 */
(function () {
  if (window.__KS_LIVING_SOUL__) return;
  window.__KS_LIVING_SOUL__ = true;

  const isLabsPage = /\/labs\.html$/i.test(location.pathname) || location.pathname.endsWith('labs.html');
  const STORE_VISITS = 'ks_soul_visits';
  const STORE_MODE = 'ks_soul_mode';

  const MOODS = {
    happy:      { label: 'Happy',      color: '#22d3ee', browL: 'M14 19 Q18 16 22 19', browR: 'M32 19 Q36 16 40 19', mouth: 'M19 35 Q27 42 35 35', blush: 0.25 },
    dizzy:      { label: 'Dizzy!',     color: '#facc15', browL: 'M14 17 Q18 21 22 17', browR: 'M32 21 Q36 17 40 21', mouth: 'M21 37 Q24 33 27 37 Q30 41 33 37', blush: 0.1 },
    sleepy:     { label: 'Sleepy',     color: '#818cf8', browL: 'M14 21 L22 21',       browR: 'M32 21 L40 21',       mouth: 'M23 36 Q27 35 31 36', blush: 0.0 },
    curious:    { label: 'Curious',    color: '#2dd4bf', browL: 'M14 16 Q18 14 22 17', browR: 'M32 19 Q36 18 40 18', mouth: 'M23 37 A3 3 0 1 0 31 37', blush: 0.15 },
    hurt:       { label: 'Hurt :(',    color: '#fb7185', browL: 'M14 17 Q18 20 22 21', browR: 'M32 21 Q36 20 40 17', mouth: 'M19 39 Q27 33 35 39', blush: 0.45 },
    excited:    { label: 'Excited!',   color: '#34d399', browL: 'M13 16 Q18 12 23 16', browR: 'M31 16 Q36 12 41 16', mouth: 'M17 34 Q27 45 37 34 Z', blush: 0.5 },
    suspicious: { label: 'Suspicious', color: '#c084fc', browL: 'M14 19 L22 21',       browR: 'M32 21 L40 19',       mouth: 'M20 37 Q27 36 34 38', blush: 0.05 },
    proud:      { label: 'Proud!',     color: '#fbbf24', browL: 'M14 17 Q18 13 22 17', browR: 'M32 17 Q36 13 40 17', mouth: 'M17 34 Q27 44 37 34', blush: 0.4 },
    shy:        { label: 'Shy >///<',  color: '#f472b6', browL: 'M14 18 Q18 20 22 19', browR: 'M32 19 Q36 20 40 18', mouth: 'M23 37 Q27 40 31 37', blush: 0.85 }
  };

  const TRACKED_HOME = [
    { id: 'about',              name: 'About',              key: false, cta: 'Read About Kiran',         target: '#about' },
    { id: 'experience',         name: 'Experience',         key: true,  cta: 'Check Work Experience',    target: '#experience' },
    { id: 'projects',           name: 'Industrial Projects',key: true,  cta: 'Inspect Industrial Projects', target: '#projects' },
    { id: 'workbench',          name: '31 Live Labs',       key: true,  cta: 'Try 1 of 31 Live Labs',    target: '#workbench' },
    { id: 'portfolioVideoTour', name: '4-Crew Video Tour',  key: false, cta: 'Watch 4-Crew Tour',        target: '#portfolioVideoTour' },
    { id: 'contact',            name: 'Contact / Resume',   key: false, cta: 'Grab Resume / Contact',    target: '#contact' }
  ];

  const JOURNEY_STEPS = [
    { id: 'experience',         label: 'Work Experience',     href: '#experience' },
    { id: 'projects',           label: 'Industrial Projects', href: '#projects' },
    { id: 'workbench',          label: '31 Live Labs',        href: '#workbench' },
    { id: 'portfolioVideoTour', label: '4-Crew Tour',         href: '#portfolioVideoTour' },
    { id: 'contact',            label: 'Contact / Resume',    href: '#contact' }
  ];

  const LINES = {
    witty: {
      first: [
        "Hey! I'm the portfolio itself. Don't mind me — just watching how fast you scroll 👀",
        "Welcome! Yes, this site has feelings. Scroll nicely and I'll guide you to the good stuff."
      ],
      returning: (n) => `Oh hey, visit #${n}! You came back — my day just peaked ✨`,
      night: "Up past midnight? Same energy as Kiran debugging Modbus at 2 AM ☕",
      labsIntro: "Welcome to all 31 zero-backend labs! Pick one before I get overwhelmed by choices.",
      fast: [
        "Whoa! Slow down, you're scrolling faster than a 5 kV arc fault — I'm getting motion sick!",
        "Hold on! You just blew past 5 years of engineering in 0.4 seconds!",
        "Easy, easy! No speedrun record for skipping LabVIEW architectures!"
      ],
      fastLabs: [
        "Zooming past 31 browser labs! You know you can actually click and break them, right?",
        "Slow down — SCPI Synth & LiDAR Sumo are waving at you from the bottom!"
      ],
      slowRead: [
        "Ooh, actually reading the details? Rare human detected — you're officially my favorite.",
        "Take your time! Good engineering deserves more than a 2-second skim."
      ],
      skip: {
        experience: "Wait — you zoomed past the Experience timeline! 5+ years of hardware scars, gone in a blink.",
        projects:   "Wait… you just skipped my ISRO & Tata Power projects?! My feelings are slightly hurt.",
        workbench:  "Hey! You zoomed right past 31 interactive browser labs! At least poke the 3D CAD or Beatbox!"
      },
      backtrack: [
        "Scrolling back up? Did something catch your eye, or did you lose the Resume button?",
        "Aha, a rewind! I knew you wanted a second look."
      ],
      idle: [
        "Zzz… still there, or did you go grab filter coffee without me?",
        "Zzz… dreaming about zero-error LabVIEW deployments…"
      ],
      wake: [
        "AHA! You're awake! Welcome back.",
        "Oh good, thought you fell asleep on the trackpad!"
      ],
      tabReturn: [
        "Oh, checking out another candidate's portfolio? It's fine. I'm totally not jealous.",
        "Welcome back! Did the other tab have 31 browser labs? Didn't think so 😌"
      ],
      exit: "Heading for the close tab already? At least grab the Resume PDF or play 10s of LiDAR Sumo!",
      copy: "Ooh, copying something! Hope it's Kiran's email or a good quote for the hiring team!",
      hoverResume: "YES! Freshly compiled Resume PDF — 100% magic-smoke free.",
      hoverLabs: "All 31 labs run straight in your browser RAM. Zero sign-up!",
      hoverVision: "Real trained YOLOv5s running locally in WebAssembly!",
      contact: "You made it all the way down! Trust level maxed — go say hi to Kiran!",
      pokeShy: "Okay okay, stop poking me! Secret tip: open scpi-synth.html and mash keys A S D F G H 🎹"
    },
    polite: {
      first: [
        "Welcome! I'm your interactive guide. Click my icon anytime to jump between highlights.",
        "Hello! Feel free to explore at your own pace — I can suggest the best next section."
      ],
      returning: (n) => `Welcome back (visit #${n})! Ready to pick up where you left off?`,
      night: "Thanks for visiting late! You can use 60s View in the hero for a quick summary.",
      labsIntro: "Here are all 31 client-side engineering and arcade labs — zero backend required.",
      fast: [
        "Scrolling quickly? Tap my icon anytime for a concise 60-second summary.",
        "Quick tip: the Guided Flow strip near the top offers direct recruiter & engineer paths."
      ],
      fastLabs: [
        "Lots to see here! Use the category filter or jump straight into Labs #23–#31 below."
      ],
      slowRead: [
        "Glad this section caught your interest! Click any project card for architecture diagrams."
      ],
      skip: {
        experience: "Just ahead is Kiran's work experience at Ducom Aerospace and Access Automation.",
        projects:   "Don't miss the Industrial Projects section — ISRO, Tata Power, and NPCIL case studies.",
        workbench:  "The Featured Labs section highlights the live YOLOv5 detector and 31 browser tools."
      },
      backtrack: [
        "Need a shortcut? Click my orb for quick links to Projects, Labs, or the Resume PDF."
      ],
      idle: [
        "Take your time — I'll be right here when you're ready to continue."
      ],
      wake: [
        "Welcome back! Let me know if you'd like to jump to the next section."
      ],
      tabReturn: [
        "Welcome back to Kiran's portfolio!"
      ],
      exit: "Before you go, the updated 2-page Resume PDF is one click away in the top hero.",
      copy: "Copied! Feel free to reach out at kiran10299@gmail.com anytime.",
      hoverResume: "Downloads Kiran's latest 2-page PDF resume directly.",
      hoverLabs: "Opens the directory of 31 zero-install interactive labs.",
      hoverVision: "Launches the real client-side YOLOv5s ONNX wear-scar detector.",
      contact: "Thanks for exploring the full portfolio! Say hello via the form or LinkedIn.",
      pokeShy: "You found a hidden tip: try keys A–H in SCPI Synth (scpi-synth.html)!"
    }
  };

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // Read persisted state safely
  let visits = 1;
  let soulMode = 'witty';
  try {
    visits = Math.max(1, (parseInt(localStorage.getItem(STORE_VISITS) || '0', 10) || 0) + 1);
    localStorage.setItem(STORE_VISITS, String(visits));
    const sm = localStorage.getItem(STORE_MODE);
    if (sm === 'witty' || sm === 'polite' || sm === 'quiet') soulMode = sm;
  } catch {}

  let mood = 'happy';
  let trust = 15;
  let pokeCount = 0;
  let lastSpeakTs = 0;
  let bubbleTimer = null;
  let idleTimer = null;
  let isSleepy = false;
  let hiddenAt = 0;
  let exitFired = false;
  let drawerOpen = false;
  const visitedSet = new Set();
  const skipWarned = new Set();
  const slowWarned = new Set();
  const hoverWarned = new Set();
  const dwell = {}; // id -> { enterTs, total }
  let maxScrollY = 0;
  let lastBacktrackTs = 0;
  let lastFastTs = 0;
  let contactCelebrated = false;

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
      .ls-bubble-x:hover{color:#fff}
      .ls-drawer{pointer-events:auto;width:min(286px,calc(100vw - 24px));background:rgba(8,14,29,.97);border:1.5px solid var(--ls-accent,#22d3ee);border-radius:16px;padding:.82rem;box-shadow:0 22px 54px rgba(0,0,0,.72);color:#e8edf7;display:none;flex-direction:column;gap:.6rem;backdrop-filter:blur(12px)}
      .ls-drawer.open{display:flex}
      .ls-dr-top{display:flex;justify-content:space-between;align-items:center;gap:.5rem}
      .ls-mood-pill{font:700 .66rem 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.06em;padding:.18rem .52rem;border-radius:999px;border:1px solid var(--ls-accent,#22d3ee);color:var(--ls-accent,#22d3ee);background:rgba(255,255,255,.04)}
      .ls-dr-x{background:none;border:0;color:#94a3b8;font-size:1rem;cursor:pointer;padding:0 4px}
      .ls-dr-x:hover{color:#fff}
      .ls-trust-row{display:flex;justify-content:space-between;font:600 .68rem 'JetBrains Mono',monospace;color:#cbd5e1}
      .ls-bar{height:7px;border-radius:999px;background:rgba(148,163,184,.18);overflow:hidden}
      .ls-bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#22d3ee,#34d399);transition:width .35s ease}
      .ls-next-btn{width:100%;border:0;border-radius:10px;padding:.5rem .72rem;background:linear-gradient(135deg,#0891b2,#7c3aed);color:#fff;font:600 .76rem 'Inter',sans-serif;cursor:pointer;text-align:left;display:flex;justify-content:space-between;align-items:center}
      .ls-next-btn:hover{filter:brightness(1.1)}
      .ls-modes{display:flex;gap:4px;background:rgba(255,255,255,.04);padding:3px;border-radius:999px;border:1px solid rgba(148,163,184,.18)}
      .ls-mode-btn{flex:1;border:0;background:transparent;color:#94a3b8;font:600 .66rem 'JetBrains Mono',monospace;padding:.24rem .35rem;border-radius:999px;cursor:pointer;transition:.15s}
      .ls-mode-btn.active{background:rgba(34,211,238,.22);color:#fff}
      .ls-note{font-size:.66rem;color:#94a3b8;line-height:1.35}
      @keyframes lsBreathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
      @keyframes lsBlink{0%,44%,48%,94%,98%,100%{transform:scaleY(1)}46%,96%{transform:scaleY(.08)}}
      @keyframes lsWobble{from{transform:rotate(-11deg)}to{transform:rotate(11deg)}}
      @keyframes lsBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
      @keyframes lsShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
      @keyframes lsFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(2px,-5px)}}
      @media(max-width:640px){#ksLivingSoul{left:10px;bottom:10px}.ls-orb{width:48px;height:48px}.ls-orb svg{width:40px;height:40px}}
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
          <button type="button" class="ls-dr-x" id="lsDrClose" aria-label="Close guide">&times;</button>
        </div>
        <div class="ls-trust-row"><span>Connection / Trust</span><span id="lsTrustVal">15%</span></div>
        <div class="ls-bar"><div class="ls-bar-fill" id="lsTrustFill" style="width:15%"></div></div>
        <div class="ls-trust-row" style="color:#94a3b8"><span>Journey Progress</span><span id="lsProgVal">0 / 5 chapters</span></div>
        <button type="button" class="ls-next-btn" id="lsNextBtn"><span>&rarr; Inspect Industrial Projects</span><span>Go</span></button>
        <div class="ls-modes" role="group" aria-label="Companion personality">
          <button type="button" class="ls-mode-btn" data-ls-mode="witty">Witty</button>
          <button type="button" class="ls-mode-btn" data-ls-mode="polite">Polite</button>
          <button type="button" class="ls-mode-btn" data-ls-mode="quiet">Quiet</button>
        </div>
        <div class="ls-note" id="lsDrawerNote">I notice scroll speed, skipped sections, pauses &amp; tab switches — 100% local in your browser.</div>
      </div>
      <div class="ls-bubble" id="lsBubble" role="status" aria-live="polite">
        <span id="lsBubbleTxt"></span>
        <button type="button" class="ls-bubble-x" id="lsBubbleX" aria-label="Dismiss message">&times;</button>
      </div>
      <button type="button" class="ls-orb" id="lsOrb" data-mood="happy" aria-label="Portfolio companion guide — click to open">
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

    document.getElementById('lsBubbleX').onclick = (e) => {
      e.stopPropagation();
      bubble.classList.remove('show');
    };
    document.getElementById('lsDrClose').onclick = () => toggleDrawer(false);
    orb.onclick = () => {
      pokeCount++;
      resetIdle();
      const willOpen = !drawerOpen;
      toggleDrawer(willOpen);
      if (willOpen && pokeCount === 5) {
        setMood('shy');
        speak(dict().pokeShy, 5500, true);
      } else if (willOpen && pokeCount === 1) {
        speak(soulMode === 'quiet' ? "Quiet mode is on — use the buttons below anytime!" : "Need a quick tour? Use the Next Step button inside!", 3600, true);
      }
    };
    root.querySelectorAll('.ls-mode-btn').forEach(b => {
      b.onclick = () => {
        soulMode = b.dataset.lsMode;
        try { localStorage.setItem(STORE_MODE, soulMode); } catch {}
        syncDrawer();
        if (soulMode === 'quiet') {
          bubble.classList.remove('show');
        } else {
          setMood('happy');
          speak(soulMode === 'polite' ? 'Switched to Polite Guide mode.' : 'Witty mode back ON! Watch your scroll speed 😄', 3200, true);
        }
      };
    });
    document.getElementById('lsNextBtn').onclick = () => {
      const next = getNextStep();
      if (next.href.startsWith('#')) {
        const el = document.querySelector(next.href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else location.href = 'index.html' + next.href;
      } else {
        location.href = next.href;
      }
      toggleDrawer(false);
    };
    syncDrawer();
  }

  function dict() { return soulMode === 'polite' ? LINES.polite : LINES.witty; }

  function setMood(m) {
    const cfg = MOODS[m] || MOODS.happy;
    mood = m;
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

  function addTrust(delta) {
    trust = Math.max(5, Math.min(100, trust + delta));
    syncDrawer();
  }

  function getNextStep() {
    if (isLabsPage) return { label: 'Open 3D CAD Twin', href: 'twin3d.html?model=gripper' };
    for (const st of JOURNEY_STEPS) {
      if (!visitedSet.has(st.id)) return { label: st.label, href: st.href };
    }
    return { label: 'Open All 31 Live Labs', href: 'labs.html' };
  }

  function syncDrawer() {
    if (!root) return;
    const tv = document.getElementById('lsTrustVal');
    const tf = document.getElementById('lsTrustFill');
    const pv = document.getElementById('lsProgVal');
    const nb = document.getElementById('lsNextBtn');
    const pill = document.getElementById('lsMoodPill');
    if (tv) tv.textContent = `${Math.round(trust)}%`;
    if (tf) tf.style.width = `${Math.round(trust)}%`;
    const doneCount = JOURNEY_STEPS.filter(s => visitedSet.has(s.id)).length;
    if (pv) pv.textContent = isLabsPage ? 'Browsing 31 Labs' : `${doneCount} / ${JOURNEY_STEPS.length} chapters`;
    const next = getNextStep();
    if (nb) nb.innerHTML = `<span>&rarr; ${next.label}</span><span>Go</span>`;
    if (pill) pill.textContent = `Mood: ${(MOODS[mood] || MOODS.happy).label}`;
    root.querySelectorAll('.ls-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.lsMode === soulMode));
  }

  function toggleDrawer(open) {
    drawerOpen = !!open;
    drawer.classList.toggle('open', drawerOpen);
    if (drawerOpen) { bubble.classList.remove('show'); syncDrawer(); }
  }

  function speak(text, ms = 4800, force = false) {
    if (!text || (!force && soulMode === 'quiet') || (drawerOpen && !force)) return;
    const now = Date.now();
    if (!force && now - lastSpeakTs < 4500) return;
    lastSpeakTs = now;
    bubbleTxt.textContent = text;
    bubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), ms);
  }

  function resetIdle() {
    clearTimeout(idleTimer);
    if (isSleepy) {
      isSleepy = false;
      setMood('happy');
      speak(pick(dict().wake), 3600);
    }
    idleTimer = setTimeout(() => {
      isSleepy = true;
      setMood('sleepy');
      speak(pick(dict().idle), 5200);
    }, 18000);
  }

  function wireSensors() {
    // 1. Cursor-following eyes (40ms throttled, zero rAF loop!)
    let lastPtr = 0;
    window.addEventListener('pointermove', (e) => {
      resetIdle();
      const now = Date.now();
      if (now - lastPtr < 40) return;
      lastPtr = now;
      const r = orb.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const offX = Math.max(-3.3, Math.min(3.3, (dx / dist) * 3.3));
      const offY = Math.max(-2.8, Math.min(2.8, (dy / dist) * 2.8));
      eyeL.setAttribute('transform', `translate(${offX.toFixed(1)},${offY.toFixed(1)})`);
      eyeR.setAttribute('transform', `translate(${offX.toFixed(1)},${offY.toFixed(1)})`);
    }, { passive: true });

    // 2. Scroll speed (fast → dizzy), backtracking (up → curious)
    let lastY = window.scrollY;
    let lastScrollTs = Date.now();
    window.addEventListener('scroll', () => {
      resetIdle();
      const y = window.scrollY;
      const now = Date.now();
      const dt = Math.max(16, now - lastScrollTs);
      const dy = y - lastY;
      const speed = Math.abs(dy) / dt; // px/ms

      if (Math.abs(dy) >= 240 && speed > 2.4 && now - lastFastTs > 6500) {
        lastFastTs = now;
        setMood('dizzy');
        speak(pick(isLabsPage ? dict().fastLabs : dict().fast), 4800, true);
        setTimeout(() => { if (mood === 'dizzy') setMood('curious'); }, 2200);
      }

      if (y > maxScrollY) maxScrollY = y;
      if (maxScrollY - y >= 550 && dy < -120 && now - lastBacktrackTs > 15000) {
        lastBacktrackTs = now;
        setMood('curious');
        speak(pick(dict().backtrack), 4400);
        maxScrollY = y;
      }

      lastY = y;
      lastScrollTs = now;
    }, { passive: true });

    // 3. Key activity wakes companion
    window.addEventListener('keydown', () => resetIdle(), { passive: true });

    // 4. Tab switch return
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt >= 4000) {
        hiddenAt = 0;
        setMood('suspicious');
        speak(pick(dict().tabReturn), 4800);
      }
    });

    // 5. Exit intent (once per session)
    document.addEventListener('mouseleave', (e) => {
      if (!exitFired && e.clientY <= 10) {
        exitFired = true;
        setMood('suspicious');
        speak(dict().exit, 5200, true);
      }
    });

    // 6. Copy event
    document.addEventListener('copy', () => {
      setMood('excited');
      addTrust(10);
      speak(dict().copy, 4500);
    });

    // 7. CTA hover hints (once per category)
    document.addEventListener('pointerover', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!hoverWarned.has('res') && /RESUME/i.test(href)) {
        hoverWarned.add('res'); setMood('excited'); addTrust(8); speak(dict().hoverResume, 4200);
      } else if (!hoverWarned.has('vis') && /vision\.html/i.test(href)) {
        hoverWarned.add('vis'); setMood('excited'); addTrust(6); speak(dict().hoverVision, 4000);
      } else if (!hoverWarned.has('lab') && !isLabsPage && /labs\.html/i.test(href)) {
        hoverWarned.add('lab'); setMood('curious'); addTrust(5); speak(dict().hoverLabs, 4000);
      }
    }, { passive: true });

    // 8. Section dwell, skip & slow-read tracker (index.html only)
    if (!isLabsPage && 'IntersectionObserver' in window) {
      const orderIdx = {};
      TRACKED_HOME.forEach((sec, i) => { orderIdx[sec.id] = i; dwell[sec.id] = { enterTs: 0, total: 0 }; });

      const io = new IntersectionObserver((entries) => {
        const now = Date.now();
        for (const ent of entries) {
          const id = ent.target.id;
          const st = dwell[id];
          if (!st) continue;
          if (ent.isIntersecting) {
            st.enterTs = now;
            if (JOURNEY_STEPS.some(j => j.id === id) && !visitedSet.has(id)) {
              visitedSet.add(id);
              addTrust(14);
            }
            // Check earlier key sections that were zoomed past in < 1100 ms
            const curIdx = orderIdx[id];
            for (let j = 0; j < curIdx; j++) {
              const prev = TRACKED_HOME[j];
              if (!prev.key || skipWarned.has(prev.id)) continue;
              const pd = dwell[prev.id];
              const totalMs = pd.total + (pd.enterTs ? now - pd.enterTs : 0);
              if (totalMs > 0 && totalMs < 1100) {
                skipWarned.add(prev.id);
                setMood('hurt');
                speak(dict().skip[prev.id], 5200);
                break;
              }
            }
            // Reaching Contact / Footer celebration
            if (id === 'contact' && !contactCelebrated) {
              contactCelebrated = true;
              setMood('proud');
              addTrust(20);
              speak(dict().contact, 5500);
            }
          } else if (st.enterTs) {
            st.total += now - st.enterTs;
            st.enterTs = 0;
          }
        }
      }, { threshold: 0.25 });

      TRACKED_HOME.forEach(sec => {
        const el = document.getElementById(sec.id);
        if (el) io.observe(el);
      });

      // Gentle slow-reading check every 3.5s (only triggers once per section after >=7.5s dwell)
      setInterval(() => {
        if (isSleepy || soulMode === 'quiet' || document.hidden) return;
        const now = Date.now();
        for (const sec of TRACKED_HOME) {
          if (slowWarned.has(sec.id)) continue;
          const st = dwell[sec.id];
          if (st.enterTs && st.total + (now - st.enterTs) >= 7500) {
            slowWarned.add(sec.id);
            setMood('proud');
            addTrust(8);
            speak(pick(dict().slowRead), 4600);
            break;
          }
        }
      }, 3500);
    }

    resetIdle();
  }

  function greet() {
    const hr = new Date().getHours();
    if (isLabsPage) {
      setMood('excited');
      speak(dict().labsIntro, 5000);
    } else if (hr >= 23 || hr < 5) {
      setMood('sleepy');
      speak(dict().night, 5200);
    } else if (visits > 1) {
      setMood('excited');
      speak(dict().returning(visits), 4800);
    } else {
      setMood('happy');
      speak(pick(dict().first), 5000);
    }
  }

  function boot() {
    buildUI();
    wireSensors();
    setTimeout(greet, 1400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
