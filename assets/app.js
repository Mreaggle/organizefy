/* Organizefy · Mreaggle — app estático (sem build). Dados estáticos e histórico agregado em data/. */
(() => {
'use strict';

// ---------------------------------------------------------------- ícones
const P = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  home: P('M12 3 3 10.2V21h6.5v-6h5v6H21V10.2z'),
  search: P('M10.5 3a7.5 7.5 0 0 1 5.96 12.06l4.75 4.73-1.42 1.42-4.73-4.75A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z'),
  library: P('M4 3h2.5v18H4zm5 0h2.5v18H9zm4.6.9 2.4-.8 5.6 17.1-2.4.8z'),
  stats: P('M4 20v-9h3.5v9zm6.25 0V4h3.5v16zM16.5 20v-6H20v6z'),
  table: P('M3 4h18v16H3zm2 2v3h4V6zm6 0v3h8V6zm-6 5v3h4v-3zm6 0v3h8v-3zm-6 5v2h4v-2zm6 0v2h8v-2z'),
  list: P('M3 5h2.5v2.5H3zm5 .25h13v2H8zM3 10.75h2.5v2.5H3zm5 .25h13v2H8zM3 16.5h2.5V19H3zm5 .25h13v2H8z'),
  grid: P('M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z'),
  play: P('M7 4.6v14.8a1 1 0 0 0 1.52.85l12.1-7.4a1 1 0 0 0 0-1.7L8.52 3.75A1 1 0 0 0 7 4.6z'),
  pause: P('M6 4h4.2v16H6zm7.8 0H18v16h-4.2z'),
  next: P('M5 5.6v12.8a.8.8 0 0 0 1.23.67L16 12.9V19h2.6V5H16v6.1L6.23 4.93A.8.8 0 0 0 5 5.6z'),
  prev: P('M19 5.6v12.8a.8.8 0 0 1-1.23.67L8 12.9V19H5.4V5H8v6.1l9.77-6.17A.8.8 0 0 1 19 5.6z'),
  shuffle: P('M17 3.5 21 7l-4 3.5V8h-1.6c-1.5 0-2.4.6-3.3 1.8l-.9 1.3-1.3-1.8.6-.8C11.7 6.7 13.2 6 15.4 6H17zM3 6h3.1c2.2 0 3.7.8 4.9 2.5l3.9 5.7c.9 1.2 1.8 1.8 3.3 1.8H17v-2.5l4 3.5-4 3.5V18h-1.6c-2.2 0-3.7-.8-4.9-2.5L6.6 9.8C5.7 8.6 4.8 8 3.3 8H3zm0 10h.3c1.5 0 2.4-.6 3.3-1.8l.9-1.3 1.3 1.8-.6.8C7 17.3 5.5 18 3.3 18H3z'),
  repeat: P('M7 6h10V3.5l4 3.5-4 3.5V8H7a2 2 0 0 0-2 2v2H3v-2a4 4 0 0 1 4-4zm12 6h2v2a4 4 0 0 1-4 4H7v2.5L3 17l4-3.5V16h10a2 2 0 0 0 2-2z'),
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.3-4.4-9.3-9C1.3 8 3.2 4.6 6.7 4.6c2 0 3.5 1.1 5.3 3 1.8-1.9 3.3-3 5.3-3 3.5 0 5.4 3.4 4 6.7-2 4.6-9.3 9-9.3 9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  heartFill: P('M12 21s-7.6-4.6-9.7-9.4C.8 8 2.9 4 6.7 4c2.1 0 3.6 1.1 5.3 2.9C13.7 5.1 15.2 4 17.3 4c3.8 0 5.9 4 4.4 7.6C19.6 16.4 12 21 12 21z'),
  share: P('M12 2.6 17 7.5l-1.4 1.4L13 6.3V15h-2V6.3L8.4 8.9 7 7.5zM4 11h4v2H6v7h12v-7h-2v-2h4v11H4z'),
  external: P('M14 3h7v7h-2V6.4l-8.3 8.3-1.4-1.4L17.6 5H14zM5 5h6v2H7v10h10v-4h2v6H5z'),
  info: P('M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-1 7h2v6.5h-2zm0-4h2v2.2h-2z'),
  close: P('M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4L12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z'),
  down: P('M5.6 8 12 14.4 18.4 8l1.4 1.4-7.8 7.8-7.8-7.8z'),
  dots: P('M5 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'),
  download: P('M11 3h2v9.2l3.6-3.6L18 10l-6 6-6-6 1.4-1.4 3.6 3.6zM4 18h16v2H4z'),
  clock: P('M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-1 3h2v5.6l3.7 2.2-1 1.7L11 13.7z'),
  sort: P('M7 3l4 4H8v10H6V7H3zm10 18-4-4h3V7h2v10h3z'),
};
const ic = (n) => `<i data-icon="${n}">${ICONS[n] || ''}</i>`;
const paintIcons = (root = document) => root.querySelectorAll('i[data-icon]').forEach((el) => { if (!el.firstChild) el.innerHTML = ICONS[el.dataset.icon] || ''; });

// ---------------------------------------------------------------- utilidades
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const fmt = new Intl.NumberFormat('pt-BR');
const nf = (n) => fmt.format(n);
const mmss = (s) => { if (s == null || isNaN(s)) return '—'; s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const hours = (s) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; };
const MONTHS = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const fdate = (r) => { if (!r) return '—'; const [y, m, d] = r.split('-'); if (!m || (m === '01' && d === '01')) return y; return `${+d} ${MONTHS[+m - 1]} ${y}`; };
const year = (t) => (t.r ? +t.r.slice(0, 4) : null);
const decade = (t) => { const y = year(t); return y ? `${Math.floor(y / 10) * 10}s` : null; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const primaryArtist = (a) => String(a || '').split(/, | & | feat\. | ft\. /i)[0].trim();
const enc = encodeURIComponent;
const ORIGINS = {
  sy: { label: 'Spotify e YouTube', short: 'Spotify + YouTube', color: 'var(--s1)' },
  s: { label: 'Só Spotify', short: 'Só Spotify', color: 'var(--s3)' },
  y: { label: 'Só YouTube', short: 'Só YouTube', color: 'var(--s8)' },
  a: { label: 'Só arquivos/web', short: 'Arquivos/web', color: 'var(--s4)' },
  h: { label: 'Só HD antigo', short: 'Só HD', color: 'var(--s7)' },
  n: { label: 'Nenhuma fonte', short: 'Nenhuma', color: '#6b6b75' },
};
const FOLDERS = ['Gênero', 'Subgênero', 'Humor', 'Especiais'];

let D = null;      // dados
let streams, report;
let STATS = null;  // estatísticas
const IDX = {};    // índices derivados

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 2600);
}

// ---------------------------------------------------------------- dados
async function load() {
  [D, streams] = await Promise.all(['acervo','streams'].map(async name => {
    const res = await fetch(`data/${name}.json`, { cache: 'no-cache' });
    if (!res.ok) throw Error(name);
    return res.json();
  }));
  const T = D.tracks;
  T.forEach((t, i) => { t.id = i; t.pl = []; t.key = norm(`${t.t} ${t.a} ${t.al || ''} ${t.g || ''} ${t.s || ''} ${t.h || ''}`); });
  D.playlists.forEach((p, pi) => { p.idx = pi; p.dur = 0; new Set(p.t).forEach((ti) => T[ti].pl.push(pi)); p.t.forEach((ti) => { p.dur += T[ti].d || 0; }); });
  IDX.byPl = Object.fromEntries(D.playlists.map((p) => [p.id, p]));
  // "Músicas curtidas" no app = o catálogo inteiro, em seções por gênero (não espelha as curtidas do Spotify)
  const coll = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
  const secs = new Map();
  T.forEach((t) => { const g = (t.g || 'Sem gênero').split(' + ')[0]; if (!secs.has(g)) secs.set(g, []); secs.get(g).push(t); });
  IDX.likedSec = [...secs.entries()].sort((a, b) => (a[0] === 'Sem gênero') - (b[0] === 'Sem gênero') || coll.compare(a[0], b[0]))
    .map(([g, ts]) => [g, ts.sort((x, y) => (!x.a) - (!y.a) || coll.compare(x.a || '', y.a || '') || coll.compare(x.t || '', y.t || '')).map((t) => t.id)]);
  IDX.liked = IDX.likedSec.flatMap(([, ids]) => ids);
  IDX.saved = D.likedOrder || T.filter(t => t.lk).map(t => t.id);
  IDX.off = T.filter((t) => t.x).map((t) => t.id);
  const group = (fn) => { const m = new Map(); T.forEach((t) => { const k = fn(t); if (!k) return; if (!m.has(k)) m.set(k, []); m.get(k).push(t.id); }); return m; };
  IDX.g = group((t) => t.g); IDX.s = group((t) => t.s); IDX.h = group((t) => t.h);
  IDX.a = group((t) => primaryArtist(t.a)); IDX.d = group(decade); IDX.o = group((t) => t.o);
  IDX.artistsTop = [...IDX.a.entries()].filter(([a]) => a && a !== '(desconhecido)').sort((x, y) => y[1].length - x[1].length);
  IDX.playable = T.map((t) => t.id);  // o sorteio inclui o que está fora do Spotify
}

const T = (i) => D.tracks[i];
const img = (t) => t.i || 'assets/blank.svg';

function links(t) {
  const L = [];
  if (t.sp) L.push({ k: 'sp', label: 'Spotify', url: `https://open.spotify.com/track/${t.sp}` });
  if (t.yt && (t.ytok || t.yb)) L.push({ k: 'yt', label: t.yb ? 'YouTube (vídeo encontrado)' : 'YouTube', url: `https://www.youtube.com/watch?v=${t.yt}` });
  if (t.ar) L.push({ k: 'ar', label: 'Arquivo', url: t.ar });
  if (t.ys && !L.some((l) => l.k === 'yt')) L.push({ k: 'yt', label: 'Buscar no YouTube', url: `https://www.youtube.com/results?search_query=${enc(`${t.a || ''} ${t.t}`.trim())}` });
  return L;
}
const srcBadge = (t) => {
  if (t.sp) return '<span class="src sp" title="Abre no Spotify">SPOTIFY</span>';
  if (t.yt && (t.ytok || t.yb)) return '<span class="src yt" title="Abre no YouTube">YOUTUBE</span>';
  if (t.ar) return '<span class="src ar" title="Abre o registro em arquivo/web">ARQUIVO</span>';
  if (t.ys) return '<span class="src yt" title="Busca no YouTube">YOUTUBE</span>';
  if (t.o === 'h') return '<span class="src hd" title="Só no HD antigo">HD</span>';
  return '<span class="src no" title="Nenhuma fonte online">SEM FONTE</span>';
};
function openOrigin(t) {
  const l = links(t)[0];
  if (!l) { toast(t.o === 'h' ? 'Essa só existe no HD antigo.' : 'Sem fonte online para abrir.'); return false; }
  window.open(l.url, '_blank', 'noopener');
  return true;
}

// ---------------------------------------------------------------- componentes
function plArt(p) { return p.i ? `<img src="${esc(p.i)}" alt="" loading="lazy">` : '<div class="ph"></div>'; }
function tilePl(p) {
  return `<a class="tile" href="#/p/${p.id}"><div class="art">${plArt(p)}<button class="hover-play" data-play-pl="${p.id}" aria-label="Tocar ${esc(p.n)}">${ic('play')}</button></div><b>${esc(p.n)}</b><small>${esc(p.d || `${p.f} · ${nf(p.t.length)} músicas`)}</small></a>`;
}
function tileColl(href, title, sub, ids, opts = {}) {
  const pics = [...new Set(ids.map((i) => img(T(i))))].slice(0, 4);
  const art = opts.label
    ? `<div class="mosaic">${pics.map((s) => `<img src="${esc(s)}" alt="" loading="lazy">`).join('')}</div><div class="label-art" style="background:linear-gradient(180deg,transparent 30%,${opts.color || 'rgba(0,0,0,.75)'})">${esc(opts.label)}</div>`
    : (opts.single ? `<img src="${esc(pics[0])}" alt="" loading="lazy">` : (pics.length >= 4 ? `<div class="mosaic">${pics.map((s) => `<img src="${esc(s)}" alt="" loading="lazy">`).join('')}</div>` : `<img src="${esc(pics[0] || '')}" alt="" loading="lazy">`));
  return `<a class="tile${opts.round ? ' round' : ''}" href="${href}"><div class="art">${art}</div><b>${esc(title)}</b><small>${esc(sub)}</small></a>`;
}
function tileTrack(t) {
  return `<a class="tile" href="#" data-track="${t.id}"><div class="art"><img src="${esc(img(t))}" alt="" loading="lazy"><span class="hover-play">${ic('play')}</span></div><b>${esc(t.t)}</b><small>${esc(t.a || '—')}</small></a>`;
}
function shelf(title, sub, more, tiles) {
  if (!tiles.length) return '';
  return `<section class="shelf"><div class="shelf-head"><div><h2>${esc(title)}</h2>${sub ? `<small>${esc(sub)}</small>` : ''}</div>${more ? `<a href="${more}">Mostrar tudo</a>` : ''}</div><div class="row">${tiles.join('')}</div></section>`;
}
function trackRow(t, n, ctx) {
  const cur = player.cur() === t.id ? ' current' : '';
  return `<div class="tr${cur}" data-track="${t.id}" data-ctx="${esc(ctx || '')}" role="button" tabindex="0">
    <span class="n">${cur ? '<span class="eq"><span></span><span></span><span></span></span>' : n}</span>
    <div class="tt"><img src="${esc(img(t))}" alt="" loading="lazy"><div><b>${esc(t.t)}</b><small>${t.lk ? '<span class="liked-dot" title="Nas curtidas do Spotify">♥</span>' : ''}${esc(t.a || '—')}</small></div></div>
    <span class="al">${esc(t.al || t.g || '')}</span>
    <span>${srcBadge(t)}</span>
    <span class="d">${mmss(t.d)}</span>
    <button class="icon-btn more" data-info="${t.id}" aria-label="Detalhes">${ic('dots')}</button>
  </div>`;
}

// lista longa com renderização progressiva
function progressive(container, items, render, step = 120) {
  let pos = 0;
  const sentinel = document.createElement('div'); sentinel.className = 'sentinel';
  const more = () => {
    const html = items.slice(pos, pos + step).map((x, k) => render(x, pos + k)).join('');
    sentinel.insertAdjacentHTML('beforebegin', html); pos += step;
    if (pos >= items.length) { io.disconnect(); sentinel.remove(); }
  };
  container.appendChild(sentinel);
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more(); }, { rootMargin: '1200px' });
  more(); if (pos < items.length) io.observe(sentinel);
  io.until = (done) => { while (pos < items.length && !done()) more(); };
  return io;
}

// ---------------------------------------------------------------- roteador
const view = () => $('#view');
let cleanup = [];
function route() {
  cleanup.forEach((f) => f()); cleanup = [];
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [r, ...rest] = h.split('/');
  const arg = rest.join('/');
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === (r || 'home')));
  closeDrawer();
  $('#topTitle').textContent = '';
  const fn = { '': home, home, search, library, stats, tracks: explorer, p: playlistView, liked: likedView, g: (k) => labelView('g', k), s: (k) => labelView('s', k), h: (k) => labelView('h', k), a: artistView, d: decadeView, o: originView }[r] || home;
  fn(arg);
  paintIcons(view());
  $('#main').scrollTo({ top: 0, behavior: 'instant' }); window.scrollTo(0, 0);
  sideList();
  onScroll();
}

// ---------------------------------------------------------------- início
function greeting() { const h = new Date().getHours(); return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
let homeFilter = 'Tudo';
function home() {
  const pls = D.playlists;
  const byF = (f) => pls.filter((p) => p.f === f);
  const big = [...pls].sort((a, b) => b.t.length - a.t.length);
  const quick = [{ href: '#/liked', n: 'Músicas curtidas', i: 'assets/liked.svg' }, ...byF('Humor').slice(0, 3).map((p) => ({ href: `#/p/${p.id}`, n: p.n, i: p.i })), ...byF('Gênero').slice(0, 2).map((p) => ({ href: `#/p/${p.id}`, n: p.n, i: p.i })), { href: '#/o/off', n: 'Fora do Spotify', i: img(T(IDX.off[0] ?? 0)) }, { href: '#/tracks', n: 'Todas as faixas', i: 'assets/all.svg' }];
  const feat = T(pick(IDX.playable.filter((i) => T(i).sp && T(i).r), 1)[0] ?? 0);
  const decs = [...IDX.d.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const chips = ['Tudo', 'Humor', 'Gênero', 'Subgênero', 'Especiais'];
  const f = homeFilter;
  const show = (k) => f === 'Tudo' || f === k;
  const sections = [];
  if (f === 'Tudo') {
    sections.push(`<div class="hero-card" style="--hc:${feat.c || '#3a2a5a'}"><img src="${esc(img(feat))}" alt=""><div><div class="k">Do acervo, ao acaso</div><h3>${esc(feat.t)}</h3><p>${esc(feat.a)}${feat.r ? ` · ${year(feat)}` : ''}${feat.g ? ` · ${esc(feat.g)}` : ''}</p><div class="chips">${feat.s ? `<a class="chip" href="#/s/${enc(feat.s)}">${esc(feat.s)}</a>` : ''}${feat.h ? `<a class="chip" href="#/h/${enc(feat.h)}">${esc(feat.h)}</a>` : ''}</div><button class="btn primary" data-track="${feat.id}">${ic('play')}Tocar e abrir</button> <button class="btn ghost" data-info="${feat.id}">Detalhes</button></div></div>`);
  }
  if (f === 'Tudo') {
    const popular = D.tracks.filter(t => historyOf(t, 'all')?.plays)
      .sort((a,b) => historyOf(b,'all').plays-historyOf(a,'all').plays || historyOf(b,'all').ms-historyOf(a,'all').ms);
    sections.push(shelf('Curtidas recentes', 'Do Spotify para o acervo, da mais recente à mais antiga', '#/liked/spotify', IDX.saved.slice(0,12).map(i => tileTrack(T(i)))));
    sections.push(shelf('Mais ouvidas do acervo', 'Histórico do Spotify desde 2018 · Mostrar tudo inclui faixas de fora das playlists', '#/stats/all/tops/songs', popular.slice(0,12).map(tileTrack)));
  }
  if (show('Humor')) sections.push(shelf('Para cada humor', 'Sensação ou ocasião, com os gêneros que sustentam o clima', '#/library/Humor', byF('Humor').map(tilePl)));
  if (show('Gênero')) sections.push(shelf('Gêneros', 'Famílias musicais inteiras', '#/library/Gênero', byF('Gênero').map(tilePl)));
  if (f === 'Tudo') sections.push(shelf('Redescubra', 'Doze títulos sorteados agora. Toque para abrir na origem.', '#/tracks', pick(IDX.playable, 12).map((i) => tileTrack(T(i)))));
  if (show('Subgênero')) sections.push(shelf('Subgêneros', 'Vertentes específicas, da batida ao estilo', '#/library/Subgênero', byF('Subgênero').map(tilePl)));
  if (f === 'Tudo') sections.push(shelf('Artistas que mais aparecem', 'Por número de títulos no acervo', null, IDX.artistsTop.slice(0, 16).map(([a, ids]) => tileColl(`#/a/${enc(a)}`, a, `${nf(ids.length)} títulos`, ids, { round: true, single: true }))));
  if (f === 'Tudo') sections.push(shelf('Viagem no tempo', 'Pela data de lançamento de cada gravação', null, decs.map(([d, ids]) => tileColl(`#/d/${d}`, `Anos ${d.replace('s', '')}`, `${nf(ids.length)} títulos`, ids, { label: d }))));
  if (show('Especiais')) sections.push(shelf('Especiais', 'Seleções temáticas e espelhos', '#/library/Especiais', byF('Especiais').map(tilePl)));
  if (f === 'Tudo') {
    const offTiles = ['y', 'a', 'h', 'n'].filter((o) => IDX.off.some((i) => T(i).o === o)).map((o) => { const ids = IDX.off.filter((i) => T(i).o === o); return tileColl(`#/o/${o}`, ORIGINS[o].label, `${nf(ids.length)} títulos fora do Spotify`, ids); });
    sections.push(shelf('Fora do Spotify', 'YouTube, arquivos, HD antigo e o que não foi achado', '#/o/off', [tileColl('#/o/off', 'Tudo fora do Spotify', `${nf(IDX.off.length)} títulos`, IDX.off), ...offTiles]));
    sections.push(shelf('Gêneros do catálogo', 'Rótulo de cada gravação', '#/search', [...IDX.g.entries()].sort((a, b) => b[1].length - a[1].length).map(([g, ids]) => tileColl(`#/g/${enc(g)}`, g, `${nf(ids.length)} títulos`, ids))));
    sections.push(shelf('Climas', 'Rótulos de humor das gravações', null, [...IDX.h.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 24).map(([h, ids]) => tileColl(`#/h/${enc(h)}`, h, `${nf(ids.length)} títulos`, ids))));
    sections.push(shelf('Maiores playlists', null, '#/library', big.slice(0, 12).map(tilePl)));
  }
  view().innerHTML = `<div class="home-head"><h1 class="hello">${greeting()}</h1>
    <div class="chips scroll">${chips.map((c) => `<button class="chip${c === f ? ' on' : ''}" data-home="${c}">${c}</button>`).join('')}<a class="chip" href="#/tracks">Faixas</a><a class="chip" href="#/stats">Estatísticas</a></div>
    ${f === 'Tudo' ? `<div class="quick">${quick.map((q) => `<a href="${q.href}"><img src="${esc(q.i)}" alt="" loading="lazy"><span>${esc(q.n)}</span></a>`).join('')}</div>` : '<div style="height:18px"></div>'}
  </div>${sections.join('')}`;
  $('#topTitle').textContent = greeting();
}

// ---------------------------------------------------------------- coleções
function collection({ kind, title, desc, meta, art, color, ids, ctx, extra = '', round = false, prev = '', sections = null }) {
  const dur = ids.reduce((s, i) => s + (T(i).d || 0), 0);
  const heard = [...new Set(ids)].map(i => historyOf(T(i),'all')).filter(Boolean);
  const plays = heard.reduce((a,v) => a+v.plays,0);
  const playedMs = heard.reduce((a,v) => a+v.ms,0);
  view().innerHTML = `<div class="coll-head${round ? ' round' : ''}" style="--hc:${color || '#4a4a55'}">
      <div class="art">${art}</div>
      <div><div class="k">${esc(kind)}</div><h1>${esc(title)}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}${prev ? `<div class="prev-name">Antes: ${esc(prev)}</div>` : ''}
      <div class="meta"><b>Mreaggle</b> · ${nf(ids.length)} músicas${dur ? `, ${hours(dur)}` : ''}${meta ? ` · ${meta}` : ''}</div>
      ${plays ? `<p class="coll-history">Histórico das faixas desde 2018 · ${nf(plays)} escutas · ${listenTime(playedMs)} · ${nf(heard.filter(v=>v.plays).length)} gravações ouvidas</p>` : ''}</div>
    </div>
    <div class="coll-actions" style="--hc:${color || '#4a4a55'}"><button class="big-play" data-play-ctx="${esc(ctx)}" aria-label="Tocar">${ic('play')}</button><button class="icon-btn" data-shuffle-ctx="${esc(ctx)}" aria-label="Tocar em ordem aleatória">${ic('shuffle')}</button>${extra}</div>
    ${sections ? `<div class="sec-bar"><nav class="sec-jump chips scroll" aria-label="Ir para o gênero">${sections.map(([g, s], k) => `<button class="chip" data-sec="${k}">${esc(g)} <small>${nf(s.length)}</small></button>`).join('')}</nav><button class="btn ghost sec-all" data-secall aria-pressed="false">Recolher todos</button></div>` : ''}
    <div class="tl"><div class="tl-head"><span class="n">#</span><span>Título</span><span class="al">Álbum</span><span>Origem</span><span class="d">${ic('clock')}</span><span></span></div><div id="tl"></div></div>`;
  $('#topTitle').textContent = title;
  // com seções, a lista intercala cabeçalhos ({sec}) e faixas; a numeração recomeça em cada seção
  if (!sections) {
    const io = progressive($('#tl'), ids, (i, k) => trackRow(T(i), k + 1, ctx));
    cleanup.push(() => io.disconnect());
    return;
  }
  // seções recolhíveis (abertas por padrão); as faixas de cada seção só são montadas quando ela se aproxima da tela
  $('#tl').innerHTML = sections.map(([g, s], k) => `<section class="tl-group" id="sec-${k}"><button class="tl-sec" aria-expanded="true"><span class="chev">${ic('down')}</span><h2>${esc(g)}</h2><small>${nf(s.length)} músicas</small></button><div class="tl-body"></div></section>`).join('');
  const groups = [...view().querySelectorAll('.tl-group')];
  const ios = [];
  const lazy = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const k = +e.target.id.slice(4); lazy.unobserve(e.target);
    ios.push(progressive(e.target.querySelector('.tl-body'), sections[k][1], (i, j) => trackRow(T(i), j + 1, ctx), 60));
  }), { rootMargin: '800px' });
  groups.forEach((el) => lazy.observe(el));
  const setOpen = (el, open) => { el.classList.toggle('collapsed', !open); el.querySelector('.tl-sec').setAttribute('aria-expanded', String(open)); };
  groups.forEach((el) => el.querySelector('.tl-sec').addEventListener('click', () => setOpen(el, el.classList.contains('collapsed'))));
  const all = view().querySelector('[data-secall]');
  all.addEventListener('click', () => {
    const collapse = all.getAttribute('aria-pressed') !== 'true';
    groups.forEach((el) => setOpen(el, !collapse));
    all.setAttribute('aria-pressed', String(collapse)); all.textContent = collapse ? 'Expandir todos' : 'Recolher todos';
  });
  view().querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', () => {
    const el = document.getElementById(`sec-${b.dataset.sec}`); setOpen(el, true);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  cleanup.push(() => { lazy.disconnect(); ios.forEach((io) => io.disconnect()); });
}
function ctxIds(ctx) {
  const [k, ...r] = ctx.split(':'); const v = r.join(':');
  if (k === 'p') return IDX.byPl[v]?.t || [];
  if (k === 'liked') return IDX.liked;
  if (k === 'saved') return IDX.saved;
  if (k === 'all') return D.tracks.map((t) => t.id);
  if (k === 'off') return v ? IDX.off.filter((i) => T(i).o === v) : IDX.off;
  if (k === 'list') return v.split(',').map(Number);
  if (['g', 's', 'h', 'a', 'd', 'o'].includes(k)) return IDX[k].get(v) || [];
  return [];
}
function playlistView(id) {
  const p = IDX.byPl[id]; if (!p) return home();
  const url = `https://open.spotify.com/playlist/${p.id}`;
  collection({ kind: `Playlist · ${p.f}`, title: p.n, desc: p.d, art: plArt(p), color: p.c, ids: p.t, ctx: `p:${p.id}`, prev: p.ant,
    meta: p.pub ? 'pública' : '', extra: `<a class="btn ghost" href="${url}" target="_blank" rel="noopener">${ic('external')}Abrir no Spotify</a>` });
}
function likedView(mode) {
  if (mode === 'spotify') {
    const count = D.likedCount || IDX.saved.length;
    const note = count === IDX.saved.length ? '' : ' Abaixo, apenas as edições presentes nas playlists do acervo, sem repetir uma música por causa de outra edição nas curtidas.';
    return collection({ kind: 'Spotify', title: 'Curtidas no Spotify',
      desc: `${nf(count)} curtidas na conta em ${listenDate(D.gerado)}, da mais recente à mais antiga.${note}`,
      art: '<img src="assets/liked.svg" alt="">', color: '#5038a0', ids: IDX.saved, ctx: 'saved',
      extra: '<a class="btn ghost" href="#/liked">Acervo por gênero</a>' });
  }
  collection({ kind: 'Coleção', title: 'Músicas curtidas', desc: 'Todo o catálogo, do Spotify ao YouTube, arquivos e HD, separado por gênero.', art: '<img src="assets/liked.svg" alt="">', color: '#5038a0', ids: IDX.liked, ctx: 'liked',
    extra: '<a class="btn ghost" href="#/liked/spotify">Curtidas no Spotify</a>',
    meta: `${nf(IDX.likedSec.length)} gêneros`, sections: IDX.likedSec });
}
const LABEL_KIND = { g: 'Gênero do catálogo', s: 'Subgênero do catálogo', h: 'Clima (humor) do catálogo' };
function labelView(k, v) {
  const ids = IDX[k].get(v) || []; const t0 = T(ids[0] ?? 0);
  const pls = D.playlists.filter((p) => norm(p.n).startsWith(norm(v)));
  collection({ kind: LABEL_KIND[k], title: v, desc: k === 's' && t0 ? `Dentro de ${t0.g}.` : '', art: `<img src="${esc(img(t0))}" alt="">`, color: t0?.c, ids, ctx: `${k}:${v}`,
    extra: pls.slice(0, 2).map((p) => `<a class="btn ghost" href="#/p/${p.id}">Playlist ${esc(p.n)}</a>`).join('') });
}
function artistView(a) {
  const ids = IDX.a.get(a) || []; const t0 = T(ids[0] ?? 0);
  collection({ kind: 'Artista', title: a, art: `<img src="${esc(img(t0))}" alt="">`, color: t0?.c, ids, ctx: `a:${a}`, round: true,
    extra: `<a class="btn ghost" href="https://open.spotify.com/search/${enc(a)}" target="_blank" rel="noopener">${ic('external')}Procurar no Spotify</a>` });
}
function decadeView(d) {
  const ids = (IDX.d.get(d) || []).slice().sort((x, y) => (T(x).r || '').localeCompare(T(y).r || ''));
  collection({ kind: 'Década de lançamento', title: `Anos ${d.replace('s', '')}`, desc: 'Gravações do acervo lançadas nessa década, em ordem de lançamento.', art: `<div class="mosaic">${[...new Set(ids.map((i) => img(T(i))))].slice(0, 4).map((s) => `<img src="${esc(s)}" alt="">`).join('')}</div>`, color: T(ids[0] ?? 0)?.c, ids, ctx: `d:${d}` });
}
function originView(o) {
  const ids = o === 'off' ? IDX.off : (IDX.o.get(o) || []);
  const title = o === 'off' ? 'Fora do Spotify' : ORIGINS[o]?.label || o;
  collection({ kind: 'Origem', title, desc: o === 'off' ? 'Títulos do inventário sem gravação ativa no Spotify: YouTube, arquivos e web, HD antigo e os que não foram achados em lugar nenhum.' : 'Classificação pela presença nas fontes registradas no inventário.',
    art: `<div class="mosaic">${[...new Set(ids.map((i) => img(T(i))))].slice(0, 4).map((s) => `<img src="${esc(s)}" alt="">`).join('')}</div>`, color: '#4b3b2a', ids, ctx: o === 'off' ? 'off:' : `o:${o}` });
}

// ---------------------------------------------------------------- busca
let lastQ = '';
function search(q) {
  lastQ = q || lastQ;
  view().innerHTML = `<div class="search-top"><label class="search-box">${ic('search')}<input id="q" type="search" placeholder="O que você quer ouvir?" autocomplete="off" value="${esc(lastQ)}"></label></div><div id="sr"></div>`;
  const input = $('#q');
  const run = () => { lastQ = input.value; renderSearch(lastQ); history.replaceState(null, '', `#/search${lastQ ? `/${enc(lastQ)}` : ''}`); };
  input.addEventListener('input', () => { clearTimeout(run.t); run.t = setTimeout(run, 140); });
  renderSearch(lastQ);
  if (matchMedia('(min-width: 861px)').matches || !lastQ) setTimeout(() => input.focus({ preventScroll: true }), 50);
}
const GENRE_COLORS = ['#e13300', '#1e3264', '#8d67ab', '#148a08', '#bc5900', '#e8115b', '#27856a', '#477d95', '#503750', '#ba5d07', '#0d73ec', '#8c1932', '#777777', '#dc148c', '#a56752', '#006450', '#e91429', '#7358ff', '#b06239', '#2d46b9', '#509bf5', '#af2896', '#1d7b4f', '#9a3412', '#5f6b0f'];
function renderSearch(q) {
  const box = $('#sr'); const nq = norm(q).trim();
  if (!nq) {
    const gs = [...IDX.g.entries()].sort((a, b) => b[1].length - a[1].length);
    box.innerHTML = `<section class="shelf"><div class="shelf-head"><h2>Navegar por gênero</h2></div><div class="browse">${gs.map(([g, ids], k) => `<a href="#/g/${enc(g)}" style="background:${GENRE_COLORS[k % GENRE_COLORS.length]}"><span>${esc(g)}</span><small>${nf(ids.length)} títulos</small><img src="${esc(img(T(ids[0])))}" alt="" loading="lazy"></a>`).join('')}</div></section>
      <section class="shelf"><div class="shelf-head"><h2>Climas</h2></div><div class="browse">${[...IDX.h.entries()].sort((a, b) => b[1].length - a[1].length).map(([h, ids], k) => `<a href="#/h/${enc(h)}" style="background:${GENRE_COLORS[(k + 7) % GENRE_COLORS.length]}"><span>${esc(h)}</span><small>${nf(ids.length)} títulos</small><img src="${esc(img(T(ids[0])))}" alt="" loading="lazy"></a>`).join('')}</div></section>`;
    return;
  }
  const terms = nq.split(/\s+/);
  const hits = D.tracks.filter((t) => terms.every((w) => t.key.includes(w)));
  const score = (t) => (norm(t.t).startsWith(nq) ? 3 : 0) + (norm(t.a).startsWith(nq) ? 2 : 0) + (t.sp ? 0.5 : 0) + (t.lk ? 0.3 : 0);
  hits.sort((a, b) => score(b) - score(a));
  const pls = D.playlists.filter((p) => terms.every((w) => norm(`${p.n} ${p.d || ''}`).includes(w)));
  const arts = IDX.artistsTop.filter(([a]) => terms.every((w) => norm(a).includes(w))).slice(0, 12);
  const labels = [...['g', 's', 'h'].flatMap((k) => [...IDX[k].keys()].filter((v) => terms.every((w) => norm(v).includes(w))).map((v) => [k, v]))].slice(0, 12);
  if (!hits.length && !pls.length && !arts.length) { box.innerHTML = `<p class="empty">Nada encontrado para “${esc(q)}”.</p>`; return; }
  const top = hits[0];
  box.innerHTML = `${top ? `<div class="top-result"><div><div class="shelf-head"><h2>Melhor resultado</h2></div><div class="tr-card" data-track="${top.id}"><img src="${esc(img(top))}" alt=""><b>${esc(top.t)}</b><small>${esc(top.a)} · ${srcBadge(top)}</small></div></div>
    <div><div class="shelf-head"><h2>Músicas</h2><small>${nf(hits.length)} resultados</small></div><div class="tl">${hits.slice(0, 5).map((t, k) => trackRow(t, k + 1, `list:${hits.slice(0, 200).map((x) => x.id).join(',')}`)).join('')}</div></div></div>` : ''}
    ${labels.length ? `<div class="chips" style="margin-bottom:24px">${labels.map(([k, v]) => `<a class="chip" href="#/${k}/${enc(v)}">${k === 'g' ? 'Gênero' : k === 's' ? 'Subgênero' : 'Clima'}: ${esc(v)}</a>`).join('')}</div>` : ''}
    ${shelf('Playlists', null, null, pls.map(tilePl))}
    ${shelf('Artistas', null, null, arts.map(([a, ids]) => tileColl(`#/a/${enc(a)}`, a, `${nf(ids.length)} títulos`, ids, { round: true, single: true })))}
    ${hits.length > 5 ? `<section class="shelf"><div class="shelf-head"><h2>Todas as músicas</h2><a href="#/tracks" data-explore-q="${esc(q)}">Abrir em Faixas</a></div><div class="tl" id="srAll"></div></section>` : ''}`;
  if (hits.length > 5) { const io = progressive($('#srAll'), hits.slice(5).map((t) => t.id), (i, k) => trackRow(T(i), k + 6, 'all'), 60); cleanup.push(() => io.disconnect()); }
  paintIcons(box);
}

// ---------------------------------------------------------------- biblioteca
let libMode = localStorage.getItem('acervo:libMode') || 'grid';
function library(f) {
  const filter = FOLDERS.includes(f) ? f : 'Tudo';
  const list = filter === 'Tudo' ? D.playlists : D.playlists.filter((p) => p.f === filter);
  const extra = filter === 'Tudo' ? [
    { href: '#/liked', n: 'Músicas curtidas', sub: `Coleção · ${nf(IDX.liked.length)} músicas`, i: 'assets/liked.svg' },
    { href: '#/o/off', n: 'Fora do Spotify', sub: `Coleção · ${nf(IDX.off.length)} títulos`, i: img(T(IDX.off[0] ?? 0)) },
  ] : [];
  const items = [...extra, ...list.map((p) => ({ href: `#/p/${p.id}`, n: p.n, sub: `${p.f} · ${nf(p.t.length)} músicas`, i: p.i, p }))];
  view().innerHTML = `<div class="lib-top"><h1>Sua biblioteca</h1>
    <div class="lib-tools"><div class="chips scroll">${['Tudo', ...FOLDERS].map((c) => `<a class="chip${c === filter ? ' on' : ''}" href="#/library/${c === 'Tudo' ? '' : c}">${c}</a>`).join('')}</div>
    <div class="seg"><button data-libmode="grid" class="${libMode === 'grid' ? 'on' : ''}" aria-label="Grade">${ic('grid')}</button><button data-libmode="list" class="${libMode === 'list' ? 'on' : ''}" aria-label="Lista">${ic('list')}</button></div></div></div>
    ${libMode === 'grid' ? `<div class="lib-grid">${items.map((x) => x.p ? tilePl(x.p) : `<a class="tile" href="${x.href}"><div class="art"><img src="${esc(x.i)}" alt=""></div><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></a>`).join('')}</div>`
      : `<div class="lib-list">${items.map((x) => `<a class="side-item" href="${x.href}"><img src="${esc(x.i || '')}" alt="" loading="lazy"><div><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></div></a>`).join('')}</div>`}`;
  $('#topTitle').textContent = 'Sua biblioteca';
}
let sideFilter = 'Tudo';
function sideList() {
  const chips = ['Tudo', ...FOLDERS];
  $('#sideChips').innerHTML = chips.map((c) => `<button class="chip${c === sideFilter ? ' on' : ''}" data-side="${c}">${c}</button>`).join('');
  const pls = sideFilter === 'Tudo' ? D.playlists : D.playlists.filter((p) => p.f === sideFilter);
  const curHash = location.hash;
  $('#sideList').innerHTML = (sideFilter === 'Tudo' ? `<a class="side-item${curHash === '#/liked' ? ' active' : ''}" href="#/liked"><img src="assets/liked.svg" alt=""><div><b>Músicas curtidas</b><small>Coleção · ${nf(IDX.liked.length)} músicas</small></div></a>` : '')
    + pls.map((p) => `<a class="side-item${curHash === `#/p/${p.id}` ? ' active' : ''}" href="#/p/${p.id}">${p.i ? `<img src="${esc(p.i)}" alt="" loading="lazy">` : '<span class="ph"></span>'}<div><b>${esc(p.n)}</b><small>${esc(p.f)} · ${nf(p.t.length)}</small></div></a>`).join('');
}

// ---------------------------------------------------------------- faixas (explorador)
const historyOf = (t,key=EX.period) => !t.x && streams[key]?.[t.sp] || null;
const listenDate = v => v ? v.split('-').reverse().join('/') : '—';
const listenTime = ms => ms && ms < 30000 ? '<1 min' : nf(Math.round(ms/60000))+' min';
const periodName = k => k==='all' ? 'Desde 2018' : k==='wrapped' ? 'Até 15/11/2026' : k;
const periodOptions = () => ['all',...Object.keys(streams).filter(k=>/^\d{4}$/.test(k)).reverse(),...(streams.wrapped?['wrapped']:[])];
const EX_DEFAULT = { q: '', period:'all', heard:'', view: 'list', sort: 'acervo', dir: 1, group: 'none', o: '', src: '', g: '', s: '', h: '', dec: '', pl: '', lk: '', collapsed: [] };
let EX = { ...EX_DEFAULT, ...JSON.parse(localStorage.getItem('acervo:ex') || '{}') };
const saveEx = () => localStorage.setItem('acervo:ex', JSON.stringify({ ...EX, collapsed: [] }));
const SORTS = {
  acervo: ['Ordem do acervo', (t) => t.id],
  t: ['Título', (t) => norm(t.t)],
  a: ['Artista', (t) => norm(t.a)],
  al: ['Álbum', (t) => norm(t.al)],
  r: ['Lançamento', (t) => t.r || ''],
  d: ['Duração', (t) => t.d ?? -1],
  bpm: ['BPM', (t) => t.bpm ?? -1],
  plays: ['Escutas', t => historyOf(t)?.plays ?? (t.x?-1:0)],
  ms: ['Tempo ouvido', t => historyOf(t)?.ms ?? (t.x?-1:0)],
  days: ['Dias ouvidos', t => historyOf(t)?.days ?? (t.x?-1:0)],
  first: ['Primeira escuta', t => historyOf(t)?.first || ''],
  last: ['Última escuta', t => historyOf(t)?.last || ''],
  skips: ['Pulos', t => historyOf(t)?.skips ?? (t.x?-1:0)],
  pl: ['Nº de playlists', (t) => t.pl.length],
  g: ['Gênero', (t) => norm(t.g)],
  s: ['Subgênero', (t) => norm(t.s)],
  h: ['Humor', (t) => norm(t.h)],
};
const srcKey = (t) => (t.sp ? 'Spotify' : t.yt && (t.ytok || t.yb) ? 'YouTube' : t.ar ? 'Arquivo/web' : t.ys ? 'YouTube (busca)' : t.o === 'h' ? 'HD antigo' : 'Sem fonte');
const GROUPS = {
  none: ['Sem agrupar', null],
  g: ['Gênero', (t) => [t.g || 'Sem gênero']],
  s: ['Subgênero', (t) => [t.s || 'Sem subgênero']],
  h: ['Humor', (t) => [t.h || 'Sem humor']],
  a: ['Artista', (t) => [primaryArtist(t.a) || 'Sem artista']],
  al: ['Álbum', (t) => [t.al || 'Sem álbum']],
  dec: ['Década', (t) => [decade(t) || 'Sem data']],
  y: ['Ano', (t) => [year(t) ? String(year(t)) : 'Sem data']],
  o: ['Origem', (t) => [ORIGINS[t.o]?.label || 'Sem registro']],
  src: ['Fonte para abrir', (t) => [srcKey(t)]],
  pl: ['Playlist', (t) => (t.pl.length ? t.pl.map((i) => D.playlists[i].n) : ['Em nenhuma playlist'])],
  f: ['Pasta', (t) => (t.pl.length ? [...new Set(t.pl.map((i) => D.playlists[i].f))] : ['Fora das playlists'])],
  heard: ['Histórico', t => [t.x?'Fora das playlists':historyOf(t)?.plays?'Com escuta':'Sem escuta']],
  lk: ['Curtida', (t) => [t.lk ? 'Curtidas' : 'Não curtidas']],
};
function exFiltered() {
  const terms = norm(EX.q).trim().split(/\s+/).filter(Boolean);
  return D.tracks.filter((t) => (!terms.length || terms.every((w) => t.key.includes(w)))
    && (!EX.o || t.o === EX.o) && (!EX.src || srcKey(t) === EX.src)
    && (!EX.g || t.g === EX.g) && (!EX.s || t.s === EX.s) && (!EX.h || t.h === EX.h)
    && (!EX.dec || (decade(t) || 'Sem data') === EX.dec)
    && (!EX.pl || (EX.pl === '-' ? !t.pl.length : t.pl.includes(+EX.pl)))
    && (!EX.heard || (!t.x && (EX.heard==='sim' ? historyOf(t)?.plays : !historyOf(t)?.plays)))
    && (!EX.lk || (EX.lk === 'sim' ? t.lk : !t.lk)));
}
function exSorted(list) {
  const key = SORTS[EX.sort]?.[1] || SORTS.acervo[1];
  const dir = EX.dir;
  return list.slice().sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : a.id - b.id) * dir; });
}
function opt(v, label, cur) { return `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(label)}</option>`; }
function selectBox(name, label, options, cur) { return `<label class="sel"><span>${label}</span><select data-ex="${name}">${options.map(([v, l]) => opt(v, l, cur)).join('')}</select></label>`; }
function explorer(arg) {
  if (arg) { EX = {...EX_DEFAULT}; const p = new URLSearchParams(arg); for (const [k, v] of p) if (k in EX_DEFAULT) EX[k] = k === 'dir' ? +v : v; }
  if (!Object.hasOwn(streams,EX.period)) EX.period='all';
  const keysSorted = (m) => [...m.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const subOpts = EX.g ? keysSorted(new Map([...IDX.s.entries()].filter(([, ids]) => ids.some((i) => T(i).g === EX.g)))) : keysSorted(IDX.s);
  view().innerHTML = `<div class="ex-top"><h1>Faixas</h1><p class="ex-sub">A tabela cruza as playlists atuais com o histórico do Spotify. Uma escuta exige mais de 30 s. Traço indica dado indisponível.</p></div>
    <div class="ex-bar">
      <label class="search-box">${ic('search')}<input id="exq" type="search" placeholder="Filtrar por título, artista, álbum ou rótulo" value="${esc(EX.q)}" autocomplete="off"></label>
      <div class="ex-ctrls"><div class="seg" role="group" aria-label="Visualização">${[['list', 'Lista', 'list'], ['table', 'Tabela', 'table'], ['grid', 'Grade', 'grid']].map(([v, l, i]) => `<button data-exview="${v}" class="${EX.view === v ? 'on' : ''}">${ic(i)}<span>${l}</span></button>`).join('')}</div>
      ${selectBox('period','Histórico',periodOptions().map(k=>[k,periodName(k)]),EX.period)}
      ${selectBox('sort', 'Ordenar', Object.entries(SORTS).map(([k, [l]]) => [k, l]), EX.sort)}
      <button class="chip" data-exdir title="Inverter ordem">${EX.dir === 1 ? '↑ Crescente' : '↓ Decrescente'}</button>
      ${selectBox('group', 'Agrupar', Object.entries(GROUPS).map(([k, [l]]) => [k, l]), EX.group)}
      <button class="chip${exFiltersOpen() ? ' on' : ''}" data-exfilters>Filtros${exActiveCount() ? ` (${exActiveCount()})` : ''}</button></div>
    </div>
    <div class="filters-panel" id="exFilters"${exFiltersOpen() ? '' : ' hidden'}>
      ${selectBox('o', 'Origem', [['', 'Todas'], ...Object.entries(ORIGINS).map(([k, v]) => [k, v.label])], EX.o)}
      ${selectBox('src', 'Abre em', [['', 'Qualquer'], ...['Spotify', 'YouTube', 'YouTube (busca)', 'Arquivo/web', 'HD antigo', 'Sem fonte'].map((x) => [x, x])], EX.src)}
      ${selectBox('g', 'Gênero', [['', 'Todos'], ...keysSorted(IDX.g).map((x) => [x, x])], EX.g)}
      ${selectBox('s', 'Subgênero', [['', 'Todos'], ...subOpts.map((x) => [x, x])], EX.s)}
      ${selectBox('h', 'Humor', [['', 'Todos'], ...keysSorted(IDX.h).map((x) => [x, x])], EX.h)}
      ${selectBox('dec', 'Década', [['', 'Todas'], ...keysSorted(IDX.d).map((x) => [x, x]), ['Sem data', 'Sem data']], EX.dec)}
      ${selectBox('pl', 'Playlist', [['', 'Todas'], ['-', 'Em nenhuma playlist'], ...D.playlists.map((p) => [p.idx, p.n])], EX.pl)}
      ${selectBox('heard','Escutas',[['','Todas'],['sim','Com escuta'],['zero','Sem escuta']],EX.heard)}
      ${selectBox('lk', 'Curtidas', [['', 'Todas'], ['sim', 'Só curtidas'], ['nao', 'Não curtidas']], EX.lk)}
    </div>
    <div class="active-filters" id="exActive"></div>
    <div class="ex-count" id="exCount"></div>
    <div id="exOut"></div>`;
  const input = $('#exq');
  input.addEventListener('input', () => { clearTimeout(explorer.t); explorer.t = setTimeout(() => { EX.q = input.value; saveEx(); renderExplorer(); }, 160); });
  renderExplorer();
  $('#topTitle').textContent = 'Faixas';
}
function exActiveCount() { return ['o', 'src', 'g', 's', 'h', 'dec', 'pl', 'lk', 'heard'].filter((k) => EX[k]).length; }
let exFOpen = null;
function exFiltersOpen() { if (exFOpen === null) exFOpen = matchMedia('(min-width: 861px)').matches; return exFOpen; }
function renderExplorer() {
  const fb = $('[data-exfilters]'); if (fb) fb.textContent = `Filtros${exActiveCount() ? ` (${exActiveCount()})` : ''}`;
  const list = exSorted(exFiltered());
  const labels = { o: 'Origem', src: 'Abre em', g: 'Gênero', s: 'Subgênero', h: 'Humor', dec: 'Década', pl: 'Playlist', lk: 'Curtidas', heard:'Histórico', q: 'Texto' };
  const act = Object.keys(labels).filter((k) => EX[k]).map((k) => { let v = EX[k]; if (k === 'o') v = ORIGINS[v]?.label; if (k === 'pl') v = v === '-' ? 'nenhuma' : D.playlists[+v]?.n; if (k === 'heard') v = v === 'sim' ? 'com escuta' : 'sem escuta'; if (k === 'lk') v = v === 'sim' ? 'só curtidas' : 'não curtidas'; return `<button class="chip" data-exclear="${k}">${labels[k]}: ${esc(v)}</button>`; });
  $('#exActive').innerHTML = act.length ? act.join('') + '<button class="chip" data-exclear="*">Limpar tudo</button>' : '';
  const dur = list.reduce((s, t) => s + (t.d || 0), 0);
  const plays = list.reduce((n,t)=> n + (historyOf(t)?.plays||0),0);
  const ms = list.reduce((n,t)=> n + (historyOf(t)?.ms||0),0);
  $('#exCount').textContent = `${nf(list.length)} títulos · ${hours(dur)} de catálogo · ${nf(plays)} escutas · ${listenTime(ms)} ouvidos`;
  const out = $('#exOut');
  // linhas planas: cabeçalhos de grupo + faixas
  let rows = [];
  if (EX.group !== 'none') {
    const fn = GROUPS[EX.group][1]; const m = new Map();
    list.forEach((t) => fn(t).forEach((k) => { if (!m.has(k)) m.set(k, []); m.get(k).push(t); }));
    const groups = [...m.entries()].sort((a, b) => (['dec', 'y'].includes(EX.group) ? a[0].localeCompare(b[0]) : b[1].length - a[1].length || a[0].localeCompare(b[0], 'pt-BR')));
    const max = Math.max(...groups.map((g) => g[1].length), 1);
    groups.forEach(([k, ts]) => {
      const col = EX.collapsed.includes(k);
      rows.push({ head: k, n: ts.length, pct: ts.length / max, share: ts.length / list.length, col });
      if (!col) ts.forEach((t) => rows.push({ t }));
    });
  } else rows = list.map((t) => ({ t }));
  const ctx = `list:${list.slice(0, 1500).map((t) => t.id).join(',')}`;
  const head = (r) => `<div class="group-head${r.col ? ' collapsed' : ''}" data-exgroup="${esc(r.head)}"><span class="chev">${ic('down')}</span><b>${esc(r.head)}</b><small>${nf(r.n)} · ${(r.share * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</small><span class="bar"><span style="width:${(r.pct * 100).toFixed(1)}%"></span></span></div>`;
  let num = 0;
  if (EX.view === 'table') {
    const cols = [['', ''], ['t', 'Título'], ['a', 'Artista'], ['plays','Escutas'], ['ms','Tempo ouvido'], ['days','Dias'], ['first','Primeira escuta'], ['last','Última escuta'], ['skips','Pulos'], ['al', 'Álbum'], ['r', 'Lançamento'], ['d', 'Duração'], ['bpm', 'BPM'], ['g', 'Gênero'], ['s', 'Subgênero'], ['h', 'Humor'], ['pl', 'Playlists'], ['', 'Origem'], ['', 'Abre em']];
    out.innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr>${cols.map(([k, l]) => `<th${k ? ` data-exsort="${k}"` : ''} class="${EX.sort === k ? 'sorted' : ''}">${l}${EX.sort === k ? (EX.dir === 1 ? ' ↑' : ' ↓') : ''}</th>`).join('')}</tr></thead><tbody id="exBody"></tbody></table></div>`;
    const streamCells = t => {
      const v = historyOf(t);
      const values = t.x ? Array(6).fill('—') : [nf(v?.plays||0),listenTime(v?.ms||0),nf(v?.days||0),listenDate(v?.first),listenDate(v?.last),nf(v?.skips||0)];
      return values.map(x=>`<td class="num">${esc(x)}</td>`).join('');
    };
    const body = $('#exBody');
    const io = progressive(body, rows, (r) => r.head ? `<tr><td colspan="${cols.length}" style="padding:0">${head(r)}</td></tr>`
      : `<tr class="r" data-track="${r.t.id}" data-ctx="${ctx}"><td><img src="${esc(img(r.t))}" alt="" loading="lazy"></td><td title="${esc(r.t.t)}"><b>${esc(r.t.t)}</b></td><td>${esc(r.t.a || '—')}</td>${streamCells(r.t)}<td>${esc(r.t.al || '—')}</td><td class="num">${fdate(r.t.r)}</td><td class="num">${mmss(r.t.d)}</td><td class="num">${r.t.bpm ? Math.round(r.t.bpm) : '—'}</td><td>${esc(r.t.g || '—')}</td><td>${esc(r.t.s || '—')}</td><td>${esc(r.t.h || '—')}</td><td class="num">${r.t.pl.length}</td><td>${esc(ORIGINS[r.t.o]?.short || '—')}</td><td>${srcBadge(r.t)}</td></tr>`, 150);
    cleanup.push(() => io.disconnect());
  } else if (EX.view === 'grid') {
    out.innerHTML = '<div class="grid-cards" id="exBody"></div>';
    const io = progressive($('#exBody'), rows, (r) => r.head ? `<div style="grid-column:1/-1">${head(r)}</div>` : tileTrack(r.t), 90);
    cleanup.push(() => io.disconnect());
  } else {
    out.innerHTML = '<div class="tl" id="exBody"></div>';
    const io = progressive($('#exBody'), rows, (r) => { if (r.head) { num = 0; return head(r); } num += 1; return trackRow(r.t, num, ctx); }, 120);
    cleanup.push(() => io.disconnect());
  }
  if (!list.length) out.innerHTML = '<p class="empty">Nenhum título com esses filtros.</p>';
  paintIcons(out); paintIcons($('#exActive'));
}

// ---------------------------------------------------------------- estatísticas
function stats(arg) {
  $('#topTitle').textContent = 'Estatísticas';
  report ||= window.listeningReport({D, streams, esc, nf, enc, ic, view, toast, catalogHTML});
  return report(arg);
}
async function catalogHTML() {
  if (!STATS) STATS = await (await fetch('data/stats.json', { cache: 'no-cache' })).json();
  const S = STATS;
  const pct = (v, t) => `${(100 * v / t).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
  const hbars = (items, opts = {}) => {
    const max = Math.max(...items.map((x) => x.v), 1); const tot = opts.total || items.reduce((s, x) => s + x.v, 0);
    return `<div class="hbars">${items.map((x) => `<${x.href ? `a href="${x.href}"` : 'div'} class="hb" data-tip="<b>${esc(x.k)}</b><br>${nf(x.v)} ${opts.unit || 'títulos'} · ${pct(x.v, tot)}${x.note ? `<br>${esc(x.note)}` : ''}"><span class="lbl">${esc(x.k)}</span><span class="trk"><span style="width:${(100 * x.v / max).toFixed(2)}%;${opts.color ? `background:${opts.color}` : ''}"></span></span><span class="val"><b>${nf(x.v)}</b> · ${pct(x.v, tot)}</span></${x.href ? 'a' : 'div'}>`).join('')}</div>`;
  };
  const table = (id, head, rows) => `<div class="panel-tools"><span></span><button class="linkish" data-toggle="${id}">Ver tabela</button></div><table class="mini" id="${id}" hidden><thead><tr>${head.map((h, i) => `<th class="${i ? 'num' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? 'num' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const listPanel = (title, sub, items, opts = {}) => {
    const id = `t${Math.random().toString(36).slice(2, 8)}`;
    const tot = opts.total || items.reduce((s, x) => s + x.v, 0);
    return `<section class="panel"><h2>${esc(title)}</h2>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}${hbars(opts.limit ? items.slice(0, opts.limit) : items, opts)}${table(id, [opts.col || 'Rótulo', opts.unitHead || 'Títulos', '%'], items.map((x) => [x.k, nf(x.v), pct(x.v, tot)]))}</section>`;
  };
  const cov = S.coverage;
  const covTotal = cov.reduce((s, x) => s + x.v, 0);
  const vb = (items, key = 'v') => { const max = Math.max(...items.map((x) => x[key]), 1); return `<div class="vbars">${items.map((x) => `<div class="vb" data-tip="<b>${esc(x.k)}</b><br>${nf(x[key])} títulos"><em style="bottom:calc(${(100 * x[key] / max).toFixed(1)}% + 4px)">${nf(x[key])}</em><span style="height:${(100 * x[key] / max).toFixed(1)}%"></span></div>`).join('')}</div><div class="vlabels">${items.map((x) => `<span>${esc(x.k)}</span>`).join('')}</div>`; };
  return `<p class="rec-caption">${esc(S.intro)}</p>
    <div class="kpis">${S.kpis.map((k) => `<div class="kpi"><small>${esc(k.label)}</small><b>${esc(k.value)}</b>${k.note ? `<span>${esc(k.note)}</span>` : ''}</div>`).join('')}</div>
    <section class="panel"><h2>Onde cada música existe</h2><p class="sub">${esc(S.coverageNote)}</p>
      <div class="seg-bar">${cov.map((x) => `<span style="flex:${x.v};background:${ORIGINS[x.code].color}" data-tip="<b>${esc(ORIGINS[x.code].label)}</b><br>${nf(x.v)} músicas · ${pct(x.v, covTotal)}">${x.v / covTotal > 0.07 ? pct(x.v, covTotal) : ''}</span>`).join('')}</div>
      <div class="legend">${cov.map((x) => `<a href="#/o/${x.code}"><i style="background:${ORIGINS[x.code].color}"></i>${esc(ORIGINS[x.code].label)} <b>${nf(x.v)}</b> (${pct(x.v, covTotal)})</a>`).join('')}</div>
      ${table('tcov', ['Origem', 'Músicas', '%'], cov.map((x) => [ORIGINS[x.code].label, nf(x.v), pct(x.v, covTotal)]))}
      <p class="note" style="margin-top:10px">${esc(S.coverageMethod)}</p></section>
    <section class="panel"><h2>Sobre o dono do acervo</h2><div class="portrait">${S.portrait.map((p) => `<p>${esc(p)}</p>`).join('')}</div></section>
    <div class="panels">
      ${listPanel('Gêneros', 'Gravações do Spotify por gênero do catálogo (cada URI conta uma vez)', S.genres.map((x) => ({ ...x, href: `#/g/${enc(x.k)}` })), { col: 'Gênero' })}
      ${listPanel('Climas (humor)', 'Rótulo de humor de cada gravação', S.humors.map((x) => ({ ...x, href: `#/h/${enc(x.k)}` })), { col: 'Humor', limit: 20 })}
    </div>
    ${listPanel('Subgêneros', `Os 30 maiores dos ${nf(S.counts.subgenres)} rótulos de subgênero (a tabela traz todos)`, S.subgenres.map((x) => ({ ...x, href: `#/s/${enc(x.k)}` })), { col: 'Subgênero', limit: 30, total: S.counts.catalog })}
    <section class="panel"><h2>Os 20 gêneros e subgêneros mais esquisitos</h2><p class="sub">Escolha editorial: os rótulos mais raros, improváveis ou difíceis de explicar num churrasco.</p><ol class="weird">${S.weird.map((w) => `<li><div><b><a href="#/s/${enc(w.k)}">${esc(w.k)}</a></b><span>${esc(w.why)} · ${nf(w.v)} ${w.v === 1 ? 'título' : 'títulos'}</span></div></li>`).join('')}</ol></section>
    <div class="panels">
      <section class="panel"><h2>Por década de lançamento</h2><p class="sub">Gravações do Spotify com data de lançamento conhecida</p>${vb(S.decades)}${table('tdec', ['Década', 'Títulos'], S.decades.map((x) => [x.k, nf(x.v)]))}</section>
      <section class="panel"><h2>Andamento (BPM)</h2><p class="sub">${esc(S.bpmNote)}</p>${vb(S.bpm)}${table('tbpm', ['Faixa de BPM', 'Títulos'], S.bpm.map((x) => [x.k, nf(x.v)]))}</section>
    </div>
    <div class="panels">
      ${listPanel('Artistas com mais títulos', 'Artista principal de cada gravação', S.artists.map((x) => ({ ...x, href: `#/a/${enc(x.k)}` })), { col: 'Artista', total: S.counts.catalog })}
      ${listPanel('Pastas no Spotify', 'Playlists e posições por pasta de O Acervo', S.folders, { col: 'Pasta', unit: 'posições', unitHead: 'Posições' })}
    </div>
    <div class="panels">
      ${listPanel('Playlists mais longas', 'Em horas de música', S.longest.map((x) => ({ ...x, href: `#/p/${x.id}` })), { col: 'Playlist', unit: 'min', unitHead: 'Minutos', total: S.counts.minutes })}
      ${listPanel('Gravações em mais playlists', 'Quantas playlists contêm a mesma URI', S.mostPlaced.map((x) => ({ ...x })), { col: 'Faixa', unit: 'playlists', unitHead: 'Playlists' })}
    </div>
    <section class="panel"><h2>Curiosidades</h2><div class="hbars" style="gap:10px">${S.facts.map((f) => `<div style="font-size:14px;line-height:1.5"><b>${esc(f.k)}</b> — <span style="color:var(--muted)">${esc(f.v)}</span></div>`).join('')}</div></section>
    <section class="panel"><h2>Como os números foram feitos</h2>${S.method.map((m) => `<p class="note">${esc(m)}</p>`).join('')}<p class="note">Atualizado em ${esc(S.date)}. Relatório completo em STATS.md.</p></section>`;
}

// ---------------------------------------------------------------- detalhes
function sheet(html, onClose) {
  const wrap = $('#sheetWrap'), el = $('#sheet');
  el.innerHTML = `<span class="grab"></span><button class="icon-btn x" data-close aria-label="Fechar">${ic('close')}</button>${html}`;
  wrap.hidden = false; el.scrollTop = 0;
  if (!history.state?.sheet) history.pushState({ sheet: 1 }, '');
  sheet.onClose = onClose;
  paintIcons(el);
}
function closeSheet(fromPop) {
  const wrap = $('#sheetWrap'); if (wrap.hidden) return;
  wrap.hidden = true; $('#sheet').innerHTML = '';
  if (!fromPop && history.state?.sheet) history.back();
}
function detail(i) {
  const t = T(i); const L = links(t);
  const pls = t.pl.map((pi) => D.playlists[pi]);
  const big = t.b || img(t);
  const where = { sy: 'No Spotify e no YouTube', s: 'Só no Spotify', y: 'Só no YouTube', a: 'Só em arquivos e na web', h: 'Só no HD antigo', n: 'Não encontrada em nenhuma fonte' }[t.o] || '—';
  const facts = [
    ['Lançamento', fdate(t.r)], ['Duração', mmss(t.d)], ['BPM', t.bpm ? Math.round(t.bpm) : '—'],
    ['Gênero', t.g ? `${t.g}${t.e ? ' (estimado)' : ''}` : '—'], ['Subgênero', t.s || '—'], ['Humor', t.h || '—'],
    ['Onde existe', where], ['Curtida no Spotify', t.lk ? 'Sim' : 'Não'], ['Em playlists', nf(t.pl.length)],
  ];
  const v = historyOf(t,'all');
  const years = periodOptions().filter(k=>/^\d{4}$/.test(k) && historyOf(t,k)?.plays);
  const listening = t.x ? '' : `<div class="d-sec"><h4>Histórico do Spotify · desde 2018</h4>
      ${v ? `<p class="rec-caption">${nf(v.plays)} escutas acima de 30 s · ${esc(listenTime(v.ms))} · ${v.days} dias · ${v.skips} pulos${v.first?`<br>Primeira em ${listenDate(v.first)} · Última em ${listenDate(v.last)}`:''}</p>
      <div class="chips small">${years.reverse().map(y=>`<a class="chip" href="#/stats/${y}/resumo" data-close>${y} · ${historyOf(t,y).plays}×</a>`).join('')}</div>`:'<p class="rec-caption">Sem reprodução identificada por URI fora do modo privado.</p>'}</div>`;
  sheet(`<div class="d-hero"  style="--dc:${t.c || '#3a3a44'}">
      <div class="d-art"><img src="${esc(big)}" alt="" onerror="this.onerror=null;this.src='${esc(img(t))}'">${t.im ? `<span class="imgsrc">${esc(t.im)}</span>` : ''}</div>
      <div class="d-main"><div class="k">${t.x ? 'Fora do Spotify' : 'Música'}</div><h2>${esc(t.t)}</h2>
        <div class="artist">${t.a ? `<a href="#/a/${enc(primaryArtist(t.a))}" data-close>${esc(t.a)}</a>` : '—'}</div>
        ${t.al ? `<div class="album">${esc(t.al)}</div>` : ''}
        <div class="d-actions">
          ${L[0] ? `<a class="btn primary" href="${esc(L[0].url)}" target="_blank" rel="noopener">${ic('external')}Abrir ${L[0].k === 'sp' ? 'no Spotify' : L[0].k === 'yt' ? (L[0].label.startsWith('Buscar') ? 'busca no YouTube' : 'no YouTube') : 'arquivo'}</a>` : `<button class="btn" disabled>${t.o === 'h' ? 'Só no HD antigo' : 'Sem fonte online'}</button>`}
          <button class="btn" data-story="${t.id}">${ic('share')}Compartilhar</button>
          <button class="btn ghost" data-playnow="${t.id}">${ic('play')}Tocar</button>
        </div></div></div>
    <div class="d-body">
      <div class="facts">${facts.map(([k, v]) => `<div class="fact"><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
      ${listening}
      ${L.length > 1 ? `<div class="d-sec"><h4>Outras fontes</h4><div class="d-links">${L.slice(1).map((l) => `<a class="btn ghost" href="${esc(l.url)}" target="_blank" rel="noopener">${ic('external')}${esc(l.label)}</a>`).join('')}</div></div>` : ''}
      ${pls.length ? `<div class="d-sec"><h4>Nas playlists</h4><div class="d-pls">${pls.map((p) => `<a href="#/p/${p.id}" data-close>${p.i ? `<img src="${esc(p.i)}" alt="">` : ''}<span>${esc(p.n)}</span></a>`).join('')}</div></div>` : ''}
      ${t.st ? `<div class="d-sec"><h4>Situação no inventário</h4><div class="d-raw">${esc(t.st)}</div></div>` : ''}
      ${t.raw ? `<div class="d-sec"><h4>Como aparece nas fontes</h4><div class="d-raw">${esc(t.raw)}</div></div>` : ''}
    </div>`);
}

// ---------------------------------------------------------------- card para stories
function loadImg(src, cors) {
  return new Promise((res, rej) => { const im = new Image(); if (cors) im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
}
function wrapText(ctx, text, maxW, maxLines) {
  const words = String(text).split(/\s+/); const lines = []; let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxW) line = test;
    else { if (line) lines.push(line); line = w; while (ctx.measureText(line).width > maxW && line.length > 1) { let cut = line.length - 1; while (cut > 1 && ctx.measureText(`${line.slice(0, cut)}…`).width > maxW) cut--; lines.push(`${line.slice(0, cut)}…`); line = ''; } }
    if (lines.length >= maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && words.join(' ') !== lines.join(' ').replace(/…$/, '')) {
    let last = lines[maxLines - 1]; if (ctx.measureText(text).width > maxW * maxLines) { while (last.length && ctx.measureText(`${last}…`).width > maxW) last = last.slice(0, -1); lines[maxLines - 1] = last.replace(/…$/, '') + '…'; }
  }
  return lines;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
async function renderStory(t) {
  const W = 1080, H = 1920; const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  let im = null;
  for (const [src, cors] of [[t.b, true], [img(t), false]]) { if (!src) continue; try { im = await loadImg(src, cors); break; } catch (e) { /* próxima */ } }
  const base = t.c || '#3b2a4a';
  ctx.fillStyle = '#0c0c0e'; ctx.fillRect(0, 0, W, H);
  if (im) { // fundo desfocado: reduzir e ampliar
    const s = document.createElement('canvas'); s.width = 24; s.height = 42; const sx = s.getContext('2d');
    const r = Math.max(24 / im.width, 42 / im.height); sx.drawImage(im, (24 - im.width * r) / 2, (42 - im.height * r) / 2, im.width * r, im.height * r);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = 0.9; ctx.drawImage(s, 0, 0, W, H); ctx.globalAlpha = 1;
  }
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `${base}cc`); g.addColorStop(0.45, 'rgba(12,12,14,.55)'); g.addColorStop(1, 'rgba(8,8,10,.96)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const F = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  // marca
  const mx = 96, my = 150;
  const cg = ctx.createConicGradient ? ctx.createConicGradient(3.6, mx + 26, my + 26) : null;
  if (cg) { cg.addColorStop(0, '#1ed760'); cg.addColorStop(0.35, '#8af5a8'); cg.addColorStop(0.7, '#12a150'); cg.addColorStop(1, '#1ed760'); ctx.fillStyle = cg; } else ctx.fillStyle = '#1ed760';
  rr(ctx, mx, my, 52, 52, 14); ctx.fill(); ctx.fillStyle = 'rgba(12,12,14,.9)'; ctx.beginPath(); ctx.arc(mx + 26, my + 26, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `800 34px ${F}`; ctx.textBaseline = 'middle'; ctx.fillText('Organizefy', mx + 72, my + 18);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = `500 24px ${F}`; ctx.fillText('por Mreaggle', mx + 72, my + 46);
  // capa
  const cs = 820, cx = (W - cs) / 2, cy = 300;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 30; rr(ctx, cx, cy, cs, cs, 28); ctx.fillStyle = '#222'; ctx.fill(); ctx.restore();
  if (im) { ctx.save(); rr(ctx, cx, cy, cs, cs, 28); ctx.clip(); const r = Math.max(cs / im.width, cs / im.height); ctx.drawImage(im, cx + (cs - im.width * r) / 2, cy + (cs - im.height * r) / 2, im.width * r, im.height * r); ctx.restore(); }
  // textos
  ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff';
  let y = cy + cs + 120;
  ctx.font = `800 76px ${F}`; let lines = wrapText(ctx, t.t, W - 2 * mx, 2);
  if (lines.length === 2 && lines[1].endsWith('…')) { ctx.font = `800 64px ${F}`; lines = wrapText(ctx, t.t, W - 2 * mx, 2); }
  lines.forEach((l) => { ctx.fillText(l, mx, y); y += 84; });
  ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = `600 42px ${F}`; wrapText(ctx, t.a || 'Artista desconhecido', W - 2 * mx, 1).forEach((l) => { ctx.fillText(l, mx, y + 4); y += 56; });
  const tags = [t.s || t.g, year(t), t.h].filter(Boolean).map(String);
  ctx.font = `700 28px ${F}`; let tx = mx; y += 26;
  for (const tag of tags) { const w = ctx.measureText(tag).width + 40; if (tx + w > W - mx) break; rr(ctx, tx, y - 34, w, 50, 25); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(tag, tx + 20, y); tx += w + 12; }
  // rodapé
  const by = H - 250;
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(mx, by - 64, W - 2 * mx, 2);
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `500 38px ${F}`; ctx.fillText('Vi esse título no acervo do', mx, by);
  const lg = ctx.createLinearGradient(mx, 0, mx + 560, 0); lg.addColorStop(0, '#1ed760'); lg.addColorStop(1, '#8af5a8');
  ctx.fillStyle = lg; ctx.font = `900 92px ${F}`; ctx.fillText('mreaggle.com', mx, by + 104);
  return c;
}
async function story(i) {
  const t = T(i);
  sheet('<div class="story-view"><h3>Card para stories</h3><p>Gerando imagem…</p></div>');
  const canvas = await renderStory(t);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const url = URL.createObjectURL(blob);
  const name = `acervo-mreaggle-${norm(t.t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'musica'}.png`;
  const file = new File([blob], name, { type: 'image/png' });
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  sheet(`<div class="story-view"><h3>Card para stories</h3><img src="${url}" alt="Prévia do card para stories de ${esc(t.t)}">
    <div class="d-actions">${canShare ? `<button class="btn primary" id="doShare">${ic('share')}Compartilhar</button>` : ''}<a class="btn${canShare ? '' : ' primary'}" href="${url}" download="${name}">${ic('download')}Baixar imagem</a></div>
    <p>${canShare ? 'Escolha o app de stories na tela de compartilhamento.' : 'Baixe a imagem e publique nos stories.'}</p></div>`, () => URL.revokeObjectURL(url));
  const b = $('#doShare');
  if (b) b.addEventListener('click', async () => { try { await navigator.share({ files: [file], title: t.t, text: `${t.t} — ${t.a}. Vi no acervo do mreaggle.com` }); } catch (e) { if (e.name !== 'AbortError') toast('Não deu para compartilhar. Use “Baixar imagem”.'); } });
}

// ---------------------------------------------------------------- player (simulação)
const player = (() => {
  let queue = [], qi = 0, playing = false, elapsed = 0, last = 0, repeat = false, shuffled = true, ctxName = 'all';
  const durOf = (t) => t.d || 210;
  const cur = () => queue[qi];
  function setQueue(ids, startId, doShuffle = shuffled) {
    let q = ids.slice();
    if (doShuffle) { q = shuffle(q); if (startId != null) { q = q.filter((x) => x !== startId); q.unshift(startId); } }
    queue = q; qi = startId != null && !doShuffle ? Math.max(0, q.indexOf(startId)) : 0;
  }
  function play(id, ctx) {
    const ids = ctx ? ctxIds(ctx) : null;
    if (ids && ids.length && ctx !== ctxName) { ctxName = ctx; setQueue(ids, id); }
    else { const k = queue.indexOf(id); if (k >= 0) qi = k; else { queue.splice(qi + 1, 0, id); qi += 1; } }
    elapsed = 0; playing = true; last = performance.now(); update(true);
  }
  function playCtx(ctx, forceShuffle) {
    const ids = ctxIds(ctx); if (!ids.length) return;
    ctxName = ctx; if (forceShuffle) shuffled = true; setQueue(ids, forceShuffle || shuffled ? null : ids[0], forceShuffle || shuffled);
    elapsed = 0; playing = true; last = performance.now(); update(true);
    toast(`Tocando ${forceShuffle || shuffled ? 'em ordem aleatória' : 'em ordem'} · ${nf(ids.length)} títulos (simulação)`);
  }
  function next() { if (!queue.length) return; qi = (qi + 1) % queue.length; elapsed = 0; update(true); }
  function prev() { if (elapsed > 4) elapsed = 0; else qi = (qi - 1 + queue.length) % queue.length, elapsed = 0; update(true); }
  function toggle() { playing = !playing; last = performance.now(); update(); }
  function seek(f) { const t = T(cur()); elapsed = durOf(t) * f; update(); }
  function tick() {
    const now = performance.now();
    if (playing && queue.length) {
      elapsed += (now - last) / 1000;
      const t = T(cur());
      if (elapsed >= durOf(t)) { if (repeat) elapsed = 0; else { next(); } }
      updateTime();
    }
    last = now;
  }
  function updateTime() {
    const t = T(cur()); if (!t) return; const d = durOf(t); const f = Math.min(1, elapsed / d);
    $('#plFill').style.width = `${f * 100}%`; $('#miniBar').style.width = `${f * 100}%`;
    $('#plCur').textContent = mmss(elapsed); $('#plDur').textContent = t.d ? mmss(t.d) : '~3:30';
    const nf2 = $('#nowFill'); if (nf2) { nf2.style.width = `${f * 100}%`; $('#nowCur').textContent = mmss(elapsed); $('#nowDur').textContent = t.d ? mmss(t.d) : '~3:30'; }
  }
  function update(changed) {
    const t = T(cur()); if (!t) return;
    $('#plCover').src = img(t); $('#plTitle').textContent = t.t; $('#plArtist').textContent = t.a || '—';
    const pi = playing ? 'pause' : 'play';
    ['#plPlay', '#plPlayMini'].forEach((s) => { const b = $(s); b.innerHTML = ic(pi); b.setAttribute('aria-label', playing ? 'Pausar' : 'Tocar'); });
    $('#plLike').innerHTML = ic(t.lk ? 'heartFill' : 'heart'); $('#plLike').classList.toggle('on', !!t.lk);
    $('#plLike').title = t.lk ? 'Está nas curtidas do Spotify' : 'Não está nas curtidas do Spotify';
    const l = links(t)[0]; const ob = $('#plOpen');
    ob.disabled = !l; ob.title = l ? `Abrir em ${l.label}` : (t.o === 'h' ? 'Só no HD antigo' : 'Sem fonte online');
    ob.querySelector('span').textContent = l ? (l.k === 'sp' ? 'Spotify' : l.k === 'yt' ? 'YouTube' : 'Arquivo') : 'Sem fonte';
    $('#plShuffle').setAttribute('aria-pressed', shuffled); $('#plRepeat').setAttribute('aria-pressed', repeat);
    document.documentElement.style.setProperty('--pc', t.c ? `color-mix(in srgb, ${t.c} 70%, #111)` : '#3a2a3f');
    document.body.classList.toggle('paused', !playing);
    if (changed) {
      document.querySelectorAll('.tr.current').forEach((el) => { el.classList.remove('current'); const n = el.querySelector('.n'); if (n && n.dataset.n) n.textContent = n.dataset.n; });
      document.querySelectorAll(`.tr[data-track="${t.id}"]`).forEach((el) => { el.classList.add('current'); const n = el.querySelector('.n'); if (n) { n.dataset.n = n.dataset.n || n.textContent; n.innerHTML = '<span class="eq"><span></span><span></span><span></span></span>'; } });
      document.title = `${t.t} · ${t.a || ''} — Organizefy`;
      localStorage.setItem('acervo:last', t.id);
    }
    if (!$('#now').hidden) nowRender();
    updateTime();
  }
  function start() {
    setQueue(IDX.playable, null, true);
    playing = true; last = performance.now(); update(true);
    setInterval(tick, 250);
  }
  return { start, play, playCtx, next, prev, toggle, seek, cur, update, get playing() { return playing; }, toggleShuffle() { shuffled = !shuffled; if (shuffled) { const c = cur(); const rest = shuffle(queue.filter((x) => x !== c)); queue = [c, ...rest]; qi = 0; } update(); toast(shuffled ? 'Aleatório ligado' : 'Aleatório desligado'); }, toggleRepeat() { repeat = !repeat; update(); toast(repeat ? 'Repetindo esta faixa' : 'Repetição desligada'); }, upNext(n = 5) { return Array.from({ length: Math.min(n, queue.length - 1) }, (_, k) => queue[(qi + 1 + k) % queue.length]); } };
})();

function nowRender() {
  const t = T(player.cur()); const el = $('#now'); const l = links(t)[0];
  el.style.setProperty('--nc', t.c || '#3b2a4a');
  el.innerHTML = `<div class="now-top"><button class="icon-btn" data-nowclose aria-label="Fechar">${ic('down')}</button><div><small>Tocando do acervo · simulação</small><b>${esc(t.g || 'Organizefy')}</b></div><button class="icon-btn" data-info="${t.id}" aria-label="Detalhes">${ic('info')}</button></div>
    <div class="now-art"><img src="${esc(t.b || img(t))}" alt="" onerror="this.onerror=null;this.src='${esc(img(t))}'"></div>
    <div class="now-info"><div><b>${esc(t.t)}</b><a href="#/a/${enc(primaryArtist(t.a))}" data-nowclose>${esc(t.a || '—')}</a></div><span class="icon-btn${t.lk ? ' on' : ''}" title="${t.lk ? 'Nas curtidas do Spotify' : 'Fora das curtidas'}">${ic(t.lk ? 'heartFill' : 'heart')}</span></div>
    <div class="pl-bar"><div class="range" id="nowRange"><span id="nowFill"></span></div><div class="times"><span id="nowCur">0:00</span><span id="nowDur">0:00</span></div></div>
    <div class="pl-controls"><button class="icon-btn" data-pl="shuffle" aria-pressed="${$('#plShuffle').getAttribute('aria-pressed')}" aria-label="Aleatório">${ic('shuffle')}</button><button class="icon-btn" data-pl="prev" aria-label="Anterior">${ic('prev')}</button><button class="play-btn" data-pl="toggle" aria-label="${player.playing ? 'Pausar' : 'Tocar'}">${ic(player.playing ? 'pause' : 'play')}</button><button class="icon-btn" data-pl="next" aria-label="Próxima">${ic('next')}</button><button class="icon-btn" data-pl="repeat" aria-pressed="${$('#plRepeat').getAttribute('aria-pressed')}" aria-label="Repetir">${ic('repeat')}</button></div>
    <div class="now-actions">${l ? `<a class="btn primary" href="${esc(l.url)}" target="_blank" rel="noopener">${ic('external')}Abrir ${l.k === 'sp' ? 'no Spotify' : l.k === 'yt' ? 'no YouTube' : 'arquivo'}</a>` : `<button class="btn" disabled>${t.o === 'h' ? 'Só no HD antigo' : 'Sem fonte online'}</button>`}<button class="btn" data-story="${t.id}">${ic('share')}Compartilhar</button></div>
    <div class="now-next"><h4>A seguir</h4>${player.upNext(5).map((i) => { const u = T(i); return `<div class="tr" data-track="${u.id}"><div class="tt"><img src="${esc(img(u))}" alt="" loading="lazy"><div><b>${esc(u.t)}</b><small>${esc(u.a || '—')}</small></div></div><span class="d" style="display:block">${mmss(u.d)}</span></div>`; }).join('')}</div>`;
}
function openNow() { const el = $('#now'); el.hidden = false; nowRender(); player.update(); if (!history.state?.now) history.pushState({ now: 1 }, ''); }
function closeNow(fromPop) { const el = $('#now'); if (el.hidden) return; el.hidden = true; el.innerHTML = ''; if (!fromPop && history.state?.now) history.back(); }

// ---------------------------------------------------------------- menu (gaveta no celular)
function openDrawer() { $('#sidebar').classList.add('open'); $('#scrim').hidden = false; }
function closeDrawer() { $('#sidebar').classList.remove('open'); $('#scrim').hidden = true; }

// ---------------------------------------------------------------- eventos
function onScroll() {
  const y = matchMedia('(max-width: 860px)').matches ? window.scrollY : $('#main').scrollTop;
  $('#topbar').classList.toggle('solid', y > 80);
}
function trackTap(id, ctx) {
  const t = T(id);
  openOrigin(t);
  player.play(id, ctx || null);
  detail(id);
}
function bind() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-track],[data-info],[data-story],[data-playnow],[data-play-pl],[data-play-ctx],[data-shuffle-ctx],[data-home],[data-side],[data-libmode],[data-exview],[data-exfilters],[data-exdir],[data-exclear],[data-exgroup],[data-exsort],[data-toggle],[data-close],[data-pl],[data-nowclose],[data-explore-q]');
    if (!el) return;
    const d = el.dataset;
    if (d.info != null) { e.preventDefault(); e.stopPropagation(); closeNow(); detail(+d.info); return; }
    if (d.story != null) { e.preventDefault(); story(+d.story); return; }
    if (d.playnow != null) { e.preventDefault(); player.play(+d.playnow); closeSheet(); return; }
    if (d.playPl != null) { e.preventDefault(); e.stopPropagation(); player.playCtx(`p:${d.playPl}`); return; }
    if (d.playCtx != null) { player.playCtx(d.playCtx); return; }
    if (d.shuffleCtx != null) { player.playCtx(d.shuffleCtx, true); return; }
    if (d.track != null) { e.preventDefault(); closeNow(); trackTap(+d.track, d.ctx); return; }
    if (d.home) { homeFilter = d.home; home(); paintIcons(view()); return; }
    if (d.side) { sideFilter = d.side; sideList(); return; }
    if (d.libmode) { libMode = d.libmode; localStorage.setItem('acervo:libMode', libMode); library(decodeURIComponent(location.hash.split('/')[2] || '')); paintIcons(view()); return; }
    if (d.exview) { EX.view = d.exview; saveEx(); document.querySelectorAll('[data-exview]').forEach((b) => b.classList.toggle('on', b.dataset.exview === EX.view)); renderExplorer(); return; }
    if (d.exfilters != null) { exFOpen = !exFiltersOpen(); $('#exFilters').hidden = !exFOpen; el.classList.toggle('on', exFOpen); return; }
    if (d.exdir != null) { EX.dir = -EX.dir; saveEx(); el.textContent = EX.dir === 1 ? '↑ Crescente' : '↓ Decrescente'; renderExplorer(); return; }
    if (d.exsort) { if (EX.sort === d.exsort) EX.dir = -EX.dir; else { EX.sort = d.exsort; EX.dir = ['plays','ms','days','last','skips'].includes(EX.sort)?-1:1; } saveEx(); const s = $('select[data-ex="sort"]'); if (s) s.value = EX.sort; const b = $('[data-exdir]'); if (b) b.textContent = EX.dir === 1 ? '↑ Crescente' : '↓ Decrescente'; renderExplorer(); return; }
    if (d.exclear) { if (d.exclear === '*') Object.assign(EX, { ...EX_DEFAULT, view: EX.view, sort: EX.sort, dir: EX.dir, group: EX.group }); else EX[d.exclear] = ''; saveEx(); explorer(); paintIcons(view()); return; }
    if (d.exgroup != null) { const k = d.exgroup; EX.collapsed = EX.collapsed.includes(k) ? EX.collapsed.filter((x) => x !== k) : [...EX.collapsed, k]; renderExplorer(); return; }
    if (d.exploreQ != null) { EX = { ...EX_DEFAULT, view: EX.view, q: d.exploreQ }; saveEx(); return; }
    if (d.toggle) { const tb = document.getElementById(d.toggle); tb.hidden = !tb.hidden; el.textContent = tb.hidden ? 'Ver tabela' : 'Ocultar tabela'; return; }
    if (d.pl) { ({ shuffle: () => player.toggleShuffle(), prev: () => player.prev(), next: () => player.next(), toggle: () => player.toggle(), repeat: () => player.toggleRepeat() })[d.pl](); return; }
    if (d.nowclose != null) { closeNow(); return; }
    if (d.close != null) { closeSheet(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('#sheetWrap').hidden) closeSheet(); else if (!$('#now').hidden) closeNow(); else closeDrawer(); }
    if (e.key === 'Enter' && e.target.matches('.tr[data-track]')) e.target.click();
    if (e.key === ' ' && !e.target.matches('input,select,textarea,button,a,summary')) { e.preventDefault(); player.toggle(); }
  });
  document.addEventListener('change', (e) => {
    const s = e.target.closest('select[data-ex]'); if (!s) return;
    EX[s.dataset.ex] = s.value;
    if (s.dataset.ex==='sort' && ['plays','ms','days','last','skips'].includes(s.value)) {
      EX.dir = -1; $('[data-exdir]').textContent = '↓ Decrescente';
    }
    if (s.dataset.ex === 'g') EX.s = ''; if (s.dataset.ex === 'group') EX.collapsed = [];
    saveEx(); if (s.dataset.ex === 'g') { explorer(); paintIcons(view()); } else renderExplorer();
  });
  $('#sheetWrap').addEventListener('click', (e) => { if (e.target.id === 'sheetWrap') closeSheet(); });
  window.addEventListener('popstate', () => { if (!$('#sheetWrap').hidden) closeSheet(true); if (!$('#now').hidden) closeNow(true); });
  window.addEventListener('hashchange', route);
  $('#main').addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  $('#menuBtn').addEventListener('click', openDrawer);
  $('#scrim').addEventListener('click', closeDrawer);
  $('#plPlay').addEventListener('click', () => player.toggle());
  $('#plPlayMini').addEventListener('click', (e) => { e.stopPropagation(); player.toggle(); });
  $('#plNext').addEventListener('click', () => player.next());
  $('#plPrev').addEventListener('click', () => player.prev());
  $('#plShuffle').addEventListener('click', () => player.toggleShuffle());
  $('#plRepeat').addEventListener('click', () => player.toggleRepeat());
  $('#plOpen').addEventListener('click', (e) => { e.stopPropagation(); openOrigin(T(player.cur())); });
  $('#plInfo').addEventListener('click', () => detail(player.cur()));
  $('#plShare').addEventListener('click', () => story(player.cur()));
  $('#plLike').addEventListener('click', (e) => { e.stopPropagation(); toast(T(player.cur()).lk ? 'Está nas curtidas do dono do acervo' : 'Não está nas curtidas do Spotify'); });
  $('#plTrack').addEventListener('click', () => { if (matchMedia('(max-width: 860px)').matches) openNow(); else detail(player.cur()); });
  $('#player').addEventListener('click', (e) => { if (matchMedia('(max-width: 860px)').matches && !e.target.closest('button')) openNow(); });
  const seekFrom = (el, ev) => { const r = el.getBoundingClientRect(); player.seek(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width))); };
  $('#plRange').addEventListener('click', (e) => seekFrom(e.currentTarget, e));
  $('#now').addEventListener('click', (e) => { const r = e.target.closest('#nowRange'); if (r) seekFrom(r, e); });
  // tooltip dos gráficos
  const tip = $('#tip');
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest('[data-tip]');
    if (!el || e.pointerType === 'touch') { tip.hidden = true; return; }
    tip.innerHTML = el.dataset.tip; tip.hidden = false;
    const x = Math.min(window.innerWidth - tip.offsetWidth - 8, e.clientX + 14); const y = Math.max(8, e.clientY - tip.offsetHeight - 10);
    tip.style.left = `${x}px`; tip.style.top = `${y}px`;
  });
}

// ---------------------------------------------------------------- início
(async function init() {
  paintIcons();
  try { await load(); } catch (e) { $('#view').innerHTML = `<p class="empty" style="padding-top:120px">Não foi possível carregar o acervo (${esc(e.message)}).</p>`; return; }
  bind();
  player.start();
  route();
})();
})();
