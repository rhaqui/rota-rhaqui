// Rota RHAqui · MINHA CONTA · 06/12/2026
//  1) Botão "Sair" no fim de TODAS as telas (motorista e gestor).
//  2) "Esqueci minha senha": troca a senha com CPF + data de nascimento (função recuperar_senha no banco).
//  3) Quem ainda não tem data de nascimento cadastrada é convidado a informar (para poder recuperar a senha).
// Carrega por ÚLTIMO (depois de gestor-app.js). Usa: banco, eu, $, mostrarPainel, abrirAba, abrirAbaGestor.

(function () {
  const css = document.createElement('style');
  css.textContent =
    '#sairFim{display:none;max-width:480px;margin:18px auto 110px;padding:0 16px}' +
    'body.motorista #sairFim,body.gapp #sairFim{display:block}' +
    '#sairFim button{width:100%;background:#fff;color:#b83232;border:1.5px solid #d64545;border-radius:999px;padding:13px;font:700 15px inherit;letter-spacing:.5px}' +
    '#recuperar{margin-top:14px;border-top:1px solid var(--linha);padding-top:12px}' +
    '#recuperar .dica{margin-bottom:6px}' +
    '.nasc-fundo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:60;display:grid;place-items:end center}' +
    '.nasc-caixa{background:#fff;border-radius:20px 20px 0 0;padding:18px 18px 26px;width:100%;max-width:480px}' +
    '.nasc-caixa b{font:700 17px "Sora",sans-serif}.nasc-caixa p{font-size:14px;color:var(--suave);margin:4px 0 10px}' +
    '.nasc-caixa input{width:100%;padding:12px;border:1px solid var(--linha);border-radius:12px;font:inherit;margin-bottom:10px}' +
    '.nasc-caixa .bts{display:flex;gap:8px}.nasc-caixa .bts button{flex:1;margin:0}' +
    '.nasc-caixa .depois{background:#fff;color:var(--suave);border:1px solid var(--linha)}';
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
      '<p class="dica">Digite seu CPF, a data de nascimento que você cadastrou e a senha nova.</p>' +
      '<label for="rCpf">CPF</label><input id="rCpf" inputmode="numeric" placeholder="000.000.000-00" maxlength="14">' +
      '<label for="rNasc">Data de nascimento</label><input id="rNasc" type="date">' +
      '<label for="rSenha">Senha nova</label><div class="senha-caixa"><input id="rSenha" type="password" autocomplete="new-password">' +
      '<button type="button" class="olho-senha" data-campo="rSenha" aria-label="Mostrar senha"></button></div>' +
      '<div class="dica">Mínimo de 6 letras ou números.</div>' +
      '<label for="rSenha2">Confirme a senha nova</label><input id="rSenha2" type="password" autocomplete="new-password">' +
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
        nao_confere: ['CPF ou data de nascimento não conferem. Se você nunca cadastrou a data, fale com o gestor.', 'erro'],
        bloqueado: ['Muitas tentativas. Espere 1 hora ou fale com o gestor.', 'erro'],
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
    if (typeof eu === 'undefined' || !eu || sessionStorage.getItem('nascDepois')) return;
    const { data } = await banco.from('perfis').select('nascimento').eq('id', eu).maybeSingle();
    if (!data || data.nascimento) return;
    const fundo = document.createElement('div'); fundo.className = 'nasc-fundo';
    fundo.innerHTML = '<div class="nasc-caixa"><b>Sua data de nascimento</b><p>Ela é usada se você esquecer a senha. Informe uma vez só.</p>' +
      '<input type="date" aria-label="Data de nascimento"><div class="bts"><button type="button" class="depois">Depois</button><button type="button" class="salvar">Salvar</button></div><p class="msg"></p></div>';
    document.body.append(fundo);
    fundo.querySelector('.depois').onclick = () => { sessionStorage.setItem('nascDepois', '1'); fundo.remove(); };
    fundo.querySelector('.salvar').onclick = async () => {
      const v = fundo.querySelector('input').value;
      if (!v) { fundo.querySelector('.msg').textContent = 'Escolha a data.'; return; }
      const { error } = await banco.from('perfis').update({ nascimento: v }).eq('id', eu);
      if (error) { fundo.querySelector('.msg').textContent = 'Não deu certo: ' + error.message; return; }
      fundo.remove();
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
