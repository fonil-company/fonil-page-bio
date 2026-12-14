/* Cadastro da consultoria: abre por cima da página quando a pessoa clica em um botão [data-cta].
   Carregado só quando precisa (ver "Cadastro" no script.js). Usa $, $$ e registra do script.js.
   O envio vai direto para os dois CRMs, por /api/umbrella e /api/fonil (ver nginx.conf). */
const Quiz = (() => {
  const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const hl = s => s.replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/R\$ /g, 'R$$&nbsp;');
  /* o nome aparece nos títulos: fica escondido nas gravações do Clarity */
  const oculta = s => `<span data-clarity-mask="true">${esc(s)}</span>`;
  const digits = s => s.replace(/\D/g, '');
  const seta = '<svg class="ar" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const check = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.3l2.8 2.7L10 3.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- Perguntas ---------- [valor, texto, pontos] */
  const PERGUNTAS = {
    3: { campo: 'cargo', titulo: 'Qual é o seu *cargo* na empresa?', colunas: true,
      opcoes: [['socio_dono', 'Sócio / Dono'], ['diretor', 'Diretor'], ['gerente_comercial', 'Gerente comercial'], ['gerente_marketing', 'Gerente de marketing'], ['coordenador_comercial', 'Coordenador comercial'], ['analista', 'Analista'], ['outro', 'Outro']],
      outro: ['Qual é o seu cargo?', 'Ex: Coordenador de operações'] },
    4: { campo: 'tipo_operacao', intro: n => `Prazer, ${n}. Agora vamos entender o perfil da sua empresa.`, titulo: 'Qual dessas opções descreve melhor a *sua operação* hoje?', colunas: true,
      opcoes: [['distribuidora', 'Distribuidora', 3], ['industria', 'Indústria', 3], ['representacao', 'Representação comercial'], ['outro', 'Outro modelo de negócio']],
      outro: ['Qual é o modelo da sua empresa?', 'Ex: importadora, varejo, e-commerce B2B'] },
    5: { campo: 'segmento', titulo: 'Em qual *segmento* sua empresa atua?',
      opcoes: [['alimentos_bebidas', 'Alimentos e bebidas'], ['farmacia_cosmeticos', 'Farmácia, cosméticos ou higiene'], ['construcao_eletrico', 'Construção, material elétrico ou ferragens'], ['moda_calcados', 'Moda, confecção ou calçados'], ['outro', 'Outro segmento']],
      outro: ['Qual segmento sua empresa atende?', 'Ex: embalagens, papelaria, produtos hospitalares'] },
    6: { campo: 'faturamento', titulo: 'Qual é o *faturamento médio mensal* da sua empresa?', colunas: true,
      opcoes: [['starting', 'Estou iniciando agora'], ['up_50k', 'De 0 a R$ 50.000,00'], ['50k_100k', 'De R$ 50.000,00 a R$ 100.000,00'], ['100k_200k', 'De R$ 100.000,00 a R$ 200.000,00', 1], ['200k_300k', 'De R$ 200.000,00 a R$ 300.000,00', 1], ['300k_400k', 'De R$ 300.000,00 a R$ 400.000,00', 3], ['400k_700k', 'De R$ 400.000,00 a R$ 700.000,00', 3], ['700k_1m', 'De R$ 700.000,00 a R$ 1.000.000,00', 4], ['above_1m', 'Mais de R$ 1.000.000,00', 5]] },
    8: { campo: 'origem_clientes', titulo: 'Hoje, de onde vem a maior parte dos *novos clientes* da sua empresa?',
      opcoes: [['referral', 'Indicação', 1], ['old_clients', 'Carteira antiga de clientes', 1], ['reps', 'Representantes comerciais', 1], ['prospection', 'Prospecção ativa', 2], ['ads', 'Anúncios na internet', 2], ['social', 'Redes sociais / conteúdo', 2], ['no_predictable', 'Não temos uma fonte previsível de novos clientes', -1]] },
    9: { campo: 'investimento_marketing', titulo: 'Sua empresa já investe em *marketing ou anúncios* para gerar oportunidades comerciais?',
      opcoes: [['yes_know_sales', 'Sim, e conseguimos saber quais vendas vieram disso', 3], ['yes_dont_know', 'Sim, mas não sabemos exatamente o que virou venda', 2], ['stopped', 'Já investimos, mas paramos por falta de resultado'], ['not_yet', 'Ainda não investimos'], ['thinking', 'Estamos pensando em começar', 1]] },
  };
  const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  const CONTA = [1, 2, 3, 4, 5, 6, 8, 9, 10]; /* telas que contam na barra de progresso */
  const FIM = 12;

  const r = { nome: '', whatsapp: '', empresa: '', email: '', estado: '', cidade: '', aceite: false };
  const vistas = new Set(); /* cada tela conta uma vez por visita */
  let passo = 0, erroEnvio = '', enviando = false, indo = 0, evento = '', gatilho = null;

  /* ---------- Moldura ---------- */
  const tela = document.createElement('dialog');
  tela.id = 'quiz';
  tela.setAttribute('aria-label', 'Agendar consultoria');
  tela.innerHTML = `<div class="q-top"><button type="button" class="q-volta"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 4 3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Voltar</button><span class="q-logo"></span><button type="button" class="q-x" aria-label="Fechar"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></div><div class="q-prog" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="${CONTA.length}"><i></i></div><div class="q-corpo"></div>`;
  $('.q-logo', tela).append($('.brand svg').cloneNode(true));
  document.body.append(tela);
  const corpo = $('.q-corpo', tela), volta = $('.q-volta', tela), prog = $('.q-prog', tela);

  const primeiro = () => r.nome.trim().split(/\s+/)[0] || '';
  const mascara = v => {
    let d = digits(v);
    if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length <= 2) return d && `(${d}`;
    const corte = d.length > 10 ? 7 : 6;
    return `(${d.slice(0, 2)}) ${d.slice(2, corte)}${d.length > 6 ? '-' + d.slice(corte) : ''}`;
  };
  const foneOk = () => [10, 11].includes(digits(r.whatsapp).length);

  /* ---------- Peças ---------- */
  const titulo = (t, intro, texto) => `${intro ? `<p class="q-intro">${intro}</p>` : ''}<h2 tabindex="-1">${hl(t)}</h2>${texto ? `<p class="lead">${hl(texto)}</p>` : ''}`;
  const botao = t => `<button class="btn big" type="submit">${t}${seta}</button>`;
  const campo = (id, rotulo, dica, attrs = '', classe = '') => `<div class="q-campo ${classe}"><label for="q-${id}">${rotulo}</label><input id="q-${id}" name="${id}" placeholder="${dica}" value="${esc(r[id] || '')}" aria-describedby="q-e-${id}" ${attrs}><p class="q-erro" id="q-e-${id}"></p></div>`;
  const FONE = 'type="tel" inputmode="tel" autocomplete="tel-national" data-fone';

  function escolha(q) {
    const v = r[q.campo], livre = q.outro && v === 'outro';
    return titulo(q.titulo, q.intro?.(oculta(primeiro()))) +
      `<div class="q-ops${q.colunas ? ' q-2' : ''}">${q.opcoes.map(([k, t]) => `<button type="button" class="q-op" data-v="${k}" aria-pressed="${v === k}"><span>${hl(t)}</span><i>${check}</i></button>`).join('')}</div>` +
      (q.outro ? `<div class="q-livre"${livre ? '' : ' hidden'}>${campo(q.campo + '_outro', q.outro[0], q.outro[1])}</div>` : '') +
      `<div class="q-segue"${v ? '' : ' hidden'}>${botao('Continuar')}</div>`;
  }

  function desenha() {
    const n = oculta(primeiro());
    if (PERGUNTAS[passo]) return escolha(PERGUNTAS[passo]);
    switch (passo) {
      case 0: return `<p class="tag">Exclusivo para <b>distribuidoras e indústrias</b> que faturam <b>mais de R$&nbsp;100.000,00</b></p>` +
        titulo('Implemente uma nova fonte de aquisição de clientes *que não depende de representante* na sua distribuidora', 'Agende a sua consultoria', 'Responda essas perguntas rápidas para receber uma consultoria gratuita com nosso time.') +
        botao('Iniciar cadastro') +
        `<ul class="q-lista q-3"><li>Análise da estrutura comercial</li><li>Mapeamento do potencial de crescimento</li><li>Consultoria gratuita para sua empresa</li></ul>`;
      case 1: return titulo('Antes de conhecermos sua empresa, me diga *seu nome*', '', 'Vamos usar essa informação apenas para personalizar sua experiência durante a consultoria.') +
        campo('nome', 'Seu nome', 'Ex: Miguel', 'autocomplete="name" autocapitalize="words" enterkeyhint="next" data-foco') + botao('Começar cadastro');
      case 2: return titulo(`${n}, qual número você usa no *WhatsApp*?`, '', 'Vamos usar esse número para entrar em contato e agendar a consultoria.') +
        campo('whatsapp', 'Número com DDD', '(86) 99999-9999', FONE + ' enterkeyhint="next" data-foco') + botao('Continuar');
      case 7: return titulo('Agora vamos olhar para a *estrutura comercial*', `Entendido, ${n}.`, 'Empresas que crescem com mais previsibilidade geralmente não dependem apenas de indicação, carteira antiga ou esforço individual dos vendedores. Elas possuem uma estrutura com:') +
        `<ul class="q-lista"><li>Geração consistente de oportunidades</li><li>Acompanhamento estruturado do comercial</li><li>Transformação de novos contatos em receita recorrente</li></ul>` + botao('Continuar cadastro');
      case 10: return titulo('Agendar *consultoria*', `${n}, agora falta pouco.`) +
        `<div class="q-form">${campo('empresa', 'Nome da empresa', 'Ex: Distribuidora Silva Ltda', 'autocomplete="organization"', 'q-cheio')}${campo('whatsapp', 'WhatsApp', '(86) 99999-9999', FONE)}${campo('email', 'E-mail', 'seu@email.com.br', 'type="email" inputmode="email" autocomplete="email"')}` +
        `<div class="q-campo"><label for="q-estado">Estado</label><select id="q-estado" name="estado" aria-describedby="q-e-estado"><option value="">Selecione o estado</option>${UFS.map(u => `<option${r.estado === u ? ' selected' : ''}>${u}</option>`).join('')}</select><p class="q-erro" id="q-e-estado"></p></div>${campo('cidade', 'Cidade', 'Ex: Teresina', 'autocomplete="address-level2" autocapitalize="words"')}</div>` +
        `<div class="q-campo"><label class="q-aceite"><input type="checkbox" name="aceite" aria-describedby="q-e-aceite"${r.aceite ? ' checked' : ''}><i>${check}</i><span>Aceito agendar minha consultoria e autorizo o contato da Fonil com base nas informações enviadas.</span></label><p class="q-erro" id="q-e-aceite"></p></div>` +
        `<p class="q-erro q-falha" role="alert">${erroEnvio}</p>` + botao('Agendar consultoria') + '<p class="note">Seus dados são protegidos.</p>';
      case 11: return `<p class="q-pct" aria-hidden="true">0%</p>${titulo(`Estamos preparando *seu cadastro*, ${n}`, '', 'Organizando suas respostas para que nosso time entre em contato e agende sua consultoria gratuita.')}<div class="q-carga" aria-hidden="true"><i></i></div>` +
        `<ul class="q-lista q-itens" aria-hidden="true"><li>Estrutura comercial</li><li>Canal de vendas atual</li><li>Potencial de crescimento</li><li>Recompra e base de clientes</li></ul>`;
      default: return `<span class="q-ok">${check}</span>` + titulo(`${n}, *obrigado* por responder a essas perguntas!`, '', 'Em breve, nosso time entrará em contato para agendar sua reunião de consultoria e apresentar o sistema de aquisição de novos clientes.') +
        `<button class="btn ghost big" type="button" data-fecha>Voltar para a página</button>`;
    }
  }

  /* ---------- Telas ---------- */
  function mostra() {
    const f = document.createElement('form');
    f.noValidate = true; f.className = 'q-tela'; f.dataset.passo = passo;
    f.innerHTML = desenha();
    [...f.children].forEach((e, i) => e.style.setProperty('--i', i));
    corpo.replaceChildren(f);
    corpo.scrollTop = 0;
    const feitos = CONTA.filter(p => p <= passo).length, dentro = passo >= 1 && passo <= 10;
    volta.style.visibility = prog.style.visibility = dentro ? '' : 'hidden';
    prog.setAttribute('aria-valuenow', feitos);
    tela.style.setProperty('--p', dentro ? feitos / CONTA.length : passo ? 1 : 0);
    ($('[data-foco]', f) || $('h2', f)).focus({ preventScroll: true });
    if (!vistas.has(passo)) { vistas.add(passo); registra(passo === FIM ? 'cadastro_enviado' : 'cadastro_tela_' + String(passo).padStart(2, '0')); }
    if (passo === 11) carrega();
    if (passo === 10 && erroEnvio) $('[type=submit]', f).scrollIntoView({ block: 'nearest' });
  }

  function vai(p) {
    clearTimeout(indo);
    $('.q-tela', corpo)?.classList.add('sai');
    indo = setTimeout(() => { passo = p; mostra(); }, 170);
  }

  let relogio = 0;
  function carrega() {
    let pct = 0;
    clearInterval(relogio);
    relogio = setInterval(() => {
      const f = $('.q-pct', corpo);
      if (!f) return clearInterval(relogio);
      pct = Math.min(enviando ? 96 : 100, pct + 2);
      f.textContent = pct + '%';
      $('.q-carga i', corpo).style.transform = `scaleX(${pct / 100})`;
      $$('.q-itens li', corpo).forEach((li, i) => li.classList.toggle('feito', pct >= (i + 1) * 22));
    }, 50);
  }

  /* ---------- Conferência ---------- */
  function erro(c, msg) {
    if (msg) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
    $('#q-e-' + c.name, corpo).textContent = msg || '';
  }
  function confere() {
    const e = {}, q = PERGUNTAS[passo];
    if (passo === 1 && !r.nome.trim()) e.nome = 'Por favor, informe seu nome.';
    if (passo === 2 && !foneOk()) e.whatsapp = 'Informe seu número de WhatsApp com DDD.';
    if (q && r[q.campo] === 'outro' && !r[q.campo + '_outro']?.trim()) e[q.campo + '_outro'] = 'Preencha este campo para continuar.';
    if (passo === 10) {
      if (!r.empresa.trim()) e.empresa = 'Informe o nome da empresa.';
      if (!foneOk()) e.whatsapp = r.whatsapp ? 'WhatsApp inválido. Informe DDD + número.' : 'Informe seu WhatsApp.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email.trim())) e.email = r.email.trim() ? 'Formato de e-mail inválido.' : 'Informe seu e-mail.';
      if (!r.estado) e.estado = 'Selecione o estado.';
      if (!r.cidade.trim()) e.cidade = 'Informe a cidade.';
      if (!r.aceite) e.aceite = 'Aceite o termo para continuar.';
    }
    $$('[name]', corpo).forEach(c => erro(c, e[c.name]));
    $('[aria-invalid]', corpo)?.focus();
    return !Object.keys(e).length;
  }

  /* ---------- Envio ---------- */
  const texto = q => r[q.campo] === 'outro' ? r[q.campo + '_outro'].trim() : q.opcoes.find(o => o[0] === r[q.campo])?.[1] || '';
  const cookie = n => { const m = document.cookie.match(new RegExp('(?:^|;\\s*)' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; };

  function dados() {
    const pontos = Object.values(PERGUNTAS).reduce((s, q) => s + (q.opcoes.find(o => o[0] === r[q.campo])?.[2] || 0), 0);
    const nivel = pontos >= 20 ? ['Pronta para Escalar', 'ICP Quente'] : pontos >= 14 ? ['Pronta para um Novo Canal', 'ICP Forte'] : pontos >= 8 ? ['Operação com Potencial', 'ICP Médio'] : ['Começo da Estrutura', 'ICP em Desenvolvimento'];
    const p = {
      phone: digits(r.whatsapp), name: r.nome.trim().replace(/\s+/g, ' '), email: r.email.trim(), city: r.cidade.trim(), state: r.estado,
      empresa: r.empresa.trim(), resultado_diagnostico: nivel[0], nivel_qualificacao: `${nivel[1]} - ${nivel[0]}`,
      event_id: evento ||= `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      url_pagina: `${location.origin}/${location.search}`, dispositivo: innerWidth <= 768 ? 'mobile' : 'desktop',
    };
    Object.values(PERGUNTAS).forEach(q => { p[q.campo] = texto(q); });
    const url = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(k => { if (url.get(k)) p[k] = url.get(k); });
    const fbc = cookie('_fbc') || (p.fbclid && `fb.1.${Date.now()}.${p.fbclid}`), fbp = cookie('_fbp');
    if (fbc) p.fbc = fbc;
    if (fbp) p.fbp = fbp;
    return p;
  }

  /* nomes de campo próprios de cada CRM */
  function paraUmbrella({ nivel_qualificacao, ...p }) {
    const u = { ...p, pipeline_stage: nivel_qualificacao, browserEventId: p.event_id, landingUrl: p.url_pagina };
    if (p.fbc) u._fbc = p.fbc;
    if (p.fbp) u._fbp = p.fbp;
    return u;
  }

  /* tenta duas vezes; devolve true só quando o CRM confirma */
  async function manda(url, corpo) {
    for (let vez = 1; vez <= 2; vez++) {
      try {
        const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), signal: AbortSignal.timeout?.(15000) });
        const j = await resp.json();
        if (resp.ok && j.success !== false && j.ok !== false) return true;
      } catch { /* tenta de novo */ }
      if (vez === 1) await new Promise(ok => setTimeout(ok, 1200));
    }
    console.warn('Cadastro não confirmado em', url);
    return false;
  }

  async function envia() {
    if (enviando) return;
    enviando = true; erroEnvio = '';
    const p = dados(), minimo = new Promise(ok => setTimeout(ok, 2600));
    vai(11);
    try {
      /* basta um CRM confirmar para o cadastro não se perder */
      const salvos = await Promise.all([manda('/api/umbrella', paraUmbrella(p)), manda('/api/fonil', p)]);
      if (!salvos.includes(true)) throw new Error('não confirmado');
      try { window.fbq?.('track', 'Lead', {}, { eventID: p.event_id }); } catch { /* o cadastro já foi salvo */ }
      await minimo;
      enviando = false; evento = '';
      setTimeout(() => vai(FIM), 450);
    } catch {
      enviando = false;
      erroEnvio = 'Não foi possível enviar seu cadastro. Por favor, tente novamente.';
      vai(10);
    }
  }

  /* ---------- Cliques e digitação ---------- */
  corpo.addEventListener('click', e => {
    if (e.target.closest('[data-fecha]')) return sair();
    const b = e.target.closest('.q-op'), q = PERGUNTAS[passo];
    if (!b || !q || $('.sai', corpo)) return;
    r[q.campo] = b.dataset.v;
    $$('.q-op', corpo).forEach(o => o.setAttribute('aria-pressed', o === b));
    clearTimeout(indo);
    const livre = b.dataset.v === 'outro';
    if (q.outro) $('.q-livre', corpo).hidden = !livre;
    if (livre) {
      $('.q-segue', corpo).hidden = false;
      $('.q-livre input', corpo).focus({ preventScroll: true });
      $('.q-segue', corpo).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else indo = setTimeout(() => vai(passo + 1), 380); /* deixa ver a escolha marcada */
  });
  corpo.addEventListener('input', e => {
    const c = e.target;
    if (!c.name) return;
    if ('fone' in c.dataset) c.value = mascara(c.value);
    r[c.name] = c.type === 'checkbox' ? c.checked : c.value;
    if (c.hasAttribute('aria-invalid')) erro(c);
  });
  corpo.addEventListener('submit', e => {
    e.preventDefault();
    if ($('.sai', corpo) || !confere()) return;
    if (passo === 10) envia(); else if (passo < 10) vai(passo + 1);
  });

  /* ---------- Abrir, voltar e fechar ---------- */
  /* o botão "voltar" do celular volta uma pergunta em vez de sair da página */
  const marca = () => history.pushState({ quiz: 1 }, '', location.pathname + location.search + '#consultoria');
  let saindo = false;
  function fecha() {
    clearTimeout(indo);
    $('.sai', corpo)?.classList.remove('sai');
    tela.close();
    root.classList.remove('q-aberto');
    gatilho?.focus({ preventScroll: true });
  }
  function sair() { if (passo !== 11 && !saindo) { saindo = true; history.back(); } }
  addEventListener('popstate', () => {
    if (!tela.open) return;
    const fica = !saindo && passo >= 1 && passo <= 11;
    saindo = false;
    if (!fica) return fecha();
    marca();
    if (passo !== 11) vai(passo - 1);
  });
  tela.addEventListener('cancel', e => { e.preventDefault(); sair(); });
  $('.q-x', tela).onclick = sair;
  volta.onclick = () => { if (!$('.sai', corpo)) vai(passo - 1); };

  return {
    abre(de) {
      if (tela.open) return;
      gatilho = de; saindo = false;
      $$('.dep video').forEach(v => v.pause());
      root.classList.add('q-aberto');
      marca();
      tela.showModal();
      mostra();
    },
  };
})();
