/* ============ CONFIGURE AQUI ============
   WhatsApp da Fonil com DDI e DDD, só números. Ex.: '5583999999999'
   Enquanto estiver vazio, os botões abrem o Direct do Instagram. */
const WHATSAPP = '';

/* VÍDEO da seção "Conheça a Fonil": caminho do arquivo (ex.: 'assets/video.mp4')
   ou link do YouTube. Funciona deitado ou em pé (formato Reels). */
const VIDEO = '';

/* LOGOS dos clientes: coloque os arquivos em assets/clientes (PNG ou SVG com fundo
   transparente) e preencha. Ex.: { nome: 'Rio Piranhas', logo: 'assets/clientes/rio-piranhas.png' } */
const CLIENTES = [
  { nome: '', logo: '' },
  { nome: '', logo: '' },
  { nome: '', logo: '' },
  { nome: '', logo: '' },
  { nome: '', logo: '' },
  { nome: '', logo: '' },
  { nome: '', logo: '' },
  { nome: '', logo: '' },
];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, animated = root.classList.contains('js');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

$$('[data-wa]').forEach(a => {
  a.href = WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}` : 'https://ig.me/m/fonilgroup';
  a.target = '_blank'; a.rel = 'noopener';
});

/* Logos dos clientes */
CLIENTES.forEach((c, i) => {
  const li = document.createElement('li');
  li.className = 'i'; li.dataset.a = (i * .03).toFixed(2); li.style.setProperty('--d', i * .06 + 's');
  if (c.logo) { const im = new Image(); im.src = c.logo; im.alt = c.nome; li.append(im); }
  else { li.classList.add('vago'); li.textContent = 'Logo do cliente'; }
  $('#logos').append(li);
});

/* Vídeo */
const player = $('#player');
let video = null;
const yt = VIDEO.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/);
if (yt) {
  if (VIDEO.includes('shorts/')) player.style.setProperty('--ar', 9 / 16);
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&playsinline=1`;
  f.title = 'Vídeo da Fonil Group'; f.allow = 'fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.loading = 'lazy';
  player.append(f);
} else if (VIDEO) {
  video = document.createElement('video');
  Object.assign(video, { src: VIDEO, controls: true, muted: true, loop: true, playsInline: true, preload: 'metadata' });
  video.onloadedmetadata = () => player.style.setProperty('--ar', video.videoWidth / video.videoHeight);
  player.append(video);
} else {
  player.classList.add('vago');
  player.innerHTML = '<span class="play"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L13 8z" fill="currentColor"/></svg></span><span>Espaço do vídeo</span>';
}

/* Lâminas de vidro da seção de resultado */
const blades = $('.blades');
for (let i = 0; i < 24; i++) {
  const t = i / 23, e = document.createElement('i');
  e.style.cssText = `--n:${i};left:${-8 + t * 104}%;height:${34 + 78 * t ** 1.4}%;rotate:${18 - t * 6}deg`;
  blades.append(e);
}

/* Rastro do foguete: acompanha o topo das lâminas e engrossa até a ponta */
function drawRise() {
  const W = blades.clientWidth, H = blades.clientHeight;
  if (!W) return;
  const w = Math.max(W * .05, 40), k = clamp(W / 800, .85, 1.35), up = 30 * k;
  $('.rise').setAttribute('viewBox', `0 0 ${W} ${H}`);
  const pts = [];
  for (let i = -10; i <= 120; i++) {
    const t = i / 120, bh = H * (34 + 78 * Math.max(0, t) ** 1.4) / 100, r = (18 - t * 6) * Math.PI / 180;
    const x = W * (-8 + t * 104) / 100 + w / 2 + bh * Math.sin(r);
    if (x >= -30 && x <= W - 46 * k) pts.push([x, H * 1.22 - bh * Math.cos(r) - up]);
  }
  if (pts.length < 3) return;
  const line = a => a.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L'), d = 'M' + line(pts);
  $('.rise-l').setAttribute('d', d);
  $('.rise-h').style.offsetPath = `path("${d}")`;
  $('#rocket').setAttribute('transform', `scale(${k})`);
  /* a faixa termina na cauda do foguete */
  const end = pts[pts.length - 1], body = pts.filter(p => Math.hypot(end[0] - p[0], end[1] - p[1]) > 19 * k), a = [], b = [];
  body.forEach((p, i) => {
    const q = body[Math.min(i + 1, body.length - 1)], o = body[Math.max(i - 1, 0)];
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, half = (1 + 8 * (i / body.length) ** 1.3) * k;
    a.push([p[0] - dy / l * half, p[1] + dx / l * half]);
    b.unshift([p[0] + dy / l * half, p[1] - dx / l * half]);
  });
  $('.rise-b').setAttribute('d', 'M' + line(a) + 'L' + line(b) + 'Z');
}
if (animated) { drawRise(); addEventListener('resize', drawRise); }

/* Pontos do comparativo */
$$('.dots').forEach(d => {
  for (let i = 0; i < 36; i++) {
    const e = document.createElement('i');
    e.style.setProperty('--n', i);
    if (i < +d.dataset.n) e.className = 'y';
    d.append(e);
  }
});
if (!animated) $$('.card').forEach(c => c.classList.add('in'));

/* Rede do início: canais de um lado, lojistas do outro */
const net = $('#net'), small = matchMedia('(max-width:820px)');
function drawNet() {
  const m = small.matches, W = m ? 360 : 960, H = m ? 176 : 210, cx = W / 2, cy = H / 2;
  let lines = '', nodes = '';
  const add = (t, x, y, i, inward) => {
    const w = m ? 98 : 124, h = m ? 34 : 40;
    const p = m ? `M${x} ${y}V${y < cy ? 52 : H - 52}H${cx + (x - cx) * .08}V${cy}` : `M${x} ${y}H${x < cx ? 300 : W - 300}V${cy + (y - cy) * .12}H${cx}`;
    lines += `<path class="ln" d="${p}"/><path class="pu" pathLength="100" d="${p}" style="${inward ? '' : 'animation-direction:reverse;'}animation-delay:${-i * .55}s"/>`;
    nodes += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10"/><text x="${x}" y="${y}">${t}</text>`;
  };
  const xs = [130, 70, 130];
  ['WhatsApp', 'Instagram', 'Site'].forEach((t, i) => m ? add(t, 60 + i * 120, 18, i, true) : add(t, xs[i], 22 + i * 83, i, true));
  ['Farmácias', 'Mercados', 'Perfumarias'].forEach((t, i) => m ? add(t, 60 + i * 120, H - 18, i + 3, false) : add(t, W - xs[i], 22 + i * 83, i + 3, false));
  const s = m ? 56 : 84;
  net.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${lines}${nodes}<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="${s / 4}" style="stroke:#4f8a00;fill:#000"/><g fill="url(#fg)" transform="translate(${cx} ${cy}) scale(${s / 520}) translate(-166 -248)"><path d="M57 140 291 100V212L57 228Z"/><path d="M57 241 244 228V314H57Z"/><path d="M57 326H156L124 397H57Z"/></g></svg>`;
}
drawNet();
small.addEventListener('change', drawNet);

/* Quebra textos em palavras */
function split(el, cls, n = { i: 0 }) {
  [...el.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t => {
        if (!t.trim()) return f.append(t);
        const s = document.createElement('span');
        s.className = cls; s.textContent = t; s.style.setProperty('--n', n.i++);
        f.append(s);
      });
      c.replaceWith(f);
    } else if (c.id === 'count') { c.classList.add(cls); c.style.setProperty('--n', n.i++); }
    else split(c, cls, n);
  });
}

const nav = $('.nav');
if (animated) start();
else {
  root.classList.add('ready');
  addEventListener('scroll', () => nav.classList.toggle('compact', scrollY > 80), { passive: true });
}

function start() {
  history.scrollRestoration = 'manual';
  $$('[data-words]').forEach(e => split(e, 'w'));
  split($('#manifesto'), 'm');
  const words = $$('#manifesto .m'), bar = $('.bar'), hint = $('.hint'), tabs = $$('#tabs button'), steps = $$('.step');
  const scenes = $$('.scene').map(el => ({ el, pin: $('.pin', el), inner: $('.inner', el), items: $$('.i', el).map(e => [e, +(e.dataset.a || 0)]), hold: +el.dataset.hold, top: 0, range: 1, extra: 0 }));
  const last = scenes[scenes.length - 1];
  let vh = 1, cur = -1, lastW = innerWidth, counted = false;

  /* Cada seção ocupa um trecho da rolagem; o conteúdo fica fixo na tela */
  function layout() {
    vh = scenes[0].pin.clientHeight;
    let y = 0;
    scenes.forEach(s => {
      s.extra = Math.max(0, s.inner.offsetHeight - vh);
      s.range = s.hold * vh + s.extra;
      s.top = y; y += s.range;
      s.el.style.height = s.range + (s === last ? innerHeight : 0) + 'px';
    });
    update();
  }

  function update() {
    const y = scrollY;
    let idx = 0;
    scenes.forEach((s, i) => { if (y >= s.top - 1) idx = i; });
    const s = scenes[idx], q = clamp((y - s.top) / s.range);
    nav.classList.toggle('compact', idx > 0);
    hint.classList.toggle('off', idx > 0);
    bar.style.transform = `scaleX(${clamp(y / (last.top + last.range))})`;
    if (!root.classList.contains('ready')) return;
    if (idx !== cur) {
      scenes.forEach((o, i) => {
        o.el.classList.toggle('on', i === idx);
        if (i !== idx) o.items.forEach(([e]) => e.classList.remove('in'));
      });
      cur = idx;
      if (s.el.id === 'case') count();
      if (video) { if (s.el.id === 'videos') video.play().catch(() => {}); else video.pause(); }
    }
    s.items.forEach(([e, a]) => e.classList.toggle('in', q >= a));
    s.inner.style.transform = s.extra ? `translateY(${-s.extra * clamp((q - .12) / .7)}px)` : '';
    if (s.el.id === 'sobre') words.forEach((w, i) => w.classList.toggle('lit', q * 1.25 >= i / words.length));
    if (s.el.id === 'metodo') {
      const k = Math.min(2, Math.floor(q * 3));
      tabs.forEach((t, i) => { t.classList.toggle('cur', i === k); t.setAttribute('aria-pressed', i === k); });
      steps.forEach((t, i) => t.classList.toggle('cur', i === k));
    }
  }

  const go = (s, q, behavior = 'smooth') => scrollTo({ top: s.top + s.range * q + 2, behavior });
  const land = s => +(s.el.dataset.land || .05);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    const s = a && scenes.find(x => '#' + x.el.id === a.hash);
    if (!s) return;
    e.preventDefault();
    if (s === scenes[0]) scrollTo({ top: 0, behavior: 'smooth' }); else go(s, land(s));
    history.replaceState(null, '', a.hash);
  });
  tabs.forEach((t, i) => { t.onclick = () => go(scenes.find(s => s.el.id === 'metodo'), (i + .5) / 3); });
  /* Teclado: leva até a seção do elemento focado */
  document.addEventListener('focusin', e => {
    const s = scenes.find(x => x.el.contains(e.target));
    if (s && !s.el.classList.contains('on')) go(s, .9, 'auto');
  });

  function count() {
    if (counted) return;
    counted = true;
    const el = $('#count'), t0 = performance.now() + 350;
    const f = t => {
      const p = clamp((t - t0) / 1400);
      el.textContent = Math.round(200 * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(f);
    };
    f(t0);
  }

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', () => {
    if (innerWidth !== lastW || Math.abs(scenes[0].pin.clientHeight - vh) > 1) { lastW = innerWidth; layout(); }
  });
  const ro = new ResizeObserver(layout);
  scenes.forEach(s => ro.observe(s.inner));
  layout();

  /* Abertura: a logo se monta e voa até o topo */
  const intro = $('#intro'), svg = $('svg', intro);
  let done = false;
  async function finish(fast) {
    if (done) return;
    done = true;
    if (!fast) {
      root.classList.add('landing', 'ready');
      update();
      const a = svg.getBoundingClientRect(), b = $('.brand svg').getBoundingClientRect();
      try {
        await svg.animate([{ transform: 'none' }, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / a.width})` }], { duration: 500, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' }).finished;
      } catch { /* segue sem a animação */ }
    }
    root.classList.remove('landing');
    root.classList.add('ready');
    intro.remove();
    const s = scenes.find(x => '#' + x.el.id === location.hash);
    if (s && s !== scenes[0] && scrollY < 2) go(s, land(s), 'auto');
    update();
  }
  /* começa a voar assim que a última peça da logo termina de montar */
  const piece = $('.under', intro).getAnimations()[0];
  if (piece) piece.finished.then(() => finish(false), () => {});
  setTimeout(() => finish(false), 1800);
  intro.onclick = () => finish(true);
  ['wheel', 'touchmove', 'keydown'].forEach(n => addEventListener(n, () => finish(true), { once: true, passive: true }));
}
