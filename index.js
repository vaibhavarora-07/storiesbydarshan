if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo({ top: 0, left: 0, behavior: 'instant' });


function bootGsap() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }
}
bootGsap();

/* ─── PRELOADER ─── */
function revealHero() {
  const pre = document.getElementById('preloader');
  if (pre) pre.style.display = 'none';
  document.body.classList.add('is-ready');
  if (typeof gsap === 'undefined') {
    ['#heroTitle', '#heroSub'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el) { el.style.opacity = '1'; el.style.transform = 'none'; }
    });
    const line = document.getElementById('heroLine');
    if (line) line.style.width = '56px';
    startSlideshow();
    return;
  }
  /* Make hero container visible immediately — words will animate via split-text */
  const heroTitleEl = document.querySelector('.hero-title');
  if (heroTitleEl) gsap.set(heroTitleEl, { opacity: 1 });

  /* Hero line */
  gsap.to('#heroLine', { width:'56px', duration:0.9, ease:'power2.out', delay:0.4 });

  /* Hero sub — fade up */
  const heroSubEl = document.querySelector('.hero-sub');
  if (heroSubEl) {
    gsap.set(heroSubEl, { opacity: 0, y: 24 });
    gsap.to(heroSubEl, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', delay: 0.85 });
  }

  startSlideshow();
  /* 0.2s delay on hero heading words so they visibly animate as page appears */
  initScrollAnimations(0.2);
}

function runPreloader() {
  bootGsap();
  const pre     = document.getElementById('preloader');
  const logo    = document.getElementById('preloaderLogo');
  const name    = document.getElementById('preloaderName');
  const tag     = document.getElementById('preloaderTag');
  const bar     = document.getElementById('preloaderBar');
  const percent = document.getElementById('preloaderPercent');
  const wrap    = document.querySelector('.preloader-progress-wrap');

  if (!pre) { revealHero(); return; }

  if (logo && typeof LOGO_LIGHT !== 'undefined') logo.src = LOGO_LIGHT;

  if (typeof gsap === 'undefined') {
    if (bar) bar.style.width = '100%';
    if (percent) percent.textContent = '100%';
    pre.style.display = 'none';
    revealHero();
    return;
  }

  const progress = { val: 0 };
  const updatePercent = () => {
    const n = Math.round(progress.val);
    if (percent) percent.textContent = n + '%';
    if (bar) bar.style.width = n + '%';
  };

  gsap.timeline()
    .to(logo, { opacity:1, scale:1, duration:0.7, ease:'power2.out', delay:0.15 })
    .to(name, { opacity:1, y:0, duration:0.6, ease:'power2.out' }, '-=0.35')
    .to(tag,  { opacity:1, duration:0.5, ease:'power2.out' }, '-=0.3')
    .to(wrap, { opacity:1, duration:0.4, ease:'power2.out' }, '-=0.2')
    .to(progress, {
      val: 100,
      duration: 2.4,
      ease: 'power1.inOut',
      onUpdate: updatePercent,
      onComplete: () => {
        gsap.to(pre, {
          yPercent: -100,
          duration: 0.85,
          ease: 'power3.inOut',
          delay: 0.2,
          onComplete: revealHero
        });
      }
    });
}

window.addEventListener('load', runPreloader);

setTimeout(() => {
  const pre = document.getElementById('preloader');
  if (pre && pre.style.display !== 'none') revealHero();
}, 8000);



/* ─── HERO SLIDESHOW ─── */
let slideIdx = 0;
const slides = document.querySelectorAll('.hero-slide');
const dots   = document.querySelectorAll('.hero-dot');
let slideshowTimer = null;

function goToSlide(n) {
  if (!slides.length) return;
  slides[slideIdx]?.classList.remove('active');
  dots[slideIdx]?.classList.remove('active');
  slideIdx = n;
  slides[slideIdx]?.classList.add('active');
  dots[slideIdx]?.classList.add('active');
}
function nextSlide() {
  if (slides.length < 2) return;
  goToSlide((slideIdx + 1) % slides.length);
}
function startSlideshow() {
  if (slideshowTimer) clearInterval(slideshowTimer);
  if (slides.length < 2) return;
  slideshowTimer = setInterval(nextSlide, 4500);
}






/* ─── NAVBAR ─── */
let currentPage = 'home';

const LOGO_LIGHT = 'light_logo_transperent_3.png';
const LOGO_DARK  = 'light_logo_transperent_2.png';

function setNavStyle(isDark) {
  const nb  = document.getElementById('navbar');
  const img = document.getElementById('navLogoImg');
  if (!nb || !img) return;
  nb.classList.toggle('dark-nav',  isDark);
  nb.classList.toggle('light-nav', !isDark);
  img.setAttribute('src', isDark ? LOGO_LIGHT : LOGO_DARK);
  img.style.height = '60px';
  img.style.width  = 'auto';
  img.style.maxWidth = '220px';
}

window.addEventListener('scroll', () => {
  const nb = document.getElementById('navbar');
  nb.classList.toggle('scrolled', window.scrollY > 60);
  if (currentPage === 'home') {
    const heroH = document.querySelector('.hero')?.offsetHeight || window.innerHeight;
    setNavStyle(window.scrollY < heroH - 80);
  }
});






/* ─── PAGE ROUTING ─── */
const darkBgPages = ['home','commercial','wedding'];

function navigateTo(page) {
  // window.scrollTo(0, 0); 
  if (page === currentPage) return;
  if (typeof gtag !== 'undefined') gtag('event','page_view',{page_path:'/'+page});
  const outEl = document.getElementById('page-' + currentPage);
  const inEl  = document.getElementById('page-' + page);
  const leavingPage = currentPage;
  gsap.to(outEl, { opacity:0, duration:0.3, onComplete: () => {
    outEl.classList.remove('active');
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    /* Reset ALL animations on the page we're leaving so they replay next visit */
    resetPageAnimations(leavingPage);

    inEl.classList.add('active');
    inEl.style.opacity = 0;
    gsap.to(inEl, { opacity:1, duration:0.4, ease:'power2.out' });
    currentPage = page;
    updateNavLinks(page);
    setNavStyle(darkBgPages.includes(page));
    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    /* Small delay so the page is fully visible before observers fire */
    setTimeout(() => initScrollAnimations(), 50);
  }});
}

function updateNavLinks(page) {
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
}

/* ═══════════════════════════════════════════════════
   SPLIT TEXT WORD-REVEAL ANIMATION SYSTEM
   ─ Each word slides up from behind a clip mask.
   ─ Uses IntersectionObserver (works on SPA hidden pages).
   ─ Handles TEXT_NODE, BR, EM, SPAN, any inline child.
   ─ Preserves display:block on EM/SPAN by wrapping the
     whole element, not its words, when it's block-level.
═══════════════════════════════════════════════════ */

/* Build a single word chip: outer (overflow:hidden) + inner (.st-word) */
function _makeWordChip(tag, text, extraStyle) {
  const outer = document.createElement('span');
  outer.className = 'st-word-wrap';
  const inner = document.createElement(tag || 'span');
  inner.className = 'st-word';
  if (extraStyle) inner.style.cssText = extraStyle;
  inner.textContent = text;
  outer.appendChild(inner);
  return outer;
}

/* Split one element's direct children into animated word chips.
   Inline children (EM, STRONG, SPAN without display:block) have
   their words split individually.
   Block-level children (EM/SPAN with display:block) are wrapped
   whole as a single chip so their layout isn't destroyed. */
function splitTextIntoWords(el) {
  if (el._splitDone) return;
  el._splitDone = true;

  const frag = document.createDocumentFragment();

  el.childNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      /* Plain text — split into individual word chips */
      node.textContent.split(/(\s+)/).forEach(part => {
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else if (part) {
          frag.appendChild(_makeWordChip('span', part, ''));
        }
      });

    } else if (node.nodeName === 'BR') {
      frag.appendChild(document.createElement('br'));

    } else if (node.nodeType === Node.ELEMENT_NODE) {
      /* For any element child, check computed display after a quick
         clone-probe, or just check inline style/tag heuristics.
         EM/SPAN with display:block (like .comm-approach__heading em)
         → wrap the whole element as one chip preserving its tag. */
      const tag = node.nodeName.toLowerCase();
      const isBlock = node.style && node.style.display === 'block';

      if (isBlock) {
        /* Wrap the whole block element as one animated chip */
        const outer = document.createElement('span');
        outer.className = 'st-word-wrap';
        outer.style.cssText = 'display:block;overflow:hidden;';
        const inner = node.cloneNode(true);
        inner.classList.add('st-word');
        /* Remove any inline display that would break block layout */
        outer.appendChild(inner);
        frag.appendChild(outer);
      } else {
        /* Inline element (em, strong, span without block) — split words */
        node.textContent.trim().split(/\s+/).forEach((word, i) => {
          if (!word) return;
          const outer = document.createElement('span');
          outer.className = 'st-word-wrap';
          const inner = document.createElement(tag);
          inner.className = 'st-word';
          /* Copy classes from original node */
          if (node.className) {
            node.classList.forEach(c => inner.classList.add(c));
          }
          inner.textContent = word;
          outer.appendChild(inner);
          frag.appendChild(outer);
          /* Add space between words */
          if (i < node.textContent.trim().split(/\s+/).length - 1) {
            frag.appendChild(document.createTextNode(' '));
          }
        });
      }
    }
  });

  el.innerHTML = '';
  el.appendChild(frag);
}

/* ─── ANIMATION OBSERVER REGISTRY ───────────────────────────────────────
   We keep a list of every observer we create so that when a page is hidden
   we can disconnect them all and re-register fresh ones when it shows again.
   This makes EVERY scroll animation replay each time the user visits a page.
──────────────────────────────────────────────────────────────────────── */
const _animObservers = new Map(); // pageId → [IntersectionObserver, ...]

function _registerObs(pageId, obs) {
  if (!_animObservers.has(pageId)) _animObservers.set(pageId, []);
  _animObservers.get(pageId).push(obs);
}

/* Disconnect & clear observers for a page, and reset all animated elements
   back to their hidden start state so they re-animate on the next visit. */
function resetPageAnimations(pageId) {
  const obsList = _animObservers.get(pageId) || [];
  obsList.forEach(obs => obs.disconnect());
  _animObservers.delete(pageId);

  const pageEl = document.getElementById('page-' + pageId);
  if (!pageEl) return;

  /* Reset split-text words back to hidden */
  pageEl.querySelectorAll('.anim-heading').forEach(el => {
    el._stInit = false;
    const words = el.querySelectorAll('.st-word');
    if (words.length) gsap.set(words, { y: '105%' });
  });

  /* Reset fade-up elements */
  pageEl.querySelectorAll('.reveal:not(.anim-heading), .anim-fade').forEach(el => {
    el._revealInit = false;
    el._fadeInit = false;
    gsap.set(el, { opacity: 0, y: 28 });
  });

  /* Reset stagger children */
  pageEl.querySelectorAll('.anim-stagger').forEach(parent => {
    parent._staggerInit = false;
    gsap.set(Array.from(parent.children), { opacity: 0, y: 32 });
  });
}

/* Animate a heading: each word clips up from behind overflow:hidden wrapper.
   Split is done once (splitTextIntoWords guards with el._splitDone).
   The observer is re-created every visit (el._stInit is cleared in reset). */
function animateSplitText(el, pageId, extraDelay) {
  splitTextIntoWords(el);
  const words = el.querySelectorAll('.st-word');
  if (!words.length) return;

  /* Reset to hidden before observing */
  gsap.set(words, { y: '105%' });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      obs.unobserve(el);
      gsap.to(words, {
        y: '0%',
        duration: 1.4,
        ease: 'expo.out',
        stagger: 0.09,
        delay: extraDelay || 0
      });
    });
  }, { threshold: 0.05 });

  obs.observe(el);
  if (pageId) _registerObs(pageId, obs);
}

/* Fade-up: opacity 0 + translateY → visible. Replays on every page visit. */
function animateFadeUp(el, pageId, yAmt, dur, extraDelay) {
  gsap.set(el, { opacity: 0, y: yAmt || 28 });
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      obs.unobserve(el);
      gsap.to(el, {
        opacity: 1, y: 0,
        duration: dur || 1.0,
        ease: 'power3.out',
        delay: extraDelay || 0
      });
    });
  }, { threshold: 0.05 });
  obs.observe(el);
  if (pageId) _registerObs(pageId, obs);
}

/* ─── SCROLL ANIMATIONS ─── */
function initScrollAnimations(heroDelay) {
  /* Determine which page is currently active */
  const activePage = document.querySelector('.page.active');
  const pageId = activePage ? activePage.id.replace('page-', '') : null;

  /* ── 1. SPLIT-TEXT headings (.anim-heading) ── */
  const scope = activePage || document;
  scope.querySelectorAll('.anim-heading').forEach(el => {
    if (el._stInit) return;
    el._stInit = true;
    const isHero = el.classList.contains('hero-title') || el.classList.contains('page-hero-title');
    const inFooter = !!el.closest('.sbd-footer-wrapper, .cinematic-footer');
    const delay = isHero && heroDelay ? heroDelay : inFooter ? 0.75 : 0;
    animateSplitText(el, pageId, delay);
  });

  /* ── 2. Generic reveal (.reveal) ── */
  scope.querySelectorAll('.reveal').forEach(el => {
    if (el.classList.contains('anim-heading')) return;
    if (el._revealInit) return;
    el._revealInit = true;
    animateFadeUp(el, pageId, 28, 1.0);
  });

  /* ── 3. Generic fade (.anim-fade) ── */
  scope.querySelectorAll('.anim-fade').forEach(el => {
    if (el._fadeInit) return;
    el._fadeInit = true;
    const inFooter = !!el.closest('.sbd-footer-wrapper, .cinematic-footer');
    animateFadeUp(el, pageId, 24, 1.5, inFooter ? 0.75 : 0);
  });

  /* ── 4. Staggered children (.anim-stagger) ── */
  scope.querySelectorAll('.anim-stagger').forEach(parent => {
    if (parent._staggerInit) return;
    parent._staggerInit = true;
    const children = Array.from(parent.children);
    gsap.set(children, { opacity: 0, y: 32 });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        obs.unobserve(parent);
        gsap.to(children, { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', stagger: 0.12 });
      });
    }, { threshold: 0.05 });
    obs.observe(parent);
    if (pageId) _registerObs(pageId, obs);
  });

  /* ── 5. Counters (.stat-num[data-target]) ── */
  scope.querySelectorAll('.stat-num[data-target]').forEach(el => {
    if (el._counted) return;
    el._counted = true;
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        obs.unobserve(el);
        gsap.to({ val: 0 }, {
          val: target, duration: 1.8, ease: 'power2.out',
          onUpdate: function() { el.textContent = Math.round(this.targets()[0].val) + suffix; },
          onComplete: () => { el.textContent = target + suffix; }
        });
      });
    }, { threshold: 0.1 });
    obs.observe(el);
    if (pageId) _registerObs(pageId, obs);
  });

  /* ── 6. Legacy [data-count] counters ── */
  scope.querySelectorAll('[data-count]').forEach(el => {
    if (el._oldCounted) return;
    el._oldCounted = true;
    const target = parseInt(el.dataset.count);
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        obs.unobserve(el);
        gsap.to({ val: 0 }, {
          val: target, duration: 1.8, ease: 'power2.out',
          onUpdate: function() {
            const v = Math.round(this.targets()[0].val);
            el.textContent = v + (v >= target && target > 50 ? '+' : '');
          },
          onComplete: () => { el.textContent = target + (target > 50 ? '+' : ''); }
        });
      });
    }, { threshold: 0.1 });
    obs.observe(el);
    if (pageId) _registerObs(pageId, obs);
  });
}

/* ─── MOBILE MENU ─── */
function toggleMobile() {
  const menu = document.getElementById('mobileMenu');
  const ham  = document.getElementById('hamburger');
  const isOpen = menu.classList.contains('open');
  if (isOpen) {
    menu.classList.remove('open');
    ham.classList.remove('open');
    setTimeout(() => menu.style.display = 'none', 300);
  } else {
    menu.style.display = 'flex';
    requestAnimationFrame(() => menu.classList.add('open'));
    ham.classList.add('open');
  }
}















/* ═══════════════════════════════════════════════════════
   STORIES BY DARSHAN — Wedding Films Page
   wedding-films.js  (v2)
═══════════════════════════════════════════════════════ */
'use strict';

/* ──────────────────────────────────────────────────────
   1. HERO — poster fallback when video file missing
────────────────────────────────────────────────────── */
(function () {
  const vid = document.querySelector('.hero__video');
  if (!vid) return;
  vid.addEventListener('error', () => { vid.style.display = 'none'; });
  vid.play().catch(() => {});
})();


/* ──────────────────────────────────────────────────────
   2. SCROLL REVEAL — IntersectionObserver
────────────────────────────────────────────────────── */
(function () {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.10 });
  els.forEach(el => io.observe(el));
})();


/* ──────────────────────────────────────────────────────
   3. WORKS CAROUSEL — ultra-smooth rAF-based infinite scroll
   Strategy:
   · Clone the card set once in JS (so HTML stays clean — no manual duplication needed)
   · Drive translateX via requestAnimationFrame for perfectly smooth motion
   · Pause on hover/touch; resume on leave
────────────────────────────────────────────────────── */
(function () {
  const track = document.getElementById('worksTrack');
  if (!track) return;

  /* ── Clone children for seamless loop ── */
  const originals = Array.from(track.children);
  originals.forEach(card => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });

  /* Tell CSS we're taking over animation */
  track.classList.add('js-driven');

  const SPEED = 0.55;
  let SPEED_DIR = -1; /* -1 = left (default), 1 = right */
  let x = 0;
  let paused = false;
  let rafId;

  function getHalfWidth() {
    /* half of total track (originals only) */
    return track.scrollWidth / 2;
  }

  function tick() {
    if (!paused) {
      x += SPEED * SPEED_DIR;
      const half = getHalfWidth();
          /* Loop in BOTH directions */
      if (x <= -half) {
        x = 0;           /* scrolled too far left — reset */
      }
      if (x > 0) {
        x = -half + 1;   /* scrolled too far right — jump to end */
      }
      track.style.transform = `translateX(${x}px)`;
    }
    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);

  /* Pause on hover */
  // track.addEventListener('mouseenter', () => { paused = true; });
  // track.addEventListener('mouseleave', () => { paused = false; });

  const wrap = track.closest('.works__carousel-wrap') || track.parentElement;

wrap.addEventListener('mousemove', (e) => {
  const rect = wrap.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const edgeZone = rect.width * 0.12; /* 12% from each edge */

  if (x < edgeZone) {
    paused = false;
    SPEED_DIR = 1; /* scroll right (reverse) */
  } else if (x > rect.width - edgeZone) {
    paused = false;
    SPEED_DIR = -1; /* scroll left (normal) */
  } else {
    paused = true;
    SPEED_DIR = -1;
  }
});

wrap.addEventListener('mouseleave', () => {
  paused = false;
  SPEED_DIR = -1;
});




  /* Pause on touch */
  let touchX = 0;
  track.addEventListener('touchstart', e => {
    touchX = e.touches[0].clientX;
    paused = true;
  }, { passive: true });
  track.addEventListener('touchend', () => {
    paused = false;
  }, { passive: true });

  /* Pause when tab hidden */
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
  });
})();


/* ──────────────────────────────────────────────────────
   4. CINEMA VIDEO — fallback poster
────────────────────────────────────────────────────── */
(function () {
  const vid = document.querySelector('.cinema__video');
  if (!vid) return;
  vid.addEventListener('error', () => { vid.style.display = 'none'; });
  vid.play().catch(() => {});
})();


/* ──────────────────────────────────────────────────────
   5. LAZY VIDEO PLAY via IntersectionObserver
   (Mosaic & any in-page videos play only when visible)
────────────────────────────────────────────────────── */
(function () {
  const videos = document.querySelectorAll('video:not(.hero__video):not(.cinema__video)');
  if (!videos.length) return;
  const vio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.play().catch(() => {});
      } else {
        e.target.pause();
      }
    });
  }, { threshold: 0.15 });
  videos.forEach(v => vio.observe(v));
})();


/* ──────────────────────────────────────────────────────
   6. SMOOTH ANCHOR SCROLL
────────────────────────────────────────────────────── */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();








/* ── YouTube inline card player ── */
function closeYTCard(wrap) {
  const iframe = wrap.querySelector('iframe');
  if (!iframe) return;
  iframe.remove();
  wrap.querySelector('img').classList.remove('hidden');
  wrap.querySelector('.work-card__play').classList.remove('hidden');
}

/* ── Commercial grid card player ── */
function closeCommCard(wrap) {
  const video = wrap.querySelector('video');
  if (!video) return;

  video.pause();
  video.remove();

  wrap.querySelector('img').classList.remove('hidden');
  wrap.querySelector('.vc-play').classList.remove('hidden');
}

function openCommCard(card) {
  const wrap = card.querySelector('.vc-img-wrap');
  const videoPath = wrap.getAttribute('data-video');
  if (!videoPath) return;

  /* Toggle off if already playing */
  if (wrap.querySelector('video')) {
    closeCommCard(wrap);
    return;
  }

  /* Close any other playing card */
  document.querySelectorAll('#page-commercial .vc-img-wrap video').forEach(existing => {
    closeCommCard(existing.closest('.vc-img-wrap'));
  });

  /* Hide thumbnail and play icon */
  wrap.querySelector('img').classList.add('hidden');
  wrap.querySelector('.vc-play').classList.add('hidden');

  /* Create local video */
  const video = document.createElement('video');
  video.src = videoPath;
  video.controls = true;
  video.autoplay = true;
  video.playsInline = true;
  video.preload = 'metadata';

  video.style.width = '100%';
  video.style.height = '100%';
  video.style.objectFit = 'cover';

  wrap.appendChild(video);
}







// function openYTCard(card) {
//   const wrap = card.querySelector('.work-card__img-wrap');
//   const ytId = wrap.getAttribute('data-yt-id');
//   if (!ytId) return;

//   /* If already playing this card — clicking again closes it */
//   if (wrap.querySelector('iframe')) {
//     closeYTCard(wrap);
//     return;
//   }

//   /* Close ANY other card that is currently playing */
//   document.querySelectorAll('.work-card__img-wrap iframe').forEach(existingIframe => {
//     closeYTCard(existingIframe.closest('.work-card__img-wrap'));
//   });

//   /* Hide thumbnail and play button */
//   wrap.querySelector('img').classList.add('hidden');
//   wrap.querySelector('.work-card__play').classList.add('hidden');

//   /* Pause the carousel while video plays */
//   const track = document.getElementById('worksTrack');
//   if (track) track.dispatchEvent(new MouseEvent('mouseenter'));

//   /* Inject YouTube iframe */
//   const iframe = document.createElement('iframe');
//   iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&origin=${window.location.origin}`;
//   iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
//   iframe.allowFullscreen = true;
//   wrap.appendChild(iframe);
// }


function openYTCard(card) {
  const wrap = card.querySelector('.work-card__img-wrap');
  const videoPath = wrap.getAttribute('data-video');
  if (!videoPath) return;

  /* If already playing, close */
  if (wrap.querySelector('video')) {
    closeYTCard(wrap);
    return;
  }

  /* Close any other playing video */
  document.querySelectorAll('.work-card__img-wrap video').forEach(existingVideo => {
    closeYTCard(existingVideo.closest('.work-card__img-wrap'));
  });

  /* Hide thumbnail and play button */
  wrap.querySelector('img').classList.add('hidden');
  wrap.querySelector('.work-card__play').classList.add('hidden');

  /* Pause carousel */
  const track = document.getElementById('worksTrack');
  if (track) track.dispatchEvent(new MouseEvent('mouseenter'));

  /* Create local video */
  const video = document.createElement('video');
  video.src = videoPath;
  video.controls = true;
  video.autoplay = true;
  video.playsInline = true;
  video.style.width = '100%';
  video.style.height = '100%';

  wrap.appendChild(video);
}







// Color Grading Slider Interaction
const sliderContainers = document.querySelectorAll('.ba-slider-container');

sliderContainers.forEach(container => {
  const input = container.querySelector('.ba-slider-input');
  
  input.addEventListener('input', (e) => {
    // Updates the CSS variable dynamically as the user drags
    container.style.setProperty('--position', `${e.target.value}%`);
  });
});



/* ─── FAQ ─── */
function toggleFaq(el) {
  const item = el.parentElement;
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

/* ─── LIGHTBOX ─── */
function openLightbox(videoId, caption) {
  document.getElementById('lightboxIframe').src =
    'https://www.youtube.com/embed/' + videoId + '?autoplay=1&rel=0';
  document.getElementById('lightboxCaption').textContent = caption;
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.getElementById('lightboxIframe').src = '';
  document.body.style.overflow = '';
}
function closeLightboxOutside(e) { if (e.target.id === 'lightbox') closeLightbox(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });


/* ─── CONTACT FORM SUBMIT ─── */
function submitContactForm(e) {
  e.preventDefault();
  const form = document.getElementById('contactForm');
  const name    = form.querySelector('input[type="text"]').value;
  const email   = form.querySelector('input[type="email"]').value;
  const phone   = form.querySelector('input[type="tel"]').value;
  const project = form.querySelector('select').value;
  const message = form.querySelector('textarea').value;
  const subject = encodeURIComponent('New Enquiry from ' + name + ' — ' + project);
  const body    = encodeURIComponent(
    'Name: ' + name + '\n' +
    'Email: ' + email + '\n' +
    'Phone: ' + phone + '\n' +
    'Project Type: ' + project + '\n\n' +
    'Message:\n' + message
  );
  window.location.href = 'mailto:arroravaibhav797@gmail.com?subject=' + subject + '&body=' + body;
}

/* ─── INIT ─── */

function initFooterLogos() {
  if (typeof LOGO_LIGHT === 'undefined') return;
  document.querySelectorAll('.footer-logo-img').forEach(img => {
    img.src = LOGO_LIGHT;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initFooterLogos();
  setNavStyle(true);
  const preLogo = document.getElementById('preloaderLogo');
  if (preLogo && typeof LOGO_LIGHT !== 'undefined') preLogo.src = LOGO_LIGHT;
  initScrollAnimations();
});








// COMMERCIAL PAGE { SOUND BOX }
(function () {
  var video    = document.getElementById('commHeroVideo');
  var muteBtn  = document.getElementById('commMuteBtn');
  var muteLbl  = document.getElementById('commMuteLbl');
  var muteIcon = document.getElementById('commMuteIcon');
 
  var PATH_OFF = 'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z';
  var PATH_ON  = 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z';
 
  if (muteBtn && video) {
    muteBtn.addEventListener('click', function () {
      video.muted = !video.muted;
      muteIcon.innerHTML = '<path d="' + (video.muted ? PATH_OFF : PATH_ON) + '"/>';
      muteLbl.textContent = video.muted ? 'Sound Off' : 'Sound On';
    });
  }
 
  /* smooth scroll for "View Our Work" */
  document.querySelectorAll('#page-commercial a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
 
  /* pause video when user navigates away from this page */
  if (video) {
    document.addEventListener('visibilitychange', function () {
      document.hidden ? video.pause() : video.play();
    });
  }
})();

/* ═══════════════════════════════════════════════════════════════
   PROCESS SECTION — Scroll Reveal JS
   Paste this into your existing main JS file,
   OR add a <script> tag before </body>
═══════════════════════════════════════════════════════════════ */
(function () {
  var rows = document.querySelectorAll('#page-commercial .cp-row');
  if (!rows.length) return;
 
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // animate once
      }
    });
  }, { threshold: 0.12 });
 
  rows.forEach(function (row) { observer.observe(row); });
})();



/* ── Navbar blur on scroll ── */
(function () {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });
})();










// /* nav scroll state */
const scrollNav=document.getElementById('navbar');
if(scrollNav){
  window.addEventListener('scroll',()=>{scrollNav.classList.toggle('scrolled',window.scrollY>40);});
}


/* scroll reveal */
const revealEls=document.querySelectorAll('.reveal');
const revealObs=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObs.unobserve(e.target);}});
},{threshold:.12,rootMargin:'0px 0px -60px 0px'});
revealEls.forEach(el=>revealObs.observe(el));

/* count-up stats */
function countUp(el){
  const target=parseInt(el.dataset.count);
  let current=0;
  const step=Math.max(1,Math.ceil(target/50));
  const timer=setInterval(()=>{
    current=Math.min(current+step,target);
    el.textContent=current+(current>=target?(target>50?'+':(el.closest('.stats-row')&&el.parentElement.querySelector('.stat-label').textContent.includes('%')?'%':'+')):'');
    if(current>=target)clearInterval(timer);
  },25);
}
const statEls=document.querySelectorAll('[data-count]');
const statObs=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{if(e.isIntersecting){countUp(e.target);statObs.unobserve(e.target);}});
},{threshold:.5});
statEls.forEach(el=>statObs.observe(el));

// /* services carousel buttons */
// const svcCarousel=document.getElementById('svcCarousel');
// document.getElementById('svcPrev').addEventListener('click',()=>svcCarousel.scrollBy({left:-380,behavior:'smooth'}));
// document.getElementById('svcNext').addEventListener('click',()=>svcCarousel.scrollBy({left:380,behavior:'smooth'}));

/* work filter */
const filterBtns=document.querySelectorAll('.filter-btn');
const workCards=document.querySelectorAll('.work-card');
filterBtns.forEach(btn=>{
  btn.addEventListener('click',()=>{
    filterBtns.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const f=btn.dataset.filter;
    workCards.forEach(card=>{
      card.classList.toggle('hidden', f!=='all' && card.dataset.cat!==f);
    });
  });
});

/* faq accordion */
document.querySelectorAll('.faq-item').forEach(item=>{
  const q=item.querySelector('.faq-q');
  const a=item.querySelector('.faq-a');
  q.addEventListener('click',()=>{
    const isOpen=item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o=>{
      o.classList.remove('open');
      o.querySelector('.faq-a').style.maxHeight=null;
    });
    if(!isOpen){
      item.classList.add('open');
      a.style.maxHeight=a.scrollHeight+'px';
    }
  });
});

/* smooth anchor scroll */
document.querySelectorAll('.scc-home a[href^="#"]').forEach(a=>{
  const href = a.getAttribute('href');
  if(!href || href === '#' || href.length < 2) return;
  a.addEventListener('click',e=>{
    const target=document.querySelector(href);
    if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}
  });
});




document.addEventListener('DOMContentLoaded', () => {
    // Select all cards inside our newly updated grid
    const videoCards = document.querySelectorAll('#inline-video-grid .video-card');

    videoCards.forEach(card => {
        card.addEventListener('click', function() {
            const wrap = this.querySelector('.vc-img-wrap');
            const videoSrc = wrap.getAttribute('data-video');
            
            // If there's no video linked, or this one is already playing, do nothing
            if (!videoSrc || wrap.querySelector('video')) return;

            // 1. Reset all OTHER playing videos back to their thumbnails
            document.querySelectorAll('#inline-video-grid .vc-img-wrap video').forEach(vid => {
                const parentWrap = vid.closest('.vc-img-wrap');
                vid.remove(); // Delete the video element
                parentWrap.querySelector('.video-thumb').style.display = 'block'; // Bring back image
                parentWrap.querySelector('.vc-play').style.display = 'flex'; // Bring back play icon
            });

            // 2. Hide the thumbnail and play button for THIS clicked card
            wrap.querySelector('.video-thumb').style.display = 'none';
            wrap.querySelector('.vc-play').style.display = 'none';

            // 3. Create and inject the new video element
            const videoEl = document.createElement('video');
            videoEl.src = videoSrc;
            videoEl.autoplay = true;
            videoEl.controls = true; // Shows the play/pause/volume controls
            videoEl.playsInline = true;
            
            // Inline CSS to ensure it perfectly fills the wrapper
            videoEl.style.width = '100%';
            videoEl.style.height = '100%';
            videoEl.style.objectFit = 'cover';
            videoEl.style.position = 'absolute';
            videoEl.style.top = '0';
            videoEl.style.left = '0';
            videoEl.style.borderRadius = 'inherit';

            // Add the playing video to the wrapper
            wrap.appendChild(videoEl);
        });
    });
});










// contact page submit button pop up
function submitContactForm(e) {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);

  fetch(form.action, {
    method: 'POST',
    body: data,
    headers: { 'Accept': 'application/json' }
  })
  .then(response => {
    if (response.ok) {
      showFormPopup(true);
      form.reset();
    } else {
      showFormPopup(false);
    }
  })
  .catch(() => showFormPopup(false));
}

function showFormPopup(success) {
  const popup = document.createElement('div');
  popup.className = 'form-popup ' + (success ? 'form-popup--success' : 'form-popup--error');
  popup.textContent = success
    ? 'Thanks! Your enquiry has been sent.'
    : 'Something went wrong. Please try again.';
  document.body.appendChild(popup);
  setTimeout(() => popup.classList.add('show'), 10);
  setTimeout(() => {
    popup.classList.remove('show');
    setTimeout(() => popup.remove(), 400);
  }, 3500);
}













function submitBriefForm(e) {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);

  fetch('https://formspree.io/f/xlgqrylq', {
    method: 'POST',
    body: data,
    headers: { 'Accept': 'application/json' }
  })
  .then(response => {
    if (response.ok) {
      showFormPopup(true);
      form.reset();
    } else {
      showFormPopup(false);
    }
  })
  .catch(() => showFormPopup(false));
}



const lazyVideos = document.querySelectorAll('.lazy-video');
const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const video = entry.target;
      const source = document.createElement('source');
      source.src = video.dataset.src;
      source.type = 'video/mp4';
      video.appendChild(source);
      video.load();
      video.play();
      videoObserver.unobserve(video);
    }
  });
});
lazyVideos.forEach(video => videoObserver.observe(video));






