/* ════════════════════════════════════════════════════
   PORTFOLIO — script.js
   • Curseur custom (lerp)
   • Toggle Light / Dark mode (avec mémorisation)
   • Scroll reveal (IntersectionObserver)
   • Nav sticky + active link
   • Barres de compétences animées
   • Compteurs animés
   • Menu burger mobile
   • Formulaire de contact
   • Parallaxe légère sur le hero
   ════════════════════════════════════════════════════ */

'use strict';

/* ─── 1. THEME TOGGLE ──────────────────────────────── */
const html       = document.documentElement;
const themeBtn   = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');

// Lecture de la préférence sauvegardée (ou préférence système)
function getInitialTheme() {
  const saved = localStorage.getItem('portfolio-theme');
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  themeLabel.textContent = theme === 'dark' ? 'Mode clair' : 'Mode sombre';
  localStorage.setItem('portfolio-theme', theme);
}

// Init
applyTheme(getInitialTheme());

themeBtn?.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});


/* ─── 2. CURSEUR CUSTOM ────────────────────────────── */
const cursor   = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');

let mx = 0, my = 0;      // position cible (souris)
let fx = 0, fy = 0;      // position courante follower

document.addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;
  if (cursor) {
    cursor.style.transform = `translate(calc(${mx}px - 50%), calc(${my}px - 50%))`;
  }
});

function lerpCursor() {
  fx += (mx - fx) * 0.11;
  fy += (my - fy) * 0.11;
  if (follower) {
    follower.style.transform = `translate(calc(${fx}px - 50%), calc(${fy}px - 50%))`;
  }
  requestAnimationFrame(lerpCursor);
}
lerpCursor();

// Hover sur les éléments interactifs
document.querySelectorAll('a, button, input, textarea, .skill-card, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});


/* ─── 3. NAV STICKY ────────────────────────────────── */
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });


/* ─── 4. MENU BURGER ───────────────────────────────── */
const burger     = document.getElementById('burger');
const mobileMenu = document.getElementById('mobile-menu');
const mobileClose = document.getElementById('mobile-close');

function openMobileMenu() {
  burger.classList.add('active');
  mobileMenu.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  burger.classList.remove('active');
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
}

burger?.addEventListener('click', openMobileMenu);
mobileClose?.addEventListener('click', closeMobileMenu);

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});


/* ─── 5. SCROLL REVEAL ─────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    entry.target.classList.add('visible');

    // Compteurs stats
    entry.target.querySelectorAll('.stat__number[data-target]').forEach(n => animateCounter(n));

    revealObserver.unobserve(entry.target); // unobserve après déclenchement
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
});

document.querySelectorAll('.reveal, .reveal-line').forEach(el => {
  revealObserver.observe(el);
});


/* ─── 6. COMPTEURS ANIMÉS ──────────────────────────── */
function animateCounter(el, suffix = '') {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 1400;
  const start    = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.round(ease * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}


/* ─── 7. ACTIVE NAV LINK ───────────────────────────── */
const sections = document.querySelectorAll('section[id]');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    document.querySelectorAll('.nav__link').forEach(link => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === '#' + entry.target.id
      );
    });
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));


/* ─── 8. FORMULAIRE ────────────────────────────────── */
// (Front only — connecte EmailJS ou Formspree pour l'envoyer vraiment)
const form = document.getElementById('contact-form');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.innerHTML = `
    <svg style="animation:spin .8s linear infinite;width:16px;height:16px"
         viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
    Envoi en cours...
  `;

  // 👉 Remplace ce délai par ton vrai appel API (EmailJS, Formspree, etc.)
  await new Promise(r => setTimeout(r, 1500));

  form.innerHTML = `
    <div class="form-success">
      <div class="form-success__icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <h3>Message envoyé !</h3>
      <p>Merci, je vous réponds au plus vite.</p>
    </div>
  `;
});


/* ─── 9. PARALLAXE HERO ────────────────────────────── */
// Seul le titre défile légèrement — le nom, les boutons et le CV restent lisibles
const heroTitle   = document.querySelector('.hero__title');
const heroShapes  = document.querySelector('.hero__shapes');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (heroTitle) {
    heroTitle.style.transform = `translateY(${y * 0.18}px)`;
    heroTitle.style.opacity   = `${Math.max(0, 1 - y / 420)}`;
  }
  if (heroShapes) {
    heroShapes.style.transform = `translateY(${y * 0.08}px)`;
  }
}, { passive: true });


/* ─── 10. SMOOTH SCROLL fallback ───────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ─── CSS INLINE (spin + active link) ─────────────── */
const inlineStyle = document.createElement('style');
inlineStyle.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(inlineStyle);


/* Console easter egg */
console.log('%c✦ Portfolio BUT MMI', 'font-size:18px;font-weight:bold;background:linear-gradient(90deg,#D42B0F,#E86A10,#D4A008);-webkit-background-clip:text;color:transparent;padding:4px 0');
console.log('%cDéveloppé avec HTML · CSS · JS vanilla', 'color:#888;font-size:12px');
