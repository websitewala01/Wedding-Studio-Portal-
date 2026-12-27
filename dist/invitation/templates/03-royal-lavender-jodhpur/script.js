/* ==========================================================================
   Template 03: Royal Lavender & Jodhpur Peacock — Interactive Engine
   Pure Vanilla JS: Corset Ribbon Unlace -> Silk Curtain Split -> Ganeshji
   Veil + Canvas Petals -> Veil Lift -> Jodhpur Hero -> Interactive Inner
   Ribbon Card -> Animated Embroidery Hoop Calendar (Jan -> Feb + Heart) ->
   Live Countdown & RSVP.
   ========================================================================== */
(function () {
  "use strict";

  const cfg = window.LAVENDER_JODHPUR_CONFIG;
  if (!cfg) return;

  const root = document.getElementById("lavender-jodhpur-root");
  const stage = document.getElementById("lj-opening-stage");
  const coverBtn = document.getElementById("lj-cover-trigger");
  const audioBtn = document.getElementById("lj-audio-btn");
  const replayBtn = document.getElementById("lj-replay-float");
  const petalsCanvas = document.getElementById("lj-petals-canvas");

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 1. Populate Content from Config ---------- */
  setText("lj-cover-hindi", `— ${cfg.auspiciousTop} —`);
  setText("lj-cover-names", `${cfg.brideFirst} & ${cfg.groomFirst}`);
  setText("lj-cover-date", cfg.shortDateCity);
  setText("lj-ganesh-mantra", cfg.mantra);
  setText("lj-hero-mantra", cfg.mantra);
  setText("lj-hero-names", `${cfg.brideFirst} & ${cfg.groomFirst}`);
  setText("lj-hero-date", cfg.shortDateCity);

  setText("lj-card-mantra", cfg.mantra);
  setText("lj-card-bride", cfg.brideFull);
  setText("lj-card-bride-p", cfg.brideParents);
  setText("lj-card-groom", cfg.groomFull);
  setText("lj-card-groom-p", cfg.groomParents);
  setText("lj-card-date", cfg.fullDateLabel);
  setText("lj-card-timings", cfg.ceremonyTimings);
  setText("lj-card-venue", `${cfg.venueName}, ${cfg.venueAddress}`);

  setText("lj-save-kicker", cfg.saveDateKicker);
  setText("lj-save-date-sub", cfg.fullDateLabel);
  setText("lj-celeb-range", cfg.celebrationsRange);
  setText("lj-venue-title", cfg.venueName);
  setText("lj-venue-addr", cfg.venueAddress);
  setText("lj-footer-names", `${cfg.brideFirst} & ${cfg.groomFirst}`);

  const mapFrame = document.getElementById("lj-map-frame");
  if (mapFrame) mapFrame.src = cfg.mapEmbedUrl;
  const mapLink = document.getElementById("lj-map-link");
  if (mapLink) mapLink.href = cfg.googleMapsUrl;

  const eventsEl = document.getElementById("lj-events-grid");
  if (eventsEl) {
    eventsEl.innerHTML = cfg.celebrations
      .map(
        (ev) => `
      <article class="lj-event-card">
        <h3 class="lj-event-name">${escapeHtml(ev.name)}</h3>
        <p class="lj-event-date">${escapeHtml(ev.date)}</p>
        <p class="lj-event-venue">${escapeHtml(ev.venue)}</p>
        <span class="lj-event-attire">Attire: ${escapeHtml(ev.attire)}</span>
      </article>`
      )
      .join("");
  }

  /* ---------- 2. Soft Indian Santoor-Inspired Wedding Music (Web Audio API) ---------- */
  let audioCtx = null;
  let customAudio = null;
  let isPlaying = false;
  let melodyTimer = null;
  let nIdx = 0;

  // Raga Bhupali / Yaman warm festive pentatonic notes
  const ragaFreqs = [
    261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0,
    329.63, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0
  ];

  function playSantoorPluck(freq) {
    if (!audioCtx || !isPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc2.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2.003, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    const g2 = audioCtx.createGain();
    g2.gain.setValueAtTime(0.018, now);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.65);
    osc2.stop(now + 1.65);
  }

  function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    renderAudioIcon();

    if (cfg.customAudioUrl) {
      if (!customAudio) {
        customAudio = new Audio(cfg.customAudioUrl);
        customAudio.loop = true;
        customAudio.volume = 0.45;
      }
      customAudio.play().catch(() => {});
      return;
    }

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();

    playSantoorPluck(ragaFreqs[nIdx % ragaFreqs.length]);
    nIdx++;
    melodyTimer = window.setInterval(() => {
      if (!isPlaying) return;
      playSantoorPluck(ragaFreqs[nIdx % ragaFreqs.length]);
      nIdx++;
    }, 680);
  }

  function stopMusic() {
    isPlaying = false;
    renderAudioIcon();
    if (customAudio) customAudio.pause();
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
  }

  function renderAudioIcon() {
    if (!audioBtn) return;
    audioBtn.setAttribute("aria-pressed", String(isPlaying));
    audioBtn.innerHTML = isPlaying
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><line x1="3" y1="3" x2="21" y2="21"/></svg>';
  }

  if (audioBtn) {
    renderAudioIcon();
    audioBtn.addEventListener("click", () => {
      if (isPlaying) stopMusic();
      else startMusic();
    });
  }

  /* ---------- 3. Canvas Floating Rose Petals on Ganeshji Veil ---------- */
  let petalsAnimId = null;

  function startPetals() {
    if (!petalsCanvas) return;
    const ctx = petalsCanvas.getContext("2d");
    const resize = () => {
      petalsCanvas.width = window.innerWidth;
      petalsCanvas.height = window.innerHeight;
    };
    resize();

    const colors = ["#d98aa8", "#e8b4c8", "#c96f91", "#f4d0dc", "#b5698b"];
    const petals = Array.from({ length: 28 }, () => ({
      x: Math.random() * petalsCanvas.width,
      y: Math.random() * -petalsCanvas.height,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 1.1 + Math.random() * 1.4,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.04,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    function draw() {
      ctx.clearRect(0, 0, petalsCanvas.width, petalsCanvas.height);
      petals.forEach((p) => {
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.45;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > petalsCanvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * petalsCanvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      petalsAnimId = requestAnimationFrame(draw);
    }
    if (petalsAnimId) cancelAnimationFrame(petalsAnimId);
    draw();
  }

  function stopPetals() {
    if (petalsAnimId) {
      cancelAnimationFrame(petalsAnimId);
      petalsAnimId = null;
    }
  }

  /* ---------- 4. Multi-Stage Opening: Ribbon Unlace -> Curtains -> Ganeshji -> Veil Lift ---------- */
  let hasOpened = false;
  let timers = [];

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function runOpeningSequence() {
    if (hasOpened) return;
    hasOpened = true;
    startMusic();
    startPetals();

    stage.classList.add("is-unlacing");

    timers.push(
      window.setTimeout(() => {
        stage.classList.add("is-curtains-open");
      }, 280)
    );

    timers.push(
      window.setTimeout(() => {
        stage.classList.add("is-veil-lifted");
      }, 1450)
    );

    timers.push(
      window.setTimeout(() => {
        stage.classList.add("is-done");
        if (root) root.classList.remove("is-locked");
        stopPetals();
      }, 2050)
    );
  }

  if (coverBtn) coverBtn.addEventListener("click", runOpeningSequence);

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      clearTimers();
      stopPetals();
      window.scrollTo({ top: 0, behavior: "smooth" });
      hasOpened = false;
      stage.classList.remove("is-done", "is-veil-lifted", "is-curtains-open", "is-unlacing");
      if (root) root.classList.add("is-locked");
    });
  }

  /* ---------- 5. "Our Invitation" Interactive Inner Ribbon Doors ---------- */
  const cardStage = document.getElementById("lj-card-stage");
  const innerDoorsBtn = document.getElementById("lj-inner-doors");
  if (cardStage && innerDoorsBtn) {
    innerDoorsBtn.addEventListener("click", () => {
      cardStage.classList.add("is-card-open");
    });
  }

  /* ---------- 6. Animated Embroidery Hoop Calendar (January -> February + Heart on 21) ---------- */
  const hoopStage = document.getElementById("lj-hoop-stage");
  const calMonthEl = document.getElementById("lj-cal-month");
  const calGridEl = document.getElementById("lj-cal-grid");

  function renderCalendar(monthName, startOffsetMon, totalDays, highlightDay) {
    if (!calMonthEl || !calGridEl) return;
    calMonthEl.textContent = monthName;
    const dows = ["M", "T", "W", "T", "F", "S", "S"];
    let html = dows.map((d) => `<span class="lj-cal-dow">${d}</span>`).join("");
    for (let i = 0; i < startOffsetMon; i++) {
      html += `<span class="lj-cal-day"></span>`;
    }
    for (let d = 1; d <= totalDays; d++) {
      if (d === highlightDay) {
        html += `<span class="lj-cal-day is-target">${d}<svg class="lj-heart-mark" viewBox="0 0 40 36" fill="none" aria-hidden="true"><path class="lj-heart-path" d="M20 31 C11 24, 4 18, 4 11 C4 6, 8 3, 13 3 C16 3, 18.5 5, 20 7.5 C21.5 5, 24 3, 27 3 C32 3, 36 6, 36 11 C36 18, 29 24, 20 31 Z" stroke="#6d2e5c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
      } else {
        html += `<span class="lj-cal-day">${d}</span>`;
      }
    }
    calGridEl.innerHTML = html;
  }

  // Initial state: January 2027 (starts Friday -> offset 4 from Monday)
  renderCalendar("January 2027", 4, 31, null);

  let calendarAnimated = false;
  function animateHoopCalendar() {
    if (calendarAnimated) return;
    calendarAnimated = true;
    window.setTimeout(() => {
      // February 2027 starts Monday -> offset 0, 28 days, heart on 21
      renderCalendar("February 2027", 0, 28, cfg.weddingDayNum);
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          if (hoopStage) hoopStage.classList.add("is-hearted");
        }, 120);
      });
    }, 950);
  }

  /* ---------- 7. Scroll Reveal Observer ---------- */
  const reveals = document.querySelectorAll(".lj-reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            if (en.target.id === "lj-save-section") animateHoopCalendar();
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
    animateHoopCalendar();
  }

  /* ---------- 8. Live Countdown ---------- */
  const targetMs = new Date(cfg.weddingIsoStart).getTime();

  function tickCountdown() {
    const diff = Math.max(0, targetMs - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    setText("lj-cd-d", String(d).padStart(2, "0"));
    setText("lj-cd-h", String(h).padStart(2, "0"));
    setText("lj-cd-m", String(m).padStart(2, "0"));
    setText("lj-cd-s", String(s).padStart(2, "0"));
  }

  tickCountdown();
  window.setInterval(tickCountdown, 1000);

  /* ---------- 9. RSVP Form ---------- */
  const rsvpForm = document.getElementById("lj-rsvp-form");
  const rsvpStatus = document.getElementById("lj-rsvp-status");

  if (rsvpForm && rsvpStatus) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("lj-rsvp-name").value || "").trim();
      const attending = document.getElementById("lj-rsvp-attending").value;
      const guests = document.getElementById("lj-rsvp-guests").value || "2";
      if (!name || !attending) return;

      rsvpStatus.textContent = `Thank you, ${name}! Your RSVP (${attending}, Guests: ${guests}) is confirmed with warm blessings.`;
      rsvpStatus.classList.add("is-shown");

      if (cfg.whatsappNumber) {
        const msg = encodeURIComponent(
          `RSVP for ${cfg.brideFirst} & ${cfg.groomFirst}'s Wedding:\nName: ${name}\nAttendance: ${attending}\nGuests: ${guests}`
        );
        const a = document.createElement("a");
        a.href = `https://wa.me/${cfg.whatsappNumber}?text=${msg}`;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = " Send on WhatsApp →";
        a.style.cssText = "color: inherit; font-weight: 700; text-decoration: underline; margin-left: 6px;";
        rsvpStatus.appendChild(a);
      }
      rsvpForm.reset();
    });
  }
})();


/* ---------- Hybrid 3D Video Opening Engine (Lazy-Load + Automatic CSS Fallback) ---------- */
(function () {
  "use strict";
  function initHybridVideoOpening(opts) {
    const cfg = window[opts.configGlobal];
    const stage = document.getElementById(opts.stageId);
    const trigger = document.getElementById(opts.triggerId);
    const root = document.getElementById(opts.rootId);
    const replayBtn = document.getElementById(opts.replayId);
    if (!cfg || !stage || !trigger) return;

    const videoUrl = (cfg.openingVideoUrl || "").trim();
    if (!videoUrl) return; // Keep seamless CSS 3D opening when no MP4 is configured

    const vid = document.createElement("video");
    vid.className = "rws-hybrid-opening-video";
    vid.src = videoUrl;
    if (cfg.openingVideoPoster) vid.poster = cfg.openingVideoPoster;
    vid.muted = true;
    vid.playsInline = true;
    vid.setAttribute("playsinline", "");
    vid.setAttribute("muted", "");
    vid.preload = "metadata";
    vid.style.cssText =
      "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:100%;width:auto;max-width:100%;aspect-ratio:9/16;object-fit:cover;z-index:20;background:#000;opacity:1;transition:opacity 0.55s ease;pointer-events:none;";

    let videoFailed = false;
    vid.addEventListener("error", () => {
      videoFailed = true;
      vid.remove();
    });

    const host = stage.querySelector(".lj-stage-frame") || stage;
    host.appendChild(vid);

    let playing = false;
    let safetyTimer = null;

    function finishVideoOpening() {
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      vid.style.opacity = "0";
      stage.classList.add("is-done");
      const hero = document.getElementById(opts.heroId);
      if (hero) hero.classList.add("is-revealed");
      if (root) root.classList.remove("is-locked");
      window.setTimeout(() => {
        vid.style.display = "none";
      }, 600);
    }

    vid.addEventListener("ended", finishVideoOpening);

    trigger.addEventListener(
      "click",
      (e) => {
        if (videoFailed || !cfg.openingVideoUrl) return;
        if (playing) return;
        playing = true;
        // Stop CSS door/curtain handlers from running simultaneously
        e.stopImmediatePropagation();
        vid.style.display = "block";
        vid.style.opacity = "1";
        vid.currentTime = 0;
        const p = vid.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            videoFailed = true;
            vid.remove();
            playing = false;
            trigger.click();
          });
        }
        // Trigger audio button if not already playing
        const audioBtn = document.getElementById(opts.audioId);
        if (audioBtn && audioBtn.getAttribute("aria-pressed") !== "true") {
          audioBtn.click();
        }
        safetyTimer = window.setTimeout(finishVideoOpening, 8000);
      },
      true
    );

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (videoFailed) return;
        playing = false;
        vid.pause();
        vid.currentTime = 0;
        vid.style.display = "block";
        vid.style.opacity = "1";
      });
    }
  }

  window.RWS_INIT_HYBRID_VIDEO_OPENING = initHybridVideoOpening;
})();

window.RWS_INIT_HYBRID_VIDEO_OPENING({"configGlobal": "LAVENDER_JODHPUR_CONFIG", "stageId": "lj-opening-stage", "triggerId": "lj-cover-trigger", "rootId": "lavender-jodhpur-root", "heroId": "", "audioId": "lj-audio-btn", "replayId": "lj-replay-float"});
