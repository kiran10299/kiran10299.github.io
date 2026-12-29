/* Chaos Kit v2 — Professional-First Default + Vibe-Synced Tour Video + Compact Tabs
 *
 * - Default mode is STRICTLY Corporate: clean executive wording, hidden desk buddy,
 *   hidden brain tabs, hidden red E-Stop button, formal executive video captions.
 * - Switching to Honest / Bengaluru / Pirate King dynamically unlocks the playful UI
 *   AND switches the Portfolio Tour video's captions, headings, crew labels & reactions!
 * - Also collapses secondary homepage strips (#blog, #skills, #openSourceStarters)
 *   into a crisp 3-tab switcher to cut vertical scroll by ~1,400 px (zero lost SEO content).
 */
(function () {
  if (window.__CHAOS_KIT_LOADED__) return;
  window.__CHAOS_KIT_LOADED__ = true;

  const VIBES = {
    corp: {
      label: "Corporate",
      chaosOn: false,
      aboutTitle: "From hardware signals to intelligent software",
      contactTitle: 'Let\'s build something <span class="grad">together</span>',
      tag: "Application & Automation Engineer",
      tourEyebrow: "// executive portfolio walkthrough · 4 chapters",
      tourTitle: "Executive Walkthrough &amp; Live Systems Overview",
      tourHint: "Select a track, language, or chapter below for a concise engineering briefing.",
      branchLabels: {
        full: "Full Walkthrough (3m01s)",
        recruiter: "Executive Summary (~1m)",
        engineer: "Technical Architecture (~1m)",
        fun: "Highlights Reel (~1m)"
      },
      crewLabels: {
        luffy: ["Chapter 1", "Profile & Bengaluru"],
        zoro: ["Chapter 2", "ISRO & PLC Safety"],
        nami: ["Chapter 3", "AI Vision & ROI"],
        franky: ["Chapter 4", "32 Labs & Systems"]
      },
      reactLabel: "Key Takeaways:",
      reactions: {
        coffee: "End-to-End Delivery",
        zoro: "5 kV Safety Interlocks",
        berries: "85% Faster Vision QA",
        suuper: "32 Interactive Labs",
        gear5: "Full Stack Impact"
      },
      tourCaptions: [
        [0, 29.55, "Overview: Kiran Shivakumar is a Mechatronics & Automation Engineer based in Bengaluru with 5+ years delivering LabVIEW ATE and AI systems."],
        [29.55, 77.21, "Client Delivery: Engineered automated test systems for ISRO (SAC), NPCIL, Tata Power, and Ducom with deterministic 5 kV PLC safety interlocks."],
        [77.21, 105.6, "AI & Vision: Deployed client-side YOLOv5 ONNX wear-scar metrology achieving ±0.003 mm parity and 85% faster QA inspection throughput."],
        [105.6, 147.58, "Interactive Portfolio: 32 zero-install browser labs covering LabVIEW Diff v7, HIL racks, Magic-Smoke Escape, SCPI Synth, and 2D LiDAR SLAM."],
        [147.58, 162.17, "Ecosystem: Unified multi-device AI assistant (Dost.ai Web, Kotlin Android v1.16, and Dost-Desktop-Core v2.1) with edge KV sync."],
        [162.17, 999, "Next Steps: Match your job description instantly, review all 6 technical blogs, or download the updated 2-page PDF resume."]
      ]
    },
    honest: {
      label: "Honest",
      chaosOn: true,
      aboutTitle: "Broke it at 2 AM, fixed it before standup, blamed Modbus",
      contactTitle: 'Got a weird bug? <span class="grad">Bring snacks &amp; logs</span>',
      tag: "Professional Bug Negotiator",
      tourEyebrow: "// zero corporate buzzwords · brutally honest tour",
      tourTitle: "How Everything Actually Survived Production",
      tourHint: "Disclaimer: occasional caffeine, stubborn multimeter cables, and real working code.",
      branchLabels: {
        full: "Whole Story (3m01s)",
        recruiter: "TL;DR Hire Me (~1m)",
        engineer: "Nerdy Confession (~1m)",
        fun: "Fun Chaos Cut (~1m)"
      },
      crewLabels: {
        luffy: ["Intro", "Why I Built This"],
        zoro: ["Safety", "No Magic Smoke"],
        nami: ["Vision", "Cried Over ONNX"],
        franky: ["Labs", "Over-Engineered"]
      },
      reactLabel: "Be Honest:",
      reactions: {
        coffee: "2 AM Filter Coffee",
        zoro: "Zero Smoke Escaped",
        berries: "±0.003 mm After Tears",
        suuper: "32 Side Quests!",
        gear5: "Gear 5 Caffeine!"
      },
      tourCaptions: [
        [0, 29.55, "Real talk: I build hardware-to-AI software in Bengaluru and accidentally made 32 browser labs instead of resting."],
        [29.55, 77.21, "ISRO, Tata Power & Ducom trusted me with real rigs — mostly because I obsessively verify 5 kV interlocks before hitting Run."],
        [77.21, 105.6, "Getting PyTorch YOLOv5 into a 13.8 MB browser ONNX model hurt my soul, but ±0.003 mm parity felt incredible."],
        [105.6, 147.58, "Yes, I built LabVIEW Diff v7, a 6U rack configurator, a fault-finding game, and a LiDAR robot in JS with zero install."],
        [147.58, 162.17, "Dost.ai started as a weekend experiment and somehow grew Android, Web, Cloudflare Worker, and Desktop engines."],
        [162.17, 999, "Still reading? Drop your JD in the matcher or grab the PDF — promise I write cleaner code than jokes."]
      ]
    },
    blr: {
      label: "Bengaluru",
      chaosOn: true,
      aboutTitle: "Faster than Silk Board clearing, crisper than CTR benne dosa",
      contactTitle: 'Let\'s build over <span class="grad">filter coffee</span>',
      tag: "Bengaluru-Powered Mechatronics Dev",
      tourEyebrow: "// namma bengaluru edition · full peak-hour speed",
      tourTitle: "Watch the Portfolio (Zero Traffic Inside)",
      tourHint: "No auto rejections here — pick a lane and cruise straight to the demos.",
      branchLabels: {
        full: "Full Ring Road (3m01s)",
        recruiter: "Express Flyover (~1m)",
        engineer: "Outer Ring Nerd (~1m)",
        fun: "Filter Coffee Cut (~1m)"
      },
      crewLabels: {
        luffy: ["Luffy", "Namma Bengaluru"],
        zoro: ["Zoro", "Tighter Than Majestic"],
        nami: ["Nami", "85% Fast ROI"],
        franky: ["Franky", "SUUUPER · 32 Labs!"]
      },
      reactLabel: "Quick React:",
      reactions: {
        coffee: "Hot Filter Coffee!",
        zoro: "Zero Signal Jam!",
        berries: "Full Value!",
        suuper: "SUUUPER 32 Labs!",
        gear5: "Gear 5 Boost!"
      },
      tourCaptions: [
        [0, 29.55, "Namaskara! Welcome to Kiran's portfolio — runs smoother than Indiranagar at 6 AM before traffic starts."],
        [29.55, 77.21, "Real industrial rigs for ISRO, NPCIL, Tata Power & Ducom — 5 kV safety locks tighter than Silk Board junction!"],
        [77.21, 105.6, "Live YOLOv5 vision right in your browser — 85% faster QA, zero server waiting, pure engineering value."],
        [105.6, 147.58, "32 interactive labs running straight in Chrome: LabVIEW Diff v7, Magic-Smoke Escape, FX5U PLC, SCPI Synth & SLAM bot!"],
        [147.58, 162.17, "Dost.ai OS spans phone, web, and desktop — synced effortlessly across devices with Cloudflare Edge KV."],
        [162.17, 999, "Done scrolling? Match your JD right here or grab filter coffee and ping Kiran on LinkedIn!"]
      ]
    },
    pirate: {
      label: "Pirate King",
      chaosOn: true,
      aboutTitle: "Conquered the Grand Line of LabVIEW wires &amp; 5 kV PLCs",
      contactTitle: 'Join the crew &amp; <span class="grad">set sail</span>',
      tag: "Captain of Automated Test Systems",
      tourEyebrow: "// skip the scrolling · interactive 4-crew portfolio cinema",
      tourTitle: "Meet the Crew &amp; Watch the Portfolio",
      tourHint: "Pick a path, switch language, or tap live crew reactions inside the video.",
      branchLabels: {
        full: "Full Crew Tour (3m01s)",
        recruiter: "Recruiter Fast-Track (~1m)",
        engineer: "Engineer Deep-Dive (~1m)",
        fun: "Just Here for Fun (~1m)"
      },
      crewLabels: {
        luffy: ["Luffy", "Host & Bengaluru"],
        zoro: ["Zoro", "ISRO & 5 kV PLC"],
        nami: ["Nami", "YOLOv5 & ROI"],
        franky: ["Franky", "32 Labs & Dost.ai"]
      },
      reactLabel: "Tap to react:",
      reactions: {
        coffee: "Meat & Coffee Boost!",
        zoro: "Not Lost in HAL!",
        berries: "85% More Berries!",
        suuper: "SUUUUPER 32 Labs!",
        gear5: "Gear 5 Awakening!"
      },
      tourCaptions: [
        [0, 29.55, "SHISHISHI! Welcome aboard the Grand Line of Mechatronics — Captain Kiran built this whole fleet in Bengaluru!"],
        [29.55, 77.21, "Zoro reports: zero lost signals at ISRO, Tata Power & Ducom — 5 kV safety locks ready for battle!"],
        [77.21, 105.6, "Nami charts the treasure: browser YOLOv5 ONNX hits ±0.003 mm parity and cuts inspection time by 85%!"],
        [105.6, 147.58, "Franky yells SUUUPER! 32 live browser labs — Diff v7, Magic-Smoke Escape, PLC ladders, SCPI Synth & SLAM robots!"],
        [147.58, 162.17, "Dost.ai connects Web, Kotlin Android & Windows Desktop via the Cloudflare edge fleet bus!"],
        [162.17, 999, "Adventure complete, nakama! Download the resume bounty sheet or visit fun.html for 16 chaotic toys!"]
      ]
    }
  };

  let activeVibeKey = "corp";

  function getIstClock(corporate) {
    const now = new Date();
    const ist = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 5.5 * 3600000);
    const h = ist.getHours();
    const hh = String(h).padStart(2, "0");
    const mm = String(ist.getMinutes()).padStart(2, "0");
    if (corporate) return `Bengaluru · ${hh}:${mm} IST`;
    const t = h + ist.getMinutes() / 60;
    let msg = "Building something wild";
    if (t < 7) msg = "Still up? Drink water";
    else if (t < 9.5) msg = "Fighting Silk Board traffic";
    else if (t < 13) msg = "Negotiating with a PLC";
    else if (t < 14.2) msg = "Sanji says lunch time";
    else if (t < 18) msg = "Praying no magic smoke escapes";
    else if (t < 20.5) msg = "Dodging autos & shipping code";
    else if (t < 23) msg = "Filter coffee + late-night labs";
    else msg = "One 'last' debug session";
    return `${hh}:${mm} IST · ${msg}`;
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
      .ck-top-bar{display:flex;flex-wrap:wrap;gap:.55rem;align-items:center;justify-content:center;padding:.55rem .9rem;margin-top:68px;background:rgba(6,11,24,.78);border-top:1px solid rgba(56,189,248,.12);border-bottom:1px solid rgba(56,189,248,.14);font-family:'JetBrains Mono',monospace;font-size:.72rem;color:#cbd5e1;position:relative;z-index:20}
      .ck-top-bar + .hero{padding-top:2rem;min-height:min(72vh,580px)}
      .ck-top-bar + .sub-hero{padding-top:3rem}
      .ck-ist{display:inline-flex;align-items:center;gap:.42rem;padding:.22rem .6rem;border-radius:999px;background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.3);color:#6ee7b7}
      .ck-ist i{width:6px;height:6px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;display:inline-block}
      .ck-vibes{display:inline-flex;gap:.24rem;background:rgba(15,23,42,.85);padding:3px;border-radius:999px;border:1px solid rgba(56,189,248,.2)}
      .ck-vibe-btn{border:0;background:transparent;color:#94a3b8;font:600 .68rem 'JetBrains Mono',monospace;padding:.22rem .58rem;border-radius:999px;cursor:pointer;transition:.16s}
      .ck-vibe-btn:hover{color:#e2e8f0}
      .ck-vibe-btn.active{background:linear-gradient(135deg,#0891b2,#7c3aed);color:#fff}
      .ck-fun-link{padding:.22rem .62rem;border-radius:999px;background:rgba(56,189,248,.08);border:1px solid rgba(56,189,248,.28);color:#7dd3fc;text-decoration:none;font-weight:600;transition:.16s}
      .ck-fun-link:hover{background:rgba(56,189,248,.2);color:#fff}
      .ck-estop{display:inline-flex;align-items:center;gap:.35rem;padding:.24rem .64rem;border-radius:999px;border:1px solid #ef4444;background:radial-gradient(circle at 30% 30%,#ff5c5c,#b91c1c);color:#fff;font:700 .68rem 'JetBrains Mono',monospace;cursor:pointer;box-shadow:0 0 12px rgba(239,68,68,.35)}
      .ck-estop:active{transform:scale(.93)}
      .ck-estop-flash{animation:ckFlash .22s ease 4}
      @keyframes ckFlash{0%,100%{filter:none}50%{filter:hue-rotate(-25deg) brightness(1.18) saturate(1.5)}}
      .ck-hidden{display:none!important}
      #ckToast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;background:rgba(9,15,28,.96);color:#f1f5f9;border:1.5px solid #22d3ee;padding:.66rem 1.05rem;border-radius:999px;font:600 .83rem 'Segoe UI',system-ui,sans-serif;z-index:99998;pointer-events:none;transition:.25s;box-shadow:0 12px 32px rgba(0,0,0,.5);max-width:92vw;text-align:center}
      #ckToast.show{opacity:1;transform:translate(-50%,0)}
      .ck-buddy{position:fixed;left:16px;bottom:16px;z-index:45;display:flex;flex-direction:column;align-items:flex-start;gap:4px;user-select:none}
      .ck-buddy-say{max-width:210px;background:rgba(15,23,42,.95);color:#e2e8f0;border:1px solid rgba(56,189,248,.38);border-radius:12px;padding:.38rem .62rem;font:600 .72rem 'Segoe UI',system-ui,sans-serif;opacity:0;transform:translateY(6px);transition:.2s;pointer-events:none}
      .ck-buddy-say.show{opacity:1;transform:translateY(0)}
      .ck-buddy-btn{width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(250,204,21,.55);background:rgba(15,23,42,.88);cursor:pointer;display:grid;place-items:center;font-size:1.3rem;box-shadow:0 8px 20px rgba(0,0,0,.45)}
      .ck-buddy-btn.zoom{animation:ckWob .28s infinite alternate}
      .ck-buddy-btn.sleep{opacity:.7;filter:grayscale(.35)}
      @keyframes ckWob{from{transform:rotate(-14deg) scale(1.08)}to{transform:rotate(14deg) scale(1.08)}}
      .ck-brain{max-width:1120px;margin:1.2rem auto 0;padding:.8rem .9rem;border:1px solid rgba(56,189,248,.16);border-radius:14px;background:rgba(8,14,28,.72)}
      .ck-brain-hdr{font:700 .68rem 'JetBrains Mono',monospace;color:#67e8f9;text-transform:uppercase;letter-spacing:.9px;margin-bottom:.5rem}
      .ck-brain-tabs{display:flex;gap:.45rem;overflow-x:auto;padding-bottom:.25rem}
      .ck-btab{flex:0 0 auto;border:1px solid rgba(148,163,184,.25);background:rgba(15,23,42,.88);color:#cbd5e1;border-radius:8px;padding:.34rem .7rem;font:500 .74rem 'JetBrains Mono',monospace;cursor:pointer;white-space:nowrap}
      .ck-btab:hover{border-color:#22d3ee;color:#fff}
      .ck-vibe-cap{margin-top:.65rem;padding:.62rem .9rem;border-radius:11px;border:1px solid rgba(56,189,248,.22);background:rgba(6,11,24,.78);font:500 .83rem 'Segoe UI',system-ui,sans-serif;color:#e2e8f0;display:flex;align-items:center;gap:.65rem}
      .ck-vibe-cap b{font:700 .66rem 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.08em;color:#22d3ee;padding:.18rem .48rem;border-radius:999px;border:1px solid rgba(34,211,238,.36);flex:0 0 auto}
      .ck-compact-tabs{max-width:1180px;margin:2rem auto .6rem;padding:0 1.25rem;display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;justify-content:center}
      .ck-ctab{border:1px solid rgba(56,189,248,.24);background:rgba(12,20,38,.78);color:#94a3b8;font:600 .82rem 'Space Grotesk',sans-serif;padding:.58rem 1.15rem;border-radius:999px;cursor:pointer;transition:.16s}
      .ck-ctab:hover{color:#e2e8f0;border-color:#22d3ee}
      .ck-ctab.active{background:linear-gradient(135deg,rgba(8,145,178,.9),rgba(124,58,237,.9));color:#fff;border-color:transparent;box-shadow:0 8px 24px -10px rgba(34,211,238,.55)}
      .ck-sec-collapsed{display:none!important}
      @media(max-width:640px){.ck-buddy{left:10px;bottom:10px}.ck-buddy-btn{width:40px;height:40px;font-size:1.15rem}}
    `;
    document.head.appendChild(s);
  }

  function updateTourCaption(timeSec) {
    const cap = document.getElementById("ckVideoVibeCap");
    if (!cap) return;
    const v = VIBES[activeVibeKey] || VIBES.corp;
    const row = v.tourCaptions.find(([s, e]) => timeSec >= s && timeSec < e) || v.tourCaptions[0];
    cap.innerHTML = `<b>${v.label}</b><span>${row[2]}</span>`;
  }

  function applyTourVibe(v) {
    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set("videoTourEyebrow", v.tourEyebrow);
    set("videoTourTitle", v.tourTitle);
    set("videoTourHint", `<i class="fas fa-film" style="color:${v.chaosOn ? "#facc15" : "#22d3ee"}"></i> ${v.tourHint}`);
    set("videoReactionsLabel", `<i class="fas ${v.chaosOn ? "fa-sparkles" : "fa-chart-line"}"></i> ${v.reactLabel}`);
    document.querySelectorAll(".video-branch-btn").forEach(b => {
      const k = b.dataset.branch;
      if (v.branchLabels[k]) b.textContent = v.branchLabels[k];
    });
    document.querySelectorAll("#videoCrewSelector .video-crew-btn").forEach(b => {
      const pair = v.crewLabels[b.dataset.crew];
      if (!pair) return;
      const bEl = b.querySelector("b");
      const sEl = b.querySelector("small");
      if (bEl) bEl.textContent = pair[0];
      if (sEl) sEl.textContent = pair[1];
    });
    document.querySelectorAll("#videoReactionBar .vr-btn").forEach(b => {
      const lbl = v.reactions[b.dataset.react];
      if (lbl) b.textContent = lbl;
    });
    const vid = document.getElementById("portfolioTourVideo");
    updateTourCaption(vid ? (vid.currentTime || 0) : 0);
  }

  function applyVibe(key, silent) {
    activeVibeKey = VIBES[key] ? key : "corp";
    const v = VIBES[activeVibeKey];
    try { localStorage.setItem("kiran_vibe", activeVibeKey); } catch {}
    document.querySelectorAll(".ck-vibe-btn").forEach(b => b.classList.toggle("active", b.dataset.vibe === activeVibeKey));
    const at = document.getElementById("aboutTitle");
    if (at) at.innerHTML = v.aboutTitle;
    const ct = document.getElementById("contactTitle");
    if (ct) ct.innerHTML = v.contactTitle;
    const tag = document.getElementById("heroTag");
    if (tag) tag.textContent = v.tag;

    // Strictly toggle playful overlays: HIDDEN in Corporate mode!
    const estop = document.getElementById("ckEstopBtn");
    const buddy = document.getElementById("ckBuddy");
    const brain = document.getElementById("ckBrainTabs");
    const ist = document.getElementById("ckIstPill");
    const luffyFab = document.getElementById("luffyBotFab");
    if (estop) estop.classList.toggle("ck-hidden", !v.chaosOn);
    if (buddy) buddy.classList.toggle("ck-hidden", !v.chaosOn);
    if (brain) brain.classList.toggle("ck-hidden", !v.chaosOn);
    if (luffyFab) luffyFab.classList.toggle("ck-hidden", !v.chaosOn);
    if (ist) ist.innerHTML = `<i></i><b>${getIstClock(!v.chaosOn)}</b>`;

    applyTourVibe(v);
    if (!silent) {
      showToast(
        v.chaosOn ? `Vibe -> ${v.label} Mode (Tour captions synced!)` : "Corporate Mode — Clean executive view restored",
        v.chaosOn ? "#a855f7" : "#22d3ee"
      );
    }
  }
  window.setPortfolioVibe = applyVibe;

  function buildTopBar() {
    if (document.getElementById("ckTopBar")) return;
    const bar = document.createElement("div");
    bar.id = "ckTopBar";
    bar.className = "ck-top-bar";
    bar.innerHTML = `
      <span class="ck-ist" id="ckIstPill"><i></i><b>${getIstClock(true)}</b></span>
      <span class="ck-vibes" role="group" aria-label="Portfolio Vibe Translator">
        ${Object.entries(VIBES).map(([k, v]) => `<button type="button" class="ck-vibe-btn" data-vibe="${k}">${v.label}</button>`).join("")}
      </span>
      <button type="button" class="ck-estop ck-hidden" id="ckEstopBtn">🛑 DO NOT PRESS</button>
      <a class="ck-fun-link" href="fun.html">Play Lab &rarr;</a>
    `;
    const hero = document.querySelector(".hero") || document.querySelector("main") || document.body.firstElementChild;
    const navEl = document.getElementById("nav");
    if (navEl && navEl.offsetHeight) bar.style.marginTop = navEl.offsetHeight + "px";
    if (hero && hero.parentNode) hero.parentNode.insertBefore(bar, hero);
    else document.body.prepend(bar);

    bar.querySelectorAll(".ck-vibe-btn").forEach(b => b.addEventListener("click", () => applyVibe(b.dataset.vibe, false)));

    let estopClicks = 0;
    document.getElementById("ckEstopBtn").addEventListener("click", () => {
      estopClicks++;
      const total = (parseInt(localStorage.getItem("kiran_estop_total") || "4217", 10) + 1);
      try { localStorage.setItem("kiran_estop_total", String(total)); } catch {}
      if (estopClicks === 1) showToast("Whoa! That's a 5 kV PLC interlock… seriously don't.", "#f59e0b");
      else if (estopClicks === 2) showToast("Last warning! One more click and no magic smoke guarantee.", "#ef4444");
      else {
        document.body.classList.add("ck-estop-flash");
        setTimeout(() => document.body.classList.remove("ck-estop-flash"), 920);
        fireConfetti(48);
        showToast(`INTERLOCK TRIPPED (jk!) · #${total.toLocaleString()} curious human!`, "#10b981");
        estopClicks = 0;
      }
    });

    setInterval(() => {
      const v = VIBES[activeVibeKey] || VIBES.corp;
      const pill = document.getElementById("ckIstPill");
      if (pill) pill.innerHTML = `<i></i><b>${getIstClock(!v.chaosOn)}</b>`;
    }, 30000);
  }

  function wireTourCaptionDock() {
    const stage = document.getElementById("videoTourStage");
    const vid = document.getElementById("portfolioTourVideo");
    if (!stage || !vid || document.getElementById("ckVideoVibeCap")) return;
    const dock = document.createElement("div");
    dock.id = "ckVideoVibeCap";
    dock.className = "ck-vibe-cap";
    stage.parentNode.insertBefore(dock, stage.nextSibling);
    vid.addEventListener("timeupdate", () => updateTourCaption(vid.currentTime || 0));
    vid.addEventListener("seeked", () => updateTourCaption(vid.currentTime || 0));
  }

  function buildCompactTabs() {
    // Collapse secondary strips (#blog, #skills, #openSourceStarters) into a crisp 3-tab panel
    const ids = [
      ["blog", "Technical Blog"],
      ["skills", "Skills & Proofs"],
      ["openSourceStarters", "Open-Source Starters"]
    ];
    const els = ids.map(([id]) => document.getElementById(id));
    if (els.some(e => !e) || document.getElementById("ckCompactTabs")) return;
    const bar = document.createElement("div");
    bar.id = "ckCompactTabs";
    bar.className = "ck-compact-tabs";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", "Secondary Portfolio Sections");
    bar.innerHTML = ids.map(([id, lbl], i) => `<button type="button" class="ck-ctab${i === 0 ? " active" : ""}" data-sec="${id}" role="tab" aria-selected="${i === 0}">${lbl}</button>`).join("");
    els[0].parentNode.insertBefore(bar, els[0]);

    function showSec(targetId) {
      els.forEach(e => e.classList.toggle("ck-sec-collapsed", e.id !== targetId));
      bar.querySelectorAll(".ck-ctab").forEach(b => {
        const on = b.dataset.sec === targetId;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
    }
    bar.querySelectorAll(".ck-ctab").forEach(b => b.addEventListener("click", () => showSec(b.dataset.sec)));
    // Activate matching tab if user arrives via hash (#skills / #openSourceStarters / #blog)
    const h = location.hash.replace("#", "");
    showSec(ids.some(([id]) => id === h) ? h : "skills");
    window.addEventListener("hashchange", () => {
      const nh = location.hash.replace("#", "");
      if (ids.some(([id]) => id === nh)) showSec(nh);
    });
  }

  function buildDeskBuddy() {
    if (document.getElementById("ckBuddy") || document.body.dataset.noBuddy === "1") return;
    const QUIPS = [
      "Drink water, nakama!",
      "Faster than Silk Board green light!",
      "Visit fun.html for all 16 toys!",
      "Did you check Modbus port 502?",
      "CTR benne dosa > Monday meetings",
      "No magic smoke escaped today. Yet."
    ];
    const el = document.createElement("div");
    el.id = "ckBuddy";
    el.className = "ck-buddy ck-hidden";
    el.innerHTML = `<div class="ck-buddy-say" id="ckBuddySay"></div><button type="button" class="ck-buddy-btn" id="ckBuddyBtn" aria-label="Scroll-reactive desk buddy">👒</button>`;
    document.body.appendChild(el);
    const btn = document.getElementById("ckBuddyBtn");
    const say = document.getElementById("ckBuddySay");
    let hideT = null, idleT = null, lastY = window.scrollY, lastT = Date.now(), qIdx = 0;

    const speak = (txt, ms) => { say.textContent = txt; say.classList.add("show"); clearTimeout(hideT); hideT = setTimeout(() => say.classList.remove("show"), ms || 2400); };
    const resetIdle = () => { btn.classList.remove("sleep"); clearTimeout(idleT); idleT = setTimeout(() => { if (!el.classList.contains("ck-hidden")) { btn.classList.add("sleep"); speak("Zzz… wake me up!", 2800); } }, 15000); };
    btn.addEventListener("click", () => { resetIdle(); speak(QUIPS[qIdx++ % QUIPS.length], 2800); });
    window.addEventListener("scroll", () => {
      if (el.classList.contains("ck-hidden")) return;
      resetIdle();
      const now = Date.now(), dt = Math.max(16, now - lastT), speed = Math.abs(window.scrollY - lastY) / dt;
      lastY = window.scrollY; lastT = now;
      if (speed > 2.6) { btn.classList.add("zoom"); speak("OI SLOW DOWN MY HAT!", 1500); clearTimeout(window.__ckZT); window.__ckZT = setTimeout(() => btn.classList.remove("zoom"), 550); }
    }, { passive: true });
    resetIdle();
  }

  function buildBrainTabs() {
    if (document.getElementById("ckBrainTabs")) return;
    const footer = document.querySelector("footer");
    if (!footer) return;
    const TABS = [
      ["Modbus PDF #14", "Still checking if register 30001 is 0-indexed or 1-indexed."],
      ["Why is this pin floating?", "Plot twist: it was never soldered."],
      ["CTR dosa timing", "Priority 0 interrupt above every sprint meeting."],
      ["One Piece ch. latest", "Purely for 'systems architecture inspiration'."],
      ["git push --force?", "Absolutely not. Unless nobody saw."],
      ["Silk Board ETA", "Estimated: heat death of the universe."]
    ];
    const box = document.createElement("div");
    box.id = "ckBrainTabs";
    box.className = "ck-brain ck-hidden";
    box.innerHTML = `<div class="ck-brain-hdr">// tabs probably open in Kiran's brain right now</div><div class="ck-brain-tabs">${TABS.map((t, i) => `<button type="button" class="ck-btab" data-i="${i}">${t[0]}</button>`).join("")}</div>`;
    footer.parentNode.insertBefore(box, footer);
    box.querySelectorAll(".ck-btab").forEach(b => b.addEventListener("click", () => showToast(`${TABS[+b.dataset.i][0]} → ${TABS[+b.dataset.i][1]}`, "#a855f7")));
  }

  function buildShowcaseTabs() {
    // Collapse #portfolioVideoTour and #recruiterStudio into a crisp 2-tab switcher
    const ids = [
      ["portfolioVideoTour", "Interactive Video Tour"],
      ["recruiterStudio", "Recruiter JD Match & Grill"]
    ];
    const els = ids.map(([id]) => document.getElementById(id));
    if (els.some(e => !e) || document.getElementById("ckShowcaseTabs")) return;
    const first = els[0].compareDocumentPosition(els[1]) & Node.DOCUMENT_POSITION_FOLLOWING ? els[0] : els[1];
    const bar = document.createElement("div");
    bar.id = "ckShowcaseTabs";
    bar.className = "ck-compact-tabs";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", "Portfolio Tour and Recruiter Studio");
    bar.innerHTML = ids.map(([id, lbl], i) => `<button type="button" class="ck-ctab${i === 0 ? " active" : ""}" data-show="${id}" role="tab" aria-selected="${i === 0}">${lbl}</button>`).join("");
    first.parentNode.insertBefore(bar, first);

    function showPanel(targetId) {
      els.forEach(e => e.classList.toggle("ck-sec-collapsed", e.id !== targetId));
      bar.querySelectorAll(".ck-ctab").forEach(b => {
        const on = b.dataset.show === targetId;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
    }
    bar.querySelectorAll(".ck-ctab").forEach(b => b.addEventListener("click", () => showPanel(b.dataset.show)));
    const q = new URLSearchParams(location.search);
    const h = location.hash.replace("#", "");
    const startRecruiter = q.get("fit") === "1" || h === "recruiterStudio" || h === "jdMatch";
    showPanel(startRecruiter ? "recruiterStudio" : "portfolioVideoTour");
    window.addEventListener("hashchange", () => {
      const nh = location.hash.replace("#", "");
      if (nh === "recruiterStudio" || nh === "jdMatch") showPanel("recruiterStudio");
      else if (nh === "portfolioVideoTour") showPanel("portfolioVideoTour");
    });
  }

  function boot() {
    injectStyles();
    if (!document.body.dataset.noChaosBar) buildTopBar();
    wireTourCaptionDock();
    buildCompactTabs();
    buildShowcaseTabs();
    buildDeskBuddy();
    buildBrainTabs();
    // Always boot strictly professional-first in Corporate mode unless visitor explicitly switched!
    const saved = localStorage.getItem("kiran_vibe");
    applyVibe(saved && VIBES[saved] ? saved : "corp", true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
