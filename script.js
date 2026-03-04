(function () {
  'use strict';

  /* -------------------------------------------
     SCROLL PROGRESS BAR
     ------------------------------------------- */
  const progress = document.getElementById('scrollProgress');

  function updateProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.transform = 'scaleX(' + Math.min(Math.max(ratio, 0), 1) + ')';
  }

  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  /* -------------------------------------------
     SCROLL REVEAL (with stagger support)
     ------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });

  /* -------------------------------------------
     ACTIVE NAV HIGHLIGHTING
     ------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var targetId = entry.target.id;
          navLinks.forEach(function (link) {
            var href = link.getAttribute('href');
            var isMatch = href === '#' + targetId;
            link.classList.toggle('is-active', isMatch);
          });
        }
      });
    },
    { threshold: 0.2, rootMargin: '-80px 0px -45% 0px' }
  );

  sections.forEach(function (section) {
    navObserver.observe(section);
  });

  /* -------------------------------------------
     POINTER STATE (shared by canvas + glow)
     ------------------------------------------- */
  var rafId = null;
  var pointerX = window.innerWidth / 2;
  var pointerY = window.innerHeight / 3;

  /* -------------------------------------------
     LANGUAGE BAR ANIMATION
     ------------------------------------------- */
  var langBars = document.querySelectorAll('.lang-bar');

  var barObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var level = entry.target.getAttribute('data-level');
          var fill = entry.target.querySelector('.lang-fill');
          if (fill && level) {
            fill.style.width = level + '%';
          }
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  langBars.forEach(function (bar) {
    barObserver.observe(bar);
  });

  /* -------------------------------------------
     HERO CANVAS — ambient flowing ribbons
     ------------------------------------------- */
  var canvas = document.getElementById('heroCanvas');

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var heroSection = canvas.parentElement;
    var canvasW = 0;
    var canvasH = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var time = 0;
    var CURSOR_RADIUS = 180;

    var ribbons = [
      { y: 0.25, amp: 40, freq: 0.0018, speed: 0.005, phase: 0,   opacity: 0.025, width: 60 },
      { y: 0.45, amp: 50, freq: 0.0014, speed: 0.004, phase: 2.1, opacity: 0.03,  width: 80 },
      { y: 0.65, amp: 35, freq: 0.002,  speed: 0.006, phase: 4.0, opacity: 0.025, width: 55 },
      { y: 0.82, amp: 30, freq: 0.0024, speed: 0.005, phase: 1.4, opacity: 0.02,  width: 45 }
    ];

    var orbs = [];
    for (var i = 0; i < 6; i++) {
      orbs.push({
        ribbon: Math.floor(Math.random() * ribbons.length),
        x: Math.random() * 2000,
        speed: 0.15 + Math.random() * 0.3,
        r: 2 + Math.random() * 1.5,
        glow: 10 + Math.random() * 10,
        opacity: 0.08 + Math.random() * 0.07
      });
    }

    function sizeCanvas() {
      canvasW = heroSection.offsetWidth;
      canvasH = heroSection.offsetHeight;
      canvas.width = canvasW * dpr;
      canvas.height = canvasH * dpr;
      canvas.style.width = canvasW + 'px';
      canvas.style.height = canvasH + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function ribbonY(r, x, t) {
      return canvasH * r.y
        + Math.sin(x * r.freq + t * r.speed + r.phase) * r.amp
        + Math.sin(x * r.freq * 0.5 + t * r.speed * 1.2 + r.phase * 0.6) * r.amp * 0.35;
    }

    function cursorPush(x, y, mx, my) {
      var dx = x - mx;
      var dy = y - my;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CURSOR_RADIUS && dist > 0) {
        var s = (1 - dist / CURSOR_RADIUS);
        return (dy > 0 ? 1 : -1) * s * s * 25;
      }
      return 0;
    }

    function draw() {
      ctx.clearRect(0, 0, canvasW, canvasH);
      time++;

      var heroRect = heroSection.getBoundingClientRect();
      var mx = pointerX - heroRect.left;
      var my = pointerY - heroRect.top;

      for (var ri = 0; ri < ribbons.length; ri++) {
        var r = ribbons[ri];
        var step = 4;

        ctx.beginPath();
        for (var x = 0; x <= canvasW; x += step) {
          var y = ribbonY(r, x, time) + cursorPush(x, ribbonY(r, x, time), mx, my);
          if (x === 0) ctx.moveTo(x, y - r.width / 2);
          else ctx.lineTo(x, y - r.width / 2);
        }
        for (var x = canvasW; x >= 0; x -= step) {
          var y = ribbonY(r, x, time) + cursorPush(x, ribbonY(r, x, time), mx, my);
          ctx.lineTo(x, y + r.width / 2);
        }
        ctx.closePath();

        var grad = ctx.createLinearGradient(0, 0, canvasW, 0);
        grad.addColorStop(0,   'rgba(37, 99, 235, 0)');
        grad.addColorStop(0.2, 'rgba(37, 99, 235, ' + r.opacity + ')');
        grad.addColorStop(0.5, 'rgba(59, 130, 246, ' + (r.opacity * 1.2) + ')');
        grad.addColorStop(0.8, 'rgba(37, 99, 235, ' + r.opacity + ')');
        grad.addColorStop(1,   'rgba(37, 99, 235, 0)');
        ctx.fillStyle = grad;
        ctx.fill();
      }

      for (var i = 0; i < orbs.length; i++) {
        var o = orbs[i];
        o.x += o.speed;
        if (o.x > canvasW + 30) o.x = -30;

        var or = ribbons[o.ribbon];
        var oy = ribbonY(or, o.x, time) + cursorPush(o.x, ribbonY(or, o.x, time), mx, my);

        ctx.beginPath();
        var g = ctx.createRadialGradient(o.x, oy, 0, o.x, oy, o.glow);
        g.addColorStop(0, 'rgba(59, 130, 246, ' + o.opacity + ')');
        g.addColorStop(1, 'rgba(59, 130, 246, 0)');
        ctx.fillStyle = g;
        ctx.arc(o.x, oy, o.glow, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      sizeCanvas();
      draw();
      window.addEventListener('resize', sizeCanvas);
    }
  }

  /* -------------------------------------------
     POINTER GLOW EFFECT
     ------------------------------------------- */
  function renderPointer() {
    rafId = null;
    document.documentElement.style.setProperty('--pointer-x', pointerX + 'px');
    document.documentElement.style.setProperty('--pointer-y', pointerY + 'px');
  }

  function onPointerMove(e) {
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (!rafId) rafId = requestAnimationFrame(renderPointer);
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', function () {
    pointerX = window.innerWidth / 2;
    pointerY = window.innerHeight / 3;
    if (!rafId) rafId = requestAnimationFrame(renderPointer);
  });

  /* -------------------------------------------
     MAGNETIC BUTTONS
     ------------------------------------------- */
  var magneticEls = document.querySelectorAll('.magnetic');

  magneticEls.forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var rect = el.getBoundingClientRect();
      var x = e.clientX - rect.left - rect.width / 2;
      var y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = 'translate(' + (x * 0.18).toFixed(1) + 'px, ' + (y * 0.18).toFixed(1) + 'px)';
    });

    el.addEventListener('mouseleave', function () {
      el.style.transform = '';
    });
  });

  /* -------------------------------------------
     MOBILE NAV TOGGLE
     ------------------------------------------- */
  var navToggle = document.querySelector('.nav-toggle');
  var siteNav = document.querySelector('.site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        siteNav.classList.remove('is-open');
        navToggle.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
})();
