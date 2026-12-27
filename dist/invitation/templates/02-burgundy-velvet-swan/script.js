/* ==========================================================================
   Template 02: Burgundy Velvet & Royal Swan — Interactive Engine
   Pure Vanilla JS: Embossed Envelope + Golden Light Burst, Romantic String
   Web Audio melody, Scroll-Tracked Burgundy Rose Timeline, Live Countdown,
   and Wax Seal RSVP Modal.
   ========================================================================== */
(function () {
  "use strict";

  const cfg = window.BURGUNDY_SWAN_CONFIG;
  if (!cfg) return;

  const root = document.getElementById("burgundy-swan-root");
  const envStage = document.getElementById("bw-envelope-stage");
  const hero = document.getElementById("bw-hero");
  const audioBtn = document.getElementById("bw-audio-btn");
  const replayBtn = document.getElementById("bw-replay-btn");

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  /* ---------- 1. Populate Content from Config ---------- */
  setText("bw-seal-initials", cfg.monogram);
  setText("bw-wedding-day", cfg.weddingDayLabel);
  setText("bw-short-date", cfg.shortDate);
  setText("bw-hero-groom", cfg.groomName);
  setText("bw-hero-bride", cfg.brideName);
  setText("bw-welcome-couple", `${cfg.groomName} & ${cfg.brideName}`);
  setText("bw-welcome-copy", cfg.inviteLine);
  setText("bw-loc-name", cfg.location.venueName);
  setText("bw-loc-dt", cfg.location.dateTimeLine);
  setText("bw-loc-addr", cfg.location.address);
  setText("bw-dress-note", cfg.dressCodeNote);
  setText("bw-rsvp-sub", cfg.rsvpSubtitle);
  setText("bw-closing-msg", cfg.closingNote);
  setText("bw-closing-names", `${cfg.groomName} & ${cfg.brideName}`);

  const mapFrame = document.getElementById("bw-map-iframe");
  if (mapFrame) mapFrame.src = cfg.location.mapEmbedUrl;
  const mapBtn = document.getElementById("bw-map-btn");
  if (mapBtn) mapBtn.href = cfg.location.googleMapsUrl;

  // Populate Schedule rows
  const schedList = document.getElementById("bw-schedule-rows");
  if (schedList) {
    schedList.innerHTML = cfg.schedule
      .map(
        (item) => `
      <div class="bw-sched-row">
        <div class="bw-sched-time">${escapeHtml(item.time)}</div>
        <div class="bw-sched-dot-col"><span class="bw-sched-dot"></span></div>
        <div class="bw-sched-title">${escapeHtml(item.title)}</div>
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

  /* ---------- 2. Romantic Violin-Harp Ambient Music (Web Audio API) ---------- */
  let audioCtx = null;
  let customAudio = null;
  let isPlaying = false;
  let musicTimer = null;
  let stepIdx = 0;

  // Lush waltz-like romantic chord/melody frequencies (D major / B minor)
  const notes = [
    293.66, 369.99, 440.0, 587.33, 554.37, 440.0, 369.99, 329.63,
    246.94, 293.66, 369.99, 493.88, 440.0, 369.99, 329.63, 293.66
  ];

  function playWarmStringNote(freq) {
    if (!audioCtx || !isPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const oscHarm = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    oscHarm.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    oscHarm.frequency.setValueAtTime(freq * 1.5, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1100, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    const harmGain = audioCtx.createGain();
    harmGain.gain.setValueAtTime(0.018, now);

    osc.connect(filter);
    oscHarm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + 2.15);
    oscHarm.stop(now + 2.15);
  }

  function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    renderAudioBtn();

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

    playWarmStringNote(notes[stepIdx % notes.length]);
    stepIdx++;
    musicTimer = window.setInterval(() => {
      if (!isPlaying) return;
      playWarmStringNote(notes[stepIdx % notes.length]);
      stepIdx++;
    }, 900);
  }

  function stopMusic() {
    isPlaying = false;
    renderAudioBtn();
    if (customAudio) customAudio.pause();
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function renderAudioBtn() {
    if (!audioBtn) return;
    audioBtn.setAttribute("aria-pressed", String(isPlaying));
    audioBtn.innerHTML = isPlaying
      ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7,5 20,12 7,19"/></svg>';
  }

  if (audioBtn) {
    renderAudioBtn();
    audioBtn.addEventListener("click", () => {
      if (isPlaying) stopMusic();
      else startMusic();
    });
  }

  /* ---------- 3. Envelope Open + Golden Light Burst ---------- */
  let opened = false;

  function openEnvelope() {
    if (opened) return;
    opened = true;
    startMusic();
    envStage.classList.add("is-opening");

    window.setTimeout(() => {
      if (hero) hero.classList.add("is-revealed");
    }, 1050);

    window.setTimeout(() => {
      envStage.classList.add("is-done");
      if (root) root.classList.remove("is-locked");
    }, 1500);
  }

  if (envStage) {
    envStage.addEventListener("click", openEnvelope);
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      opened = false;
      envStage.classList.remove("is-done", "is-opening");
      if (hero) hero.classList.remove("is-revealed");
      if (root) root.classList.add("is-locked");
    });
  }

  /* ---------- 4. Scroll Reveal Observer ---------- */
  const reveals = document.querySelectorAll(".bw-reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- 5. Live Countdown Timer ---------- */
  const targetMs = new Date(cfg.weddingIsoStart).getTime();

  function tickCountdown() {
    const diff = Math.max(0, targetMs - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    setText("bw-cd-d", String(d).padStart(2, "0"));
    setText("bw-cd-h", String(h).padStart(2, "0"));
    setText("bw-cd-m", String(m).padStart(2, "0"));
    setText("bw-cd-s", String(s).padStart(2, "0"));
  }

  tickCountdown();
  window.setInterval(tickCountdown, 1000);

  /* ---------- 6. Scroll-Tracked Burgundy Rose Along Timeline ---------- */
  const timelineWrap = document.getElementById("bw-timeline-wrap");
  const scrollRose = document.getElementById("bw-scroll-rose");

  if (timelineWrap && scrollRose) {
    let ticking = false;
    function updateRosePosition() {
      ticking = false;
      const rect = timelineWrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const startY = vh * 0.65;
      const progress = Math.min(1, Math.max(0, (startY - rect.top) / Math.max(1, rect.height)));
      const maxTravel = Math.max(0, rect.height - 56);
      const y = progress * maxTravel;
      const rot = progress * 45 - 15;
      scrollRose.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateRosePosition);
        }
      },
      { passive: true }
    );
    updateRosePosition();
  }

  /* ---------- 7. Wax Seal RSVP Modal ---------- */
  const openRsvpBtn = document.getElementById("bw-wax-rsvp-btn");
  const modalBackdrop = document.getElementById("bw-rsvp-modal");
  const closeRsvpBtn = document.getElementById("bw-modal-close");
  const rsvpForm = document.getElementById("bw-rsvp-form");
  const modalStatus = document.getElementById("bw-modal-status");

  function openModal() {
    if (modalBackdrop) modalBackdrop.classList.add("is-open");
  }

  function closeModal() {
    if (modalBackdrop) modalBackdrop.classList.remove("is-open");
  }

  if (openRsvpBtn) openRsvpBtn.addEventListener("click", openModal);
  if (closeRsvpBtn) closeRsvpBtn.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  if (rsvpForm && modalStatus) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("bw-rsvp-name").value || "").trim();
      const choiceEl = rsvpForm.querySelector('input[name="bw_attending"]:checked');
      const guests = document.getElementById("bw-rsvp-guests").value || "1";
      if (!name || !choiceEl) return;

      const choice = choiceEl.value;
      modalStatus.textContent = `Thank you, ${name}! Your response (${choice}, Guests: ${guests}) is confirmed.`;
      modalStatus.classList.add("is-shown");

      if (cfg.whatsappNumber) {
        const waMsg = encodeURIComponent(
          `RSVP for ${cfg.groomName} & ${cfg.brideName}'s Wedding:\nName: ${name}\nResponse: ${choice}\nGuests: ${guests}`
        );
        const a = document.createElement("a");
        a.href = `https://wa.me/${cfg.whatsappNumber}?text=${waMsg}`;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = " Send on WhatsApp →";
        a.style.cssText = "color: inherit; font-weight: 700; text-decoration: underline; margin-left: 6px;";
        modalStatus.appendChild(a);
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

window.RWS_INIT_HYBRID_VIDEO_OPENING({"configGlobal": "BURGUNDY_SWAN_CONFIG", "stageId": "bw-envelope-stage", "triggerId": "bw-envelope-stage", "rootId": "burgundy-swan-root", "heroId": "bw-hero", "audioId": "bw-audio-btn", "replayId": "bw-replay-btn"});
