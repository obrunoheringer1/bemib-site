/* Trailer de 2 minutos, na primeira página e na lista de espera · © 2026 Bruno Heringer – Haringer Arquitetura
   Tem som, então só começa quando alguém pede. Ao sair da tela, pausa, para não falar por cima do resto,
   e larga o download, que é pesado e faria os outros vídeos esperarem na fila. Na volta, retoma do mesmo ponto. */
(() => {
  const [LIGAR, DESLIGAR] = {
    'pt-BR': ['[Ligar legenda]', '[Desligar legenda]'],
    'en': ['[Turn captions on]', '[Turn captions off]'],
    'zh-CN': ['[打开字幕]', '[关闭字幕]'],
  }[document.documentElement.lang];
  const pitch = document.getElementById('pitch-video');
  const assistir = document.getElementById('pitch-assistir');
  const legenda = document.getElementById('pitch-legenda'), faixa = pitch.textTracks[0];
  const fonte = pitch.getAttribute('src');
  let ponto = 0, aVista = true;

  const inteiro = () => pitch.buffered.length > 0 && pitch.buffered.end(pitch.buffered.length - 1) > pitch.duration - 1;
  // Em tela cheia ou na janela flutuante, a página pode rolar por trás: o vídeo segue.
  const solto = () => [document.pictureInPictureElement, document.fullscreenElement].includes(pitch) || pitch.webkitDisplayingFullscreen;

  function iniciar() {
    pitch.controls = true;
    assistir.hidden = true;
    pitch.play().catch(() => {});
    pitch.focus({ preventScroll: true });
  }
  // A legenda liga e desliga pelo botão ou pelo menu do vídeo.
  const rotular = () => {
    legenda.textContent = faixa.mode === 'showing' ? DESLIGAR : LIGAR;
    legenda.setAttribute('aria-pressed', faixa.mode === 'showing');
  };
  legenda.hidden = false;
  legenda.addEventListener('click', () => { faixa.mode = faixa.mode === 'showing' ? 'disabled' : 'showing'; rotular(); });
  pitch.textTracks.addEventListener('change', rotular);

  pitch.controls = false;
  assistir.hidden = false;
  assistir.addEventListener('click', iniciar);
  pitch.addEventListener('click', () => { if (!pitch.controls) iniciar(); });
  function largar() {
    if (aVista || !pitch.controls || !pitch.hasAttribute('src') || inteiro()) return;
    ponto = pitch.currentTime;
    pitch.removeAttribute('src');
    pitch.load();
  }
  pitch.addEventListener('pause', largar);  // depois do aviso, para os controles mostrarem que parou
  new IntersectionObserver(([e]) => {
    aVista = e.isIntersecting || solto();
    if (!aVista) { if (pitch.paused) largar(); else pitch.pause(); }
    else if (!pitch.hasAttribute('src')) pitch.src = `${fonte}#t=${ponto.toFixed(2)}`;
  }).observe(pitch);
})();

/* Ao trocar de idioma, a página abre no mesmo trecho em que a pessoa está. */
document.querySelectorAll('.idiomas a').forEach(a => a.addEventListener('click', () => {
  const trechos = [...document.querySelectorAll('main section[id]')].filter(s => s.getBoundingClientRect().top < innerHeight / 2);
  a.hash = trechos.length ? trechos.pop().id : '';
}));
