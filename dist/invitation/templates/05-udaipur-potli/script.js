/* ==========================================================================
   Template 05 — Royal Udaipur Potli & Lake Pichola
   Vanilla JS · Hybrid 3D Video Opening, Carved Doors, Stitched Heart, Scrolls
   ========================================================================== */
(function () {
  "use strict";
  const cfg = window.INVITATION_CONFIG || INVITATION_CONFIG;

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- 1. POPULATE DYNAMIC TEXT FROM CONFIG ---------- */
  function hydrateContent() {
    const c = cfg.couple;
    qs("#t5-potli-names").textContent = `${c.brideFirst} & ${c.groomFirst}`;
    qs("#t5-hero-bride").textContent = c.brideFirst;
    qs("#t5-hero-groom").textContent = c.groomFirst;
    qs("#t5-hero-city").textContent = c.city;
    qs("#t5-hero-month").textContent = c.monthYear;
    qs("#t5-bride-full").textContent = c.brideFull;
    qs("#t5-bride-parents").textContent = c.brideParents;
    qs("#t5-groom-full").textContent = c.groomFull;
    qs("#t5-groom-parents").textContent = c.groomParents;
    qs("#t5-invite-date").textContent = `${c.weddingDateDisplay} · ${c.baraatTime}`;
    qs("#t5-invite-venue").textContent = `${cfg.venue.name}, ${cfg.venue.subtitle}`;
    qs("#t5-cal-month").textContent = c.monthYear;
    qs("#t5-cal-date-line").textContent = `${c.weddingDateDisplay} · ${c.baraatTime}`;
    qs("#t5-venue-name").textContent = cfg.venue.name;
    qs("#t5-venue-sub").textContent = cfg.venue.subtitle;
    qs("#t5-venue-note").textContent = cfg.venue.note;
    qs("#t5-venue-map").href = cfg.venue.mapsUrl;
    qs("#t5-rsvp-deadline").textContent = `Kindly reply by ${c.rsvpDeadline}`;
    qs("#t5-closing-names").textContent = `${c.brideFirst} & ${c.groomFirst}`;
    qs("#t5-rws-link").href = cfg.studioPromo.url;
    qs("#t5-rws-wa").href = `https://wa.me/${cfg.studioPromo.whatsappNumber}?text=${encodeURIComponent("Hi Royal Wedding Studio! I loved the Royal Udaipur Potli 3D wedding invitation.")}`;
  }

  /* ---------- 2. SOFT WEB AUDIO AMBIENT CHIME ---------- */
  let audioCtx = null;
  let musicPlaying = false;
  let melodyTimer = null;

  function playNote(freq, dur) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  }

  function toggleMusic() {
    const btn = qs("#t5-music-btn");
    if (!musicPlaying) {
      try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const notes = [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63];
        let idx = 0;
        playNote(notes[idx++ % notes.length], 1.1);
        melodyTimer = setInterval(() => playNote(notes[idx++ % notes.length], 1.1), 850);
        musicPlaying = true;
        btn.classList.add("is-playing");
      } catch (_) {}
    } else {
      clearInterval(melodyTimer);
      musicPlaying = false;
      btn.classList.remove("is-playing");
    }
  }

  /* ---------- 3. FALLING ROSE PETALS CANVAS ---------- */
  function startPetals() {
    const canvas = qs("#t5-petals-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    const petals = Array.from({ length: 24 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      r: 4 + Math.random() * 5,
      vy: 1.1 + Math.random() * 1.4,
      vx: -0.6 + Math.random() * 1.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.05,
      color: Math.random() > 0.45 ? "rgba(232,145,165,0.85)" : "rgba(247,196,154,0.85)"
    }));
    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach((p) => {
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.4;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > canvas.height + 16) p.y = -12;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      frames++;
      if (frames < 240) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- 4. HYBRID 3D VIDEO OPENING ENGINE ---------- */
  function initOpening() {
    const overlay = qs("#t5-opening");
    const openBtn = qs("#t5-tap-cta");
    const skipBtn = qs("#t5-skip-btn");
    const video = qs("#t5-opening-video");
    const ganesha = qs("#t5-ganesha-reveal");
    let started = false;

    function finishOpening() {
      overlay.classList.add("is-done");
      document.body.classList.remove("t5-locked");
      if (video && !video.paused) video.pause();
    }

    function runFallback3D() {
      overlay.classList.add("is-opening");
      startPetals();
      setTimeout(() => ganesha.classList.add("is-shown"), 520);
      setTimeout(finishOpening, 3400);
    }

    function triggerOpen() {
      if (started) return;
      started = true;
      const vidUrl = (cfg.openingVideoUrl || "").trim();
      if (vidUrl && video) {
        video.src = vidUrl;
        video.load();
        const playPromise = video.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              overlay.classList.add("is-opening");
              video.classList.add("is-active");
              video.addEventListener("ended", finishOpening, { once: true });
              setTimeout(finishOpening, 9500);
            })
            .catch(() => runFallback3D());
        } else {
          runFallback3D();
        }
      } else {
        runFallback3D();
      }
    }

    openBtn.addEventListener("click", triggerOpen);
    qs("#t5-potli-cover").addEventListener("click", triggerOpen);
    skipBtn.addEventListener("click", finishOpening);
  }

  /* ---------- 5. SAGE CARVED DOORS (FOREVER STARTS HERE) ---------- */
  function initDoors() {
    const frame = qs("#t5-door-frame");
    frame.addEventListener("click", () => frame.classList.toggle("is-opened"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setTimeout(() => frame.classList.add("is-opened"), 450);
            io.disconnect();
          }
        });
      },
      { threshold: 0.45 }
    );
    io.observe(frame);
  }

  /* ---------- 6. ANIMATED CALENDAR & COUNTDOWN ---------- */
  function initCalendarAndCountdown() {
    const grid = qs("#t5-cal-grid");
    const dows = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    dows.forEach((d) => {
      const el = document.createElement("div");
      el.className = "t5-cal-dow";
      el.textContent = d;
      grid.appendChild(el);
    });
    // Feb 2027 starts on Monday (1st = Mon)
    for (let day = 1; day <= 28; day++) {
      const cell = document.createElement("div");
      cell.className = "t5-cal-day" + (day === 14 ? " is-wedding" : "");
      cell.textContent = String(day);
      if (day === 14) {
        cell.innerHTML = `14<svg class="t5-heart-svg" viewBox="0 0 44 44" aria-hidden="true"><path class="t5-heart-path" d="M22 37 C10 28 5 21 5 14 C5 8.5 9.5 5 14.5 5 C18 5 20.6 7 22 9.8 C23.4 7 26 5 29.5 5 C34.5 5 39 8.5 39 14 C39 21 34 28 22 37 Z"/></svg>`;
      }
      grid.appendChild(cell);
    }

    const calCard = qs("#t5-cal-card");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            calCard.classList.add("is-stitched");
            io.disconnect();
          }
        });
      },
      { threshold: 0.45 }
    );
    io.observe(calCard);

    const target = new Date(cfg.couple.weddingDateISO).getTime();
    function updateCD() {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      qs("#t5-cd-d").textContent = String(d).padStart(2, "0");
      qs("#t5-cd-h").textContent = String(h).padStart(2, "0");
      qs("#t5-cd-m").textContent = String(m).padStart(2, "0");
      qs("#t5-cd-s").textContent = String(s).padStart(2, "0");
    }
    updateCD();
    setInterval(updateCD, 1000);

    qs("#t5-ics-btn").addEventListener("click", () => {
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        `SUMMARY:${cfg.couple.brideFirst} & ${cfg.couple.groomFirst} Wedding`,
        "DTSTART:20270214T110000Z",
        "DTEND:20270214T170000Z",
        `LOCATION:${cfg.venue.name}, ${cfg.venue.subtitle}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "wedding-save-the-date.ics";
      a.click();
    });
  }

  /* ---------- 7. UNROLLING ROYAL SCROLLS ---------- */
  function initScrolls() {
    const list = qs("#t5-scroll-list");
    cfg.events.forEach((ev, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "t5-royal-scroll" + (idx === 0 ? " is-open" : "");
      wrap.innerHTML = `
        <div class="t5-scroll-rod"></div>
        <div class="t5-scroll-body">
          <div class="t5-scroll-icon">${ev.icon}</div>
          <div class="t5-scroll-title">${ev.title}</div>
          <div class="t5-scroll-meta">${ev.dateTime}</div>
          <div class="t5-scroll-loc">${ev.location}</div>
          <p class="t5-scroll-desc">${ev.details}</p>
          <span class="t5-scroll-hint">Tap to unroll ▾</span>
        </div>
        <div class="t5-scroll-rod"></div>
      `;
      wrap.addEventListener("click", () => wrap.classList.toggle("is-open"));
      list.appendChild(wrap);
    });
  }

  /* ---------- 8. WARDROBE GUIDE ---------- */
  function initWardrobe() {
    const grid = qs("#t5-wardrobe-grid");
    const tipBox = qs("#t5-outfit-tip");
    cfg.wardrobe.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "t5-outfit-card";
      const dots = item.swatches.map((hex) => `<span class="t5-swatch" style="background:${hex}"></span>`).join("");
      card.innerHTML = `
        <div class="t5-outfit-title">${item.event}</div>
        <div class="t5-outfit-theme">${item.theme}</div>
        <div class="t5-swatches">${dots}</div>
      `;
      card.addEventListener("click", () => {
        tipBox.textContent = `${item.event}: ${item.tip}`;
      });
      if (idx === 0) tipBox.textContent = `${item.event}: ${item.tip}`;
      grid.appendChild(card);
    });
  }

  /* ---------- 9. STORYBOOK ALBUM & LIGHTBOX ---------- */
  function initAlbum() {
    let idx = 0;
    const img = qs("#t5-album-img");
    const cap = qs("#t5-album-caption");
    const dotsWrap = qs("#t5-album-dots");
    const lb = qs("#t5-lightbox");
    const lbImg = qs("#t5-lightbox-img");

    function render() {
      const m = cfg.moments[idx];
      img.src = m.src;
      cap.textContent = m.caption;
      qsa(".t5-dot", dotsWrap).forEach((d, i) => d.classList.toggle("is-active", i === idx));
    }

    cfg.moments.forEach((_, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "t5-dot";
      d.addEventListener("click", () => {
        idx = i;
        render();
      });
      dotsWrap.appendChild(d);
    });

    qs("#t5-album-prev").addEventListener("click", () => {
      idx = (idx - 1 + cfg.moments.length) % cfg.moments.length;
      render();
    });
    qs("#t5-album-next").addEventListener("click", () => {
      idx = (idx + 1) % cfg.moments.length;
      render();
    });

    img.addEventListener("click", () => {
      lbImg.src = img.src;
      lb.classList.add("is-open");
    });
    lb.addEventListener("click", () => lb.classList.remove("is-open"));
    render();
  }

  /* ---------- 10. RSVP FORM & QUICK NAV ---------- */
  function initRSVPAndNav() {
    let guests = 1;
    const guestEl = qs("#t5-guest-count");
    qs("#t5-guest-minus").addEventListener("click", () => {
      guests = Math.max(1, guests - 1);
      guestEl.textContent = String(guests);
    });
    qs("#t5-guest-plus").addEventListener("click", () => {
      guests = Math.min(12, guests + 1);
      guestEl.textContent = String(guests);
    });

    qs("#t5-rsvp-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = qs("#t5-rsvp-name").value.trim();
      if (!name) {
        qs("#t5-rsvp-status").textContent = "Please enter your name.";
        return;
      }
      const attending = (qs('input[name="t5_attend"]:checked') || {}).value || "Count me in";
      const events = qsa('input[name="t5_ev"]:checked').map((el) => el.value).join(", ") || "All celebrations";
      const note = qs("#t5-rsvp-note").value.trim();
      qs("#t5-rsvp-status").textContent = `Thank you, ${name}! Your RSVP (${attending}, ${guests} guest${guests > 1 ? "s" : ""}) has been recorded.`;
      const msg = `Wedding RSVP for ${cfg.couple.brideFirst} & ${cfg.couple.groomFirst}\nName: ${name}\nStatus: ${attending}\nGuests: ${guests}\nEvents: ${events}${note ? `\nBlessing: ${note}` : ""}`;
      window.open(`https://wa.me/${cfg.rsvp.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });

    const drawer = qs("#t5-nav-drawer");
    qs("#t5-menu-btn").addEventListener("click", () => drawer.classList.add("is-open"));
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer || e.target.classList.contains("t5-nav-link")) {
        drawer.classList.remove("is-open");
      }
    });
    qs("#t5-music-btn").addEventListener("click", toggleMusic);
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateContent();
    initOpening();
    initDoors();
    initCalendarAndCountdown();
    initScrolls();
    initWardrobe();
    initAlbum();
    initRSVPAndNav();
  });
})();
