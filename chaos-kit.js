/* Chaos Kit — Lightweight, zero-bloat viral accents for kiran10299.github.io
 * Powers: #1 Vibe Translator, #2 Red E-Stop Button, #3 Live Bengaluru IST Pill,
 *         #14 Scroll-Reactive Desk Buddy, #15 "Tabs Open in My Brain" Strip.
 * Respects existing design tokens & prefers-reduced-motion. */
(function () {
  if (window.__CHAOS_KIT_LOADED__) return;
  window.__CHAOS_KIT_LOADED__ = true;

  const VIBES = {
    corp: {
      label: "Corporate",
      aboutTitle: "From hardware signals to intelligent software",
      contactTitle: 'Let\'s build something <span class="grad">together</span>',
      tag: "Application & Automation Engineer"
    },
    honest: {
      label: "Honest",
      aboutTitle: "Broke it at 2 AM, fixed it before standup, blamed Modbus",
      contactTitle: 'Got a weird bug? <span class="grad">Bring snacks &amp; logs</span>',
      tag: "Professional Bug Negotiator"
    },
    blr: {
      label: "Bengaluru",
      aboutTitle: "Faster than Silk Board clearing, crisper than CTR benne dosa",
      contactTitle: 'Let\'s build over <span class="grad">filter coffee</span>',
      tag: "Indiranagar-Powered Mechatronics Dev"
    },
    pirate: {
      label: "Pirate King",
      aboutTitle: "Conquered the Grand Line of LabVIEW wires &amp; 5 kV PLCs",
      contactTitle: 'Join the crew &amp; <span class="grad">set sail</span>',
      tag: "Captain of Automated Test Systems"
    }
  };

  function getIstStatus() {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 5.5 * 3600000);
    const h = ist.getHours();
    const m = ist.getMinutes();
    const hh = String(h).padStart(2, "0");
    const mm = String(m).padStart(2, "0");
    const timeStr = `${hh}:${mm} IST`;
    const t = h + m / 60;
    let msg = "Building something weird in LabVIEW";
    if (t < 7) msg = "If you're up too, drink water";
    else if (t < 9.5) msg = "Mentally fighting Silk Board traffic";
    else if (t < 13) msg = "Talking nicely to a PLC so it behaves";
    else if (t < 14.2) msg = "Sanji says lunch time";
    else if (t < 18) msg = "Running tests & praying no magic smoke escapes";
    else if (t < 20.5) msg = "Dodging autos & planning side quests";
    else if (t < 23) msg = "Filter coffee + late-night code";
    else msg = "Debugging one 'last' thing (send help)";
    return { timeStr, msg };
  }

  function fireConfetti(count) {
    const colors = ["#22d3ee", "#a855f7", "#10b981", "#facc15", "#f43f5e", "#38bdf8"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < (count || 36); i++) {
      const d = document.createElement("div");
      d.style.cssText = `position:fixed;left:${50 + (Math.random() - 0.5) * 32}%;top:42%;width:9px;height:9px;background:${colors[i % colors.length]};border-radius:${Math.random() > 0.5 ? "50%" : "2px"};z-index:99999;pointer-events:none;transform:translate(-50%,-50%);transition:transform 1.1s cubic-bezier(.16,.84,.44,1),opacity 1.1s ease;`;
      frag.appendChild(d);
      const dx = (Math.random() - 0.5) * 520;
      const dy = (Math.random() - 0.65) * 460;
      const rot = Math.random() * 720;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        d.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
        d.style.opacity = "0";
      }));
      setTimeout(() => d.remove(), 1200);
    }
    document.body.appendChild(frag);
  }
  window.fireChaosConfetti = fireConfetti;

  function showToast(msg, accent) {
    let t = document.getElementById("ckToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "ckToast";
      document.body.appendChild(t);
    }
    t.style.borderColor = accent || "#22d3ee";
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__ckTT);
    window.__ckTT = setTimeout(() => t.classList.remove("show"), 3200);
  }
  window.showChaosToast = showToast;

  function injectStyles() {
    if (document.getElementById("chaosKitCSS")) return;
    const s = document.createElement("style");
    s.id = "chaosKitCSS";
    s.textContent = `
      .ck-top-bar{display:flex;flex-wrap:wrap;gap:.55rem;align-items:center;justify-content:center;padding:.55rem .9rem;background:rgba(6,11,24,.78);border-bottom:1px solid rgba(56,189,248,.16);font-family:'JetBrains Mono',monospace;font-size:.73rem;color:#cbd5e1;position:relative;z-index:20}
      .ck-ist{display:inline-flex;align-items:center;gap:.42rem;padding:.24rem .62rem;border-radius:999px;background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.34);color:#6ee7b7}
      .ck-ist i{width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;display:inline-block}
      .ck-vibes{display:inline-flex;gap:.26rem;background:rgba(15,23,42,.85);padding:3px;border-radius:999px;border:1px solid rgba(56,189,248,.22)}
      .ck-vibe-btn{border:0;background:transparent;color:#94a3b8;font:600 .69rem 'JetBrains Mono',monospace;padding:.24rem .58rem;border-radius:999px;cursor:pointer;transition:.16s}
      .ck-vibe-btn:hover{color:#e2e8f0}
      .ck-vibe-btn.active{background:linear-gradient(135deg,#0891b2,#7c3aed);color:#fff}
      .ck-fun-link{padding:.26rem .68rem;border-radius:999px;background:rgba(244,63,94,.14);border:1px solid rgba(244,63,94,.4);color:#fda4af;text-decoration:none;font-weight:700;transition:.16s}
      .ck-fun-link:hover{background:rgba(244,63,94,.26);color:#fff}
      .ck-estop{display:inline-flex;align-items:center;gap:.35rem;padding:.26rem .66rem;border-radius:999px;border:1px solid #ef4444;background:radial-gradient(circle at 30% 30%,#ff5c5c,#b91c1c);color:#fff;font:700 .69rem 'JetBrains Mono',monospace;cursor:pointer;box-shadow:0 0 14px rgba(239,68,68,.38);transition:transform .08s}
      .ck-estop:active{transform:scale(.93)}
      .ck-estop-flash{animation:ckFlash .22s ease 4}
      @keyframes ckFlash{0%,100%{filter:none}50%{filter:hue-rotate(-25deg) brightness(1.18) saturate(1.5)}}
      #ckToast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;background:rgba(9,15,28,.96);color:#f1f5f9;border:1.5px solid #22d3ee;padding:.68rem 1.1rem;border-radius:999px;font:600 .84rem 'Segoe UI',system-ui,sans-serif;z-index:99998;pointer-events:none;transition:.25s;box-shadow:0 12px 32px rgba(0,0,0,.5);max-width:92vw;text-align:center}
      #ckToast.show{opacity:1;transform:translate(-50%,0)}
      .ck-buddy{position:fixed;left:16px;bottom:16px;z-index:45;display:flex;flex-direction:column;align-items:flex-start;gap:4px;user-select:none}
      .ck-buddy-say{max-width:210px;background:rgba(15,23,42,.95);color:#e2e8f0;border:1px solid rgba(56,189,248,.38);border-radius:12px;padding:.38rem .62rem;font:600 .72rem 'Segoe UI',system-ui,sans-serif;opacity:0;transform:translateY(6px);transition:.2s;pointer-events:none}
      .ck-buddy-say.show{opacity:1;transform:translateY(0)}
      .ck-buddy-btn{width:46px;height:46px;border-radius:50%;border:1.5px solid rgba(250,204,21,.55);background:rgba(15,23,42,.88);cursor:pointer;display:grid;place-items:center;font-size:1.35rem;box-shadow:0 8px 20px rgba(0,0,0,.45);transition:transform .16s}
      .ck-buddy-btn:hover{transform:scale(1.08)}
      .ck-buddy-btn.zoom{animation:ckWob .28s infinite alternate}
      .ck-buddy-btn.sleep{opacity:.72;filter:grayscale(.35)}
      @keyframes ckWob{from{transform:rotate(-14deg) scale(1.08)}to{transform:rotate(14deg) scale(1.08)}}
      .ck-brain{max-width:1120px;margin:1.2rem auto 0;padding:.8rem .9rem;border:1px solid rgba(56,189,248,.16);border-radius:14px;background:rgba(8,14,28,.72)}
      .ck-brain-hdr{font:700 .68rem 'JetBrains Mono',monospace;color:#67e8f9;text-transform:uppercase;letter-spacing:.9px;margin-bottom:.5rem}
      .ck-brain-tabs{display:flex;gap:.45rem;overflow-x:auto;padding-bottom:.25rem}
      .ck-btab{flex:0 0 auto;border:1px solid rgba(148,163,184,.25);background:rgba(15,23,42,.88);color:#cbd5e1;border-radius:8px;padding:.34rem .7rem;font:500 .74rem 'JetBrains Mono',monospace;cursor:pointer;transition:.15s;white-space:nowrap}
      .ck-btab:hover{border-color:#22d3ee;color:#fff;transform:translateY(-1px)}
      @media(max-width:640px){.ck-buddy{left:10px;bottom:10px}.ck-buddy-btn{width:40px;height:40px;font-size:1.15rem}}
    `;
    document.head.appendChild(s);
  }

  function applyVibe(key) {
    const v = VIBES[key] || VIBES.corp;
    try { localStorage.setItem("kiran_vibe", key); } catch {}
    document.querySelectorAll(".ck-vibe-btn").forEach(b => b.classList.toggle("active", b.dataset.vibe === key));
    const at = document.getElementById("aboutTitle");
    if (at) at.innerHTML = v.aboutTitle;
    const ct = document.getElementById("contactTitle");
    if (ct) ct.innerHTML = v.contactTitle;
    const tag = document.getElementById("heroTag");
    if (tag) tag.textContent = v.tag;
    if (key !== "corp") showToast(`Vibe switched -> ${v.label} Mode`, key === "pirate" ? "#facc15" : "#22d3ee");
  }
  window.setPortfolioVibe = applyVibe;

  function buildTopBar() {
    if (document.getElementById("ckTopBar")) return;
    const bar = document.createElement("div");
    bar.id = "ckTopBar";
    bar.className = "ck-top-bar";
    const st = getIstStatus();
    bar.innerHTML = `
      <span class="ck-ist" id="ckIstPill"><i></i><b>${st.timeStr}</b> · ${st.msg}</span>
      <span class="ck-vibes" role="group" aria-label="Portfolio Vibe Translator">
        ${Object.entries(VIBES).map(([k, v]) => `<button type="button" class="ck-vibe-btn" data-vibe="${k}">${v.label}</button>`).join("")}
      </span>
      <button type="button" class="ck-estop" id="ckEstopBtn">🛑 DO NOT PRESS</button>
      <a class="ck-fun-link" href="fun.html">🎮 Chaos Hub (16 Toys) →</a>
    `;
    const hero = document.querySelector(".hero") || document.querySelector("main") || document.body.firstElementChild;
    if (hero && hero.parentNode) hero.parentNode.insertBefore(bar, hero);
    else document.body.prepend(bar);

    bar.querySelectorAll(".ck-vibe-btn").forEach(b => b.addEventListener("click", () => applyVibe(b.dataset.vibe)));

    let estopClicks = 0;
    const estop = document.getElementById("ckEstopBtn");
    estop.addEventListener("click", () => {
      estopClicks++;
      const total = (parseInt(localStorage.getItem("kiran_estop_total") || "4217", 10) + 1);
      try { localStorage.setItem("kiran_estop_total", String(total)); } catch {}
      if (estopClicks === 1) {
        showToast("Whoa! That's a 5 kV PLC interlock… seriously don't.", "#f59e0b");
      } else if (estopClicks === 2) {
        showToast("Why are you like this?! One more click and no magic smoke guarantee.", "#ef4444");
      } else {
        document.body.classList.add("ck-estop-flash");
        setTimeout(() => document.body.classList.remove("ck-estop-flash"), 920);
        fireConfetti(48);
        showToast(`INTERLOCK TRIPPED (jk!) · #${total.toLocaleString()} curious human! Hire me? 😄`, "#10b981");
        estopClicks = 0;
      }
    });

    setInterval(() => {
      const s = getIstStatus();
      const pill = document.getElementById("ckIstPill");
      if (pill) pill.innerHTML = `<i></i><b>${s.timeStr}</b> · ${s.msg}`;
    }, 30000);
  }

  function buildDeskBuddy() {
    if (document.getElementById("ckBuddy") || document.body.dataset.noBuddy === "1") return;
    const QUIPS = [
      "Drink water, nakama!",
      "Faster than Silk Board green light!",
      "Check fun.html for 16 chaotic toys!",
      "Did you check Modbus port 502?",
      "CTR benne dosa > Monday meetings",
      "No magic smoke escaped today. Yet.",
      "Gomu Gomu no... Hire Kiran!"
    ];
    const el = document.createElement("div");
    el.id = "ckBuddy";
    el.className = "ck-buddy";
    el.innerHTML = `<div class="ck-buddy-say" id="ckBuddySay"></div><button type="button" class="ck-buddy-btn" id="ckBuddyBtn" aria-label="Scroll-reactive desk buddy">👒</button>`;
    document.body.appendChild(el);
    const btn = document.getElementById("ckBuddyBtn");
    const say = document.getElementById("ckBuddySay");
    let hideT = null, idleT = null, lastY = window.scrollY, lastT = Date.now(), qIdx = 0;

    function speak(txt, ms) {
      say.textContent = txt;
      say.classList.add("show");
      clearTimeout(hideT);
      hideT = setTimeout(() => say.classList.remove("show"), ms || 2400);
    }
    function resetIdle() {
      btn.classList.remove("sleep");
      clearTimeout(idleT);
      idleT = setTimeout(() => { btn.classList.add("sleep"); speak("Zzz… wake me up!", 2800); }, 15000);
    }
    btn.addEventListener("click", () => { resetIdle(); speak(QUIPS[qIdx++ % QUIPS.length], 2800); });
    window.addEventListener("scroll", () => {
      resetIdle();
      const now = Date.now();
      const dt = Math.max(16, now - lastT);
      const speed = Math.abs(window.scrollY - lastY) / dt;
      lastY = window.scrollY; lastT = now;
      if (speed > 2.6) {
        btn.classList.add("zoom");
        speak("OI SLOW DOWN MY HAT!", 1500);
        clearTimeout(window.__ckZT);
        window.__ckZT = setTimeout(() => btn.classList.remove("zoom"), 550);
      }
    }, { passive: true });
    resetIdle();
  }

  function buildBrainTabs() {
    if (document.getElementById("ckBrainTabs")) return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const TABS = [
      ["Modbus PDF #14", "Still hunting for whether register 30001 is 0-indexed or 1-indexed."],
      ["Why is this pin floating?", "Plot twist: it was never soldered."],
      ["CTR dosa timing", "Priority 0 interrupt above every sprint meeting."],
      ["One Piece ch. latest", "For purely 'systems architecture inspiration', obviously."],
      ["git push --force?", "Absolutely not. Unless nobody saw."],
      ["Silk Board ETA", "Calculating... heat death of universe estimated."]
    ];
    const box = document.createElement("div");
    box.id = "ckBrainTabs";
    box.className = "ck-brain";
    box.innerHTML = `<div class="ck-brain-hdr">// tabs probably open in Kiran's brain right now</div><div class="ck-brain-tabs">${TABS.map((t, i) => `<button type="button" class="ck-btab" data-i="${i}">${t[0]}</button>`).join("")}</div>`;
    footer.parentNode.insertBefore(box, footer);
    box.querySelectorAll(".ck-btab").forEach(b => b.addEventListener("click", () => {
      const t = TABS[+b.dataset.i];
      showToast(`${t[0]} → ${t[1]}`, "#a855f7");
    }));
  }

  function boot() {
    injectStyles();
    if (!document.body.dataset.noChaosBar) buildTopBar();
    buildDeskBuddy();
    buildBrainTabs();
    const saved = localStorage.getItem("kiran_vibe") || "corp";
    if (document.querySelector(".ck-vibe-btn")) applyVibe(saved);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
