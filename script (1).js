/**
 * CHAITANYA SINGH — Portfolio JS
 * Covers:
 *  1. Particle Canvas Background
 *  2. Custom Cursor
 *  3. Navbar scroll behaviour + active link
 *  4. Mobile hamburger menu
 *  5. Typing effect (Hero subtitle)
 *  6. Scroll-reveal (IntersectionObserver)
 *  7. Counter animations (About stats)
 *  8. Skill progress bar animations
 *  9. Avatar parallax / tilt on hover
 * 10. Contact form feedback
 * 11. Back-to-top button
 * 12. Skill pill hover cursor feedback
 */

/* ─────────────────────────────────────────────────────────
   1. PARTICLE CANVAS BACKGROUND
   Creates a network of drifting nodes connected by lines.
──────────────────────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('bgCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles;
  const PARTICLE_COUNT = 90;
  const MAX_DIST       = 140;   // distance to draw connection line
  const MOUSE_RADIUS   = 160;   // repulsion radius

  let mouse = { x: null, y: null };

  // Track mouse for repulsion effect
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Resize canvas to fill viewport
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  // Build particle objects
  function createParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x:    Math.random() * W,
        y:    Math.random() * H,
        vx:   (Math.random() - 0.5) * 0.45,
        vy:   (Math.random() - 0.5) * 0.45,
        r:    Math.random() * 1.8 + 0.6,
        // each particle gets a colour — mostly cyan, some violet, a few white
        hue:  Math.random() < 0.6 ? 191 : (Math.random() < 0.5 ? 278 : 210),
        alpha: Math.random() * 0.5 + 0.2,
      });
    }
  }

  // Draw one frame
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Update + draw particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Mouse repulsion
      if (mouse.x !== null) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_RADIUS) {
          const force = (MOUSE_RADIUS - d) / MOUSE_RADIUS * 0.8;
          p.vx += (dx / d) * force * 0.4;
          p.vy += (dy / d) * force * 0.4;
        }
      }

      // Speed clamping
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > 1.2) { p.vx *= 0.95; p.vy *= 0.95; }

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      // Draw particle dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, ${p.alpha})`;
      ctx.fill();

      // Draw connection lines to nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const q  = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_DIST) {
          const opacity = (1 - d / MAX_DIST) * 0.25;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `hsla(191, 100%, 65%, ${opacity})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  // Init
  resize();
  createParticles();
  draw();

  window.addEventListener('resize', () => {
    resize();
    createParticles(); // re-spread on resize
  });
})();


/* ─────────────────────────────────────────────────────────
   2. CUSTOM CURSOR
──────────────────────────────────────────────────────────── */
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let ringX = 0, ringY = 0;
  let dotX  = 0, dotY  = 0;

  window.addEventListener('mousemove', e => {
    dotX  = e.clientX;
    dotY  = e.clientY;
    dot.style.left = dotX + 'px';
    dot.style.top  = dotY + 'px';
  });

  // Ring follows with slight lag
  function animateRing() {
    ringX += (dotX - ringX) * 0.14;
    ringY += (dotY - ringY) * 0.14;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Expand ring on interactive elements
  const interactives = 'a, button, .skill-pill, .project-card, .contact-card, .cert-chip, .social-pill';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactives)) document.body.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactives)) document.body.classList.remove('cursor-hover');
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  });
})();


/* ─────────────────────────────────────────────────────────
   3. NAVBAR — scroll-based style + active-link highlight
──────────────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const links  = document.querySelectorAll('.nav-link');

  // Sections for active tracking
  const sections = document.querySelectorAll('section[id]');

  function onScroll() {
    // Add/remove 'scrolled' style
    navbar.classList.toggle('scrolled', window.scrollY > 40);

    // Highlight the nav link for the section in view
    let current = '';
    sections.forEach(sec => {
      const top    = sec.offsetTop - 120;
      const bottom = top + sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        current = sec.getAttribute('id');
      }
    });
    links.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) link.classList.add('active');
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ─────────────────────────────────────────────────────────
   4. MOBILE HAMBURGER MENU
──────────────────────────────────────────────────────────── */
(function initHamburger() {
  const btn      = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (!btn || !navLinks) return;

  btn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen);
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      btn.classList.remove('open');
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!navLinks.contains(e.target) && e.target !== btn) {
      navLinks.classList.remove('open');
      btn.classList.remove('open');
    }
  });
})();


/* ─────────────────────────────────────────────────────────
   5. TYPING EFFECT  (Hero subtitle)
──────────────────────────────────────────────────────────── */
(function initTyping() {
  const el = document.getElementById('typingText');
  if (!el) return;

  const phrases = [
    'ML Engineer',
    'AI Researcher',
    'Quantum ML Enthusiast',
    'Backend Builder',
    'Deep Learning Engineer',
    'IEEE-Published Author',
  ];

  let pIdx    = 0;
  let cIdx    = 0;
  let deleting = false;
  const typingSpeed   = 80;
  const deletingSpeed = 45;
  const pauseAfterType = 2000;
  const pauseAfterDel  = 400;

  function tick() {
    const phrase = phrases[pIdx];

    if (!deleting) {
      // Type next character
      cIdx++;
      el.textContent = phrase.slice(0, cIdx);
      if (cIdx === phrase.length) {
        // Pause then start deleting
        setTimeout(() => { deleting = true; tick(); }, pauseAfterType);
        return;
      }
    } else {
      // Delete a character
      cIdx--;
      el.textContent = phrase.slice(0, cIdx);
      if (cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        setTimeout(tick, pauseAfterDel);
        return;
      }
    }

    setTimeout(tick, deleting ? deletingSpeed : typingSpeed);
  }

  tick();
})();


/* ─────────────────────────────────────────────────────────
   6. SCROLL-REVEAL ANIMATION  (IntersectionObserver)
──────────────────────────────────────────────────────────── */
(function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger delay based on sibling index within same parent
          const siblings = Array.from(entry.target.parentElement.children)
            .filter(el => el.classList.contains('reveal'));
          const idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = (idx * 80) + 'ms';
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  items.forEach(item => observer.observe(item));
})();


/* ─────────────────────────────────────────────────────────
   7. COUNTER ANIMATION  (About stats)
──────────────────────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el       = entry.target;
        const target   = parseFloat(el.dataset.target);
        const decimals = parseInt(el.dataset.decimals) || 0;
        const duration = 1600; // ms
        const start    = performance.now();

        function update(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const eased    = 1 - Math.pow(1 - progress, 3);
          el.textContent = (eased * target).toFixed(decimals);
          if (progress < 1) requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => observer.observe(c));
})();


/* ─────────────────────────────────────────────────────────
   8. SKILL PROGRESS BAR ANIMATION
──────────────────────────────────────────────────────────── */
(function initBars() {
  const bars = document.querySelectorAll('.bar-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const bar   = entry.target;
        const width = bar.dataset.width;
        // Trigger CSS transition by setting width
        requestAnimationFrame(() => {
          bar.style.width = width + '%';
        });
        observer.unobserve(bar);
      });
    },
    { threshold: 0.5 }
  );

  bars.forEach(b => observer.observe(b));
})();


/* ─────────────────────────────────────────────────────────
   9. AVATAR TILT / PARALLAX
   The avatar card subtly tilts towards the cursor.
──────────────────────────────────────────────────────────── */
(function initAvatarTilt() {
  const card = document.getElementById('avatarCard');
  if (!card) return;

  card.addEventListener('mousemove', e => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);
    const dy     = (e.clientY - cy) / (rect.height / 2);
    const rotX   = -dy * 14;
    const rotY   =  dx * 14;
    card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease';
  });
})();


/* ─────────────────────────────────────────────────────────
   10. CONTACT FORM  (client-side feedback only)
──────────────────────────────────────────────────────────── */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');

    // Loading state
    btn.disabled = true;
    btn.innerHTML = '<i class="ri-loader-4-line" style="animation:spin 0.8s linear infinite"></i> Sending…';

    // Simulate async (replace with real fetch() to a backend / EmailJS)
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = '<i class="ri-check-line"></i> Message Sent!';
      btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';

      if (note) {
        note.style.display = 'block';
        note.style.color   = '#86efac';
        note.textContent   = '✓ Thanks for reaching out will get back to you soon.';
      }

      form.reset();

      // Reset button after 4 s
      setTimeout(() => {
        btn.innerHTML = '<i class="ri-send-plane-2-fill"></i> Send Message';
        btn.style.background = '';
      }, 4000);
    }, 1400);
  });
})();

/* Spin keyframe injected via JS for the loading spinner */
(function addSpinStyle() {
  const style = document.createElement('style');
  style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(style);
})();


/* ─────────────────────────────────────────────────────────
   11. BACK-TO-TOP BUTTON
──────────────────────────────────────────────────────────── */
(function initBackTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────────────────────
   12. SMOOTH SCROLL for nav links
──────────────────────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  });
});


/* ─────────────────────────────────────────────────────────
   13. PROJECT CARD — subtle scan-line hover effect
──────────────────────────────────────────────────────────── */
(function initCardScanline() {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const y    = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--scan-y', y + '%');
    });
  });
})();