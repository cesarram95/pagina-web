/* Versión para teléfono. No contiene textos: los lee de las seis páginas de la web,
   así que cualquier cambio en ellas aparece también aquí. En pantallas grandes no hace nada. */
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('m')) return;

  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const txt = (el, s) => { const n = s ? el.querySelector(s) : el; return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const ic = {
    r: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    l: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 4 3 8l4 4"/></svg>',
    u: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg>',
    d: '<svg viewBox="0 0 24 24" stroke-width="1.1" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M12 7v10M8.5 13.5 12 17l3.5-3.5"/></svg>'
  };
  ic.ig = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></svg>';
  const PAGES = [
    ['works', 'Works', '/'], ['inst', 'Installation Views', '/installations/'], ['cv', 'CV', '/cv/'],
    ['bio', 'Bio', '/bio/'], ['press', 'Press', '/press/'], ['contact', 'Contact', '/contact/']
  ];
  const DATA = {}, TITLES = {};

  /* ── Leer el contenido de cada página ── */
  const photo = box => {
    const img = box.querySelector('img'), src = box.querySelector('source');
    return {src: img.getAttribute('src'), set: src ? src.getAttribute('srcset') : '', w: img.getAttribute('width'), h: img.getAttribute('height'), alt: img.getAttribute('alt') || ''};
  };
  const picture = (d, sizes, cls, eager) => `<picture>${d.set ? `<source type="image/webp" srcset="${esc(d.set)}" sizes="${sizes}">` : ''}<img${cls ? ` class="${cls}"` : ''} loading="${eager ? 'eager' : 'lazy'}" decoding="async" src="${esc(d.src)}" width="${d.w}" height="${d.h}" alt="${esc(d.alt)}"></picture>`;
  const pic = (d, set, i) => `<button data-set="${set}" data-i="${i}" aria-label="Enlarge: ${esc(d.title)}, ${esc(d.year)}">${picture(d, 'calc(100vw - 48px)', 'shot')}</button>`;
  const head = d => `<b><em>${esc(d.title)}</em>, ${esc(d.year)}</b>${d.lines.map(esc).join('<br>')}`;
  const cap = d => `<p class="cap">${head(d)}</p>`;
  const set = (s, on) => { s.classList.toggle('open', on); s.querySelector('[aria-expanded]').setAttribute('aria-expanded', on); s.querySelector('.panel>div').inert = !on; };

  const READ = {
    works(d) {
      DATA.works = [...d.querySelectorAll('.works .work')].map(a => ({
        ...photo(a), title: txt(a, '.title-line em'), year: txt(a, '.title-line').split(', ').pop(),
        lines: [txt(a, '.medium'), txt(a, '.dims')].filter(Boolean), c: a.dataset.copyright || ''
      }));
      return DATA.works.map((x, i) => `<article class="work">${pic(x, 'works', i)}${cap(x)}</article>`).join('');
    },
    inst(d) {
      DATA.inst = [...d.querySelectorAll('.install-item')].map(a => {
        const p = txt(a, '.cap').split(' · ');
        return {...photo(a), title: p[0], year: p[p.length - 1], lines: [p.slice(1, -1).join(' · ')], c: a.dataset.copyright || ''};
      });
      // Las imágenes seguidas de una misma exposición comparten descripción; el orden no cambia
      const groups = [];
      DATA.inst.forEach((x, i) => {
        const k = x.title + x.year, g = groups[groups.length - 1];
        if (g && g.k === k) g.n.push(i); else groups.push({k, x, n: [i]});
      });
      return groups.map(g => `<article class="work">${g.n.map(i => pic(DATA.inst[i], 'inst', i)).join('')}${cap(g.x)}</article>`).join('');
    },
    cv(d) {
      const dl = [...d.querySelectorAll('#cv > a.more')].map(a => `<a target="_blank" rel="noopener" href="${esc(a.getAttribute('href'))}">${esc(txt(a).replace(/\s*(\(PDF\))?\s*→?$/, ''))}</a>`).join('');
      const subs = [...d.querySelectorAll('.cv-subsection')].map(s => `<h3>${esc(txt(s, '.cv-subtitle'))}</h3><ul class="kids">${[...s.querySelectorAll('li')].map(l => `<li class="row">${ic.r}<em>${esc(txt(l, '.title'))}</em>, ${esc(txt(l, '.year'))}<small>${esc(txt(l, '.venue'))}<br>${esc(txt(l, '.tag'))}</small></li>`).join('')}</ul>`).join('');
      return `<div class="cv"><div class="dl">${dl}</div>${subs}</div>`;
    },
    bio(d) {
      const box = d.querySelector('.bio-photo');
      return `<div class="bio">${[...d.querySelectorAll('.bio-text p')].map(p => `<p>${p.innerHTML}</p>`).join('')}<figure>${picture(photo(box), '66vw')}<figcaption>${esc(txt(box, '.credit'))}</figcaption></figure></div>`;
    },
    press(d) {
      const years = new Map();
      d.querySelectorAll('.press-list a').forEach(a => {
        const [y, by, ...t] = txt(a).split(' — '), u = a.getAttribute('href'), title = t.join(' — ');
        if (!years.has(y)) years.set(y, []);
        years.get(y).push(`<li><a class="row" href="${esc(u)}" target="_blank" rel="noopener">${ic.r}${title ? `<em>${esc(title)}</em> ` : ''}${esc(by)}<br><span class="k">${/\.pdf$/.test(u) ? 'Open PDF' : 'Visit website'}</span></a></li>`);
      });
      return [...years].map(([y, li], n) => `<div class="grp${n ? '' : ' open'}"><button class="tog" aria-expanded="${!n}"><i>${ic.r}</i><span>${esc(y)}</span></button><div class="panel"><div${n ? ' inert' : ''}><div class="kids"><ul>${li.join('')}</ul></div></div></div></div>`).join('');
    },
    contact(d) {
      const a = d.querySelector('.big-mail'), r = s => [...s].reverse().join('');
      const mail = r(a.dataset.u) + '@' + r(a.dataset.d);
      return `<div class="contact"><h3>${d.querySelector('.contact-block h3').innerHTML}</h3><div class="dl"><a href="mailto:${esc(mail)}">${esc(mail)}</a></div></div>`;
    }
  };

  const path = location.pathname.replace(/index\.html$/, '');
  const here = (PAGES.find(p => p[2] === path) || PAGES[0])[0];
  let layer, foot;
  try {
    TITLES[here] = document.title;
    const first = READ[here](document);
    foot = txt(document, '.colofon');
    const ig = $('.sidebar .ig');
    layer = document.createElement('div');
    layer.id = 'movil';
    layer.innerHTML = `<div id="roll"><main><div class="hero"><h1>César Augusto <br>Ramírez</h1></div><div id="secs">${PAGES.map(([id, t, u]) =>
      `<section id="s-${id}"><h2 class="band"><a role="button" href="${u}" aria-expanded="false" aria-controls="p-${id}"><span>${t}</span><span class="ar">${ic.d}</span></a></h2><div class="panel" id="p-${id}"><div inert><div class="in">${id === here ? first : ''}</div></div></div></section>`).join('')}</div></main>
<footer>${ig ? `<a class="ig" aria-label="Instagram" target="_blank" rel="noopener" href="${esc(ig.getAttribute('href'))}">${ic.ig}</a>` : ''}${esc(foot)}</footer></div>
<button class="up" id="up" aria-label="Back to top">${ic.u}</button>
<div class="view" id="view" role="dialog" aria-modal="true" aria-label="Image viewer"><div class="top"><span id="vN"></span><div class="ctrl"><button class="dot" id="vP" aria-label="Previous">${ic.l}</button><button class="dot" id="vX" aria-label="Next">${ic.r}</button><button class="pill" id="vC">Close</button></div></div><div class="track" id="track"></div><div class="cap" id="vCap" aria-live="polite"></div></div>`;
  } catch (e) { window.sinMovil(); throw e; } // si algo falla, se ve la web de siempre
  document.body.replaceChildren(layer);

  /* ── Las otras cinco páginas se piden en segundo plano ── */
  const ready = {[here]: Promise.resolve()};
  const load = id => ready[id] || (ready[id] = fetch(PAGES.find(p => p[0] === id)[2]).then(r => {
    if (!r.ok) throw Error(r.status);
    return r.text();
  }).then(h => {
    const d = new DOMParser().parseFromString(h, 'text/html');
    const html = READ[id](d);
    TITLES[id] = d.title;
    $(`#p-${id} .in`).innerHTML = html;
  }).catch(e => { delete ready[id]; throw e; }));
  const loadAll = () => PAGES.forEach(p => load(p[0]).catch(() => {}));
  if (document.readyState === 'complete') setTimeout(loadAll, 200); else addEventListener('load', () => setTimeout(loadAll, 200));

  /* ── Siempre en vertical ──
     Un navegador no permite bloquear el giro del teléfono. Si se pone en horizontal, la página se gira
     en sentido contrario: se ve igual que en vertical y el desplazamiento pasa a #roll */
  const R = $('#roll'), side = matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)');
  let turn = 0;
  const pos = () => turn ? R.scrollTop : scrollY;
  const go = y => { if (turn) R.scrollTop = y; else scrollTo(0, y); };
  const tall = () => turn ? innerWidth : innerHeight;
  const box = e => { // arriba y abajo de un elemento tal como se ve en vertical
    const r = e.getBoundingClientRect();
    return turn < 0 ? {top: r.left, bottom: r.right} : turn > 0 ? {top: innerWidth - r.right, bottom: innerWidth - r.left} : {top: r.top, bottom: r.bottom};
  };
  let spot = null, timer = 0;
  const note = () => { // qué se está viendo, para no perder el sitio al girar
    const e = cur && [...cur.querySelector('.in').children].find(x => box(x).bottom > 0);
    spot = null;
    if (e) { const b = box(e); spot = {e, f: -b.top / (b.bottom - b.top)}; }
  };
  const noteSoon = () => { clearTimeout(timer); timer = setTimeout(note, 120); };
  function orient() {
    const a = screen.orientation ? screen.orientation.angle : window.orientation;
    const t = !side.matches ? 0 : a === 270 || a === -90 ? 90 : -90;
    if (t === turn) return;
    clearTimeout(timer);
    turn = t;
    root.classList.toggle('giro', !!t); root.classList.toggle('der', t > 0);
    if (spot) { const b = box(spot.e); go(pos() + b.top + spot.f * (b.bottom - b.top)); }
    seen();
  }

  /* ── Desplazamiento que persigue un destino que se mueve ── */
  let raf = 0;
  const stop = () => cancelAnimationFrame(raf);
  ['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, stop, {passive: true}));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function glide(target, ms = 520) {
    stop();
    const y0 = pos(), t0 = performance.now(), max = () => turn ? R.scrollHeight - R.clientHeight : root.scrollHeight - innerHeight;
    if (calm || document.hidden) return setTimeout(() => go(target()), 0);
    const f = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - Math.pow(1 - p, 3);
      go(y0 + (Math.min(target(), max()) - y0) * e);
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  }

  /* ── Pestañas ── */
  const sec = id => $('#s-' + id), topOf = s => s.offsetTop;
  let cur = null, want = null;
  // Movimiento ligero: la página ya está colocada y solo se desliza y aclara lo que cabe en pantalla.
  // Nunca se anima la altura (Works mide más de 30 pantallas) ni el bloque entero
  const EASE = 'cubic-bezier(.22,.8,.24,1)';
  let moving = [];
  const still = () => { moving.forEach(a => a.cancel()); moving = []; };
  function move(els, dy, fade, ms) {
    if (calm) return;
    const boxes = els.map(box);
    els.forEach((e, i) => {
      if (boxes[i].bottom < 0 || boxes[i].top > tall()) return;
      const from = {transform: `translateY(${dy}px)`}, to = {transform: 'none'};
      if (fade) { from.opacity = 0; to.opacity = 1; }
      moving.push(e.animate([from, to], {duration: ms, easing: EASE}));
    });
  }
  const after = s => { const r = []; while ((s = s.nextElementSibling)) r.push(s); return r.concat($('#movil footer')); };
  // Aplica un cambio y hace que la banda tocada viaje desde donde estaba hasta su nuevo sitio
  function shift(s, change) {
    const band = s.querySelector('.band'), y = box(band).top;
    still(); change();
    let dy = Math.round(y - box(band).top);
    if (Math.abs(dy) > tall()) dy = 10; // la banda no estaba a la vista: solo un leve deslizamiento
    if (dy) move([band], dy, false, 280);
    move([...(s.classList.contains('open') ? s.querySelector('.in').children : []), ...after(s)], dy || 10, true, 280);
  }
  /* Cada pestaña abierta es un paso del historial: «atrás» vuelve a la anterior, y al mismo punto */
  history.scrollRestoration = 'manual';
  const urlOf = id => PAGES.find(p => p[0] === (id || 'works'))[2];
  const curId = () => cur ? cur.id.slice(2) : null;
  const name = id => { document.title = TITLES[id || 'works'] || document.title; };
  function show(id, y) { // id null = todo cerrado
    const s = id ? sec(id) : cur;
    if (!s) return;
    stop();
    shift(s, () => {
      const p = pos();
      if (cur && cur !== s) set(cur, false);
      set(s, !!id);
      go(y !== undefined ? y : id ? topOf(s) : Math.min(p, topOf(s)));
    });
    cur = id ? s : null;
    name(id); noteSoon();
  }
  let closing = false; // cierre con el dedo: se queda donde está en vez de saltar al punto guardado
  async function open(id) {
    want = id;
    try { await load(id); } catch (e) { location.href = urlOf(id); return; }
    if (want !== id || curId() === id) return; // mientras cargaba se tocó otra pestaña
    const from = curId();
    history.replaceState({...history.state, y: pos()}, '');
    history.pushState({tab: id, from}, '', urlOf(id));
    show(id);
  }
  function close() {
    want = null;
    const st = history.state || {};
    if (st.from === null) { closing = true; return history.back(); } // se abrió desde la portada: volver a ella
    history.replaceState({tab: null, from: st.from}, '', '/');
    show(null);
  }
  async function travel(e) {
    if (isOn()) hide();
    const st = e.state;
    if (!st || st.tab === undefined || st.tab === curId()) return;
    want = st.tab;
    if (st.tab) { try { await load(st.tab); } catch (x) { location.reload(); return; } if (want !== st.tab) return; }
    show(st.tab, closing ? undefined : st.y);
    closing = false;
  }
  // Works es la portada y se muestra cerrada; las demás direcciones llegan con su pestaña abierta
  {
    const st = history.state, id = here !== 'works' ? here : st && st.tab === 'works' ? 'works' : null;
    if (id) { cur = sec(id); want = id; set(cur, true); }
    history.replaceState({tab: id, from: st ? st.from : undefined}, '');
  }

  $('#secs').addEventListener('click', e => {
    const b = e.target.closest('.band a');
    if (b) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const s = b.closest('section');
      return cur === s ? close() : open(s.id.slice(2));
    }
    const t = e.target.closest('.tog');
    if (t) {
      const g = t.parentNode, on = !g.classList.contains('open');
      still(); set(g, on);
      return move([...(on ? g.querySelectorAll('.kids') : []), ...after(g).slice(0, -1), ...after(g.closest('section'))], on ? -8 : 8, true, 200);
    }
    const p = e.target.closest('[data-set]');
    if (p) view(p.dataset.set, +p.dataset.i, p);
  });
  $('#secs').addEventListener('keydown', e => { if (e.key === ' ' && e.target.closest('.band a')) { e.preventDefault(); e.target.click(); } });
  $('#up').onclick = () => glide(() => 0); // solo sube; la pestaña sigue abierta
  const seen = () => $('#up').classList.toggle('on', pos() > 240);
  [window, R].forEach(x => x.addEventListener('scroll', () => { seen(); noteSoon(); }, {passive: true}));

  /* ── Visor ── */
  let list = null, n = 0, from = null;
  const T = $('#track'), V = $('#view'), isOn = () => V.classList.contains('on');
  const lock = () => { root.classList.toggle('lock', isOn()); $('#movil main').inert = $('#up').inert = isOn(); };
  function view(k, i, el) {
    list = DATA[k]; from = el;
    T.innerHTML = list.map(d => `<div class="slide">${picture(d, '100vw')}</div>`).join('');
    V.classList.add('on'); lock(); wide = T.clientWidth;
    T.scrollLeft = i * T.clientWidth; n = -1; label(i);
    $('#vC').focus({preventScroll: true});
    history.pushState({...history.state, v: 1}, '');
  }
  // La foto a la vista se cambia por la más grande (hasta 2400 px) para poder ampliarla con los dedos
  let sharp = 0;
  function detail(i) {
    if (!isOn()) return;
    T.querySelectorAll('source').forEach((x, k) => { const v = k === i ? '2400px' : '100vw'; if (Math.abs(k - i) !== 1 && x.sizes !== v) x.sizes = v; });
  }
  function label(i) {
    if (i === n || !list[i]) return;
    n = i; const d = list[i];
    $('#vN').textContent = `${i + 1} / ${list.length}`;
    $('#vCap').innerHTML = `${head(d)}<small>${esc(d.c)}</small>`;
    clearTimeout(sharp); sharp = setTimeout(() => detail(i), 200);
    $('#vP').style.opacity = i ? 1 : .3; $('#vX').style.opacity = i < list.length - 1 ? 1 : .3;
  }
  T.addEventListener('scroll', () => { if (isOn()) label(Math.round(T.scrollLeft / T.clientWidth)); }, {passive: true});
  let wide = T.clientWidth;
  const turned = () => {
    const i = n; orient();
    if (isOn() && T.clientWidth !== wide) { T.scrollLeft = i * T.clientWidth; label(i); }
    wide = T.clientWidth;
  };
  addEventListener('resize', turned);
  side.addEventListener('change', turned);
  if (screen.orientation) screen.orientation.addEventListener('change', turned);
  const step = d => T.scrollTo({left: Math.max(0, Math.min(list.length - 1, n + d)) * T.clientWidth, behavior: calm ? 'auto' : 'smooth'});
  $('#vP').onclick = () => step(-1); $('#vX').onclick = () => step(1);
  const hide = () => { if (!isOn()) return; V.classList.remove('on'); lock(); if (from) from.focus({preventScroll: true}); };
  $('#vC').onclick = () => history.back();
  addEventListener('popstate', travel);
  addEventListener('keydown', e => {
    if (!isOn()) return;
    if (e.key === 'Escape') history.back();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  orient(); seen(); note();

  root.classList.add('listo');
})();
