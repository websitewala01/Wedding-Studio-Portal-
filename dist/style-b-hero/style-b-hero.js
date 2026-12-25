(() => {
  'use strict';

  const STAGE_W = 1672;
  const STAGE_H = 941;

  // Centralized Single Source of Truth — Active 9-Scene Hero Sequence
  const CHAPTERS = [
    {
      id: 'engagement',
      motionId: 'engagement',
      src: 'style-b-hero/assets/01-engagement.webp',
      w: 925, h: 1024,
      cx: 31.5, fy: 91.2, hp: 52.0, sw: 22.0, sdx: 2.5,
      en: {
        label: 'Engagement',
        headlineMain: 'Framing the Beginning of',
        headlineAccent: 'Forever',
        service: 'We Shoot Engagements'
      },
      hi: {
        label: 'सगाई',
        headlineMain: 'हमेशा के साथ की',
        headlineAccent: 'खूबसूरत शुरुआत',
        service: 'हम सगाई शूट करते हैं'
      },
      mix: {
        label: 'Engagement',
        headlineMain: 'Framing the Beginning of',
        headlineAccent: 'Forever',
        service: 'Hum Engagements Shoot Karte Hain'
      }
    },
    {
      id: 'pre-wedding',
      motionId: 'pre-wedding',
      src: 'style-b-hero/assets/10-pre-wedding.webp',
      w: 740, h: 988,
      cx: 31.5, fy: 91.2, hp: 57.5, sw: 19.0, sdx: 0.0,
      en: {
        label: 'Pre-Wedding',
        headlineMain: 'The Beautiful Chapter',
        headlineAccent: 'Before Forever',
        service: 'We Capture Pre-Weddings'
      },
      hi: {
        label: 'प्री-वेडिंग',
        headlineMain: 'शादी से पहले का',
        headlineAccent: 'खूबसूरत अध्याय',
        service: 'हम प्री-वेडिंग कैप्चर करते हैं'
      },
      mix: {
        label: 'Pre-Wedding',
        headlineMain: 'The Beautiful Chapter',
        headlineAccent: 'Before Forever',
        service: 'Hum Pre-Weddings Capture Karte Hain'
      }
    },
    {
      id: 'mehendi',
      motionId: 'mehendi',
      src: 'style-b-hero/assets/09-mehendi.webp',
      w: 1024, h: 781,
      cx: 32.5, fy: 91.2, hp: 40.5, sw: 29.0, sdx: 0.0,
      en: {
        label: 'Mehendi',
        headlineMain: 'The Art of Love,',
        headlineAccent: 'Through Our Lens',
        service: 'We Record Mehendi Moments'
      },
      hi: {
        label: 'मेहंदी',
        headlineMain: 'प्यार के रंग,',
        headlineAccent: 'हमारे लेंस से',
        service: 'हम मेहंदी के पल रिकॉर्ड करते हैं'
      },
      mix: {
        label: 'Mehendi',
        headlineMain: 'The Art of Love,',
        headlineAccent: 'Through Our Lens',
        service: 'Hum Mehendi Moments Record Karte Hain'
      }
    },
    {
      id: 'haldi',
      motionId: 'haldi',
      src: 'style-b-hero/assets/08-haldi.webp',
      w: 1024, h: 824,
      cx: 32.0, fy: 91.2, hp: 41.5, sw: 27.0, sdx: 0.0,
      en: {
        label: 'Haldi',
        headlineMain: 'Painted in Gold,',
        headlineAccent: 'Preserved in Frames',
        service: 'We Capture Haldi Celebrations'
      },
      hi: {
        label: 'हल्दी',
        headlineMain: 'सुनहरे रंगों में,',
        headlineAccent: 'फ़्रेम में सहेजे पल',
        service: 'हम हल्दी समारोह कैप्चर करते हैं'
      },
      mix: {
        label: 'Haldi',
        headlineMain: 'Painted in Gold,',
        headlineAccent: 'Preserved in Frames',
        service: 'Hum Haldi Celebrations Capture Karte Hain'
      }
    },
    {
      id: 'wedding',
      motionId: 'wedding',
      src: 'style-b-hero/assets/02-wedding.webp',
      w: 833, h: 1024,
      cx: 31.0, fy: 91.2, hp: 53.5, sw: 21.0, sdx: 0.5,
      en: {
        label: 'Marriage / Wedding',
        headlineMain: 'Where Your Forever',
        headlineAccent: 'Begins in Frames',
        service: 'We Film Weddings'
      },
      hi: {
        label: 'विवाह',
        headlineMain: 'जहाँ आपकी कहानी',
        headlineAccent: 'फ़्रेम में बसती है',
        service: 'हम शादियाँ फ़िल्माते हैं'
      },
      mix: {
        label: 'Marriage / Wedding',
        headlineMain: 'Where Your Forever',
        headlineAccent: 'Begins in Frames',
        service: 'Hum Weddings Film Karte Hain'
      }
    },
    {
      id: 'birthday',
      motionId: 'birthday',
      src: 'style-b-hero/assets/03-birthday.webp',
      w: 844, h: 1024,
      cx: 29.0, fy: 90.8, hp: 63.5, sw: 22.0, sdx: 0.0,
      en: {
        label: 'Birthday Party',
        headlineMain: 'Happiness Deserves',
        headlineAccent: 'to Be Remembered',
        service: 'We Capture Birthday Celebrations'
      },
      hi: {
        label: 'जन्मदिन',
        headlineMain: 'हर खुशी',
        headlineAccent: 'याद रहने लायक है',
        service: 'हम जन्मदिन समारोह कैप्चर करते हैं'
      },
      mix: {
        label: 'Birthday Party',
        headlineMain: 'Happiness Deserves',
        headlineAccent: 'to Be Remembered',
        service: 'Hum Birthday Celebrations Capture Karte Hain'
      }
    },
    {
      id: 'property-buying',
      motionId: 'property-buying',
      src: 'style-b-hero/assets/07-property-buying.webp',
      w: 1024, h: 957,
      cx: 31.5, fy: 91.0, hp: 56.5, sw: 31.0, sdx: 0.0,
      en: {
        label: 'House / Property Buying',
        headlineMain: 'The Keys to Happiness,',
        headlineAccent: 'Captured Forever',
        service: 'We Capture New Home Moments'
      },
      hi: {
        label: 'नया घर / प्रॉपर्टी',
        headlineMain: 'खुशियों की चाबी,',
        headlineAccent: 'हमेशा के लिए क़ैद',
        service: 'हम नए घर के पल कैप्चर करते हैं'
      },
      mix: {
        label: 'House / Property Buying',
        headlineMain: 'The Keys to Happiness,',
        headlineAccent: 'Captured Forever',
        service: 'Hum New Home Moments Capture Karte Hain'
      }
    },
    {
      id: 'vehicle-delivery',
      motionId: 'vehicle-delivery',
      src: 'style-b-hero/assets/06-vehicle-delivery.webp',
      w: 1024, h: 582,
      cx: 31.0, fy: 90.8, hp: 49.5, sw: 44.0, sdx: -1.0,
      en: {
        label: 'Car / Vehicle Buying',
        headlineMain: 'Framing the Moment',
        headlineAccent: 'Your Dream Is Delivered',
        service: 'We Capture Vehicle Deliveries'
      },
      hi: {
        label: 'कार / वाहन डिलीवरी',
        headlineMain: 'आपके सपने की डिलीवरी,',
        headlineAccent: 'फ़्रेम में सहेजी हुई',
        service: 'हम वाहन डिलीवरी कैप्चर करते हैं'
      },
      mix: {
        label: 'Car / Vehicle Buying',
        headlineMain: 'Framing the Moment',
        headlineAccent: 'Your Dream Is Delivered',
        service: 'Hum Vehicle Deliveries Capture Karte Hain'
      }
    },
    {
      id: 'reel-shooting',
      motionId: 'dance',
      src: 'style-b-hero/assets/05-dance.webp',
      w: 740, h: 782,
      cx: 32.5, fy: 91.2, hp: 52.5, sw: 29.0, sdx: 0.0,
      en: {
        label: 'Reel Shooting',
        headlineMain: 'Your Vision, Our',
        headlineAccent: 'Cinematic Canvas',
        service: 'We Shoot Creative Reels'
      },
      hi: {
        label: 'रील शूटिंग',
        headlineMain: 'आपका विज़न, हमारा',
        headlineAccent: 'सिनेमाई कैनवास',
        service: 'हम क्रिएटिव रील्स शूट करते हैं'
      },
      mix: {
        label: 'Reel Shooting',
        headlineMain: 'Your Vision, Our',
        headlineAccent: 'Cinematic Canvas',
        service: 'Hum Creative Reels Shoot Karte Hain'
      }
    }
  ];

  // Reserved for future use — preserved intact, excluded from active 9-scene cycle
  const RESERVED_SCENES = [
    {
      id: 'song-singing',
      motionId: 'music',
      src: 'style-b-hero/assets/04-music.webp',
      w: 594, h: 1014,
      cx: 31.0, fy: 91.0, hp: 49.0, sw: 13.0, sdx: 0.0,
      en: {
        label: 'Song Singing',
        headlineMain: 'Your Songs,',
        headlineAccent: 'Our Lens',
        service: 'We Shoot Music Videos'
      },
      hi: {
        label: 'संगीत वीडियो',
        headlineMain: 'आपके गीत,',
        headlineAccent: 'हमारा लेंस',
        service: 'हम म्यूज़िक वीडियो शूट करते हैं'
      },
      mix: {
        label: 'Song Singing',
        headlineMain: 'Your Songs,',
        headlineAccent: 'Our Lens',
        service: 'Hum Music Videos Shoot Karte Hain'
      }
    }
  ];

  const UI_COPY = {
    en: {
      eyebrow: 'The World Through Our Lens',
      tagline: 'Different moments. One storyteller.',
      gallery: 'Gallery',
      enquire: 'Enquire',
      scrollDown: 'Scroll to next section',
      prev: 'Previous chapter',
      next: 'Next chapter'
    },
    hi: {
      eyebrow: 'हमारे लेंस से आपकी दुनिया',
      tagline: 'अलग-अलग पल। एक कहानीकार।',
      gallery: 'गैलरी',
      enquire: 'संपर्क करें',
      scrollDown: 'अगले सेक्शन पर जाएँ',
      prev: 'पिछला अध्याय',
      next: 'अगला अध्याय'
    },
    mix: {
      eyebrow: 'The World Through Our Lens',
      tagline: 'Alag-alag pal. Ek storyteller.',
      gallery: 'Gallery',
      enquire: 'Enquire',
      scrollDown: 'Agle section par jaayein',
      prev: 'Pichla chapter',
      next: 'Agla chapter'
    }
  };

  // Smoothstep utility for organic, tear-free bone-weight transitions
  function smoothstep(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  // Rotate point (u, v) around pivot (pu, pv) in sprite-local space, weighted by w
  function rotOffset(u, v, pu, pv, angleRad, weight, aspect) {
    if (weight <= 0.0001 || Math.abs(angleRad) <= 0.00001) return [0, 0];
    const a = angleRad * weight;
    const dx = (u - pu) * aspect;
    const dy = v - pv;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const rx = dx * c - dy * s;
    const ry = dx * s + dy * c;
    return [(rx - dx) / aspect, ry - dy];
  }

  /**
   * Per-chapter anatomical 2.5D bone-weighted displacement field.
   * Inputs: normalized sprite UV (u, v in 0..1), elapsed time t (seconds), sprite aspect (w/h).
   * Guarantees: weight === 0 at feet/shoes/stools/parked-car/house-base => ZERO foot slide, ZERO warping.
   */
  function displaceVertex(id, u, v, t, aspect) {
    let du = 0;
    let dv = 0;

    switch (id) {
      case 'engagement': {
        // Side table & gifts (u < 0.30) and feet (v > 0.80) stay 100% locked
        const coupleMask = smoothstep(0.28, 0.38, u);
        const upper = smoothstep(0.80, 0.42, v) * coupleMask;
        const leftW = smoothstep(0.68, 0.56, u);
        const rightW = smoothstep(0.58, 0.70, u);
        const breath = Math.sin(t * 1.55);
        // Woman leans gently toward ring exchange; man gently presents ring
        const [d1u, d1v] = rotOffset(u, v, 0.49, 0.62, 0.024 * breath, upper * leftW, aspect);
        const [d2u, d2v] = rotOffset(u, v, 0.80, 0.60, -0.022 * Math.sin(t * 1.55 + 0.35), upper * rightW, aspect);
        du = d1u + d2u;
        dv = d1v + d2v - 0.003 * Math.sin(t * 1.55) * upper;
        break;
      }

      case 'wedding': {
        // Feet & lehenga floor hem (v > 0.82) locked
        const upper = smoothstep(0.82, 0.42, v);
        const brideW = smoothstep(0.64, 0.50, u);
        const groomW = smoothstep(0.54, 0.68, u);
        const pulse = Math.sin(t * 1.45);
        // Bride lifts garland gently; groom gives affectionate nod toward varmala
        const [d1u, d1v] = rotOffset(u, v, 0.38, 0.66, 0.026 * pulse, upper * brideW, aspect);
        const [d2u, d2v] = rotOffset(u, v, 0.74, 0.64, -0.024 * Math.sin(t * 1.45 + 0.4), upper * groomW, aspect);
        du = d1u + d2u;
        dv = d1v + d2v - 0.004 * Math.max(0, pulse) * upper * smoothstep(0.55, 0.25, v);
        break;
      }

      case 'birthday': {
        // Balloons (v < 0.44) float & sway gently around tie-point (0.45, 0.46)
        const balloonW = smoothstep(0.45, 0.34, v) * smoothstep(0.22, 0.30, u) * smoothstep(0.74, 0.64, u);
        const [bu, bv] = rotOffset(u, v, 0.45, 0.46, 0.052 * Math.sin(t * 1.35), balloonW, aspect);
        du += bu;
        dv += bv + 0.006 * Math.sin(t * 1.9 + 0.6) * balloonW;

        // Cake & pedestal table (u: 0.34..0.57, v > 0.45) and shoes (v > 0.80) stay 100% locked
        const kidUpper = smoothstep(0.80, 0.48, v) * smoothstep(0.26, 0.34, v);
        const boyW = smoothstep(0.37, 0.28, u);
        const girlW = smoothstep(0.56, 0.65, u);
        const [l1u, l1v] = rotOffset(u, v, 0.19, 0.72, 0.032 * Math.sin(t * 1.85), kidUpper * boyW, aspect);
        const [r1u, r1v] = rotOffset(u, v, 0.73, 0.72, -0.032 * Math.sin(t * 1.85 + 0.7), kidUpper * girlW, aspect);
        du += l1u + r1u;
        dv += l1v + r1v;
        break;
      }

      case 'music': {
        // Sneakers & ankles (v > 0.84) locked
        const upper = smoothstep(0.84, 0.44, v);
        const sway = Math.sin(t * 2.15);
        const [su, sv] = rotOffset(u, v, 0.47, 0.66, 0.038 * sway, upper, aspect);
        // Expressive open-palm gesture on right arm (u > 0.64)
        const armW = smoothstep(0.62, 0.74, u) * smoothstep(0.52, 0.28, v);
        const [au, av] = rotOffset(u, v, 0.64, 0.40, -0.045 * Math.sin(t * 2.15 + 0.8), armW, aspect);
        du = su + au;
        dv = sv + av - 0.005 * Math.abs(Math.sin(t * 2.15)) * upper;
        break;
      }

      case 'dance': {
        // Sangeet: two independent dancing figures, planted feet (v > 0.85) locked
        const upper = smoothstep(0.85, 0.42, v);
        const skirtBreeze = smoothstep(0.86, 0.60, v) * smoothstep(0.54, 0.35, u);
        const femaleW = smoothstep(0.60, 0.48, u);
        const maleW = smoothstep(0.52, 0.64, u);
        const beat = Math.sin(t * 2.65);
        const beat2 = Math.sin(t * 2.65 + 0.55);
        const [fu, fv] = rotOffset(u, v, 0.33, 0.64, 0.048 * beat, upper * femaleW, aspect);
        const [mu, mv] = rotOffset(u, v, 0.76, 0.62, -0.046 * beat2, upper * maleW, aspect);
        du = fu + mu + 0.009 * Math.sin(t * 2.65 - 0.5) * skirtBreeze;
        dv = fv + mv - 0.008 * Math.abs(beat) * upper;
        break;
      }

      case 'vehicle-delivery': {
        // PARKED CAR (u < 0.59) IS 100% LOCKED (0.00px motion!)
        const buyersMask = smoothstep(0.58, 0.65, u);
        const upper = smoothstep(0.84, 0.42, v) * buyersMask;
        const womanW = smoothstep(0.80, 0.72, u);
        const manW = smoothstep(0.74, 0.82, u);
        const joy = Math.sin(t * 1.9);
        const [wu, wv] = rotOffset(u, v, 0.69, 0.64, 0.026 * joy, upper * womanW, aspect);
        const [mu, mv] = rotOffset(u, v, 0.88, 0.62, -0.028 * Math.sin(t * 1.9 + 0.4), upper * manW, aspect);
        du = wu + mu;
        dv = wv + mv - 0.004 * Math.max(0, joy) * upper;
        break;
      }

      case 'property-buying': {
        // HOUSE ENTRANCE & POTTED PLANT ARE 100% LOCKED!
        // Only buyers (u < 0.42) and agent torso/arm (u: 0.44..0.75, v: 0.36..0.78) move gently
        const buyersMask = smoothstep(0.44, 0.36, u) * smoothstep(0.84, 0.46, v);
        const agentMask = smoothstep(0.43, 0.50, u) * smoothstep(0.76, 0.68, u)
          * smoothstep(0.82, 0.48, v) * smoothstep(0.32, 0.40, v);
        const pulse = Math.sin(t * 1.45);
        const [bu, bv] = rotOffset(u, v, 0.24, 0.70, 0.022 * pulse, buyersMask, aspect);
        const [au, av] = rotOffset(u, v, 0.64, 0.68, -0.024 * Math.sin(t * 1.45 + 0.45), agentMask, aspect);
        du = bu + au;
        dv = bv + av;
        break;
      }

      case 'haldi': {
        // Seated stool & draped lower hem (v > 0.78) 100% locked
        const upper = smoothstep(0.78, 0.38, v);
        const friendW = smoothstep(0.56, 0.44, u);
        const brideW = smoothstep(0.48, 0.60, u);
        const dab = Math.sin(t * 1.75);
        // Friend leans gently in turmeric-applying rhythm; bride tilts head happily
        const [fu, fv] = rotOffset(u, v, 0.34, 0.68, 0.034 * dab, upper * friendW, aspect);
        const [bu, bv] = rotOffset(u, v, 0.70, 0.68, -0.024 * Math.sin(t * 1.75 + 0.5), upper * brideW, aspect);
        du = fu + bu;
        dv = fv + bv;
        break;
      }

      case 'mehendi': {
        // Both wooden stools & floor base (v > 0.74) 100% locked
        const upper = smoothstep(0.74, 0.36, v);
        const artistW = smoothstep(0.50, 0.38, u);
        const brideW = smoothstep(0.44, 0.56, u);
        const stroke = Math.sin(t * 1.45);
        // Artist performs unhurried henna-cone micro-sway; bride gently nods
        const [au, av] = rotOffset(u, v, 0.24, 0.68, 0.024 * stroke, upper * artistW, aspect);
        const [bu, bv] = rotOffset(u, v, 0.68, 0.68, -0.018 * Math.sin(t * 1.45 + 0.6), upper * brideW, aspect);
        du = au + bu;
        dv = av + bv;
        break;
      }

      case 'pre-wedding': {
        // Foot contact (v > 0.84) grounded cleanly with zero floor sliding
        const upper = smoothstep(0.84, 0.40, v);
        const dressBreeze = smoothstep(0.85, 0.56, v) * smoothstep(0.56, 0.36, u);
        const stroll = Math.sin(t * 1.65);
        const [cu, cv] = rotOffset(u, v, 0.54, 0.74, 0.026 * stroll, upper, aspect);
        du = cu + 0.010 * Math.sin(t * 1.65 - 0.6) * dressBreeze;
        dv = cv - 0.004 * Math.abs(stroll) * upper;
        break;
      }
    }

    return [du, dv];
  }

  // Draw one textured triangle with 0.55px outward expansion to prevent hairline anti-alias seams
  function drawTexturedTriangle(ctx, img, sx0, sy0, sx1, sy1, sx2, sy2, dx0, dy0, dx1, dy1, dx2, dy2) {
    const cx = (dx0 + dx1 + dx2) / 3;
    const cy = (dy0 + dy1 + dy2) / 3;
    const pad = 0.55;
    const expand = (x, y) => {
      const vx = x - cx, vy = y - cy;
      const len = Math.hypot(vx, vy) || 1;
      return [x + (vx / len) * pad, y + (vy / len) * pad];
    };
    const [ex0, ey0] = expand(dx0, dy0);
    const [ex1, ey1] = expand(dx1, dy1);
    const [ex2, ey2] = expand(dx2, dy2);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex0, ey0);
    ctx.lineTo(ex1, ey1);
    ctx.lineTo(ex2, ey2);
    ctx.closePath();
    ctx.clip();

    const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
    if (Math.abs(denom) > 0.0001) {
      const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
      const m12 = (sy1 * dy2 + sy0 * (dy1 - dy2) - sy2 * dy1 + (sy2 - sy1) * dy0) / denom;
      const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
      const m22 = -(sx1 * dy2 + sx0 * (dy1 - dy2) - sx2 * dy1 + (sx2 - sx1) * dy0) / denom;
      const dx = (sx0 * (sy2 * dx1 - sy1 * dx2) + sy0 * (sx1 * dx2 - sx2 * dx1) + (sx2 * sy1 - sx1 * sy2) * dx0) / denom;
      const dy = (sx0 * (sy2 * dy1 - sy1 * dy2) + sy0 * (sx1 * dy2 - sx2 * dy1) + (sx2 * sy1 - sx1 * sy2) * dy0) / denom;
      ctx.transform(m11, m12, m21, m22, dx, dy);
      ctx.drawImage(img, 0, 0);
    }
    ctx.restore();
  }

  // Draw subtle, painterly event-specific micro-effects (candle flames, key/ring glints, petals, haldi motes)
  function drawMicroEffects(ctx, ch, bx, by, bw, bh, t, alpha) {
    if (alpha < 0.05) return;
    ctx.save();

    const drawSparkle = (u, v, phase, sizeScale) => {
      const pulse = Math.pow(Math.max(0, Math.sin(t * 2.4 + phase)), 4);
      if (pulse < 0.04) return;
      const px = bx + u * bw;
      const py = by + v * bh;
      const r = (5 + 6 * pulse) * sizeScale;
      ctx.globalAlpha = alpha * pulse * 0.85;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r * 2.1);
      g.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
      g.addColorStop(0.45, 'rgba(218, 178, 102, 0.45)');
      g.addColorStop(1, 'rgba(218, 178, 102, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 234, 0.9)';
      ctx.lineWidth = 1.2 * sizeScale;
      ctx.beginPath();
      ctx.moveTo(px - r, py); ctx.lineTo(px + r, py);
      ctx.moveTo(px, py - r); ctx.lineTo(px, py + r);
      ctx.stroke();
    };

    const s = bh / 500;

    if (ch.id === 'engagement') {
      drawSparkle(0.68, 0.31, 0.2, s);
    } else if (ch.id === 'birthday') {
      // 5 warm flickering gouache-toned candle flames right above the cake candles
      const candleXs = [0.395, 0.418, 0.440, 0.462, 0.485];
      candleXs.forEach((cu, idx) => {
        const flick = Math.sin(t * 9.5 + idx * 1.7) * 0.5 + Math.cos(t * 14.3 + idx * 2.3) * 0.5;
        const px = bx + cu * bw;
        const py = by + 0.486 * bh;
        const glowR = (10 + flick * 2.2) * s;
        ctx.globalAlpha = alpha * (0.34 + 0.08 * flick);
        const g = ctx.createRadialGradient(px, py - 3 * s, 0, px, py - 3 * s, glowR);
        g.addColorStop(0, 'rgba(255, 232, 156, 0.9)');
        g.addColorStop(0.5, 'rgba(235, 166, 72, 0.35)');
        g.addColorStop(1, 'rgba(235, 166, 72, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py - 3 * s, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Teardrop flame tip
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath();
        ctx.ellipse(px + flick * 0.8 * s, py - 4 * s, 2.1 * s, (4.8 + flick * 0.9) * s, flick * 0.14, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (ch.id === 'wedding') {
      // Gentle drifting marigold & rose petals
      for (let i = 0; i < 6; i++) {
        const prog = ((t * 0.16 + i * 0.17) % 1);
        const px = bx + (0.28 + 0.46 * ((i * 0.37 + 0.11) % 1) + Math.sin(t * 1.4 + i * 2) * 0.03) * bw;
        const py = by + (0.14 + prog * 0.62) * bh;
        const fade = Math.sin(prog * Math.PI);
        ctx.globalAlpha = alpha * fade * 0.62;
        ctx.fillStyle = i % 2 === 0 ? '#D98C36' : '#B84A42';
        ctx.beginPath();
        ctx.ellipse(px, py, 3.6 * s, 2.0 * s, t * 1.1 + i, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ch.id === 'vehicle-delivery') {
      drawSparkle(0.775, 0.245, 0.0, s * 1.05);
      drawSparkle(0.48, 0.49, 1.8, s * 0.8);
    } else if (ch.id === 'property-buying') {
      drawSparkle(0.45, 0.52, 0.5, s * 1.05);
    } else if (ch.id === 'haldi') {
      // Warm sunlit turmeric-gold motes
      for (let i = 0; i < 6; i++) {
        const prog = ((t * 0.18 + i * 0.19) % 1);
        const px = bx + (0.36 + 0.34 * ((i * 0.43 + 0.1) % 1) + Math.sin(t * 1.6 + i) * 0.025) * bw;
        const py = by + (0.56 - prog * 0.34) * bh;
        ctx.globalAlpha = alpha * Math.sin(prog * Math.PI) * 0.58;
        ctx.fillStyle = '#E5B23E';
        ctx.beginPath();
        ctx.arc(px, py, (2.2 + (i % 2) * 0.9) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if ((ch.motionId || ch.id) === 'music') {
      // Subtle warm acoustic shimmer near mic/singer
      for (let i = 0; i < 3; i++) {
        const prog = ((t * 0.24 + i * 0.33) % 1);
        const px = bx + (0.24 - prog * 0.10 + Math.sin(t * 2 + i) * 0.02) * bw;
        const py = by + (0.24 - prog * 0.16) * bh;
        ctx.globalAlpha = alpha * Math.sin(prog * Math.PI) * 0.45;
        ctx.fillStyle = '#C59A5B';
        ctx.beginPath();
        ctx.arc(px, py, 2.6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function init() {
    const hero = document.getElementById('hero');
    if (!hero || !hero.classList.contains('style-b-hero')) return;

    const track = hero.querySelector('.sb-scroll-track');
    const stage = hero.querySelector('.sb-stage');
    const eventsEl = hero.querySelector('.sb-events');
    const shimmerEl = hero.querySelector('.sb-lens-shimmer');
    const camWrapEl = hero.querySelector('.sb-cam-wrap');
    const dotsWrap = hero.querySelector('.sb-dots');
    const fillEl = hero.querySelector('.sb-track-fill');
    const prevBtn = hero.querySelector('#sb-prev');
    const nextBtn = hero.querySelector('#sb-next');
    const countEl = hero.querySelector('#sb-chapter-count');
    const titleEl = hero.querySelector('#sb-chapter-title');
    const captionEl = hero.querySelector('#sb-chapter-caption');
    const eyebrowEl = hero.querySelector('#sb-eyebrow');
    const headlineEl = hero.querySelector('#sb-headline');
    const taglineEl = hero.querySelector('#sb-tagline');
    const scrollDownBtn = hero.querySelector('#sb-scroll-down');
    const galleryBtn = hero.querySelector('#sb-cta-gallery');
    const enquireBtn = hero.querySelector('#sb-cta-enquire');

    if (!track || !stage || !eventsEl) return;

    // Create HiDPI 2.5D motion canvas inside .sb-events
    const canvas = document.createElement('canvas');
    canvas.className = 'sb-rig-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    eventsEl.innerHTML = '';
    eventsEl.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    const N = CHAPTERS.length;
    const motionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopMQ = window.matchMedia('(min-width: 900px)');

    let lang = (document.documentElement.lang || 'en').toLowerCase();
    if (!UI_COPY[lang]) lang = 'en';

    let targetP = 0;
    let currentP = 0;
    let activeIdx = 0;
    let rafId = 0;
    let lastTs = 0;
    let animTime = 0;
    let inView = true;
    let shimmerTimer = 0;
    let dissolveTimer = 0;
    let lastRenderedKey = '';
    let isScrollingProgrammatically = false;
    let cw = STAGE_W;
    let chH = STAGE_H;

    const images = new Array(N).fill(null);
    const loadingFlags = new Array(N).fill(false);
    const dots = [];

    function resizeCanvas() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(320, Math.round((rect.width || STAGE_W) * dpr));
      const nextH = Math.max(180, Math.round((rect.height || STAGE_H) * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        cw = nextW;
        chH = nextH;
      }
    }

    CHAPTERS.forEach((ch, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'sb-dot';
      dot.setAttribute('aria-label', `${idx + 1}. ${ch.en.label}`);
      if (idx === 0) dot.setAttribute('aria-current', 'step');
      dot.addEventListener('click', () => goToChapter(idx));
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function ensureLoaded(idx) {
      if (idx < 0 || idx >= N || loadingFlags[idx]) return;
      loadingFlags[idx] = true;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        images[idx] = img;
        drawFrame(animTime);
      };
      img.src = CHAPTERS[idx].src;
    }

    function preloadAround(idx) {
      ensureLoaded((idx + N) % N);
      ensureLoaded((idx + 1) % N);
      ensureLoaded((idx - 1 + N) % N);
    }

    function triggerLensShimmer() {
      if (!shimmerEl || motionMQ.matches) return;
      clearTimeout(shimmerTimer);
      shimmerEl.classList.remove('is-active');
      void shimmerEl.offsetWidth;
      shimmerEl.classList.add('is-active');
      if (camWrapEl) camWrapEl.classList.add('is-focusing');
      shimmerTimer = setTimeout(() => { shimmerEl.classList.remove('is-active'); if (camWrapEl) camWrapEl.classList.remove('is-focusing'); }, 340);
    }

    function setSceneTextImmediate(copy) {
      if (headlineEl) {
        headlineEl.innerHTML = `${copy.headlineMain} <em>${copy.headlineAccent}</em>`;
      }
      if (titleEl) titleEl.textContent = copy.label;
      if (captionEl) captionEl.textContent = copy.service;
    }

    function updateMeta(idx, immediate = false) {
      const ch = CHAPTERS[idx];
      if (!ch) return;
      const copy = ch[lang] || ch.en;
      const key = `${ch.id}:${lang}`;

      if (countEl) countEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;

      dots.forEach((d, i) => {
        const c = CHAPTERS[i][lang] || CHAPTERS[i].en;
        d.setAttribute('aria-label', `${i + 1}. ${c.label}`);
        if (i === idx) d.setAttribute('aria-current', 'step');
        else d.removeAttribute('aria-current');
      });

      // Keep both arrows active for seamless loop (Scene 9 -> Scene 1 and Scene 1 -> Scene 9)


    if (prevBtn) prevBtn.disabled = false;
      if (nextBtn) nextBtn.disabled = false;

      if (key === lastRenderedKey) return;
      lastRenderedKey = key;

      clearTimeout(dissolveTimer);
      if (immediate || motionMQ.matches || !headlineEl) {
        if (headlineEl) headlineEl.classList.remove('is-dissolving');
        if (titleEl) titleEl.classList.remove('is-dissolving');
        if (captionEl) captionEl.classList.remove('is-dissolving');
        setSceneTextImmediate(copy);
        return;
      }

      headlineEl.classList.add('is-dissolving');
      if (titleEl) titleEl.classList.add('is-dissolving');
      if (captionEl) captionEl.classList.add('is-dissolving');

      dissolveTimer = setTimeout(() => {
        setSceneTextImmediate(copy);
        // Trigger reflow so emerge transition always runs cleanly
        void headlineEl.offsetWidth;
        headlineEl.classList.remove('is-dissolving');
        if (titleEl) titleEl.classList.remove('is-dissolving');
        if (captionEl) captionEl.classList.remove('is-dissolving');
      }, 800);
    }

    function applyLanguage(newLang) {
      lang = UI_COPY[newLang] ? newLang : 'en';
      const u = UI_COPY[lang];
      if (eyebrowEl) eyebrowEl.textContent = u.eyebrow;
      if (taglineEl) taglineEl.textContent = u.tagline;
      if (galleryBtn) galleryBtn.textContent = u.gallery;
      if (enquireBtn) enquireBtn.textContent = u.enquire;
      if (scrollDownBtn) {
        scrollDownBtn.setAttribute('aria-label', u.scrollDown);
        scrollDownBtn.setAttribute('title', u.scrollDown);
      }
      if (prevBtn) prevBtn.setAttribute('aria-label', u.prev);
      if (nextBtn) nextBtn.setAttribute('aria-label', u.next);
      lastRenderedKey = '';
      updateMeta(activeIdx, true);
    }

    function drawChapter(idx, alpha, t) {
      const img = images[idx];
      if (!img || alpha <= 0.002) return;
      const ch = CHAPTERS[idx];

      const bh = chH * (ch.hp / 100);
      const bw = bh * (ch.w / ch.h);
      const bx = cw * (ch.cx / 100) - bw * 0.5;
      const by = chH * (ch.fy / 100) - bh;

      // 1. Soft subtle contact shadow on sandstone floor
      ctx.save();
      ctx.globalAlpha = alpha;
      const scx = cw * ((ch.cx + ch.sdx) / 100);
      const scy = chH * (ch.fy / 100) - chH * 0.004;
      const srX = cw * (ch.sw / 200);
      const srY = chH * 0.017;
      ctx.save();
      ctx.translate(scx, scy);
      ctx.scale(1, srY / Math.max(1, srX));
      const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, srX);
      sg.addColorStop(0, 'rgba(78, 54, 33, 0.25)');
      sg.addColorStop(0.55, 'rgba(78, 54, 33, 0.10)');
      sg.addColorStop(1, 'rgba(78, 54, 33, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, srX, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Under reduced motion: crisp static draw
      if (motionMQ.matches) {
        ctx.drawImage(img, bx, by, bw, bh);
        ctx.restore();
        return;
      }

      // 3. Articulated 8x8 bone-weighted 2D mesh (zero foot/car/house slide, zero seams)
      const cols = 8;
      const rows = 8;
      const aspect = ch.w / ch.h;
      const pts = new Array((rows + 1) * (cols + 1));

      for (let r = 0; r <= rows; r++) {
        const v = r / rows;
        for (let c = 0; c <= cols; c++) {
          const u = c / cols;
          const [du, dv] = displaceVertex(ch.motionId || ch.id, u, v, t, aspect);
          pts[r * (cols + 1) + c] = [
            u * img.naturalWidth,
            v * img.naturalHeight,
            bx + (u + du) * bw,
            by + (v + dv) * bh
          ];
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p00 = pts[r * (cols + 1) + c];
          const p10 = pts[r * (cols + 1) + c + 1];
          const p01 = pts[(r + 1) * (cols + 1) + c];
          const p11 = pts[(r + 1) * (cols + 1) + c + 1];
          drawTexturedTriangle(ctx, img, p00[0], p00[1], p10[0], p10[1], p11[0], p11[1], p00[2], p00[3], p10[2], p10[3], p11[2], p11[3]);
          drawTexturedTriangle(ctx, img, p00[0], p00[1], p11[0], p11[1], p01[0], p01[1], p00[2], p00[3], p11[2], p11[3], p01[2], p01[3]);
        }
      }

      ctx.restore();

      // 4. Subtle painterly event-specific micro-effects (candle flames, key/ring glints, petals, haldi motes)
      drawMicroEffects(ctx, ch, bx, by, bw, bh, t, alpha);
    }

    function drawFrame(t) {
      if (!ctx) return;
      ctx.clearRect(0, 0, cw, chH);

      const clamped = Math.max(0, Math.min(1, currentP));
      const pos = clamped * (N - 1);
      const nearest = Math.round(pos);

      if (nearest !== activeIdx) {
        activeIdx = nearest;
        updateMeta(activeIdx);
        preloadAround(activeIdx);
        triggerLensShimmer();
      }

      if (fillEl) fillEl.style.width = `${clamped * 100}%`;

      for (let i = 0; i < N; i++) {
        const dist = Math.abs(pos - i);
        if (dist >= 0.999) continue;
        ensureLoaded(i);
        const raw = 1 - dist;
        const alpha = motionMQ.matches ? (i === nearest ? 1 : 0) : 0.5 - 0.5 * Math.cos(Math.PI * raw);
        drawChapter(i, alpha, t);
      }
    }

    function tick(ts) {
      rafId = 0;
      if (document.hidden || !inView) return;
      if(document.documentElement.matches('.rws-intro-live,.rws-intro-wait')){
        rafId=requestAnimationFrame(tick);lastTs=0;return;
      }

      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      animTime += dt;

      if (motionMQ.matches) {
        currentP = targetP;
        drawFrame(0);
        return;
      }

      const diff = targetP - currentP;
      if (Math.abs(diff) < 0.0004) currentP = targetP;
      else currentP += diff * (1 - Math.exp(-9.5 * dt));

      drawFrame(animTime);
      // Continuous 60 FPS idle character motion loop while hero is visible
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && !document.hidden && inView) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function isScrollScrubActive() {
      return desktopMQ.matches && !motionMQ.matches;
    }

    function syncFromScroll() {
      if (!isScrollScrubActive() || isScrollingProgrammatically) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      targetP = Math.max(0, Math.min(1, -rect.top / scrollable));
      startLoop();
    }

    function goToChapter(idx) {
      const clampedIdx = ((idx % N) + N) % N;
      const destP = clampedIdx / (N - 1);
      preloadAround(clampedIdx);

      if (isScrollScrubActive()) {
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        isScrollingProgrammatically = true;
        targetP = destP;
        startLoop();
        window.scrollTo({ top: trackTop + destP * scrollable, behavior: 'smooth' });
        setTimeout(() => { isScrollingProgrammatically = false; }, 520);
      } else {
        targetP = destP;
        if (motionMQ.matches) {
          currentP = destP;
          drawFrame(0);
        } else {
          startLoop();
        }
      }
    }

        if (scrollDownBtn) {
      scrollDownBtn.addEventListener('click', () => {
        const nextSection = hero.nextElementSibling || document.querySelector('.story-track') || document.getElementById('portfolio');
        if (!nextSection) return;
        const targetTop = Math.max(0, Math.round(nextSection.getBoundingClientRect().top + window.scrollY));
        isScrollingProgrammatically = true;
        window.scrollTo({ top: targetTop, behavior: motionMQ.matches ? 'instant' : 'smooth' });
        setTimeout(() => { isScrollingProgrammatically = false; }, motionMQ.matches ? 50 : 750);
      });
    }
if (prevBtn) prevBtn.addEventListener('click', () => goToChapter(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToChapter(activeIdx + 1));

    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goToChapter(activeIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goToChapter(activeIdx - 1); }
      else if (e.key === 'Home') { e.preventDefault(); goToChapter(0); }
      else if (e.key === 'End') { e.preventDefault(); goToChapter(N - 1); }
    });

    let touchStartX = 0, touchStartY = 0, touchTracking = false;
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchTracking = true;
    }, { passive: true });

    stage.addEventListener('touchend', (e) => {
      if (!touchTracking || !e.changedTouches.length) return;
      touchTracking = false;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        goToChapter(dx < 0 ? activeIdx + 1 : activeIdx - 1);
      }
    }, { passive: true });

    const ro = new ResizeObserver(() => {
      resizeCanvas();
      drawFrame(animTime);
    });
    ro.observe(stage);

    window.addEventListener('scroll', syncFromScroll, { passive: true });
    window.addEventListener('resize', () => { resizeCanvas(); syncFromScroll(); }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && inView) startLoop();
      else stopLoop();
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        inView = entries[0] ? entries[0].isIntersecting : true;
        if (inView) { resizeCanvas(); syncFromScroll(); startLoop(); }
        else stopLoop();
      }, { rootMargin: '120px 0px' });
      io.observe(hero);
    }

    window.addEventListener('style-b:language', (e) => {
      if (e && e.detail && e.detail.lang) applyLanguage(e.detail.lang);
    });

    resizeCanvas();
    applyLanguage(lang);
    preloadAround(0);
    drawFrame(0);
    startLoop();

    // Auto-slide Hero chapters gently without hijacking page scroll
    let heroAutoPausedUntil = 0;
    let heroHovering = false;
    const pauseHeroAuto = (ms = 7000) => { heroAutoPausedUntil = performance.now() + ms; };
    stage.addEventListener('mouseenter', () => { heroHovering = true; });
    stage.addEventListener('mouseleave', () => { heroHovering = false; });
    stage.addEventListener('pointerdown', () => pauseHeroAuto(8000), { passive: true });
    window.addEventListener('wheel', () => { if (inView) pauseHeroAuto(7000); }, { passive: true });
    if (prevBtn) prevBtn.addEventListener('click', () => pauseHeroAuto(8000));
    if (nextBtn) nextBtn.addEventListener('click', () => pauseHeroAuto(8000));
    window.setInterval(() => {
      if (!inView || document.hidden || heroHovering || motionMQ.matches) return;
      if (performance.now() < heroAutoPausedUntil) return;
      const nextIdx = (activeIdx + 1) % N;
      preloadAround(nextIdx);
      targetP = nextIdx / Math.max(1, N - 1);
      startLoop();
    }, 8900);

    const warmRest = () => { for (let i = 2; i < N; i++) ensureLoaded(i); };
    if ('requestIdleCallback' in window) requestIdleCallback(warmRest, { timeout: 2500 });
    else setTimeout(warmRest, 1500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
