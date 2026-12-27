/* ==========================================================================
   Template 04: Royal Rajasthani Peacock Haveli — Interactive Engine
   Pure Vanilla JS + Hybrid 3D Video Opening Engine + Scratch Card +
   Unrolling Royal Scrolls + 3D Gold Gallery + RSVP + Live Wishes Wall.
   ========================================================================== */
(function () {
  "use strict";

  const cfg = window.RAJASTHANI_HAVELI_CONFIG;
  if (!cfg) return;

  const root = document.getElementById("rajasthani-haveli-root");
  const stage = document.getElementById("rh-opening-stage");
  const gateBtn = document.getElementById("rh-gate-trigger");
  const audioBtn = document.getElementById("rh-audio-btn");
  const replayBtn = document.getElementById("rh-replay-btn");

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 1. Populate Content ---------- */
  setText("rh-gate-names", `${cfg.groomFirst} & ${cfg.brideFirst}`);
  setText("rh-hero-kicker", cfg.tagline);
  setText("rh-hero-groom", cfg.groomFirst);
  setText("rh-hero-bride", cfg.brideFirst);
  setText("rh-jharokha-date-txt", cfg.dateHeadline);
  setText("rh-jharokha-venue-txt", cfg.venueShort);
  setText("rh-scratch-date", cfg.scratchDate);
  setText("rh-scratch-time", cfg.scratchTime);
  setText("rh-groom-full", cfg.groomFull);
  setText("rh-groom-parents", cfg.groomParents);
  setText("rh-bride-full", cfg.brideFull);
  setText("rh-bride-parents", cfg.brideParents);
  setText("rh-venue-name", cfg.venue.name);
  setText("rh-venue-addr", cfg.venue.address);
  setText("rh-venue-date", cfg.venue.dateLine);
  setText("rh-venue-time", cfg.venue.timeLine);
  setText("rh-closing-names", `${cfg.groomFirst.toUpperCase()} & ${cfg.brideFirst.toUpperCase()}`);

  const mapFrame = document.getElementById("rh-map-iframe");
  if (mapFrame) mapFrame.src = cfg.venue.mapEmbedUrl;
  const mapBtn = document.getElementById("rh-map-btn");
  if (mapBtn) mapBtn.href = cfg.venue.googleMapsUrl;

  // Family lists
  const groomFam = document.getElementById("rh-fam-groom-list");
  if (groomFam) {
    groomFam.innerHTML = cfg.family.groom
      .map((m) => `<div class="rh-fam-member"><p class="rh-fam-role">${esc(m.role)}</p><p class="rh-fam-name">${esc(m.name)}</p></div>`)
      .join("");
  }
  const brideFam = document.getElementById("rh-fam-bride-list");
  if (brideFam) {
    brideFam.innerHTML = cfg.family.bride
      .map((m) => `<div class="rh-fam-member"><p class="rh-fam-role">${esc(m.role)}</p><p class="rh-fam-name">${esc(m.name)}</p></div>`)
      .join("");
  }

  // Unrolling Royal Scrolls
  const scrollsEl = document.getElementById("rh-scrolls-list");
  if (scrollsEl) {
    scrollsEl.innerHTML = cfg.festivities
      .map(
        (ev) => `
      <div class="rh-royal-scroll rh-reveal">
        <div class="rh-scroll-rod"></div>
        <div class="rh-scroll-body">
          <h3 class="rh-scroll-title">${esc(ev.name)}</h3>
          <p class="rh-scroll-meta">${esc(ev.date)} &bull; ${esc(ev.time)} &bull; ${esc(ev.venue)}</p>
          <p class="rh-scroll-note">${esc(ev.note)}</p>
        </div>
        <div class="rh-scroll-rod"></div>
      </div>`
      )
      .join("");
  }

  /* ---------- 2. Rajasthani Festive Web Audio Music ---------- */
  let audioCtx = null;
  let customAudio = null;
  let isPlaying = false;
  let timer = null;
  let idx = 0;
  const freqs = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 329.63];

  function playNote(f) {
    if (!audioCtx || !isPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.055, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.55);
  }

  function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    renderAudio();
    if (cfg.customAudioUrl) {
      if (!customAudio) {
        customAudio = new Audio(cfg.customAudioUrl);
        customAudio.loop = true;
      }
      customAudio.play().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    playNote(freqs[idx++ % freqs.length]);
    timer = window.setInterval(() => playNote(freqs[idx++ % freqs.length]), 720);
  }

  function stopMusic() {
    isPlaying = false;
    renderAudio();
    if (customAudio) customAudio.pause();
    if (timer) { clearInterval(timer); timer = null; }
  }

  function renderAudio() {
    if (!audioBtn) return;
    audioBtn.setAttribute("aria-pressed", String(isPlaying));
    audioBtn.innerHTML = isPlaying
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  }

  if (audioBtn) {
    renderAudio();
    audioBtn.addEventListener("click", () => (isPlaying ? stopMusic() : startMusic()));
  }

  /* ---------- 3. Opening Gate CSS Fallback ---------- */
  let opened = false;
  function openGate() {
    if (opened) return;
    opened = true;
    startMusic();
    stage.classList.add("is-opening");
    window.setTimeout(() => {
      stage.classList.add("is-done");
      if (root) root.classList.remove("is-locked");
    }, 1150);
  }

  if (gateBtn) gateBtn.addEventListener("click", openGate);
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      opened = false;
      stage.classList.remove("is-done", "is-opening");
      if (root) root.classList.add("is-locked");
    });
  }

  /* ---------- 4. Scroll Reveal + Jharokha Shutter Open ---------- */
  const reveals = document.querySelectorAll(".rh-reveal");
  const jharokhaDate = document.getElementById("rh-jharokha-date");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            if (en.target === jharokhaDate) jharokhaDate.classList.add("is-open");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    reveals.forEach((el) => io.observe(el));
    if (jharokhaDate) io.observe(jharokhaDate);
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
    if (jharokhaDate) jharokhaDate.classList.add("is-open");
  }

  /* ---------- 5. Live Countdown ---------- */
  const targetMs = new Date(cfg.weddingIsoStart).getTime();
  function tick() {
    const diff = Math.max(0, targetMs - Date.now());
    setText("rh-cd-d", String(Math.floor(diff / 86400000)).padStart(2, "0"));
    setText("rh-cd-h", String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0"));
    setText("rh-cd-m", String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0"));
    setText("rh-cd-s", String(Math.floor((diff % 60000) / 1000)).padStart(2, "0"));
  }
  tick();
  window.setInterval(tick, 1000);

  /* ---------- 6. Interactive Save-the-Date Scratch Card ---------- */
  const sc = document.getElementById("rh-scratch-canvas");
  const scReset = document.getElementById("rh-scratch-reset");
  if (sc) {
    const ctx = sc.getContext("2d", { willReadFrequently: true });
    let drawing = false;
    let done = false;

    function initFoil() {
      done = false;
      sc.classList.remove("is-done");
      sc.width = sc.offsetWidth || 340;
      sc.height = sc.offsetHeight || 148;
      const g = ctx.createLinearGradient(0, 0, sc.width, sc.height);
      g.addColorStop(0, "#8f1d22");
      g.addColorStop(0.55, "#c9531c");
      g.addColorStop(1, "#e5a324");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, sc.width, sc.height);
      ctx.fillStyle = "rgba(255, 244, 214, 0.88)";
      ctx.font = "600 13px Lato, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SCRATCH HERE TO REVEAL DATE", sc.width / 2, sc.height / 2 + 4);
    }

    initFoil();

    function scratch(e) {
      if (done) return;
      const r = sc.getBoundingClientRect();
      const x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) * (sc.width / r.width);
      const y = ((e.touches ? e.touches[0].clientY : e.clientY) - r.top) * (sc.height / r.height);
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    function checkDone() {
      const data = ctx.getImageData(0, 0, sc.width, sc.height).data;
      let cleared = 0;
      const total = data.length / 16;
      for (let i = 3; i < data.length; i += 16) if (data[i] < 120) cleared++;
      if (cleared / total > 0.38) {
        done = true;
        sc.classList.add("is-done");
      }
    }

    sc.addEventListener("pointerdown", (e) => { drawing = true; sc.setPointerCapture(e.pointerId); scratch(e); });
    sc.addEventListener("pointermove", (e) => { if (drawing) scratch(e); });
    sc.addEventListener("pointerup", () => { if (drawing) { drawing = false; checkDone(); } });
    if (scReset) scReset.addEventListener("click", initFoil);
  }

  /* ---------- 7. Royal Gallery Carousel ---------- */
  const galImg = document.getElementById("rh-gal-img");
  const galCap = document.getElementById("rh-gal-caption");
  const galPrev = document.getElementById("rh-gal-prev");
  const galNext = document.getElementById("rh-gal-next");
  let gIdx = 0;

  function renderGal() {
    if (!galImg || !cfg.gallery.length) return;
    const item = cfg.gallery[gIdx];
    galImg.src = item.src;
    galImg.alt = item.caption;
    if (galCap) galCap.textContent = item.caption;
  }
  renderGal();
  if (galPrev) galPrev.addEventListener("click", () => { gIdx = (gIdx - 1 + cfg.gallery.length) % cfg.gallery.length; renderGal(); });
  if (galNext) galNext.addEventListener("click", () => { gIdx = (gIdx + 1) % cfg.gallery.length; renderGal(); });

  /* ---------- 8. RSVP Toggle & Submit ---------- */
  let rsvpChoice = "Joyfully Accepts";
  const optAccept = document.getElementById("rh-opt-accept");
  const optDecline = document.getElementById("rh-opt-decline");
  const rsvpForm = document.getElementById("rh-rsvp-form");
  const rsvpMsg = document.getElementById("rh-rsvp-status");

  if (optAccept && optDecline) {
    optAccept.addEventListener("click", () => {
      rsvpChoice = "Joyfully Accepts";
      optAccept.classList.add("is-selected");
      optDecline.classList.remove("is-selected");
    });
    optDecline.addEventListener("click", () => {
      rsvpChoice = "Regretfully Declines";
      optDecline.classList.add("is-selected");
      optAccept.classList.remove("is-selected");
    });
  }

  if (rsvpForm && rsvpMsg) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("rh-rsvp-name").value || "").trim();
      const guests = document.getElementById("rh-rsvp-guests").value || "2";
      if (!name) return;
      rsvpMsg.style.display = "block";
      rsvpMsg.textContent = `Dhanyawad, ${name}! Your RSVP (${rsvpChoice}, Guests: ${guests}) is confirmed.`;
      rsvpForm.reset();
    });
  }

  /* ---------- 9. Live Wishes Wall ---------- */
  const wishesList = document.getElementById("rh-wishes-grid");
  const wishForm = document.getElementById("rh-wish-form");
  const wishes = cfg.initialWishes.slice();

  function renderWishes() {
    if (!wishesList) return;
    wishesList.innerHTML = wishes
      .map((w) => `<div class="rh-wish-item"><p class="rh-wish-text">"${esc(w.text)}"</p><p class="rh-wish-author">— ${esc(w.author)}</p></div>`)
      .join("");
  }
  renderWishes();

  if (wishForm) {
    wishForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const author = (document.getElementById("rh-wish-author").value || "").trim();
      const text = (document.getElementById("rh-wish-text").value || "").trim();
      if (!author || !text) return;
      wishes.unshift({ author, text });
      renderWishes();
      wishForm.reset();
    });
  }
})();

/* ---------- Hybrid 3D Video Opening Engine (Lazy-Load + Automatic CSS Fallback) ---------- */
(function () {
  "use strict";
  const cfg = window.RAJASTHANI_HAVELI_CONFIG;
  const stage = document.getElementById("rh-opening-stage");
  const trigger = document.getElementById("rh-gate-trigger");
  const root = document.getElementById("rajasthani-haveli-root");
  const replayBtn = document.getElementById("rh-replay-btn");
  if (!cfg || !stage || !trigger) return;

  const videoUrl = (cfg.openingVideoUrl || "").trim();
  if (!videoUrl) return;

  const vid = document.createElement("video");
  vid.src = videoUrl;
  if (cfg.openingVideoPoster) vid.poster = cfg.openingVideoPoster;
  vid.muted = true;
  vid.playsInline = true;
  vid.setAttribute("playsinline", "");
  vid.setAttribute("muted", "");
  vid.preload = "metadata";
  vid.style.cssText =
    "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:100%;width:auto;max-width:100%;aspect-ratio:9/16;object-fit:cover;z-index:20;background:#1a0708;opacity:1;transition:opacity 0.55s ease;pointer-events:none;";

  let failed = false;
  vid.addEventListener("error", () => { failed = true; vid.remove(); });
  const host = stage.querySelector(".rh-stage-frame") || stage;
  host.appendChild(vid);

  let playing = false;
  let safety = null;

  function finish() {
    if (safety) { clearTimeout(safety); safety = null; }
    vid.style.opacity = "0";
    stage.classList.add("is-done");
    if (root) root.classList.remove("is-locked");
    window.setTimeout(() => { vid.style.display = "none"; }, 600);
  }
  vid.addEventListener("ended", finish);

  trigger.addEventListener("click", (e) => {
    if (failed || !cfg.openingVideoUrl || playing) return;
    playing = true;
    e.stopImmediatePropagation();
    vid.style.display = "block";
    vid.style.opacity = "1";
    vid.currentTime = 0;
    const p = vid.play();
    if (p && p.catch) p.catch(() => { failed = true; vid.remove(); playing = false; trigger.click(); });
    const ab = document.getElementById("rh-audio-btn");
    if (ab && ab.getAttribute("aria-pressed") !== "true") ab.click();
    safety = window.setTimeout(finish, 8000);
  }, true);

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      if (failed) return;
      playing = false;
      vid.pause();
      vid.currentTime = 0;
      vid.style.display = "block";
      vid.style.opacity = "1";
    });
  }
})();
