/* Duckness · site institucional */

/* ===== CONFIGURAÇÃO DO FORMULÁRIO =====
   Enquanto ENDPOINT estiver vazio, o formulário NÃO envia nada: só mostra um aviso.
   Quando o envio for decidido (ex.: Formspree), cole aqui a URL do formulário,
   por exemplo 'https://formspree.io/f/xxxxxxx'. O envio é um POST com os campos em JSON. */
const FORM = {
  ENDPOINT: '',
};

document.documentElement.classList.add('js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduz) document.documentElement.classList.add('anima');

/* Ano do rodapé */
$('#ano').textContent = new Date().getFullYear();

/* Topo: sombra ao rolar */
const topo = $('#topo');
const marcaTopo = () => topo.classList.toggle('rolou', window.scrollY > 8);
marcaTopo(); window.addEventListener('scroll', marcaTopo, { passive: true });

/* Menu do celular */
const menuBtn = $('#menuBtn'), nav = $('#nav');
const fechaMenu = () => { nav.classList.remove('aberto'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu'); };
menuBtn.addEventListener('click', () => {
  const abre = !nav.classList.contains('aberto');
  nav.classList.toggle('aberto', abre);
  menuBtn.setAttribute('aria-expanded', String(abre));
  menuBtn.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
});
$$('a', nav).forEach((a) => a.addEventListener('click', fechaMenu));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); });

/* Link ativo no menu conforme a seção */
const links = $$('.nav a[href^="#"]:not(.btn)');
const secoes = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach((s) => io.observe(s));
}

/* Textura do topo: a plateia vista de cima (malha de pontos em perspectiva que ondula)
   com dois canhões de luz varrendo. Desenhada em canvas, sem vídeo e sem loop repetido. */
const textura = (() => {
  const cv = $('#textura'); if (!cv) return { liga() {}, desliga() {} };
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, pontos = [], rodando = false, t0 = performance.now(), raf = 0;
  const monta = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = W < 600 ? 30 : 58, filas = W < 600 ? 24 : 28; pontos = [];
    const hz = H * .12;
    for (let f = 0; f < filas; f++) {
      const d = 1 + f * .26;                       /* profundidade */
      const y = hz + (H * 1.0) / d;
      const larg = (W * 2.4) / d;
      for (let c = 0; c < cols; c++) {
        const x = W / 2 + (c / (cols - 1) - .5) * larg;
        pontos.push({ x, y, d, f, c, fase: Math.random() * 6.28 });
      }
    }
  };
  const luz = (bx, ang, lx, ly) => { /* o ponto está dentro do cone? devolve 0..1 */
    const a = Math.atan2(lx - bx, ly + 40) - ang; return Math.max(0, 1 - Math.abs(a) / .16);
  };
  const desenha = (agora) => {
    const t = (agora - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f9fbfd'); g.addColorStop(1, '#e6edf5');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const feixes = [[W * .22, Math.sin(t * .23) * .32 + .12], [W * .78, Math.sin(t * .19 + 2) * .32 - .12]];
    for (const [bx, ang] of feixes) {           /* cones de luz */
      ctx.save(); ctx.translate(bx, -40); ctx.rotate(-ang);
      const lg = ctx.createLinearGradient(0, 0, 0, H * 1.2); lg.addColorStop(0, 'rgba(254,165,0,.34)'); lg.addColorStop(1, 'rgba(254,165,0,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(H * .2, H * 1.25); ctx.lineTo(-H * .2, H * 1.25); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    for (const p of pontos) {                    /* plateia */
      const onda = Math.sin(p.c * .35 - t * 1.6 + p.f * .45) * (14 / p.d) + Math.sin(t * 2 + p.fase) * (1.8 / p.d);
      const y = p.y + onda, r = Math.max(.8, 4.2 / p.d);
      let acesa = 0; for (const [bx, ang] of feixes) acesa = Math.max(acesa, luz(bx, ang, p.x, y));
      const alfa = Math.max(.1, .62 / p.d);
      ctx.fillStyle = acesa > 0 ? `rgba(${Math.round(3 + 251 * acesa)},${Math.round(58 + 107 * acesa)},${Math.round(119 - 119 * acesa)},${Math.min(.9, alfa + acesa * .5)})` : `rgba(3,58,119,${alfa})`;
      ctx.beginPath(); ctx.arc(p.x, y, r + acesa * r * .6, 0, 6.283); ctx.fill();
    }
    const nevoa = ctx.createLinearGradient(0, 0, 0, H * .3); nevoa.addColorStop(0, 'rgba(249,251,253,1)'); nevoa.addColorStop(1, 'rgba(249,251,253,0)');
    ctx.fillStyle = nevoa; ctx.fillRect(0, 0, W, H * .3);
  };
  const laco = (agora) => { desenha(agora); if (rodando) raf = requestAnimationFrame(laco); };
  monta(); desenha(performance.now());
  window.addEventListener('resize', () => { monta(); if (!rodando) desenha(performance.now()); });
  return {
    liga() { if (reduz || rodando) return; rodando = true; raf = requestAnimationFrame(laco); },
    desliga() { rodando = false; cancelAnimationFrame(raf); },
  };
})();
textura.liga();
document.addEventListener('visibilitychange', () => document.hidden ? textura.desliga() : textura.liga());

/* Pato do topo: inclina e olha na direção do mouse (ou do dedo); clique faz ele pular */
(() => {
  const caixa = $('#patoHeroi'); if (!caixa) return;
  const img = caixa.querySelector('img');
  if (!reduz) {
    const segue = (x, y) => {
      const r = img.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (innerWidth / 2)));
      const dy = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / (innerHeight / 2)));
      img.style.setProperty('--px', (dx * 18).toFixed(1) + 'px');
      img.style.setProperty('--py', (dy * 8).toFixed(1) + 'px');
      img.style.setProperty('--pr', (dx * 10).toFixed(1) + 'deg');
      const perto = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < r.width;
      img.style.setProperty('--ps', perto ? '1.08' : '1');
    };
    addEventListener('pointermove', (e) => segue(e.clientX, e.clientY), { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { ['--px', '--py', '--pr'].forEach((v) => img.style.removeProperty(v)); img.style.setProperty('--ps', '1'); });
  }
  img.addEventListener('click', () => { caixa.classList.remove('pula'); void caixa.offsetWidth; caixa.classList.add('pula'); });
  caixa.addEventListener('animationend', (e) => { if (e.animationName === 'pula') caixa.classList.remove('pula'); });
})();

/* Abas de "Como funciona" (setas do teclado trocam de aba) */
const abas = $$('.abas [role="tab"]');
const ativa = (aba, foco) => {
  abas.forEach((a) => {
    const sel = a === aba;
    a.setAttribute('aria-selected', String(sel)); a.tabIndex = sel ? 0 : -1;
    $('#' + a.getAttribute('aria-controls')).hidden = !sel;
  });
  if (foco) aba.focus();
  /* cada aba troca a cena do fundo */
  const sec = $('#como-funciona'), mapa = { produtor: 'bastidores', convidado: 'convite', checkin: 'portaria', palestrante: 'palco' };
  const chave = aba.id.replace('aba-', '');
  if (sec && mapa[chave]) { sec.dataset.cena = mapa[chave]; window.dispatchEvent(new Event('scroll')); }
};
abas.forEach((a, i) => {
  a.addEventListener('click', () => ativa(a));
  a.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); ativa(abas[(i + d + abas.length) % abas.length], true); }
  });
});

/* Revelar blocos ao rolar: repete sempre que o bloco sai e volta à tela.
   Irmãos dentro da mesma grade entram em sequência (--i). */
const revs = $$('.revela');
const porPai = new Map(); revs.forEach((r) => { const n = porPai.get(r.parentElement) || 0; r.style.setProperty('--i', n); porPai.set(r.parentElement, n + 1); });
if (!reduz && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((ents) => ents.forEach((en) => en.target.classList.toggle('visivel', en.isIntersecting)), { rootMargin: '0px 0px -6% 0px' });
  revs.forEach((r) => io.observe(r));
} else revs.forEach((r) => r.classList.add('visivel'));

/* Formulário de contato */
const form = $('#formContato'), status = $('#formStatus');
const obrigado = $('#formObrigado');
/* confirmação com o pato comemorando (aparece no lugar do formulário depois do envio) */
const mostraObrigado = () => { if (!obrigado) return; form.hidden = true; obrigado.hidden = false; form.closest('section')?.classList.add('enviado'); obrigado.focus({ preventScroll: true }); };
$('#formDeNovo')?.addEventListener('click', () => { obrigado.hidden = true; form.hidden = false; form.closest('section')?.classList.remove('enviado'); form.nome.focus(); });
if (location.hash === '#teste-obrigado') mostraObrigado(); /* só para conferir o visual */
const msg = (t, tipo) => { status.textContent = t; status.className = 'form-status ' + (tipo || ''); };
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  $$('.campo', form).forEach((c) => c.classList.remove('erro'));
  const nome = form.nome, email = form.email;
  const faltando = [];
  if (!nome.value.trim()) faltando.push(nome);
  if (!email.value.trim() || !email.checkValidity()) faltando.push(email);
  if (faltando.length) { faltando.forEach((c) => c.closest('.campo').classList.add('erro')); faltando[0].focus(); return msg('Preencha nome e um e-mail válido.', 'erro'); }
  if (!form.aceite.checked) { form.aceite.focus(); return msg('Marque a autorização de contato para enviar.', 'erro'); }
  if (form._gotcha.value) return; /* robô */

  const dados = Object.fromEntries(new FormData(form));
  delete dados._gotcha;

  if (!FORM.ENDPOINT) {
    console.info('[Duckness] Formulário sem destino configurado. Dados que seriam enviados:', dados);
    return msg('Formulário em teste: o envio ainda não está ligado a nenhum serviço. Nada foi enviado.', 'aviso');
  }

  const bt = $('button[type="submit"]', form);
  bt.disabled = true; msg('Enviando…');
  try {
    const r = await fetch(FORM.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dados) });
    if (!r.ok) throw new Error(r.status);
    form.reset(); msg(''); mostraObrigado();
  } catch (err) {
    msg('Não foi possível enviar agora. Tente de novo em alguns minutos.', 'erro');
  } finally { bt.disabled = false; }
});

/* ===== Fundo animado: áreas do evento + topo preso =====
   A seção no meio da tela define a cor do fundo (data-tom) e a cena (data-cena).
   Ao trocar, a cena antiga aumenta e desfoca, e a nova se desenha em traço.
   Enquanto a seção rola, a cena dá zoom (--p de 0 a 1). */
const fundo = $('#fundo');
const lim = (x) => Math.min(1, Math.max(0, x));
const suave = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
if (fundo) {
  const cenas = Object.fromEntries($$('.cena', fundo).map((c) => [c.dataset.cena, c]));
  /* pathLength=1 deixa o efeito de "desenhar" igual em qualquer forma */
  $$('.cena svg *', fundo).forEach((el) => { if (el.tagName !== 'g') el.setAttribute('pathLength', '1'); });
  const desenha = (c) => { if (reduz) return; c.classList.remove('desenha'); void c.offsetWidth; c.classList.add('desenha'); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove('desenha'), 2000); };
  const blocos = $$('main > section[data-tom]');
  const locais = $$('main > section[data-tom="azul"], main > section[data-tom="noite"]').map((sec) => {
    const orig = cenas[sec.dataset.cena]; if (!orig) return null;
    const c = orig.cloneNode(true); c.classList.add('cena-local'); sec.prepend(c);
    return [sec, c, false];
  }).filter(Boolean);

  /* topo preso */
  const intro = $('#inicio'), palco = $('#introPalco'), t1 = $('#heroiTexto');
  const animaTopo = () => {
    if (reduz || !palco) return;
    const r = intro.getBoundingClientRect(), H = palco.offsetHeight;
    const p = lim(-r.top / Math.max(1, intro.offsetHeight - H));
    const st = palco.style;
    const kv = suave(lim(p / .55));
    st.setProperty('--vz', (1 + .3 * kv).toFixed(4));
    st.setProperty('--vb', (10 * lim((p - .12) / .4)).toFixed(2) + 'px');
    const vo = 1 - lim((p - .42) / .2); st.setProperty('--vo', vo.toFixed(3));
    if (vo < .01) textura.desliga(); else if (!document.hidden) textura.liga();
    const k1 = lim(p / .28);
    st.setProperty('--t1o', (1 - k1).toFixed(3)); st.setProperty('--t1b', (14 * k1).toFixed(2) + 'px'); st.setProperty('--t1y', (-90 * k1).toFixed(1) + 'px');
    t1.classList.toggle('inativo', k1 > .5);
    /* esfera: sobe feita de linhas, fecha em degradê; na saída volta a linhas e some */
    const ke = suave(lim((p - .2) / .38));
    const sai = suave(lim((p - .82) / .14));
    st.setProperty('--ey', (H * (1.08 - 1.0 * ke) - H * .1 * sai).toFixed(1) + 'px'); st.setProperty('--es', (.72 + .28 * ke + .12 * sai).toFixed(4));
    const fecha = suave(lim((p - .28) / .22)), abre = suave(lim((p - .8) / .12));
    st.setProperty('--lt', (1.5 + 14.5 * fecha * (1 - abre)).toFixed(2) + 'px');
    st.setProperty('--lm', (p * 480).toFixed(1) + 'px');
    st.setProperty('--co', (suave(lim((p - .4) / .12)) * (1 - suave(lim((p - .78) / .08)))).toFixed(3));
    st.setProperty('--eo', (1 - suave(lim((p - .9) / .09))).toFixed(3));
    /* título e painel: entram desfocados e saem desfocando */
    const k2 = suave(lim((p - .44) / .2)), k3 = suave(lim((p - .8) / .12));
    st.setProperty('--t2o', (k2 * (1 - k3)).toFixed(3)); st.setProperty('--t2b', (14 * (1 - k2) + 16 * k3).toFixed(2) + 'px'); st.setProperty('--t2y', (90 * (1 - k2) - 100 * k3).toFixed(1) + 'px');
    st.setProperty('--ro', (1 - lim(p / .06)).toFixed(3));
  };

  let pedido = false, atual = null;
  const quadro = () => {
    pedido = false;
    animaTopo();
    const meio = window.innerHeight / 2;
    let ativo = blocos[0];
    for (const b of blocos) if (b.getBoundingClientRect().top <= meio) ativo = b;
    const r = ativo.getBoundingClientRect();
    const prog = lim((meio - r.top) / r.height);
    const azul = ativo.dataset.tom === 'azul' || ativo.dataset.tom === 'noite';
    if (!azul && fundo.dataset.tom !== ativo.dataset.tom) fundo.dataset.tom = ativo.dataset.tom;
    const nova = azul ? null : (cenas[ativo.dataset.cena] || null);
    if (nova !== atual) {
      if (atual) { const v = atual; v.classList.remove('ativa'); v.classList.add('saindo'); setTimeout(() => v.classList.remove('saindo'), 1100); }
      if (nova) { nova.classList.remove('saindo'); nova.classList.add('ativa'); desenha(nova); }
      atual = nova;
    }
    if (nova && !reduz) nova.style.setProperty('--p', prog.toFixed(4));
    for (const it of locais) {
      const [sec, c] = it; const rr = sec.getBoundingClientRect();
      const visivel = rr.bottom > 0 && rr.top < window.innerHeight * .7;
      if (visivel !== it[2]) { it[2] = visivel; c.classList.toggle('ativa', visivel); if (visivel) desenha(c); }
      if (!reduz && visivel) c.style.setProperty('--p', lim((meio - rr.top) / rr.height).toFixed(4));
    }
  };
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', pede);
  quadro();
}
