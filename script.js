/* Página principal do site do BeMiB · © 2026 Bruno Heringer – Haringer Arquitetura */

/* Textos que o código escreve na página, por idioma. Os da própria página estão no HTML. */
const LINGUA = document.documentElement.lang;
const RAIZ = new URL('.', document.currentScript.src).href;   // a pasta do site: as páginas em outros idiomas ficam um nível abaixo
const T = {
  'pt-BR': {
    momentos: ['Geometria lida do Archicad', 'Porta P01: de 2,49 para 1,80 m', 'Luz natural, mediana das 8h às 18h'],
    reproduzir: '[Reproduzir]', pausar: '[Pausar]', reproduzirPrevia: 'Reproduzir a prévia', pausarPrevia: 'Pausar a prévia',
    dicaSaldo: (cdd, hdd, saldo) => `CDD ${cdd} · HDD ${hdd}\nsaldo ${saldo} graus-dia`,
    dicaRazao: (a, b, v) => `razão ${a} → ${b}\nvariação ${v}`,
    leitura: (saldo, cdd, hdd, a, b, v) => `Saldo médio de ${saldo} graus-dia por ano (CDD ${cdd}, HDD ${hdd}). Razão de ${a} para ${b}, variação de ${v}.`,
    pequeno: ' Pequeno demais para aparecer no mapa.',
    pagina: n => `Página ${n} do dossiê gráfico`, capa: 'Capa',
    dupla: (a, b, total) => `Páginas ${a} e ${b} de ${total}`, uma: (n, total) => `Página ${n} de ${total}`,
    telaCheia: '[Tela cheia]', sairTelaCheia: '[Sair da tela cheia]',
  },
  'en': {
    momentos: ['Geometry read from Archicad', 'Door P01: from 2.49 to 1.80 m', 'Daylight, median from 8 a.m. to 6 p.m.'],
    reproduzir: '[Play]', pausar: '[Pause]', reproduzirPrevia: 'Play the preview', pausarPrevia: 'Pause the preview',
    dicaSaldo: (cdd, hdd, saldo) => `CDD ${cdd} · HDD ${hdd}\nbalance ${saldo} °C-days`,
    dicaRazao: (a, b, v) => `ratio ${a} → ${b}\nchange ${v}`,
    leitura: (saldo, cdd, hdd, a, b, v) => `Average balance of ${saldo} °C-days per year (CDD ${cdd}, HDD ${hdd}). Ratio from ${a} to ${b}, a change of ${v}.`,
    pequeno: ' Too small to show on the map.',
    pagina: n => `Page ${n} of the dossier, in Portuguese`, capa: 'Cover',
    dupla: (a, b, total) => `Pages ${a} and ${b} of ${total}`, uma: (n, total) => `Page ${n} of ${total}`,
    telaCheia: '[Full screen]', sairTelaCheia: '[Exit full screen]',
  },
  'zh-CN': {
    momentos: ['从 Archicad 读取的几何模型', '门 P01：宽度从 2.49 m 改为 1.80 m', '自然采光，8 时至 18 时的中位数'],
    reproduzir: '[播放]', pausar: '[暂停]', reproduzirPrevia: '播放预览', pausarPrevia: '暂停预览',
    dicaSaldo: (cdd, hdd, saldo) => `CDD ${cdd} · HDD ${hdd}\n差值 ${saldo} 度日`,
    dicaRazao: (a, b, v) => `比值 ${a} → ${b}\n变化 ${v}`,
    leitura: (saldo, cdd, hdd, a, b, v) => `平均差值 ${saldo} 度日/年（CDD ${cdd}，HDD ${hdd}）。比值从 ${a} 变为 ${b}，变化 ${v}。`,
    pequeno: '面积太小，地图上无法显示。',
    pagina: n => `图册第 ${n} 页（葡萄牙语）`, capa: '封面',
    dupla: (a, b, total) => `第 ${a}、${b} 页，共 ${total} 页`, uma: (n, total) => `第 ${n} 页，共 ${total} 页`,
    telaCheia: '[全屏]', sairTelaCheia: '[退出全屏]',
  },
}[LINGUA];

/* Demonstração em quatro tempos */
(() => {
  const filme = document.getElementById('filme');
  const legenda = document.getElementById('filme-legenda');
  const tempos = [...document.querySelectorAll('.tempo')];
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let atual = 0, pausadoPeloVisitante = false, saiuDaTela = false;

  const tocar = () => filme.play().catch(() => {});
  const barra = () => tempos.forEach((t, i) => {
    const f = i === atual && filme.duration ? filme.currentTime / filme.duration : 0;
    t.querySelector('i').style.width = f * 100 + '%';
  });

  // Enquanto um clipe toca, baixa os seguintes, um por vez, para cada passo começar na hora.
  const guardados = {};
  function adiantar(i) {
    const n = tempos[i] && tempos[i].dataset.clipe;
    if (!n || n in guardados || (navigator.connection && navigator.connection.saveData)) return;
    guardados[n] = '';
    new Image().src = `${RAIZ}video/${n}.jpg`;
    fetch(`${RAIZ}video/${n}.mp4`).then(r => r.ok ? r.blob() : Promise.reject())
      .then(b => { guardados[n] = URL.createObjectURL(b); adiantar(i + 1); })
      .catch(() => { delete guardados[n]; });
  }

  function abrir(i, iniciar) {
    atual = i;
    const t = tempos[i];
    tempos.forEach(x => x.setAttribute('aria-pressed', x === t));
    legenda.textContent = t.dataset.legenda;
    filme.poster = `${RAIZ}video/${t.dataset.clipe}.jpg`;
    filme.src = guardados[t.dataset.clipe] || `${RAIZ}video/${t.dataset.clipe}.mp4`;
    barra();
    if (iniciar) tocar();
  }

  tempos.forEach((t, i) => t.addEventListener('click', () => { pausadoPeloVisitante = false; abrir(i, true); }));
  filme.addEventListener('timeupdate', barra);
  filme.addEventListener('playing', () => adiantar(atual + 1));
  // Se o navegador não aceitar a cópia guardada, volta ao arquivo do site.
  filme.addEventListener('error', () => {
    const n = tempos[atual].dataset.clipe;
    if (guardados[n] && filme.src.startsWith('blob:')) { guardados[n] = `${RAIZ}video/${n}.mp4`; abrir(atual, true); }
  });
  filme.addEventListener('play', () => { pausadoPeloVisitante = false; });
  filme.addEventListener('pause', () => { if (!saiuDaTela && !filme.ended) pausadoPeloVisitante = true; });
  // Ao fim de cada trecho, passa ao seguinte; depois do último, para.
  filme.addEventListener('ended', () => { if (!semMovimento && atual < tempos.length - 1) abrir(atual + 1, true); });

  // Toca só enquanto está visível, e respeita a pausa de quem assiste.
  if (!semMovimento) new IntersectionObserver(([e]) => {
    saiuDaTela = !e.isIntersecting;
    if (saiuDaTela) filme.pause();
    else if (!pausadoPeloVisitante && !filme.ended) tocar();
  }, { threshold: 0.4 }).observe(filme);
})();

/* Prévia da viewport, na primeira tela: legenda conforme o momento do vídeo e botão de pausa */
(() => {
  const previa = document.getElementById('previa');
  const legenda = document.getElementById('previa-legenda');
  const pausa = document.getElementById('previa-pausa');
  const MOMENTOS = [
    [0, T.momentos[0]],
    [8, T.momentos[1]],
    [15, T.momentos[2]],
    [27.3, T.momentos[0]],
  ];
  let parada = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visivel = true;

  function rotular() {
    pausa.textContent = parada ? T.reproduzir : T.pausar;
    pausa.setAttribute('aria-label', parada ? T.reproduzirPrevia : T.pausarPrevia);
  }
  function aplicar() {
    if (parada || !visivel) previa.pause();
    // Se o navegador recusa a reprodução automática, o botão passa a oferecer a reprodução.
    else previa.play().catch(e => { if (e.name === 'NotAllowedError') { parada = true; rotular(); } });
    rotular();
  }
  previa.addEventListener('timeupdate', () => {
    const texto = MOMENTOS.filter(([t]) => previa.currentTime >= t).pop()[1];
    if (legenda.textContent !== texto) legenda.textContent = texto;
  });
  pausa.addEventListener('click', () => { parada = !parada; aplicar(); });
  // Fora da tela, o vídeo descansa.
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; aplicar(); }).observe(previa);
  aplicar();
})();

/* Clima: os dois mapas de graus-dia, desenhados a partir de mapas.js. Andam juntos: país e aproximação valem para os dois. */
(() => {
  const M = window.MAPAS, raiz = document.getElementById('mapas');
  if (!M || !raiz) return;
  const seletor = document.getElementById('pais'), leitura = document.getElementById('pais-leitura');
  const botoes = [...raiz.querySelectorAll('[data-zoom]')];
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (v, c = 0) => Math.abs(v).toLocaleString(LINGUA, { minimumFractionDigits: c, maximumFractionDigits: c });
  const sinal = (v, c) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmt(v, c);
  const criar = (tag, atributos, pai) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in atributos) e.setAttribute(k, atributos[k]);
    pai.append(e);
    return e;
  };
  const NOMES = window.NOMES || {};                        // nomes dos países nos outros idiomas; em português, vêm com os dados
  const paises = new Map(M.paises.map(([id, nome, cdd, hdd, saldo, classe, r0, r1, varia, cor, forma]) =>
    [id, { id, nome: NOMES[id] || nome, cdd, hdd, saldo, r0, r1, varia, forma, cor: [M.classes[classe], cor] }]));
  const DICA = [
    p => T.dicaSaldo(fmt(p.cdd), fmt(p.hdd), sinal(p.saldo)),
    p => T.dicaRazao(sinal(p.r0, 3), sinal(p.r1, 3), sinal(p.varia, 3)),
  ];
  const vista = { k: 1, x: 0, y: 0 };
  let mapas = [], escolhido = null;

  function ver(k, x, y) {
    vista.k = limitar(k, 1, 10);
    vista.x = limitar(x, M.w * (1 - vista.k), 0);
    vista.y = limitar(y, M.h * (1 - vista.k), 0);
    for (const m of mapas) {
      m.mundo.setAttribute('transform', `translate(${vista.x} ${vista.y}) scale(${vista.k})`);
      m.quadro.classList.toggle('perto', vista.k > 1);
      for (const r of m.rotulos) r.g.setAttribute('transform', `translate(${r.x * vista.k + vista.x} ${r.y * vista.k + vista.y})`);
    }
    botoes.forEach(b => { b.disabled = b.dataset.zoom === '2' ? vista.k >= 10 : vista.k <= 1; });
  }
  function aproximar(fator, px, py) {
    const k = limitar(vista.k * fator, 1, 10), r = k / vista.k;
    ver(k, px - (px - vista.x) * r, py - (py - vista.y) * r);
  }
  function destacar(camada, p) { for (const m of mapas) m[camada].setAttribute('d', p && p.forma || ''); }
  function escolher(id) {
    const p = escolhido = paises.get(id);
    if (!p) return;
    seletor.value = id;
    destacar('marca', p);
    leitura.textContent = T.leitura(sinal(p.saldo), fmt(p.cdd), fmt(p.hdd), sinal(p.r0, 3), sinal(p.r1, 3), sinal(p.varia, 3)) + (p.forma ? '' : T.pequeno);
  }

  function montar(quadro, n) {
    const svg = criar('svg', { viewBox: `0 0 ${M.w} ${M.h}`, 'aria-hidden': 'true' }, quadro);
    const mundo = criar('g', { class: 'mundo' }, svg);
    criar('path', { class: 'costa', d: M.paises.map(p => p[10] || '').join('') + M.sem.join('') }, mundo);
    criar('path', { class: 'sem-dado', d: M.sem.join('') }, mundo);
    const formas = {};
    for (const p of paises.values()) if (p.forma) formas[p.id] = criar('path', { d: p.forma, fill: p.cor[n], 'data-i': p.id }, mundo);
    for (const [id] of M.inverteram) { formas[id].setAttribute('class', 'inverteu'); mundo.append(formas[id]); }
    const marca = criar('path', { class: 'marca' }, mundo), sobre = criar('path', { class: 'sobre' }, mundo);
    const rotulos = n === 0 ? [] : M.inverteram.map(([id, , , x, y, dx, dy, lado]) => {
      const p = paises.get(id);
      const g = criar('g', { class: 'rotulo' }, svg);
      criar('line', { x2: dx, y2: dy }, g);
      criar('circle', { r: 2.4 }, g);
      const t = criar('text', { x: dx + 5 * lado, y: dy + 4, 'text-anchor': lado > 0 ? 'start' : 'end' }, g);
      criar('tspan', {}, t).textContent = p.nome;
      t.append(` ${sinal(p.r0, 2)} → ${sinal(p.r1, 2)}`);
      return { g, x, y };
    });
    const dica = document.createElement('p');
    dica.className = 'dica';
    dica.hidden = true;
    quadro.append(dica);

    const ponto = e => { const r = svg.getBoundingClientRect(), u = M.w / r.width; return [(e.clientX - r.left) * u, (e.clientY - r.top) * u]; };
    function esconder() { dica.hidden = true; destacar('sobre'); }
    function mostrar(e) {
      const p = paises.get(e.target.dataset.i);
      if (!p) return esconder();
      destacar('sobre', p);
      dica.replaceChildren(Object.assign(document.createElement('strong'), { textContent: p.nome }), DICA[n](p));
      dica.hidden = false;
      const r = quadro.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const acima = y > dica.offsetHeight + 16;
      dica.style.transform = `translate(${limitar(x - dica.offsetWidth / 2, 0, r.width - dica.offsetWidth)}px, ${acima ? y - dica.offsetHeight - 14 : y + 20}px)`;
    }

    const dedos = new Map();
    let arrastou = false;
    svg.addEventListener('pointerdown', e => { dedos.set(e.pointerId, ponto(e)); if (dedos.size === 1) arrastou = false; });
    svg.addEventListener('pointermove', e => {
      const agora = ponto(e), antes = dedos.get(e.pointerId);
      if (antes && dedos.size === 2) {                      // pinça
        const outro = [...dedos].find(([id]) => id !== e.pointerId)[1];
        const distancia = p => Math.hypot(p[0] - outro[0], p[1] - outro[1]);
        arrastou = true;
        aproximar(distancia(agora) / Math.max(distancia(antes), 1), (agora[0] + outro[0]) / 2, (agora[1] + outro[1]) / 2);
      } else if (antes && vista.k > 1) {                    // arraste
        if (!arrastou && Math.hypot(agora[0] - antes[0], agora[1] - antes[1]) < 3) return;
        if (!arrastou) svg.setPointerCapture(e.pointerId);
        arrastou = true;
        ver(vista.k, vista.x + agora[0] - antes[0], vista.y + agora[1] - antes[1]);
      }
      if (antes) dedos.set(e.pointerId, agora);
      if (antes && arrastou) esconder();
      else if (e.pointerType === 'mouse') mostrar(e);
    });
    for (const fim of ['pointerup', 'pointercancel']) svg.addEventListener(fim, e => dedos.delete(e.pointerId));
    svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') esconder(); });
    svg.addEventListener('click', e => { if (!arrastou && e.target.dataset.i) { escolher(e.target.dataset.i); mostrar(e); } else if (!arrastou) esconder(); });
    svg.addEventListener('dblclick', e => aproximar(2, ...ponto(e)));
    // A rolagem comum continua a rolar a página; com Ctrl ou ⌘, ou na pinça do trackpad, aproxima o mapa.
    svg.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); esconder(); aproximar(Math.exp(-e.deltaY * 0.01), ...ponto(e)); } }, { passive: false });
    return { quadro, mundo, marca, sobre, rotulos, formas };
  }

  // Desenha só quando a seção se aproxima da tela.
  const perto = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    perto.disconnect();
    const ordem = new Intl.Collator(LINGUA);
    for (const p of [...paises.values()].sort((a, b) => ordem.compare(a.nome, b.nome))) seletor.add(new Option(p.nome, p.id));
    mapas = [...raiz.querySelectorAll('.mapa-quadro')].map(montar);
    ver(1, 0, 0);
    escolher('BRA');
  }, { rootMargin: '1200px' });
  perto.observe(raiz);
  seletor.addEventListener('change', () => escolher(seletor.value));
  botoes.forEach(b => b.addEventListener('click', () => {
    const fator = +b.dataset.zoom;
    if (!fator) return ver(1, 0, 0);
    // Aproxima em direção ao país escolhido.
    const c = escolhido && escolhido.forma ? mapas[0].formas[escolhido.id].getBBox() : { x: M.w / 2, y: M.h / 2, width: 0, height: 0 };
    aproximar(fator, (c.x + c.width / 2) * vista.k + vista.x, (c.y + c.height / 2) * vista.k + vista.y);
  }));
})();

/* Dossiê gráfico: duplas espelhadas no computador, uma página por vez no celular */
(() => {
  const livro = document.getElementById('livro'), total = +livro.dataset.paginas;
  const folhas = livro.querySelector('.folhas'), [esquerda, direita] = folhas.children;
  const conta = livro.querySelector('.livro-conta'), passos = [...livro.querySelectorAll('[data-passo]')];
  const capitulos = [...livro.querySelectorAll('[data-pagina]')], cheia = document.getElementById('livro-cheia');
  const celular = matchMedia('(max-width: 720px)');
  let pagina = 1;
  // Com a página ampliada pelos dedos, o toque passeia por ela em vez de folhear.
  const lupa = window.visualViewport, ampliada = () => !!lupa && lupa.scale > 1.05;
  if (lupa) lupa.addEventListener('resize', () => livro.toggleAttribute('data-ampliado', ampliada()));

  const arquivo = n => `${RAIZ}dossie/p${String(n).padStart(2, '0')}.webp`;
  // A capa fica sozinha; depois, página par à esquerda e ímpar à direita.
  const abertas = p => celular.matches || p === 1 ? [0, p] : [p - p % 2, p - p % 2 + 1];
  function seguinte(d) { const [a, b] = abertas(pagina); return d > 0 ? b + 1 : (a || b) - 1; }

  function por(img, n) {
    img.hidden = !n;
    if (!n || img.src === arquivo(n)) return;
    img.src = arquivo(n);
    img.alt = T.pagina(n);
  }
  function adiantar() {
    const n = seguinte(1);
    if (n <= total) abertas(n).forEach(x => { if (x) new Image().src = arquivo(x); });
  }
  function abrir(p) {
    pagina = Math.min(total, Math.max(1, p));
    const [a, b] = abertas(pagina);
    por(esquerda, a);
    por(direita, b);
    folhas.toggleAttribute('data-capa', !a);
    conta.textContent = pagina === 1 ? T.capa : a ? T.dupla(a, b, total) : T.uma(b, total);
    passos.forEach(x => { const n = seguinte(+x.dataset.passo); x.disabled = n < 1 || n > total; });
    const atual = capitulos.filter(c => +c.dataset.pagina <= b).pop();
    capitulos.forEach(c => c.toggleAttribute('aria-current', c === atual));
  }
  function folhear(d) { const n = seguinte(d); if (n >= 1 && n <= total) { abrir(n); adiantar(); } }

  passos.forEach(x => x.addEventListener('click', () => folhear(+x.dataset.passo)));
  capitulos.forEach(c => c.addEventListener('click', () => { abrir(+c.dataset.pagina); adiantar(); }));
  esquerda.addEventListener('click', () => { if (!ampliada()) folhear(-1); });
  direita.addEventListener('click', () => { if (!ampliada()) folhear(1); });
  livro.addEventListener('keydown', e => {
    const acao = { ArrowRight: () => folhear(1), ArrowLeft: () => folhear(-1), Home: () => abrir(1), End: () => abrir(total) }[e.key];
    if (acao) { e.preventDefault(); acao(); }
  });
  let inicio = null;
  folhas.addEventListener('pointerdown', e => { inicio = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null; });
  folhas.addEventListener('pointerup', e => {
    if (!inicio || ampliada()) return;
    const dx = e.clientX - inicio[0], dy = e.clientY - inicio[1];
    inicio = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) folhear(dx < 0 ? 1 : -1);
  });
  folhas.addEventListener('pointercancel', () => { inicio = null; });
  celular.addEventListener('change', () => abrir(pagina));

  if (livro.requestFullscreen) {
    cheia.hidden = false;
    cheia.addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : livro.requestFullscreen().catch(() => {}));
    document.addEventListener('fullscreenchange', () => { cheia.textContent = document.fullscreenElement === livro ? T.sairTelaCheia : T.telaCheia; });
  }
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); adiantar(); } }).observe(livro);
  abrir(1);
})();

/* Aberta a página, busca as imagens e o primeiro clipe antes do pitch, que é pesado e faria o resto esperar na fila. */
addEventListener('load', () => {
  document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  document.getElementById('filme').preload = 'auto';
});
