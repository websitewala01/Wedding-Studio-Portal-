/* ==========================================================================
   Template 01: Botanical Sage & Royal Fountain — Interactive Engine
   Pure Vanilla JS: Split-door + Curtain reveal, Web Audio wedding melody,
   HTML5 Canvas glitter scratch-to-reveal heart + confetti, Carousel,
   Live Countdown, .ics Save-the-Date, and RSVP handler.
   ========================================================================== */
(function () {
  "use strict";

  const cfg = window.BOTANICAL_SAGE_CONFIG;
  if (!cfg) return;

  const root = document.getElementById("botanical-sage-root");
  const openingStage = document.getElementById("bs-opening-stage");
  const doorBtn = document.getElementById("bs-door-trigger");
  const heroSection = document.getElementById("bs-hero");
  const audioBtn = document.getElementById("bs-audio-btn");
  const replayBtn = document.getElementById("bs-replay-btn");

  /* ---------- 1. Populate Content from Config ---------- */
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText("bs-kicker", cfg.tagline);
  setText("bs-groom-name", cfg.groom.name);
  setText("bs-groom-parents", cfg.groom.parents);
  setText("bs-groom-cred", cfg.groom.credentials);
  setText("bs-groom-prof", cfg.groom.profession);
  setText("bs-bride-name", cfg.bride.name);
  setText("bs-bride-parents", cfg.bride.parents);
  setText("bs-bride-cred", cfg.bride.credentials);
  setText("bs-bride-prof", cfg.bride.profession);
  setText("bs-welcome-text", cfg.welcomeMessage);
  setText("bs-reveal-date", cfg.weddingDate.displayDate);
  setText("bs-reveal-day", `${cfg.weddingDate.dayOfWeek} • ${cfg.weddingDate.time}`);
  setText("bs-venue-name", cfg.venue.name);
  setText("bs-venue-addr", cfg.venue.address);
  setText("bs-dress-women", cfg.dressCode.women);
  setText("bs-dress-men", cfg.dressCode.men);
  setText("bs-transport-text", cfg.transportation);
  setText("bs-accom-text", cfg.accommodation);
  setText("bs-gifts-text", cfg.gifts);
  setText("bs-footer-monogram", `${cfg.groom.name} & ${cfg.bride.name}`);

  const mapFrame = document.getElementById("bs-map-frame");
  if (mapFrame) mapFrame.src = cfg.venue.mapEmbedUrl;
  const mapLink = document.getElementById("bs-map-link");
  if (mapLink) mapLink.href = cfg.venue.googleMapsUrl;

  // Timeline
  const timelineEl = document.getElementById("bs-timeline-list");
  if (timelineEl) {
    timelineEl.innerHTML = cfg.timeline
      .map(
        (item) => `
      <div class="bs-timeline-item">
        <h3 class="bs-timeline-title">${escapeHtml(item.title)}</h3>
        <p class="bs-timeline-time">${escapeHtml(item.datetime)}</p>
        <p class="bs-timeline-note">${escapeHtml(item.note)}</p>
      </div>`
      )
      .join("");
  }

  // Pre-wedding events
  const preEl = document.getElementById("bs-prewedding-list");
  if (preEl) {
    preEl.innerHTML = cfg.preWeddingEvents
      .map(
        (ev) => `
      <div class="bs-subblock">
        <h3 class="bs-subblock-title">${escapeHtml(ev.title)}</h3>
        <p class="bs-subblock-text">${escapeHtml(ev.datetime)}<br>${escapeHtml(ev.location)}</p>
      </div>`
      )
      .join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 2. Soft Ambient Wedding Music (Web Audio API + Optional URL) ---------- */
  let audioCtx = null;
  let customAudio = null;
  let isPlaying = false;
  let melodyTimer = null;
  let noteIdx = 0;

  // Gentle romantic harp/piano pentatonic progression (C major / A minor warm wedding feel)
  const melodyFreqs = [
    261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66,
    220.0, 261.63, 329.63, 440.0, 392.0, 329.63, 293.66, 329.63
  ];

  function playSoftNote(freq) {
    if (!audioCtx || !isPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc2.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

    const osc2Gain = audioCtx.createGain();
    osc2Gain.gain.setValueAtTime(0.015, now);

    osc.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.9);
    osc2.stop(now + 1.9);
  }

  function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    updateAudioIcon();

    if (cfg.customAudioUrl) {
      if (!customAudio) {
        customAudio = new Audio(cfg.customAudioUrl);
        customAudio.loop = true;
        customAudio.volume = 0.45;
      }
      customAudio.play().catch(() => {});
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    playSoftNote(melodyFreqs[noteIdx % melodyFreqs.length]);
    noteIdx++;
    melodyTimer = window.setInterval(() => {
      if (!isPlaying) return;
      playSoftNote(melodyFreqs[noteIdx % melodyFreqs.length]);
      noteIdx++;
    }, 820);
  }

  function stopMusic() {
    isPlaying = false;
    updateAudioIcon();
    if (customAudio) customAudio.pause();
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
  }

  function updateAudioIcon() {
    if (!audioBtn) return;
    audioBtn.setAttribute("aria-pressed", String(isPlaying));
    audioBtn.setAttribute("aria-label", isPlaying ? "Mute wedding music" : "Play wedding music");
    audioBtn.innerHTML = isPlaying
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  }

  if (audioBtn) {
    updateAudioIcon();
    audioBtn.addEventListener("click", () => {
      if (isPlaying) stopMusic();
      else startMusic();
    });
  }

  /* ---------- 3. Opening Sequence: Green Doors -> Silk Curtains -> Hero ---------- */
  let hasOpened = false;

  function triggerOpening() {
    if (hasOpened) return;
    hasOpened = true;
    startMusic();

    openingStage.classList.add("is-doors-open");

    window.setTimeout(() => {
      openingStage.classList.add("is-curtains-open");
      if (heroSection) heroSection.classList.add("is-revealed");
    }, 520);

    window.setTimeout(() => {
      openingStage.classList.add("is-done");
      if (root) root.classList.remove("is-locked");
    }, 1750);
  }

  if (doorBtn) {
    doorBtn.addEventListener("click", triggerOpening);
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      hasOpened = false;
      openingStage.classList.remove("is-done", "is-curtains-open", "is-doors-open");
      if (heroSection) heroSection.classList.remove("is-revealed");
      if (root) root.classList.add("is-locked");
    });
  }

  /* ---------- 4. Scroll Reveal Observer ---------- */
  const revealEls = document.querySelectorAll(".bs-reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- 5. Interactive "Scratch to Reveal" Glitter Heart + Confetti ---------- */
  const scratchCanvas = document.getElementById("bs-scratch-canvas");
  const scratchTitle = document.getElementById("bs-scratch-title");
  const scratchCaption = document.getElementById("bs-scratch-caption");
  const revealFallback = document.getElementById("bs-reveal-fallback");
  const confettiCanvas = document.getElementById("bs-confetti-canvas");

  if (scratchCanvas) {
    const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
    const W = 264;
    const H = 244;
    scratchCanvas.width = W;
    scratchCanvas.height = H;

    let isDrawing = false;
    let isRevealed = false;
    let totalHeartPixels = 0;

    function traceHeartPath(c) {
      c.beginPath();
      const topCurveHeight = H * 0.29;
      c.moveTo(W / 2, H * 0.25);
      c.bezierCurveTo(W / 2, H * 0.15, W * 0.34, H * 0.04, W * 0.2, H * 0.08);
      c.bezierCurveTo(W * 0.02, H * 0.14, W * 0.02, H * 0.44, W * 0.18, H * 0.62);
      c.bezierCurveTo(W * 0.32, H * 0.77, W * 0.46, H * 0.87, W / 2, H * 0.94);
      c.bezierCurveTo(W * 0.54, H * 0.87, W * 0.68, H * 0.77, W * 0.82, H * 0.62);
      c.bezierCurveTo(W * 0.98, H * 0.44, W * 0.98, H * 0.14, W * 0.8, H * 0.08);
      c.bezierCurveTo(W * 0.66, H * 0.04, W / 2, H * 0.15, W / 2, topCurveHeight - 10);
      c.closePath();
    }

    function drawGlitterHeart() {
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      traceHeartPath(ctx);
      ctx.clip();

      // Sage metallic foil gradient
      const grad = ctx.createRadialGradient(W * 0.48, H * 0.38, 12, W * 0.5, H * 0.5, W * 0.62);
      grad.addColorStop(0, "#b8c7ad");
      grad.addColorStop(0.45, "#748b6b");
      grad.addColorStop(0.85, "#465c43");
      grad.addColorStop(1, "#334531");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Fine glitter sparkles
      const colors = ["rgba(255,255,255,0.75)", "rgba(235,214,160,0.7)", "rgba(205,222,196,0.65)", "rgba(42,58,40,0.35)"];
      for (let i = 0; i < 950; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const r = Math.random() * 1.45 + 0.35;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Count opaque pixels inside heart for accurate scratch percentage
      const imgData = ctx.getImageData(0, 0, W, H).data;
      let count = 0;
      for (let i = 3; i < imgData.length; i += 16) {
        if (imgData[i] > 128) count++;
      }
      totalHeartPixels = Math.max(1, count);
    }

    drawGlitterHeart();

    function getPos(e) {
      const rect = scratchCanvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H
      };
    }

    function scratchAt(pos) {
      if (isRevealed) return;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      const brush = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, 24);
      brush.addColorStop(0, "rgba(0,0,0,1)");
      brush.addColorStop(1, "rgba(0,0,0,0.25)");
      ctx.fillStyle = brush;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function checkRevealProgress() {
      if (isRevealed) return;
      const imgData = ctx.getImageData(0, 0, W, H).data;
      let remaining = 0;
      for (let i = 3; i < imgData.length; i += 16) {
        if (imgData[i] > 128) remaining++;
      }
      const scratchedRatio = 1 - remaining / totalHeartPixels;
      if (scratchedRatio >= 0.42) {
        completeReveal();
      }
    }

    function completeReveal() {
      if (isRevealed) return;
      isRevealed = true;
      scratchCanvas.classList.add("is-revealed");
      if (scratchTitle) scratchTitle.textContent = "Our forever begins";
      if (scratchCaption) scratchCaption.textContent = "We can't wait to celebrate with you";
      if (revealFallback) revealFallback.style.display = "none";
      launchConfetti();
    }

    scratchCanvas.addEventListener("pointerdown", (e) => {
      isDrawing = true;
      scratchCanvas.setPointerCapture(e.pointerId);
      scratchAt(getPos(e));
    });

    scratchCanvas.addEventListener("pointermove", (e) => {
      if (!isDrawing || isRevealed) return;
      scratchAt(getPos(e));
    });

    const endStroke = () => {
      if (!isDrawing) return;
      isDrawing = false;
      checkRevealProgress();
    };

    scratchCanvas.addEventListener("pointerup", endStroke);
    scratchCanvas.addEventListener("pointercancel", endStroke);

    if (revealFallback) {
      revealFallback.addEventListener("click", completeReveal);
    }
  }

  function launchConfetti() {
    if (!confettiCanvas) return;
    const c = confettiCanvas.getContext("2d");
    const rect = confettiCanvas.parentElement.getBoundingClientRect();
    confettiCanvas.width = rect.width;
    confettiCanvas.height = rect.height;

    const palette = ["#b89454", "#d9c296", "#3d523d", "#8fa384", "#e8d5b7"];
    const particles = Array.from({ length: 65 }, () => ({
      x: rect.width * (0.2 + Math.random() * 0.6),
      y: rect.height * 0.35 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 5.2,
      vy: -Math.random() * 5.5 - 1.5,
      size: Math.random() * 5 + 3,
      color: palette[Math.floor(Math.random() * palette.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      alpha: 1
    }));

    let frame = 0;
    function step() {
      c.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.rot += p.vrot;
        if (frame > 48) p.alpha = Math.max(0, p.alpha - 0.025);
        if (p.alpha > 0.02) {
          alive = true;
          c.save();
          c.globalAlpha = p.alpha;
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.fillStyle = p.color;
          c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          c.restore();
        }
      });
      frame++;
      if (alive && frame < 140) {
        requestAnimationFrame(step);
      } else {
        c.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  /* ---------- 6. Save the Date (.ics Calendar Download) ---------- */
  const saveDateBtn = document.getElementById("bs-save-date-btn");
  if (saveDateBtn) {
    saveDateBtn.addEventListener("click", () => {
      const formatIcs = (iso) =>
        new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Royal Wedding Studio//Botanical Sage Invite//EN",
        "BEGIN:VEVENT",
        `DTSTART:${formatIcs(cfg.weddingDate.isoStart)}`,
        `DTEND:${formatIcs(cfg.weddingDate.isoEnd)}`,
        `SUMMARY:${cfg.weddingDate.calendarTitle}`,
        `LOCATION:${cfg.weddingDate.calendarLocation}`,
        `DESCRIPTION:${cfg.welcomeMessage}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cfg.groom.name}-${cfg.bride.name}-Wedding.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  /* ---------- 7. Couple Photo Carousel ---------- */
  const track = document.getElementById("bs-gallery-track");
  const dotsWrap = document.getElementById("bs-gallery-dots");
  const prevBtn = document.getElementById("bs-gallery-prev");
  const nextBtn = document.getElementById("bs-gallery-next");

  if (track && dotsWrap && cfg.gallery.length) {
    let currentSlide = 0;

    track.innerHTML = cfg.gallery
      .map(
        (img) =>
          `<img class="bs-gallery-slide" src="${img.src}" alt="${escapeHtml(img.alt)}" loading="lazy">`
      )
      .join("");

    dotsWrap.innerHTML = cfg.gallery
      .map(
        (_, i) =>
          `<button type="button" class="bs-gallery-dot${i === 0 ? " is-active" : ""}" aria-label="Slide ${i + 1}" data-idx="${i}"></button>`
      )
      .join("");

    const dots = Array.from(dotsWrap.querySelectorAll(".bs-gallery-dot"));

    function goToSlide(idx) {
      currentSlide = (idx + cfg.gallery.length) % cfg.gallery.length;
      track.style.transform = `translate3d(-${currentSlide * 100}%, 0, 0)`;
      dots.forEach((d, i) => d.classList.toggle("is-active", i === currentSlide));
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(currentSlide + 1));
    dots.forEach((d) =>
      d.addEventListener("click", () => goToSlide(Number(d.dataset.idx)))
    );

    // Touch swipe support
    let touchStartX = 0;
    track.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    track.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
    }, { passive: true });
  }

  /* ---------- 8. Live Countdown Timer ---------- */
  const targetMs = new Date(cfg.weddingDate.isoStart).getTime();

  function updateCountdown() {
    const diff = Math.max(0, targetMs - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    setText("bs-cd-days", String(days).padStart(2, "0"));
    setText("bs-cd-hours", String(hours).padStart(2, "0"));
    setText("bs-cd-mins", String(mins).padStart(2, "0"));
    setText("bs-cd-secs", String(secs).padStart(2, "0"));
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ---------- 9. Interactive RSVP Form ---------- */
  const rsvpForm = document.getElementById("bs-rsvp-form");
  const rsvpStatus = document.getElementById("bs-rsvp-status");

  if (rsvpForm && rsvpStatus) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("bs-rsvp-name").value || "").trim();
      const attending = document.getElementById("bs-rsvp-attending").value;
      const msg = (document.getElementById("bs-rsvp-msg").value || "").trim();

      if (!name || !attending) return;

      rsvpStatus.textContent = `Thank you, ${name}! Your RSVP (${attending}) has been recorded with love.`;
      rsvpStatus.classList.add("is-shown");

      // Optional WhatsApp handoff link inside confirmation
      if (cfg.whatsappNumber) {
        const waText = encodeURIComponent(
          `Hello! RSVP for ${cfg.groom.name} & ${cfg.bride.name}'s Wedding:\nName: ${name}\nAttendance: ${attending}${msg ? `\nMessage: ${msg}` : ""}`
        );
        const waLink = document.createElement("a");
        waLink.href = `https://wa.me/${cfg.whatsappNumber}?text=${waText}`;
        waLink.target = "_blank";
        waLink.rel = "noopener noreferrer";
        waLink.textContent = " Send on WhatsApp →";
        waLink.style.cssText = "color: inherit; font-weight: 700; text-decoration: underline; margin-left: 6px;";
        rsvpStatus.appendChild(waLink);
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

window.RWS_INIT_HYBRID_VIDEO_OPENING({"configGlobal": "BOTANICAL_SAGE_CONFIG", "stageId": "bs-opening-stage", "triggerId": "bs-door-trigger", "rootId": "botanical-sage-root", "heroId": "bs-hero", "audioId": "bs-audio-btn", "replayId": "bs-replay-btn"});
