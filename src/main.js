const WA_NUMBER = '18095253030';
const TZ = 'America/Santo_Domingo';

/* WhatsApp: cada enlace lleva su mensaje ya escrito */
document.querySelectorAll('.js-wa').forEach((a) => {
  const msg = a.dataset.msg || 'Hola DentyMed, quiero agendar una cita.';
  a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});

/* Abierto / cerrado según la hora de República Dominicana */
const SCHEDULE = { 0: null, 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [8, 15] };
const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fmtHour = (h) => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'p. m.' : 'a. m.'}`;

function nowInDR() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false,
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  return { day, time: hour + minute / 60 };
}

function updateStatus() {
  const { day, time } = nowInDR();
  const today = SCHEDULE[day];
  const chip = document.querySelector('.chip--status');
  const label = document.querySelector('.js-status');
  if (!chip || !label) return day;

  if (today && time >= today[0] && time < today[1]) {
    chip.classList.add('is-open');
    label.textContent = `Abierto ahora · hasta las ${fmtHour(today[1])}`;
  } else {
    chip.classList.remove('is-open');
    let next = day;
    let laterToday = today && time < today[0];
    if (!laterToday) {
      do { next = (next + 1) % 7; } while (!SCHEDULE[next]);
    }
    const when = laterToday ? 'hoy' : next === (day + 1) % 7 ? 'mañana' : `el ${DAY_NAMES[next]}`;
    label.textContent = `Cerrado · abrimos ${when} a las ${fmtHour(SCHEDULE[next][0])}`;
  }
  return day;
}

const today = updateStatus();
setInterval(updateStatus, 60_000);
document.querySelectorAll('.hours tr').forEach((tr) => {
  if (tr.dataset.days.split(',').map(Number).includes(today)) tr.classList.add('is-today');
});

/* Menú móvil */
const burger = document.querySelector('.nav__burger');
const menu = document.getElementById('menu-movil');
const setMenu = (open) => {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
};
burger?.addEventListener('click', () => setMenu(menu.hidden));
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

/* Portada: las fotos pasan solas, una cada 5 segundos */
const show = document.querySelector('.show');
if (show) {
  const slides = [...show.querySelectorAll('.show__slide')];
  const caption = show.querySelector('.js-caption');
  let current = 0;
  let visible = true;
  const go = (n) => {
    current = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('is-active', k === current); s.setAttribute('aria-hidden', String(k !== current)); });
    caption.textContent = slides[current].dataset.caption;
    caption.style.animation = 'none'; void caption.offsetWidth; caption.style.animation = '';
  };
  // Solo se detiene cuando nadie la está viendo (otra pestaña o ya bajaron), para no gastar batería
  setInterval(() => { if (visible && !document.hidden) go(current + 1); }, 5000);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(show);
  }
}

/* Barra fija de celular: aparece cuando ya no se ven los botones de la portada */
const dock = document.querySelector('.dock');
const heroCta = document.querySelector('.hero__cta');
if (dock && heroCta && 'IntersectionObserver' in window) {
  dock.classList.add('is-hidden');
  new IntersectionObserver(([entry]) => {
    dock.classList.toggle('is-hidden', entry.isIntersecting || entry.boundingClientRect.top > 0);
  }).observe(heroCta);
}

/* Sombra del menú al hacer scroll */
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* Filtro de servicios */
const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.svc:not(.svc--cta)');
filters.forEach((btn) => {
  btn.addEventListener('click', () => {
    filters.forEach((b) => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
    const f = btn.dataset.filter;
    cards.forEach((card) => { card.hidden = f !== 'todos' && !card.dataset.cat.split(' ').includes(f); });
  });
});

/* Logos de ARS en bucle continuo */
const track = document.querySelector('.marquee__track');
if (track && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  [...track.children].forEach((li) => {
    const clone = li.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelector('img').alt = '';
    track.appendChild(clone);
  });
}

/* Mapa: se carga solo cuando la persona lo pide (la página carga más rápido) */
document.querySelector('.map-facade')?.addEventListener('click', (e) => {
  const btn = e.currentTarget;
  const iframe = document.createElement('iframe');
  iframe.src = btn.dataset.src;
  iframe.title = 'Mapa de Google con la ubicación de DentyMed en Bonao';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'no-referrer-when-downgrade';
  btn.replaceWith(iframe);
});

/* Aparición suave de las secciones (solo lo que está debajo del primer pantallazo) */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = document.querySelectorAll(
    '.section__head, .svc, .steps__head, .steps__list li, .clinic__photos, .clinic__copy, .mv, .pills, .reviews__card, .faq__list, .contact__info, .contact__map, .js-reveal'
  );
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-in');
      io.unobserve(el);
      // Al terminar, se quitan las clases para que los efectos al pasar el mouse funcionen normal
      setTimeout(() => { el.classList.remove('reveal', 'is-in'); el.style.transitionDelay = ''; }, 1200);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  targets.forEach((el, i) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('reveal');
    if (el.classList.contains('svc') || el.parentElement?.classList.contains('steps__list')) {
      el.style.transitionDelay = `${(i % 4) * 70}ms`;
    }
    io.observe(el);
  });
}

/* Burbuja del botón de WhatsApp (una vez) */
const fab = document.querySelector('.fab');
if (fab && !sessionStorage.getItem('dm-tip')) {
  setTimeout(() => {
    fab.classList.add('show-tip');
    sessionStorage.setItem('dm-tip', '1');
    setTimeout(() => fab.classList.remove('show-tip'), 5000);
  }, 6000);
}

document.querySelectorAll('.js-year').forEach((el) => { el.textContent = new Date().getFullYear(); });
