// Rota RHAqui · MINHA CONTA · 06/12/2026
//  1) Botão "Sair" no fim de TODAS as telas (motorista e gestor).
//  2) "Esqueci minha senha": troca a senha com CPF + data de nascimento (função recuperar_senha no banco).
//  3) Quem ainda não tem data de nascimento cadastrada é convidado a informar (para poder recuperar a senha).
//  4) (13/12) SENHA ZERADA PELO GESTOR (123456789): no próximo acesso, o motorista confere a data de nascimento
//     e cria uma senha nova (funções zerar_senha_motorista e confirmar_nascimento, SQL 22).
//  Datas: dá para digitar ou usar o calendário (campoData, no index.html). Olhinho nas duas senhas novas.
// Carrega por ÚLTIMO (depois de gestor-app.js). Usa: banco, eu, $, mostrarPainel, abrirAba, abrirAbaGestor.

(function () {
  const css = document.createElement('style');
  css.textContent =
    '#sairFim{display:none;max-width:480px;margin:18px auto 110px;padding:0 16px}' +
    'body.motorista #sairFim,body.gapp #sairFim{display:block}' +
    '#sairFim button{width:100%;background:#fff;color:#b83232;border:1.5px solid #d64545;border-radius:999px;padding:13px;font:700 15px inherit;letter-spacing:.5px}' +
    '#recuperar{margin-top:14px;border-top:1px solid var(--linha);padding-top:12px}' +
    '#recuperar .dica{margin-bottom:6px}' +
    '#rAviso{margin-top:12px;font-size:14px}#rAviso.erro{color:var(--erro)}#rAviso.ok{color:var(--teal)}' +
    '.nasc-fundo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:60;display:grid;place-items:end center}' +
    '.nasc-caixa{background:#fff;border-radius:20px 20px 0 0;padding:18px 18px 26px;width:100%;max-width:480px}' +
    '.nasc-caixa b{font:700 17px "Sora",sans-serif}.nasc-caixa p{font-size:14px;color:var(--suave);margin:4px 0 10px}' +
    '.nasc-caixa input{width:100%;padding:12px;border:1px solid var(--linha);border-radius:12px;font:inherit;margin-bottom:10px}' +
    '.nasc-caixa .bts{display:flex;gap:8px}.nasc-caixa .bts button{flex:1;margin:0}' +
    '.nasc-caixa .depois{background:#fff;color:var(--suave);border:1px solid var(--linha)}' +
    '.nasc-caixa .data-caixa,.nasc-caixa .senha-caixa{margin-bottom:10px}.nasc-caixa .senha-caixa input{margin-bottom:0}' +
    '.nasc-caixa label{margin:6px 0}';
  document.head.append(css);

  // ---------- 1) SAIR NO FIM DE TODAS AS TELAS ----------
  const sairFim = document.createElement('div'); sairFim.id = 'sairFim';
  sairFim.innerHTML = '<button type="button">Sair do aplicativo</button>';
  sairFim.querySelector('button').onclick = () => $('sair').click();
  document.body.append(sairFim);

  // Tira o "Sair" antigo de dentro do Perfil e dos Cadastros (agora ele fica sempre no fim da tela).
  function tirarSairRepetido() {
    document.querySelectorAll('#appMot button, #gApp button').forEach((b) => { if (b.textContent.trim() === 'Sair') b.remove(); });
  }
  if (typeof abrirAba === 'function') {
    const abaOriginal = abrirAba;
    abrirAba = function (id) { const r = abaOriginal(id); tirarSairRepetido(); return r; };
  }
  if (typeof abrirAbaGestor === 'function') {
    const abaGOriginal = abrirAbaGestor;
    abrirAbaGestor = function (id) { const r = abaGOriginal(id); tirarSairRepetido(); setTimeout(tirarSairRepetido, 400); return r; };
  }

  // ---------- 2) ESQUECI MINHA SENHA ----------
  const form = $('formulario');
  if (form) {
    const link = document.createElement('button'); link.type = 'button'; link.className = 'link'; link.id = 'esqueci';
    link.textContent = 'Esqueci minha senha';
    $('trocar').after(link);
    const caixa = document.createElement('div'); caixa.id = 'recuperar'; caixa.hidden = true;
    caixa.innerHTML =
      '<h2 style="margin:0 0 4px;font-size:18px">Criar uma senha nova</h2>' +
      '<p class="dica">Para recuperar, só precisa da <b>data de nascimento que você informou no cadastro</b>. Depois crie a senha nova.</p>' +
      '<label for="rCpf">CPF</label><input id="rCpf" inputmode="numeric" placeholder="000.000.000-00" maxlength="14">' +
      '<label for="rNasc">Data de nascimento</label><input id="rNasc" type="date">' +
      '<label for="rSenha">Senha nova</label><div class="senha-caixa"><input id="rSenha" type="password" autocomplete="new-password">' +
      '<button type="button" class="olho-senha" data-campo="rSenha" aria-label="Mostrar senha"></button></div>' +
      '<div class="dica">Mínimo de 6 letras ou números.</div>' +
      '<label for="rSenha2">Repita a senha nova</label><input id="rSenha2" type="password" autocomplete="new-password">' +
      '<button type="button" id="rBotao">Trocar a senha</button>' +
      '<button type="button" class="link" id="rVoltar">Voltar para Entrar</button><div id="rAviso" role="status"></div>';
    form.after(caixa);
    // O olhinho do campo novo funciona igual aos outros.
    const olho = caixa.querySelector('.olho-senha');
    olho.innerHTML = OLHO_ABERTO;
    olho.onclick = () => {
      const i = $('rSenha'); const m = i.type === 'password';
      i.type = m ? 'text' : 'password'; olho.innerHTML = m ? OLHO_FECHADO : OLHO_ABERTO;
    };
    olhoEm($('rSenha2'));      // olhinho também no "Repita a senha nova"
    campoData($('rNasc'));     // digitar a data ou usar o calendário
    $('rCpf').oninput = () => {
      const n = $('rCpf').value.replace(/\D/g, '').slice(0, 11);
      $('rCpf').value = n.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    };
    const mostrar = (rec) => { form.hidden = rec; caixa.hidden = !rec; if (rec) { $('rCpf').value = $('cpf').value; $('rAviso').textContent = ''; } };
    link.onclick = () => mostrar(true);
    $('rVoltar').onclick = () => mostrar(false);
    const avisoR = (t, tipo) => { $('rAviso').textContent = t; $('rAviso').className = tipo || ''; };
    $('rBotao').onclick = async () => {
      const cpf = $('rCpf').value.replace(/\D/g, ''); const nasc = $('rNasc').value; const s1 = $('rSenha').value;
      if (cpf.length !== 11) return avisoR('Digite os 11 números do CPF.', 'erro');
      if (!nasc) return avisoR('Informe a data de nascimento.', 'erro');
      if (s1.length < 6) return avisoR('A senha nova precisa ter pelo menos 6 caracteres.', 'erro');
      if (s1 !== $('rSenha2').value) return avisoR('As duas senhas não são iguais.', 'erro');
      $('rBotao').disabled = true; avisoR('Aguarde...');
      const { data, error } = await banco.rpc('recuperar_senha', { p_cpf: cpf, p_nascimento: nasc, p_nova: s1 });
      $('rBotao').disabled = false;
      const MSG = {
        ok: ['Pronto! Senha trocada. Agora entre com a senha nova.', 'ok'],
        nao_confere: ['A data de nascimento não confere com a do seu cadastro. Fale com o gestor: ele zera sua senha para 123456789 e, ao entrar, você confere a data certa.', 'erro'],
        bloqueado: ['Muitas tentativas. Fale com o gestor: ele zera sua senha para 123456789.', 'erro'],
        senha_curta: ['A senha nova precisa ter pelo menos 6 caracteres.', 'erro'],
        cpf_invalido: ['Digite os 11 números do CPF.', 'erro'],
      };
      if (error) return avisoR('Não deu certo: ' + error.message, 'erro');
      const [t, tipo] = MSG[data] || ['Não deu certo. Tente de novo.', 'erro'];
      if (data === 'ok') { mostrar(false); $('cpf').value = $('rCpf').value; $('senha').value = ''; avisar(t, tipo); $('senha').focus(); }
      else avisoR(t, tipo);
    };
    // No "Criar conta" o link some (não faz sentido ali).
    const trocarOriginal = $('trocar').onclick;
    $('trocar').onclick = () => { trocarOriginal(); link.hidden = !!criandoConta; };
  }

  // ---------- 3) PEDIR A DATA DE NASCIMENTO A QUEM AINDA NÃO TEM ----------
  async function pedirNascimento() {
    if (typeof eu === 'undefined' || !eu) return;
    const r = await banco.from('perfis').select('nascimento, senha_zerada').eq('id', eu).maybeSingle();
    const data = r.data;
    if (data && data.senha_zerada) { telaSenhaZerada(data.nascimento); return; }
    if (!data || data.nascimento || sessionStorage.getItem('nascDepois')) return;
    const fundo = document.createElement('div'); fundo.className = 'nasc-fundo';
    fundo.innerHTML = '<div class="nasc-caixa"><b>Sua data de nascimento</b><p>Ela é usada se você esquecer a senha. Informe uma vez só.</p>' +
      '<input type="date" aria-label="Data de nascimento"><div class="bts"><button type="button" class="depois">Depois</button><button type="button" class="salvar">Salvar</button></div><p class="msg"></p></div>';
    document.body.append(fundo);
    campoData(fundo.querySelector('input'));
    fundo.querySelector('.depois').onclick = () => { sessionStorage.setItem('nascDepois', '1'); fundo.remove(); };
    fundo.querySelector('.salvar').onclick = async () => {
      const v = fundo.querySelector('input').value;
      if (!v) { fundo.querySelector('.msg').textContent = 'Escolha a data.'; return; }
      const { error } = await banco.from('perfis').update({ nascimento: v }).eq('id', eu);
      if (error) { fundo.querySelector('.msg').textContent = 'Não deu certo: ' + error.message; return; }
      fundo.remove();
    };
  }

  // ---------- 4) SENHA ZERADA PELO GESTOR ----------
  // Entrou com 123456789: confere a data de nascimento e cria uma senha nova antes de usar o app.
  function telaSenhaZerada(nascAtual) {
    const fundo = document.createElement('div'); fundo.className = 'nasc-fundo'; fundo.style.placeItems = 'center';
    fundo.innerHTML = '<div class="nasc-caixa" style="border-radius:20px;margin:16px;width:auto;max-width:440px">' +
      '<b>🔑 Sua senha foi zerada pelo gestor</b>' +
      '<p>Antes de continuar: confira a sua data de nascimento (é ela que você usa se esquecer a senha) e crie uma senha nova.</p>' +
      '<label style="margin-top:4px">1. Sua data de nascimento está certa?</label><input type="date" class="zNasc">' +
      '<label>2. Senha nova</label><input type="password" class="zS1" autocomplete="new-password">' +
      '<div class="dica" style="margin:-4px 0 6px">Mínimo de 6 letras ou números. Não use 123456789.</div>' +
      '<label>3. Repita a senha nova</label><input type="password" class="zS2" autocomplete="new-password">' +
      '<div class="bts"><button type="button" class="salvar">Salvar e continuar</button></div><p class="msg" style="color:var(--erro)"></p></div>';
    document.body.append(fundo);
    const n = fundo.querySelector('.zNasc'); n.value = nascAtual || ''; campoData(n);
    const s1 = olhoEm(fundo.querySelector('.zS1')), s2 = olhoEm(fundo.querySelector('.zS2'));
    const msg = fundo.querySelector('.msg'), ok = fundo.querySelector('.salvar');
    ok.onclick = async () => {
      if (!n.value) { msg.textContent = 'Informe a data de nascimento.'; return; }
      if (s1.value.length < 6) { msg.textContent = 'A senha nova precisa ter pelo menos 6 caracteres.'; return; }
      if (s1.value === '123456789') { msg.textContent = 'Escolha uma senha diferente de 123456789.'; return; }
      if (s1.value !== s2.value) { msg.textContent = 'As duas senhas não são iguais.'; return; }
      ok.disabled = true; msg.textContent = '';
      const u = await banco.auth.updateUser({ password: s1.value });
      if (u.error) { ok.disabled = false; msg.textContent = 'Não deu certo: ' + u.error.message; return; }
      const { data, error } = await banco.rpc('confirmar_nascimento', { p_nascimento: n.value });
      if (error || data !== 'ok') { ok.disabled = false; msg.textContent = data === 'data_invalida' ? 'Confira a data de nascimento.' : 'Não deu certo: ' + (error ? error.message : data); return; }
      fundo.remove();
      if (typeof avisar === 'function') avisar('');
      alert('Pronto! Senha nova salva. Da próxima vez, entre com ela.');
    };
  }

  if (typeof mostrarPainel === 'function') {
    const painelOriginal = mostrarPainel;
    mostrarPainel = async function () {
      const r = await painelOriginal.apply(this, arguments);
      tirarSairRepetido();
      pedirNascimento();
      return r;
    };
  }
})();
