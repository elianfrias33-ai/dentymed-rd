// Crea las páginas de /servicios a partir de scripts/servicios-data.mjs.
// Reutiliza el menú, el pie de página y los íconos de index.html para que todo quede igual.
// Uso: npm run servicios
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { SERVICES, DOCTORS } from './servicios-data.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const SITE = 'https://www.dentymedrd.com';
const home = readFileSync(resolve(ROOT, 'index.html'), 'utf8');

const pick = (re, name) => {
  const m = home.match(re);
  if (!m) throw new Error(`No encontré ${name} en index.html`);
  return m[1] ?? m[0];
};
// Los enlaces "#seccion" de la portada pasan a "/#seccion"
const toHome = (html) => html
  .replace(/(<a\b[^>]*?)href="#top"/g, '$1href="/"')
  .replace(/(<a\b[^>]*?)href="#([a-z-]+)"/g, '$1href="/#$2"');

const sprite = pick(/<!-- Íconos -->\s*(<svg[\s\S]*?<\/svg>)/, 'los íconos');
const header = toHome(pick(/<header class="nav[\s\S]*?<\/header>/, 'el menú'))
  .replace(' nav--overlay', '')
  .replace(/\s*<img class="logo-light"[^>]*>/, '');
const footer = toHome(pick(/<footer class="footer">[\s\S]*?<\/footer>/, 'el pie de página'));
const floating = pick(/(<!-- Barra fija[\s\S]*?)\s*<script type="module"/, 'la barra de WhatsApp');
const arsLogos = pick(/<ul class="marquee__track"[^>]*>([\s\S]*?)<\/ul>/, 'los logos de ARS');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const strip = (s) => s.replace(/<[^>]+>/g, '');
const icon = (id, cls = '') => `<svg${cls ? ` class="${cls}"` : ''}><use href="#${id}"/></svg>`;
const wa = (msg, cls, inner) => `<a class="${cls} js-wa" href="https://wa.me/18095253030?text=${encodeURIComponent(msg)}" data-msg="${esc(msg)}" target="_blank" rel="noopener">${inner}</a>`;

const TOOTH = 'M10.5 4.5c-3.6 0-6 2.7-6 6.6 0 3.2 1.4 5.1 2.2 7.7.9 3 1.1 8.7 3.6 8.7 2.6 0 2.4-6.3 5.7-6.3s3.1 6.3 5.7 6.3c2.5 0 2.7-5.7 3.6-8.7.8-2.6 2.2-4.5 2.2-7.7 0-3.9-2.4-6.6-6-6.6-2.3 0-3.7 1.2-5.5 1.2s-3.2-1.2-5.5-1.2Z';
const SHADES = ['#d8bd86', '#dfc796', '#e6d2a7', '#ecdcb8', '#f1e5c9', '#f5ecd8', '#f9f3e7', '#fdfbf5'];

function heroMedia(s) {
  const m = s.media;
  const status = `
          <div class="chip chip--status" aria-live="polite">
            <span class="chip__dot" aria-hidden="true"></span>
            <span class="js-status">Lun–Vie 8:00 a. m.–6:00 p. m. · Sáb 8:00 a. m.–3:00 p. m.</span>
          </div>`;
  if (m.type === 'doctor') {
    const d = DOCTORS[m.doctor];
    return `
        <div class="hero__media shero__media">
          <figure class="shero__doc">
            <img src="/img/equipo/${d.photo}.webp" width="342" height="428" alt="${d.name}, ${d.role.toLowerCase()} en DentyMed" fetchpriority="high" />
          </figure>${status}
          <div class="chip chip--doc">
            <span class="chip--doc__k">Te atiende</span>
            <strong>${d.name}</strong>
            <span>${d.role}</span>
          </div>
        </div>`;
  }
  if (m.type === 'photo') {
    return `
        <div class="hero__media shero__media shero__media--wide">
          <figure class="hero__photo">
            <img src="/img/consultorio-900.webp" srcset="/img/consultorio-900.webp 900w, /img/consultorio-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 50vw" width="1600" height="990" alt="Consultorio infantil de DentyMed con techo de colores y sillón amarillo" fetchpriority="high" />
          </figure>${status}
          <div class="chip chip--place">${icon('s-child')}<span>${m.chip}</span></div>
        </div>`;
  }
  // type === 'shade': tarjeta ilustrada (no hay fotos propias de este tratamiento)
  return `
        <div class="hero__media shero__media">
          <div class="shade">
            <div class="shade__top">${icon(m.icon, 'shade__ico')}<span>${m.kicker}</span></div>
            <p class="shade__title">${m.title}</p>
            <ul class="shade__row" aria-hidden="true">
              ${SHADES.map((c, i) => `<li style="--c:${c};--i:${i}"><svg viewBox="0 0 32 32"><path d="${TOOTH}"/></svg></li>`).join('')}
            </ul>
            <div class="shade__scale" aria-hidden="true"><span>Más oscuro</span><span>Más claro</span></div>
            <ul class="shade__list">
              ${m.items.map((t) => `<li>${icon('i-check')}${t}</li>`).join('\n              ')}
            </ul>
          </div>${status}
        </div>`;
}

function page(s) {
  const url = `${SITE}/servicios/${s.slug}.html`;
  const others = SERVICES.filter((o) => o.slug !== s.slug);
  const doctor = s.media.type === 'doctor' ? DOCTORS[s.media.doctor] : null;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: s.short,
        serviceType: s.short,
        url,
        description: s.description,
        areaServed: { '@type': 'City', name: 'Bonao' },
        provider: {
          '@type': 'Dentist',
          name: 'DentyMed – Centro Odontológico y Especialidades',
          url: `${SITE}/`,
          telephone: '+1-809-525-3030',
          address: { '@type': 'PostalAddress', streetAddress: 'Av. Aniana Vargas #2, esq. Duarte', addressLocality: 'Bonao', addressRegion: 'Monseñor Nouel', postalCode: '42000', addressCountry: 'DO' },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Servicios', item: `${SITE}/#servicios` },
          { '@type': 'ListItem', position: 3, name: s.short, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };

  return `<!doctype html>
<html lang="es-DO">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${s.title}</title>
  <meta name="description" content="${esc(s.description)}" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#0f2d21" />

  <meta property="og:type" content="website" />
  <meta property="og:locale" content="es_DO" />
  <meta property="og:site_name" content="DentyMed" />
  <meta property="og:title" content="${esc(s.title)}" />
  <meta property="og:description" content="${esc(s.description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/img/og-dentymed.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />

  <link rel="icon" type="image/png" href="/img/favicon.png" />
  <link rel="apple-touch-icon" href="/img/apple-touch-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" />
  <link rel="stylesheet" href="/src/styles.css" />

  <script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
  </script>
</head>
<body class="page-service">
  <!-- Íconos -->
  ${sprite}

  <a class="skip" href="#contenido">Saltar al contenido</a>

  ${header}

  <main id="contenido">
    <!-- PORTADA DEL SERVICIO -->
    <section class="hero shero">
      <div class="hero__inner wrap">
        <div class="hero__copy">
          <nav class="crumbs" aria-label="Estás en">
            <a href="/">Inicio</a><span aria-hidden="true">/</span><a href="/#servicios">Servicios</a><span aria-hidden="true">/</span><span aria-current="page">${s.short}</span>
          </nav>
          <h1 class="hero__title shero__title">${s.h1}</h1>
          <p class="hero__lead">${s.lead}</p>
          <div class="hero__cta">
            ${wa(s.msg, 'btn btn--wa btn--lg', `${icon('i-wa')}Agendar evaluación`)}
            <a class="btn btn--ghost btn--lg" href="tel:+18095253030">${icon('i-phone')}Llamar ahora</a>
          </div>
          <ul class="hero__trust">
            <li>
              <span class="stars" aria-hidden="true">${icon('i-star').repeat(5)}</span>
              <span><strong>5.0</strong> en Google</span>
            </li>
            <li>${icon('i-shield', 'ico')}<span><strong>7 ARS</strong> aceptadas</span></li>
            <li>${icon('i-clock', 'ico')}<span><strong>Lun a Sáb</strong> horario corrido</span></li>
          </ul>
        </div>
${heroMedia(s)}
      </div>
    </section>

    <!-- QUÉ ES -->
    <section class="section sabout" aria-labelledby="about-title">
      <div class="wrap sabout__grid">
        <div class="sabout__copy js-reveal">
          <p class="kicker">Qué es</p>
          <h2 id="about-title">${s.about.title}</h2>
          ${s.about.paragraphs.map((p) => `<p>${p}</p>`).join('\n          ')}
        </div>
        <aside class="fit js-reveal" aria-labelledby="fit-title">
          <h3 id="fit-title">${s.about.fitTitle ?? 'Es para ti si…'}</h3>
          <ul>
            ${s.about.fit.map((t) => `<li>${icon('i-check')}<span>${t}</span></li>`).join('\n            ')}
          </ul>
          ${wa(`Hola DentyMed, quiero saber si ${s.short.toLowerCase()} es para mí.`, 'btn btn--dark btn--block', `${icon('i-wa')}Pregunta por tu caso`)}
        </aside>
      </div>
    </section>

    <!-- PASO A PASO -->
    <section class="steps" aria-labelledby="steps-title">
      <div class="wrap steps__inner">
        <div class="steps__head">
          <p class="kicker kicker--light">Paso a paso</p>
          <h2 id="steps-title">Así es tu tratamiento, <em>sin sorpresas.</em></h2>
        </div>
        <ol class="steps__list steps__list--4">
          ${s.steps.map(([t, p], i) => `<li>
            <span class="steps__n">0${i + 1}</span>
            <h3>${t}</h3>
            <p>${p}</p>
          </li>`).join('\n          ')}
        </ol>
        ${wa(s.msg, 'btn btn--wa btn--lg', `${icon('i-wa')}Empezar con la evaluación`)}
      </div>
    </section>

    <!-- PREGUNTAS -->
    <section class="section faq faq--page" aria-labelledby="faq-title">
      <div class="wrap faq__grid">
        <div class="section__head section__head--left">
          <p class="kicker">Preguntas frecuentes</p>
          <h2 id="faq-title">Lo que más nos preguntan <em>sobre ${s.short.toLowerCase()}.</em></h2>
          <p class="section__lead">¿Tienes otra duda? Escríbenos y te responde nuestro equipo.</p>
          ${wa(`Hola DentyMed, tengo una pregunta sobre ${s.short.toLowerCase()}.`, 'btn btn--ghost', `${icon('i-wa')}Hacer una pregunta`)}
        </div>
        <div class="faq__list">
          ${[...s.faq, ['¿Lo cubre mi ARS?', 'Trabajamos con Humano, Primera ARS, SeNaSa, ARS Futuro, ARS Reservas, Mapfre ARS y ARS Renacer. La cobertura depende de tu plan y del tratamiento: escríbenos con el nombre de tu ARS y lo verificamos por ti.']]
            .map(([q, a]) => `<details>
            <summary>${q}${icon('i-plus')}</summary>
            <p>${a}</p>
          </details>`).join('\n          ')}
        </div>
      </div>
    </section>

    <!-- LLAMADO A LA ACCIÓN -->
    <section class="scta" aria-labelledby="cta-title">
      <div class="wrap">
        <div class="scta__card js-reveal">
          <div class="scta__copy">
            <h2 id="cta-title">Da el primer paso <em>hoy.</em></h2>
            <p>Escríbenos y te damos cita para tu evaluación${doctor ? ` con ${doctor.art} ${doctor.name}` : ''}. Si tienes ARS, dinos cuál y verificamos tu cobertura.</p>
            <div class="scta__btns">
              ${wa(s.msg, 'btn btn--wa btn--lg', `${icon('i-wa')}Agendar por WhatsApp`)}
              <a class="btn btn--light btn--lg" href="tel:+18095253030">${icon('i-phone')}809-525-3030</a>
            </div>
          </div>
          <ul class="scta__ars" aria-label="ARS que aceptamos">${arsLogos}</ul>
        </div>
      </div>
    </section>

    <!-- OTROS TRATAMIENTOS -->
    <section class="section more" aria-labelledby="more-title">
      <div class="wrap">
        <div class="section__head">
          <p class="kicker">Otros tratamientos</p>
          <h2 id="more-title">También te podemos <em>ayudar con…</em></h2>
        </div>
        <ul class="more__grid">
          ${others.map((o) => `<li class="svc js-reveal">
            ${icon(o.icon, 'svc__ico')}
            <h3>${o.short}</h3>
            <p>${o.card}</p>
            <a class="svc__link" href="/servicios/${o.slug}.html">Ver tratamiento ${icon('i-arrow')}</a>
          </li>`).join('\n          ')}
          <li class="svc svc--all">
            <h3>Y 8 servicios más</h3>
            <p>Limpiezas, periodoncia, prótesis, cirugía, sedación, radiografías y escáner digital, en un mismo lugar.</p>
            <a class="svc__link" href="/#servicios">Ver todos los servicios ${icon('i-arrow')}</a>
          </li>
        </ul>
      </div>
    </section>
  </main>

  ${footer}

  ${floating.replace(/data-msg="Hola DentyMed, quiero agendar una cita\."/g, `data-msg="${esc(s.msg)}"`)}

  <script type="module" src="/src/main.js"></script>
</body>
</html>
`;
}

mkdirSync(resolve(ROOT, 'servicios'), { recursive: true });
for (const s of SERVICES) {
  writeFileSync(resolve(ROOT, 'servicios', `${s.slug}.html`), page(s));
  console.log(`✓ servicios/${s.slug}.html`);
}

// Mapa del sitio para Google
const today = new Date().toISOString().slice(0, 10);
const urls = [`${SITE}/`, ...SERVICES.map((s) => `${SITE}/servicios/${s.slug}.html`)];
writeFileSync(resolve(ROOT, 'public', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(resolve(ROOT, 'public', 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('✓ public/sitemap.xml y public/robots.txt');
