/* ============ CONFIGURE AQUI ============ */

/* MEDIÇÃO: códigos públicos. Deixe '' para desligar.
   GA4: cole o ID da métrica (Administrador > Fluxos de dados), no formato 'G-XXXXXXXXXX' */
const CLARITY = 'zsykim238o', GA4 = '';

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

/* Medição: carrega depois que a página abriu, e só no site publicado */
const publicado = /(^|\.)fonilgroup\.com\.br$|\.easypanel\.host$/.test(location.hostname);
const dataLayer = window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
if (publicado) {
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  if (GA4) { gtag('js', new Date()); gtag('config', GA4); }
  const baixa = src => document.head.append(Object.assign(document.createElement('script'), { src, async: true }));
  const mede = () => setTimeout(() => {
    if (CLARITY) baixa('https://www.clarity.ms/tag/' + CLARITY);
    if (GA4) baixa('https://www.googletagmanager.com/gtag/js?id=' + GA4);
  }, 2500);
  if (document.readyState === 'complete') mede(); else addEventListener('load', mede);
}

/* Os botões [data-cta] levam ao quiz: repassa as UTMs e o fbclid de quem veio de anúncio */
$$('[data-cta]').forEach(a => {
  const u = new URL(a.href);
  new URLSearchParams(location.search).forEach((v, k) => { if (k !== 'origem') u.searchParams.set(k, v); });
  a.href = u;
  a.addEventListener('click', () => {
    if (!publicado) return;
    window.clarity('event', 'clicou_cta');
    if (GA4) gtag('event', 'clicou_cta');
  });
});

/* Logos dos clientes: a faixa só aparece quando houver logo preenchida */
CLIENTES.filter(c => c.logo).forEach((c, i) => {
  const li = document.createElement('li'), im = new Image();
  li.className = 'i'; li.style.setProperty('--d', i * .06 + 's');
  im.src = c.logo; im.alt = c.nome; li.append(im);
  $('#logos').append(li); $('#logos').hidden = false;
});

/* Depoimentos: o vídeo só baixa quando a pessoa aperta o play, e toca um por vez */
$$('.dep').forEach(d => {
  const v = $('video', d);
  $('button', d).onclick = () => { d.classList.add('tocou'); v.controls = true; v.play().catch(() => {}); v.focus({ preventScroll: true }); };
  v.onplay = () => $$('.dep video').forEach(o => { if (o !== v) o.pause(); });
  v.onended = () => { v.controls = false; d.classList.remove('tocou'); };
});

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
if (animated) new ResizeObserver(drawRise).observe(blades);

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

/* Montagem: depois que a fonte chega, libera uma seção por quadro, em pedaços curtos */
if (root.classList.contains('adia')) {
  const fila = $$('.scene:not(.hero)');
  const fim = () => { fila.splice(0).forEach(e => e.classList.add('solta')); root.classList.remove('adia'); };
  const passo = () => { if (!fila.length) return fim(); fila.shift().classList.add('solta'); requestAnimationFrame(() => setTimeout(passo)); };
  Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 3000))]).then(passo);
}

if (animated) start();
root.classList.add('ready');

function start() {
  $$('[data-words]').forEach(e => split(e, 'w'));
  split($('#manifesto'), 'm');
  /* itens que entram em sequência, logo depois que a seção aparece */
  $$('.scene').forEach(s => $$('.i', s).forEach((e, i) => {
    if (!e.style.getPropertyValue('--d')) e.style.setProperty('--d', Math.min(i * .08, .4) + 's');
  }));

  const once = (els, opt, fn) => {
    const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), opt);
    els.forEach(e => io.observe(e));
  };

  /* Seção entrou na tela: mostra tudo de uma vez, com a animação */
  function reveal() {
    once($$('.scene'), { rootMargin: '0px 0px -12% 0px' }, s => {
      s.classList.add('on');
      $$('.i', s).forEach(e => e.classList.add('in'));
      if (s.id === 'case') count();
    });
    once($$('.step'), { threshold: .25 }, e => e.classList.add('cur'));
    once($$('.msgs'), { threshold: .2 }, e => e.classList.add('cur'));
    once([blades], { threshold: .3 }, () => $('#case').classList.add('fly'));
    once([$('#manifesto')], { threshold: .4 }, e => e.classList.add('cur'));
  }

  function count() {
    const el = $('#count'), t0 = performance.now() + 250;
    const f = t => {
      const p = clamp((t - t0) / 1400);
      el.textContent = Math.round(200 * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(f);
    };
    f(t0);
  }

  /* Barra de progresso e aviso de rolagem */
  const bar = $('.bar'), hint = $('.hint'), hero = $('.hero');
  let tick = false;
  const grifo = pilares();
  new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);
  function paint() {
    tick = false;
    const y = scrollY, vh = innerHeight;
    hint.classList.toggle('off', y > 60);
    grifo();
    bar.style.transform = `scaleX(${clamp(y / Math.max(1, root.scrollHeight - vh))})`;
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
  requestAnimationFrame(paint);
  reveal();
}

/* Pilares do Método CODE: cada linha entra ao aparecer, e o grifo verde
   acompanha a linha que está mais perto do meio da tela */
function pilares() {
  const linhas = $$('.pc');
  const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  linhas.forEach(e => io.observe(e));
  let atual = -1;
  return () => {
    const meio = innerHeight * .55, r = $('#pilares').getBoundingClientRect();
    let n = -1;
    if (r.top < innerHeight && r.bottom > 0) {
      let d = Infinity;
      linhas.forEach((e, i) => { const b = e.getBoundingClientRect(), x = Math.abs(b.top + b.height / 2 - meio); if (x < d) { d = x; n = i; } });
    }
    if (n !== atual) { atual = n; linhas.forEach((e, i) => e.classList.toggle('at', i === n)); }
  };
}
