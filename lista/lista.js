/* Lista de espera do BeMiB: cadastro · © 2026 Bruno Heringer – Haringer Arquitetura */

/* Cadastro: envia para o script do Google, que guarda numa planilha privada. A página nunca recebe dados da lista. */
(() => {
  // O endereço que o Google dá ao implantar o Codigo.gs. Enquanto estiver vazio, o cadastro fica fechado.
  const PUBLICADO = '';
  const noMac = ['localhost', '127.0.0.1'].includes(location.hostname);      // no ensaio, usa o servidor deste Mac
  const ENDERECO = noMac ? 'http://localhost:5330/exec' : PUBLICADO;

  // "idioma" vai para a planilha, em português, para Bruno saber em que língua escrever. As opções do formulário também vão em português.
  const T = {
    'pt-BR': {
      idioma: 'Português',
      falta: { nome: 'Escreva o seu nome.', email: 'Confira o e-mail.', atuacao: 'Escolha a sua atuação.', computador: 'Escolha o seu computador.',
        archicad: 'Escolha uma opção.', autorizo: 'Marque para entrar na lista.', instituicao: 'Texto longo demais.', cidade: 'Texto longo demais.', uso: 'Use até 500 letras.' },
      falha: {
        limite: 'Muitos cadastros neste momento. Tente de novo em alguns minutos.',
        falha: 'Não deu para enviar agora. O que você escreveu continua aqui: tente de novo em instantes.',
      },
      campo: 'Confira este campo.', breve: 'O cadastro abre em breve.', enviando: 'Enviando…', apagando: 'Apagando…',
      entrou: ['Você está na lista.', email => `O aviso vai para ${email} quando o BeMiB for liberado.`],
      saiu: ['Pronto.', 'Se o e-mail estava na lista, os dados foram apagados.'],
    },
    'en': {
      idioma: 'Inglês',
      falta: { nome: 'Enter your name.', email: 'Check your email address.', atuacao: 'Choose an option.', computador: 'Choose your computer.',
        archicad: 'Choose an option.', autorizo: 'Check this box to join the list.', instituicao: 'This is too long.', cidade: 'This is too long.', uso: 'Use up to 500 characters.' },
      falha: {
        limite: 'Too many sign-ups right now. Try again in a few minutes.',
        falha: 'It didn’t go through. What you typed is still here: try again in a moment.',
      },
      campo: 'Check this field.', breve: 'Sign-up opens soon.', enviando: 'Sending…', apagando: 'Deleting…',
      entrou: ['You’re on the list.', email => `You’ll get an email at ${email} when BeMiB is released.`],
      saiu: ['Done.', 'If that address was on the list, its data has been deleted.'],
    },
    'zh-CN': {
      idioma: 'Chinês',
      falta: { nome: '请填写您的姓名。', email: '请检查邮箱地址。', atuacao: '请选择您的领域。', computador: '请选择您的电脑。',
        archicad: '请选择一项。', autorizo: '请勾选此项，以加入名单。', instituicao: '内容过长。', cidade: '内容过长。', uso: '请不要超过 500 个字。' },
      falha: {
        limite: '目前报名人数较多，请几分钟后再试。',
        falha: '提交未成功，您填写的内容仍在，请稍后再试。本表单使用 Google 服务：如果您的网络无法访问 Google，则无法提交。',
      },
      campo: '请检查此项。', breve: '报名即将开放。', enviando: '正在提交…', apagando: '正在删除…',
      entrou: ['您已加入名单。', email => `BeMiB 发布时，通知会发送到 ${email}。`],
      saiu: ['已完成。', '如果该邮箱此前在名单中，相关信息现已删除。'],
    },
  }[document.documentElement.lang];

  const $ = id => document.getElementById(id);
  const cadastro = $('cadastro'), saida = $('saida'), pronto = $('pronto');
  const emailCerto = v => /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[^\s@<>()"',;:.]{2,}$/.test(v.trim());

  function limparErro(campo) {
    campo.removeAttribute('aria-invalid');
    campo.removeAttribute('aria-describedby');
    const e = document.getElementById(campo.id + '-erro');
    if (e) e.remove();
  }
  function marcarErro(campo, texto) {
    limparErro(campo);
    const e = Object.assign(document.createElement('p'), { className: 'erro-campo', id: campo.id + '-erro', textContent: texto });
    campo.closest('.campo').append(e);
    campo.setAttribute('aria-invalid', 'true');
    campo.setAttribute('aria-describedby', e.id);
  }
  function conferir(formulario) {
    let primeiro = null;
    for (const campo of formulario.querySelectorAll('[required]')) {
      const certo = campo.type === 'checkbox' ? campo.checked : campo.type === 'email' ? emailCerto(campo.value) : campo.value.trim().length > (campo.name === 'nome' ? 1 : 0);
      if (certo) limparErro(campo); else { marcarErro(campo, T.falta[campo.name]); primeiro = primeiro || campo; }
    }
    if (primeiro) primeiro.focus();
    return !primeiro;
  }
  async function enviar(pedido) {
    const relogio = new AbortController(), fim = setTimeout(() => relogio.abort(), 20000);
    try {
      // text/plain evita a consulta prévia do navegador, que o Google não responde.
      const r = await fetch(ENDERECO, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(pedido),
        credentials: 'omit', cache: 'no-store', signal: relogio.signal });
      return await r.json();
    } catch (x) { return { ok: false, erro: 'falha' }; } finally { clearTimeout(fim); }
  }
  // Envia uma vez só, mostra o andamento e devolve a resposta do script.
  function ligar(formulario, aviso, montar, enviando, aoTerminar) {
    const botao = formulario.querySelector('button[type="submit"]'), rotulo = botao.textContent;
    botao.disabled = !ENDERECO;
    if (!ENDERECO) aviso.textContent = T.breve;
    formulario.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) limparErro(e.target); });
    formulario.addEventListener('submit', async e => {
      e.preventDefault();
      aviso.textContent = '';
      if (botao.disabled || !conferir(formulario)) return;
      botao.disabled = true;
      botao.textContent = enviando;
      const r = await enviar(montar());
      botao.disabled = false;
      botao.textContent = rotulo;
      if (r && r.ok === true) return aoTerminar();
      const campo = r && r.erro === 'campo' && formulario.elements[r.campo];
      if (campo) { marcarErro(campo, T.falta[r.campo] || T.campo); campo.focus(); } else aviso.textContent = T.falha[r && r.erro] || T.falha.falha;
    });
  }
  function concluir(titulo, texto) {
    $('pronto-titulo').textContent = titulo;
    $('pronto-texto').textContent = texto;
    cadastro.hidden = true;
    pronto.hidden = false;
    pronto.focus();
  }

  ligar(cadastro, $('aviso'), () => {
    const d = Object.fromEntries(new FormData(cadastro));
    return { ...d, acao: 'entrar', idioma: T.idioma, autorizo: cadastro.elements.autorizo.checked };
  }, T.enviando, () => {
    const email = cadastro.elements.email.value.trim();
    cadastro.reset();
    concluir(T.entrou[0], T.entrou[1](email));
  });
  ligar(saida, $('saida-aviso'), () => ({ acao: 'sair', email: saida.elements.email.value }), T.apagando, () => {
    saida.reset();
    $('sair').open = false;
    concluir(...T.saiu);
  });

  const computador = cadastro.elements.computador;
  computador.addEventListener('change', () => { $('nota-computador').hidden = !computador.value || computador.selectedIndex === 1; });
})();
