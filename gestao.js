// ROTA RHAQUI · GESTÃO (modo aula) · 12/12/2026
// 1) VALORES A RECEBER COM SENHA: na visão do gestor, o que a cooperativa recebe das empresas fica oculto
//    até alguém digitar a senha. Assim um administrador contratado trabalha sem ver o faturamento.
// 2) DIA DE PAGAMENTO + ANTECIPAÇÃO: os motoristas recebem todo dia 10 (o gestor pode mudar o dia).
//    Quem quiser antes pede uma antecipação e paga 2,5% de taxa. O gestor marca "Paguei" ou recusa.
// 3) SUSPENDER MOTORISTA por um tempo: ele não usa o app até a data escolhida.
// 4) VIAGEM EXTRA: o gestor cria uma viagem fora dos roteiros (pode copiar um roteiro como modelo).
// Carregado depois de gestor-app.js. Usa "banco", "$", "perfil", "eu" (index.html), "gEl", "gv", "GA",
// "abrirAbaGestor" (gestor-app.js), "reais", "horaDe", "hojeISO" (viagens.js), "dataBR" (cadastros.js),
// "MOT", "valor", "MESES", "secao" (motorista.js).

// ---------- ESTILO ----------
(function () {
  const css = document.createElement('style');
  css.textContent =
    '.g-senha{text-align:center}.g-senha .cad{font-size:34px}.g-senha b{display:block;font:700 18px "Sora",sans-serif;color:var(--verde);margin:4px 0}' +
    '.g-senha input{margin-top:8px}.g-senha .botoes{display:flex;gap:8px;margin-top:12px}.g-senha .botoes button{flex:1;margin:0}' +
    '.g-tranca{background:#fff;border-radius:22px;padding:22px 18px;text-align:center;margin-top:12px}' +
    '.g-tranca .cad{font-size:40px}.g-tranca b{display:block;font:700 17px "Sora",sans-serif;color:var(--verde);margin:6px 0}' +
    '.g-tranca p{color:var(--suave);font-size:13.5px;margin:0 0 14px}' +
    '.g-links{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:6px 16px;margin-top:8px;font-size:13px}.g-links a{color:var(--teal);font-weight:700;cursor:pointer}' +
    '.g-esqueci{display:block;margin-top:10px;color:var(--teal);font-weight:700;font-size:13px;cursor:pointer}' +
    '.g-pgto{display:flex;align-items:center;gap:12px;background:#fff;border-radius:20px;padding:12px 14px;margin-top:12px}' +
    '.g-pgto .ic.dia{width:44px;height:44px;flex:none;border-radius:14px;background:#E58A1F;color:#fff;display:grid;place-items:center;font:700 19px "Sora",sans-serif}.g-pgto .tx{flex:1}.g-pgto b{color:var(--verde);font-size:15px}.g-pgto small{display:block;color:var(--suave);font-size:12.5px}' +
    '.g-pgto button{width:auto;margin:0;padding:8px 14px;font-size:12.5px;text-transform:none;letter-spacing:0}' +
    '.g-pgto select{width:auto;padding:8px 10px;font-size:14px;border-radius:999px}' +
    '.g-ant{background:#fff8ef;border:1.5px solid #E58A1F;border-radius:20px;padding:12px 14px;margin-bottom:10px}' +
    '.g-ant b{color:var(--verde);font-size:15px}.g-ant .linha{display:flex;justify-content:space-between;font-size:13px;color:var(--suave);margin-top:4px}' +
    '.g-ant .linha b{font-size:13px}.g-ant .linha.forte b{font-size:16px;color:#b8650c}' +
    '.g-ant .bts{display:flex;gap:8px;margin-top:10px}.g-ant .bts button{flex:1;margin:0;padding:10px;font-size:13px;text-transform:none;letter-spacing:0}' +
    '.g-saldo{background:#fff;border-radius:20px;padding:12px 14px;margin-top:10px;font-size:13.5px}' +
    '.g-saldo div{display:flex;justify-content:space-between;padding:3px 0;color:var(--suave)}.g-saldo div b{color:var(--verde)}' +
    '.g-saldo .tot{border-top:1.5px solid var(--linha);margin-top:4px;padding-top:7px;font-weight:700;color:var(--verde)}' +
    '.g-form{background:#fff;border-radius:22px;padding:14px;margin-top:10px}' +
    '.g-form label{display:block;font-size:13px;font-weight:700;color:var(--verde);margin:10px 0 4px}' +
    '.g-form input,.g-form select,.g-form textarea{width:100%;padding:11px 12px;border:1px solid var(--linha);border-radius:12px;font:inherit;font-size:15px;background:#fff}' +
    '.g-form .dois{display:grid;grid-template-columns:1fr 1fr;gap:10px}.g-form .dois label{margin-top:10px}' +
    '.g-form .chips{display:flex;flex-wrap:wrap;gap:6px}.g-form .chips button{width:auto;margin:0;padding:8px 12px;font-size:13px;border-radius:999px;background:#fff;color:var(--teal);border:1.5px solid var(--teal);text-transform:none;letter-spacing:0}' +
    '.g-form .chips button.ativo{background:var(--teal);color:#fff}' +
    '.g-form .pas-lista label{display:flex;align-items:center;gap:8px;font-weight:400;color:var(--texto);margin:6px 0}.g-form .pas-lista input{width:auto}' +
    '.g-form .marcar{display:flex;align-items:center;gap:8px;font-weight:400;color:var(--texto)}.g-form .marcar input{width:auto}' +
    '.g-form .dica2{font-size:12px;color:var(--suave);margin-top:4px}' +
    '.g-form .botoes{display:flex;gap:8px;margin-top:14px}.g-form .botoes button{flex:1;margin:0}' +
    '.g-susp{background:#fbeeee;border:1.5px solid #e3a3a3;border-radius:16px;padding:10px 12px;margin:10px 0;color:#9b2f2f;font-size:13.5px}' +
    '.g-extra{width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:#fff;color:var(--texto);border:1.5px solid var(--teal);border-radius:16px;padding:12px 14px;margin:0 0 14px;text-transform:none;letter-spacing:0}' +
    '.g-extra .ic{font-size:24px}.g-extra .tx{display:flex;flex-direction:column;flex:1}.g-extra b{font:700 15px "Sora",sans-serif;color:var(--teal)}.g-extra small{font-weight:400;font-size:12px;color:var(--suave)}' +
    // Motorista: cartão do pagamento e da antecipação
    '.m-pgto{background:var(--teal);color:#fff;border-radius:22px;padding:16px 18px;margin:10px 0 6px}' +
    '.m-pgto small{color:#cfe4dd;font-size:13px}.m-pgto b{display:block;font:700 24px "Sora",sans-serif;margin:4px 0}' +
    '.m-pgto .lin{font-size:13px;color:#e6f4f1}' +
    '.m-pgto button{margin:12px 0 0;width:100%;background:#E58A1F;color:#fff;border:0;border-radius:999px;padding:12px;font-size:14px;text-transform:none;letter-spacing:0;font-weight:700}' +
    '.m-ant-form{background:#fff;border-radius:22px;padding:14px;margin:8px 0}' +
    '.m-ant-form label{display:block;font-size:13px;font-weight:700;color:var(--verde);margin:10px 0 4px}' +
    '.m-ant-form input,.m-ant-form select{width:100%;padding:11px 12px;border:1px solid var(--linha);border-radius:12px;font:inherit;font-size:16px}' +
    '.m-ant-form .conta{background:var(--creme);border-radius:14px;padding:10px 12px;margin-top:10px;font-size:14px}' +
    '.m-ant-form .conta div{display:flex;justify-content:space-between;padding:2px 0}.m-ant-form .conta .tot{font-weight:700;color:var(--verde);font-size:16px}' +
    '.m-ant-form .botoes{display:flex;gap:8px;margin-top:12px}.m-ant-form .botoes button{flex:1;margin:0}' +
    '.m-ant{display:flex;justify-content:space-between;align-items:center;background:#fff;border-radius:16px;padding:10px 14px;margin-bottom:8px;font-size:13px;color:var(--suave)}' +
    '.m-ant b{color:var(--verde)}';
  document.head.append(css);
})();

const dataLonga = (iso) => (iso ? iso.split('-').reverse().join('/') : '');
const somaDiasISO = (dia, n) => new Date(new Date(dia + 'T12:00:00Z').getTime() + n * 86400000).toISOString().slice(0, 10);
const primeiroDoMes = (mes) => mes + '-01';                         // "2026-12" -> "2026-12-01"
const mesAnterior = (mes) => { const [a, m] = mes.split('-').map(Number); return m === 1 ? (a - 1) + '-12' : a + '-' + String(m - 1).padStart(2, '0'); };
const mesSeguinte = (mes) => { const [a, m] = mes.split('-').map(Number); return m === 12 ? (a + 1) + '-01' : a + '-' + String(m + 1).padStart(2, '0'); };
const nomeMes = (mes) => MESES[Number(mes.slice(5, 7)) - 1];
// Dia em que os ganhos de um mês são pagos (ex.: dezembro/2026 com dia 10 -> 2027-01-10).
const diaDoPagamento = (mes, dia) => mesSeguinte(mes) + '-' + String(dia).padStart(2, '0');
// Fundo escuro + caixa branca no meio da tela (mesmo visual da assinatura do voucher).
function caixaNaTela(classe) {
  const fundo = gEl('div', 'assinatura-fundo'); const cx = gEl('div', 'assinatura-caixa ' + (classe || ''));
  fundo.append(cx); document.body.append(fundo);
  fundo.onclick = (e) => { if (e.target === fundo) fundo.remove(); };
  return [fundo, cx];
}
function campoSenha(texto) { const i = gEl('input'); i.type = 'password'; i.placeholder = texto; i.autocomplete = 'off'; return i; }

// =====================================================================
// 1) VALORES A RECEBER COM SENHA
// =====================================================================
// Liberado vale até fechar o aplicativo (sessionStorage) ou até tocar em "Esconder de novo".
const VAL = { liberado: (() => { try { return sessionStorage.getItem('rotaValores') === '1'; } catch (e) { return false; } })() };
function valoresOcultos() { return !!(typeof perfil !== 'undefined' && perfil && perfil.papel === 'gestor' && !VAL.liberado); }
function liberarValores(sim) {
  VAL.liberado = sim;
  try { sessionStorage.setItem('rotaValores', sim ? '1' : '0'); } catch (e) { /* sem problema */ }
}
// Valor A RECEBER: aparece só com a senha.
const gvr = (v) => (valoresOcultos() ? 'R$ •••• 🔒' : gv(v));

// Pede a senha (ou cria, na primeira vez). Se der certo, chama "depois".
async function pedirSenhaValores(depois) {
  const { data: tem, error } = await banco.rpc('valores_tem_senha');
  if (error) { alert('Não deu certo: ' + error.message); return; }
  const [fundo, cx] = caixaNaTela('g-senha');
  cx.append(gEl('div', 'cad', '🔒'), gEl('b', null, tem ? 'Valores a receber' : 'Crie a senha dos valores'),
    gEl('p', 'pequeno', tem ? 'Digite a senha para ver quanto a cooperativa recebe das empresas.'
      : 'O que a cooperativa recebe das empresas fica escondido na visão do gestor. Só quem souber esta senha vê. Mínimo 4 caracteres.'));
  const s1 = campoSenha(tem ? 'Senha dos valores' : 'Senha nova'); cx.append(s1);
  const s2 = campoSenha('Repita a senha nova'); if (!tem) cx.append(s2);
  // Na criação: e-mail para recuperar a senha se alguém esquecer.
  const em = gEl('input'); em.type = 'email'; em.placeholder = 'E-mail para recuperar a senha'; em.autocomplete = 'email';
  if (!tem) cx.append(em);
  const msg = gEl('p', 'pequeno'); msg.style.color = 'var(--erro)';
  const bts = gEl('div', 'botoes');
  const ok = gEl('button', null, tem ? 'Ver valores' : 'Criar senha'); ok.type = 'button';
  const nao = gEl('button', 'cinza', 'Cancelar'); nao.type = 'button'; nao.onclick = () => fundo.remove();
  bts.append(nao, ok); cx.append(bts, msg);
  if (tem) {
    const esq = gEl('a', 'g-esqueci', 'Esqueci a senha'); esq.onclick = () => { fundo.remove(); esqueciSenhaValores(depois); };
    cx.append(esq);
  }
  setTimeout(() => s1.focus(), 50);
  const confirmar = async () => {
    msg.textContent = 'Conferindo...'; ok.disabled = true;
    if (tem) {
      const { data: certo } = await banco.rpc('valores_conferir', { senha: s1.value });
      ok.disabled = false;
      if (!certo) { msg.textContent = 'Senha errada.'; s1.select(); return; }
    } else {
      if (s1.value.length < 4) { ok.disabled = false; msg.textContent = 'A senha precisa ter pelo menos 4 caracteres.'; return; }
      if (s1.value !== s2.value) { ok.disabled = false; msg.textContent = 'As duas senhas não são iguais.'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())) { ok.disabled = false; msg.textContent = 'Digite um e-mail válido para recuperar a senha.'; return; }
      const { data: r } = await banco.rpc('valores_definir', { atual: null, nova: s1.value, email: em.value.trim() });
      ok.disabled = false;
      if (r !== 'ok') { msg.textContent = 'Não deu certo (' + r + ').'; return; }
    }
    liberarValores(true); fundo.remove(); if (depois) depois();
  };
  ok.onclick = confirmar;
  [s1, s2].forEach((i) => { i.onkeydown = (e) => { if (e.key === 'Enter') confirmar(); }; });
}

// Trocar a senha (precisa da atual).
function trocarSenhaValores() {
  const [fundo, cx] = caixaNaTela('g-senha');
  cx.append(gEl('div', 'cad', '🔑'), gEl('b', null, 'Trocar a senha dos valores'));
  const a = campoSenha('Senha atual'), n1 = campoSenha('Senha nova'), n2 = campoSenha('Repita a senha nova');
  const msg = gEl('p', 'pequeno'); msg.style.color = 'var(--erro)';
  const bts = gEl('div', 'botoes');
  const ok = gEl('button', null, 'Trocar'); ok.type = 'button';
  const nao = gEl('button', 'cinza', 'Cancelar'); nao.type = 'button'; nao.onclick = () => fundo.remove();
  bts.append(nao, ok); cx.append(a, n1, n2, bts, msg);
  ok.onclick = async () => {
    if (n1.value.length < 4) { msg.textContent = 'A senha nova precisa ter pelo menos 4 caracteres.'; return; }
    if (n1.value !== n2.value) { msg.textContent = 'As duas senhas novas não são iguais.'; return; }
    const { data: r } = await banco.rpc('valores_definir', { atual: a.value, nova: n1.value });
    if (r === 'senha_errada') { msg.textContent = 'A senha atual está errada.'; return; }
    if (r !== 'ok') { msg.textContent = 'Não deu certo (' + r + ').'; return; }
    fundo.remove(); alert('Senha trocada.');
  };
}

// Esqueci a senha: manda um código de 6 números para o e-mail cadastrado e cria uma senha nova.
const RESPOSTA_COD = {
  sem_email: 'Não há e-mail de recuperação cadastrado. Fale com o suporte RHAqui.', sem_senha: 'Ainda não existe senha: crie uma.',
  espere: 'Espere 1 minuto para pedir outro código.', envio_nao_configurado: 'O envio de e-mail ainda não foi ligado. Fale com o suporte RHAqui.',
  codigo_vencido: 'O código venceu (vale 15 minutos). Peça outro.', muitas_tentativas: 'Muitas tentativas erradas. Peça outro código.',
  codigo_errado: 'Código errado.', curta: 'A senha precisa ter pelo menos 4 caracteres.',
};
async function esqueciSenhaValores(depois) {
  const { data: mail } = await banco.rpc('valores_email');
  const [fundo, cx] = caixaNaTela('g-senha');
  cx.append(gEl('div', 'cad', '📧'), gEl('b', null, 'Recuperar a senha dos valores'));
  const msg = gEl('p', 'pequeno'); msg.style.color = 'var(--erro)';
  if (!mail) {
    cx.append(gEl('p', 'pequeno', RESPOSTA_COD.sem_email));
    const f = gEl('button', 'cinza', 'Fechar'); f.type = 'button'; f.onclick = () => fundo.remove(); cx.append(f); return;
  }
  cx.append(gEl('p', 'pequeno', 'Vamos mandar um código de 6 números para ' + mail + '. Ele vale 15 minutos.'));
  const enviar = gEl('button', null, 'Enviar código'); enviar.type = 'button';
  const etapa2 = gEl('div'); etapa2.hidden = true;
  const cod = gEl('input'); cod.inputMode = 'numeric'; cod.maxLength = 6; cod.placeholder = 'Código de 6 números'; cod.autocomplete = 'one-time-code';
  const n1 = campoSenha('Senha nova'), n2 = campoSenha('Repita a senha nova');
  const bts = gEl('div', 'botoes');
  const nao = gEl('button', 'cinza', 'Cancelar'); nao.type = 'button'; nao.onclick = () => fundo.remove();
  const ok = gEl('button', null, 'Salvar senha nova'); ok.type = 'button';
  bts.append(nao, ok); etapa2.append(cod, n1, n2, bts);
  const reenviar = gEl('a', 'g-esqueci', 'Mandar outro código');
  cx.append(enviar, etapa2, msg);
  const pedir = async () => {
    enviar.disabled = true; msg.style.color = 'var(--suave)'; msg.textContent = 'Enviando...';
    const { data: r, error } = await banco.rpc('valores_pedir_codigo');
    enviar.disabled = false; msg.style.color = 'var(--erro)';
    if (error || r !== 'ok') { msg.textContent = error ? 'Não deu certo: ' + error.message : (RESPOSTA_COD[r] || r); return; }
    enviar.hidden = true; etapa2.hidden = false; msg.style.color = 'var(--suave)';
    msg.textContent = 'Código enviado para ' + mail + '. Olhe também a caixa de spam.';
    if (!reenviar.isConnected) cx.append(reenviar);
    cod.focus();
  };
  enviar.onclick = pedir; reenviar.onclick = pedir;
  ok.onclick = async () => {
    msg.style.color = 'var(--erro)';
    if (!/^\d{6}$/.test(cod.value.trim())) { msg.textContent = 'Digite os 6 números do código.'; return; }
    if (n1.value.length < 4) { msg.textContent = RESPOSTA_COD.curta; return; }
    if (n1.value !== n2.value) { msg.textContent = 'As duas senhas não são iguais.'; return; }
    ok.disabled = true;
    const { data: r, error } = await banco.rpc('valores_redefinir', { codigo: cod.value.trim(), nova: n1.value });
    ok.disabled = false;
    if (error || r !== 'ok') { msg.textContent = error ? 'Não deu certo: ' + error.message : (RESPOSTA_COD[r] || r); return; }
    liberarValores(true); fundo.remove(); alert('Senha nova salva.'); if (depois) depois();
  };
}

// E-mail de recuperação: ver para onde vai e trocar (precisa da senha atual).
async function emailRecuperacaoValores() {
  const { data: mail } = await banco.rpc('valores_email');
  const [fundo, cx] = caixaNaTela('g-senha');
  cx.append(gEl('div', 'cad', '📧'), gEl('b', null, 'E-mail de recuperação'),
    gEl('p', 'pequeno', mail ? 'Hoje o código vai para ' + mail + '.' : 'Ainda não tem e-mail cadastrado. Cadastre para poder recuperar a senha.'));
  const a = campoSenha('Senha dos valores (atual)');
  const em = gEl('input'); em.type = 'email'; em.placeholder = 'E-mail novo'; em.autocomplete = 'email';
  const msg = gEl('p', 'pequeno'); msg.style.color = 'var(--erro)';
  const bts = gEl('div', 'botoes');
  const nao = gEl('button', 'cinza', 'Cancelar'); nao.type = 'button'; nao.onclick = () => fundo.remove();
  const ok = gEl('button', null, 'Salvar e-mail'); ok.type = 'button';
  bts.append(nao, ok); cx.append(a, em, bts, msg);
  ok.onclick = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())) { msg.textContent = 'Digite um e-mail válido.'; return; }
    const { data: r } = await banco.rpc('valores_definir', { atual: a.value, nova: a.value, email: em.value.trim() });
    if (r === 'senha_errada') { msg.textContent = 'A senha atual está errada.'; return; }
    if (r !== 'ok') { msg.textContent = 'Não deu certo (' + r + ').'; return; }
    fundo.remove(); alert('E-mail de recuperação salvo.'); abrirAbaGestor(GA.aba);
  };
}

// Tela de "valores ocultos" (aba Contas > A receber).
function gTelaTrancada(onde) {
  const t = gEl('div', 'g-tranca');
  t.append(gEl('div', 'cad', '🔒'), gEl('b', null, 'Valores a receber ocultos'),
    gEl('p', null, 'Quanto a cooperativa recebe das empresas só aparece com a senha dos valores.'));
  const b = gEl('button', null, 'Digitar a senha'); b.type = 'button';
  b.onclick = () => pedirSenhaValores(() => abrirAbaGestor(GA.aba));
  t.append(b); onde.append(t);
}
// Links "Esconder de novo · Trocar senha" (quando já está liberado).
function gLinksSenha(onde) {
  const d = gEl('div', 'g-links');
  const esc = gEl('a', null, '🔒 Esconder de novo'); esc.onclick = () => { liberarValores(false); abrirAbaGestor(GA.aba); };
  const tro = gEl('a', null, 'Trocar senha'); tro.onclick = trocarSenhaValores;
  const mail = gEl('a', null, 'E-mail de recuperação'); mail.onclick = emailRecuperacaoValores;
  d.append(esc, tro, mail); onde.append(d);
  // Sem e-mail de recuperação: aviso laranja para cadastrar.
  banco.rpc('valores_email').then(({ data, error }) => {
    if (error || data) return;
    const av = gEl('div', 'g-alerta'); av.style.marginTop = '8px';
    av.innerHTML = '<div class="ic">📧</div><div><b>Cadastre o e-mail de recuperação</b><small>Para receber um código se esquecer a senha dos valores.</small></div><span class="ir">Cadastrar ›</span>';
    av.onclick = emailRecuperacaoValores; d.after(av);
  });
}

// =====================================================================
// 2) DIA DE PAGAMENTO + ANTECIPAÇÃO
// =====================================================================
const RESPOSTA_ANT = {
  mes_fechado: 'Esse mês já foi pago ou fechado.', acima_do_disponivel: 'O valor é maior do que você tem disponível.',
  valor_invalido: 'Digite um valor maior que zero.', suspenso: 'Seu acesso está suspenso.', sem_permissao: 'Sem permissão.',
};
async function dadosPagamento() {
  const { data } = await banco.from('cooperativas').select('*').maybeSingle();
  return { dia: (data && data.dia_pagamento) || 10, taxa: data && data.taxa_antecipacao != null ? Number(data.taxa_antecipacao) : 2.5 };
}

// ---------- GESTOR: aba Contas > A pagar ----------
// Mostra o dia do pagamento (com "Alterar"), os pedidos de antecipação e o saldo do dia do pagamento.
// Devolve { nome do motorista: valor já antecipado no mês } para a lista por motorista.
async function gBlocoPagar(corpo, mes, totalPagar) {
  const lugar = gEl('div'); corpo.append(lugar);
  const P = await dadosPagamento();
  const [ped, doMes] = await Promise.all([
    banco.from('antecipacoes').select('*, perfis(nome)').eq('status', 'pedida').order('pedida_em'),
    banco.from('antecipacoes').select('*, perfis(nome)').eq('mes', primeiroDoMes(mes)).neq('status', 'recusada'),
  ]);
  // Dia do pagamento
  const pg = gEl('div', 'g-pgto');
  const tx = gEl('div', 'tx');
  tx.append(gEl('b', null, 'Pagamento aos motoristas: todo dia ' + P.dia),
    gEl('small', null, 'Ganhos de ' + nomeMes(mes) + ' são pagos em ' + dataLonga(diaDoPagamento(mes, P.dia)) + ' · antecipação: taxa de ' + String(P.taxa).replace('.', ',') + '%'));
  const alt = gEl('button', 'g-bt2', 'Alterar'); alt.type = 'button';
  alt.onclick = () => {
    const sel = gEl('select'); for (let d = 1; d <= 28; d++) sel.append(new Option('Dia ' + d, d)); sel.value = P.dia;
    const salvar = gEl('button', null, 'Salvar'); salvar.type = 'button';
    salvar.onclick = async () => {
      const { data: r, error } = await banco.rpc('definir_dia_pagamento', { dia: Number(sel.value) });
      if (error || r !== 'ok') { alert('Não deu certo: ' + (error ? error.message : r)); return; }
      abrirAbaGestor('contas');
    };
    alt.replaceWith(sel); pg.append(salvar);
  };
  pg.append(gEl('div', 'ic dia', String(P.dia)), tx, alt); lugar.append(pg);

  // Pedidos de antecipação (de qualquer mês) esperando o gestor.
  const pedidos = ped.data || [];
  if (pedidos.length) {
    gSecao(lugar, 'Pedidos de antecipação (' + pedidos.length + ')');
    for (const a of pedidos) {
      const c = gEl('div', 'g-ant');
      c.append(gEl('b', null, a.perfis ? a.perfis.nome : 'Motorista'));
      const linha = (rot, val, forte) => { const l = gEl('div', 'linha' + (forte ? ' forte' : '')); l.append(gEl('span', null, rot), gEl('b', null, val)); c.append(l); };
      linha('Pediu dos ganhos de ' + nomeMes(a.mes.slice(0, 7)), gv(a.valor));
      linha('Taxa ' + String(a.taxa_pct).replace('.', ',') + '% (fica com a cooperativa)', '− ' + gv(a.taxa));
      linha('Pagar agora', gv(a.liquido), true);
      c.append(gEl('small', 'pequeno', 'Pedido em ' + new Date(a.pedida_em).toLocaleString('pt-BR', { timeZone: 'America/Bahia', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })));
      const bts = gEl('div', 'bts');
      const pagou = gEl('button', null, '✔ Já paguei'); pagou.type = 'button';
      const recusa = gEl('button', 'g-bt2', 'Recusar'); recusa.type = 'button';
      const resolver = async (status) => {
        const { error } = await banco.from('antecipacoes').update({ status, resolvida_em: new Date().toISOString() }).eq('id', a.id);
        if (error) { alert('Não deu certo: ' + error.message); return; }
        if (status === 'paga') {
          await banco.from('avisos').insert({ cooperativa_id: perfil.cooperativa_id, motorista_id: a.motorista_id,
            texto: '💸 Sua antecipação foi paga: ' + reais(a.liquido) + ' (pedido de ' + reais(a.valor) + ' menos a taxa de ' + reais(a.taxa) + ').' });
        } else {
          await banco.from('avisos').insert({ cooperativa_id: perfil.cooperativa_id, motorista_id: a.motorista_id,
            texto: 'Seu pedido de antecipação de ' + reais(a.valor) + ' não foi aprovado. O valor continua para o pagamento do dia ' + P.dia + '.' });
        }
        abrirAbaGestor('contas');
      };
      pagou.onclick = () => { if (confirm('Confirma que pagou ' + reais(a.liquido) + ' para ' + (a.perfis ? a.perfis.nome : 'o motorista') + '?')) resolver('paga'); };
      recusa.onclick = () => { if (confirm('Recusar este pedido de antecipação?')) resolver('recusada'); };
      bts.append(pagou, recusa); c.append(bts); lugar.append(c);
    }
  }

  // Saldo do mês: total ganho − antecipações pagas = o que falta pagar no dia do pagamento.
  const pagas = (doMes.data || []).filter((a) => a.status === 'paga');
  const soma = (l, k) => l.reduce((t, x) => t + Number(x[k] || 0), 0);
  const porNome = {};
  for (const a of pagas) { const n = a.perfis ? a.perfis.nome : '?'; porNome[n] = (porNome[n] || 0) + Number(a.valor); }
  if (pagas.length) {
    const s = gEl('div', 'g-saldo');
    const l = (rot, val, cl) => { const d = gEl('div', cl || ''); d.append(gEl('span', null, rot), gEl('b', null, val)); s.append(d); };
    l('Ganhos dos motoristas em ' + nomeMes(mes), gv(totalPagar));
    l('Já antecipado (' + pagas.length + ')', '− ' + gv(soma(pagas, 'valor')));
    l('Taxas de antecipação (ficam com a cooperativa)', gv(soma(pagas, 'taxa')));
    l('Falta pagar no dia ' + dataLonga(diaDoPagamento(mes, P.dia)), gv(totalPagar - soma(pagas, 'valor')), 'tot');
    lugar.append(s);
  }
  return porNome;
}

// ---------- MOTORISTA: aba Ganhos ----------
// No topo: quando é o próximo pagamento, quanto vai receber, e o botão de pedir antecipação.
if (typeof telaGanhos === 'function') {
  const telaGanhosAntiga = telaGanhos;
  telaGanhos = async function (app) {
    const espera = telaGanhosAntiga(app);       // desenha o título na hora; o resto vem depois
    const lugar = gEl('div');
    const tit = app.querySelector('.subtitulo'); if (tit) tit.after(lugar); else app.prepend(lugar);
    blocoPagamentoMot(lugar);
    return espera;
  };
}

async function blocoPagamentoMot(lugar) {
  const P = await dadosPagamento();
  const hoje = hojeISO(); const mesHoje = hoje.slice(0, 7); const diaHoje = Number(hoje.slice(8));
  // Meses que ainda não foram pagos: o atual, e o anterior se o dia do pagamento ainda não chegou.
  const meses = diaHoje < P.dia ? [mesAnterior(mesHoje), mesHoje] : [mesHoje];
  const ini = primeiroDoMes(meses[0]); const fim = primeiroDoMes(mesSeguinte(mesHoje));
  let vs = [], avs = [];
  try { [vs, avs] = await Promise.all([minhasViagens(ini, fim), minhasAvulsas(ini, fim)]); } catch (e) { return; }
  const { data: ants } = await banco.from('antecipacoes').select('*').eq('motorista_id', eu).order('pedida_em', { ascending: false }).limit(12);
  const conta = {};
  for (const m of meses) conta[m] = { ganho: 0, antecipado: 0, pago: 0 };
  for (const v of vs) { const m = diaBahia(v.saida_prevista).slice(0, 7); if (v.status === 5 && !v.avulsa_id && conta[m]) conta[m].ganho += Number(v.valor_motorista || 0); }
  for (const a of avs) { const m = a.data.slice(0, 7); if (a.status === 'feita' && conta[m]) conta[m].ganho += Number(a.valor_motorista || 0) - (a.passageiro_pagou ? Math.min(Number(a.valor_passageiro || 0), Number(a.valor_motorista || 0)) : 0); }
  for (const a of ants || []) {
    const m = a.mes.slice(0, 7); if (!conta[m] || a.status === 'recusada') continue;
    conta[m].antecipado += Number(a.valor); if (a.status === 'paga') conta[m].pago += Number(a.valor);
  }
  const proximo = meses[0];          // o próximo pagamento é o do mês mais antigo ainda não pago
  const c = gEl('div', 'm-pgto');
  c.append(gEl('small', null, 'Próximo pagamento · ' + dataLonga(diaDoPagamento(proximo, P.dia))),
    gEl('b', null, valor(conta[proximo].ganho - conta[proximo].pago)),
    gEl('div', 'lin', 'Ganhos de ' + nomeMes(proximo) + (conta[proximo].pago ? ' (já tirando ' + valor(conta[proximo].pago) + ' antecipado)' : '') +
      '. Pagamento todo dia ' + P.dia + '.'));
  const disp = (m) => Math.max(0, Math.round((conta[m].ganho - conta[m].antecipado) * 100) / 100);
  const totalDisp = meses.reduce((t, m) => t + disp(m), 0);
  const b = gEl('button', null, '⚡ Pedir antecipação · taxa ' + String(P.taxa).replace('.', ',') + '%'); b.type = 'button';
  b.disabled = !totalDisp;
  if (!totalDisp) b.textContent = 'Antecipação: nada disponível agora';
  c.append(b); lugar.append(c);
  const form = gEl('div'); lugar.append(form);
  b.onclick = () => formAntecipacao(form, meses.filter((m) => disp(m) > 0), disp, P);

  const lista = (ants || []).slice(0, 4);
  if (lista.length) {
    secao(lugar, 'Minhas antecipações');
    const ST = { pedida: '⏳ esperando o gestor', paga: '✅ paga', recusada: '✖ recusada' };
    for (const a of lista) {
      const l = gEl('div', 'm-ant');
      const esq = gEl('div'); esq.append(gEl('b', null, valor(a.liquido)), gEl('div', null, 'de ' + valor(a.valor) + ' · ' + nomeMes(a.mes.slice(0, 7))));
      l.append(esq, gEl('span', null, ST[a.status] || a.status)); lugar.append(l);
    }
  }
}

function formAntecipacao(lugar, meses, disp, P) {
  lugar.innerHTML = '';
  const f = gEl('div', 'm-ant-form');
  f.append(gEl('b', null, 'Pedir antecipação'));
  const lm = gEl('label', null, 'Dos ganhos de'); const sel = gEl('select');
  for (const m of meses) sel.append(new Option(nomeMes(m) + ' · disponível ' + reais(disp(m)), m));
  const lv = gEl('label', null, 'Quanto você quer antecipar? (R$)'); const inp = gEl('input'); inp.type = 'number'; inp.step = '0.01'; inp.min = '1';
  const conta = gEl('div', 'conta');
  const msg = gEl('p', 'pequeno'); msg.style.color = 'var(--erro)';
  const atualizar = () => {
    const v = Number(String(inp.value).replace(',', '.')) || 0; const taxa = Math.round(v * P.taxa) / 100;
    conta.innerHTML = '';
    [['Valor pedido', reais(v)], ['Taxa de ' + String(P.taxa).replace('.', ',') + '%', '− ' + reais(taxa)], ['Você recebe', reais(v - taxa)]].forEach(([r, x], i) => {
      const d = gEl('div', i === 2 ? 'tot' : ''); d.append(gEl('span', null, r), gEl('span', null, x)); conta.append(d);
    });
  };
  sel.onchange = () => { inp.value = disp(sel.value).toFixed(2); atualizar(); };
  inp.oninput = atualizar;
  const bts = gEl('div', 'botoes');
  const nao = gEl('button', 'cinza', 'Cancelar'); nao.type = 'button'; nao.onclick = () => { lugar.innerHTML = ''; };
  const ok = gEl('button', null, 'Confirmar pedido'); ok.type = 'button';
  ok.onclick = async () => {
    const v = Number(String(inp.value).replace(',', '.'));
    if (!(v > 0)) { msg.textContent = 'Digite o valor.'; return; }
    if (v > disp(sel.value) + 0.001) { msg.textContent = 'O máximo é ' + reais(disp(sel.value)) + '.'; return; }
    ok.disabled = true; msg.textContent = 'Enviando...';
    const { data: r, error } = await banco.rpc('pedir_antecipacao', { mes: primeiroDoMes(sel.value), valor: v });
    ok.disabled = false;
    if (error || r !== 'ok') { msg.textContent = error ? 'Não deu certo: ' + error.message : (RESPOSTA_ANT[r] || r); return; }
    abrirAba('ganhos');
  };
  bts.append(nao, ok);
  f.append(lm, sel, lv, inp, conta, gEl('p', 'pequeno', 'O pedido vai para o gestor. Quando ele pagar, aparece "paga" aqui e o valor sai do pagamento do dia ' + P.dia + '.'), bts, msg);
  lugar.append(f);
  sel.onchange();
}

// =====================================================================
// 3) SUSPENDER MOTORISTA
// =====================================================================
const suspensoNoDia = (m, dia) => !!(m && m.suspenso_ate && m.suspenso_ate >= (dia || hojeISO()));

// MOTORISTA: se estiver suspenso, não entra no app; vê até quando e o motivo.
if (typeof iniciarAppMotorista === 'function') {
  const iniciarAppMotoristaAntigo = iniciarAppMotorista;
  iniciarAppMotorista = async function () {
    const { data } = await banco.from('perfis').select('*').eq('id', eu).maybeSingle();
    if (suspensoNoDia(data)) { telaSuspenso(data); return; }
    return iniciarAppMotoristaAntigo();
  };
}
function telaSuspenso(d) {
  const p = $('painel');
  ['blocoStatus', 'blocoCarro', 'blocoFoto', 'blocoMinhasViagens'].forEach((x) => { if ($(x)) $(x).hidden = true; });
  if (p.querySelector('.topo')) p.querySelector('.topo').hidden = true;
  const t = gEl('div', 'espera');
  t.append(gEl('div', 'icone', '🚫'), gEl('h1', null, 'Acesso suspenso'),
    gEl('p', 'sub', 'Você está suspenso até ' + dataLonga(d.suspenso_ate) + '. No dia seguinte o app volta a funcionar sozinho.'));
  if (d.suspenso_motivo) t.append(gEl('p', 'g-susp', 'Motivo: ' + d.suspenso_motivo));
  t.append(gEl('p', 'pequeno', 'Dúvidas? Fale com o gestor da cooperativa.'));
  p.prepend(t);
}

// GESTOR: formulário de suspensão (aberto pela ficha do motorista).
function formSuspenderMG(m, lugar) {
  lugar.innerHTML = '';
  const f = gEl('div', 'g-form');
  f.append(gEl('b', null, '🚫 Suspender ' + m.nome.split(' ')[0]));
  f.append(gEl('div', 'dica2', 'Enquanto estiver suspenso ele não usa o app e não recebe viagens. Depois da data volta sozinho.'));
  f.append(gEl('label', null, 'Por quanto tempo?'));
  const chips = gEl('div', 'chips'); f.append(chips);
  const lAte = gEl('label', null, 'Suspenso até (último dia da suspensão)'); const ate = gEl('input'); ate.type = 'date'; ate.min = hojeISO();
  [[1, '1 dia'], [3, '3 dias'], [7, '7 dias'], [15, '15 dias'], [30, '30 dias']].forEach(([n, t]) => {
    const b = gEl('button', null, t); b.type = 'button';
    b.onclick = () => { ate.value = somaDiasISO(hojeISO(), n - 1); chips.querySelectorAll('button').forEach((x) => x.classList.toggle('ativo', x === b)); };
    chips.append(b);
  });
  ate.oninput = () => chips.querySelectorAll('button').forEach((x) => x.classList.remove('ativo'));
  const lMot = gEl('label', null, 'Motivo (o motorista vê)'); const motivo = gEl('textarea'); motivo.rows = 2; motivo.placeholder = 'Ex.: faltou à viagem sem avisar';
  const tirar = gEl('label', 'marcar'); const cb = gEl('input'); cb.type = 'checkbox'; cb.checked = true;
  tirar.append(cb, 'Tirar ele das viagens já marcadas até essa data');
  const msg = gEl('p', 'pequeno');
  const bts = gEl('div', 'botoes');
  const nao = gEl('button', 'cinza', 'Cancelar'); nao.type = 'button'; nao.onclick = () => { lugar.innerHTML = ''; };
  const ok = gEl('button', 'perigo', 'Suspender'); ok.type = 'button';
  ok.onclick = async () => {
    if (!ate.value) { msg.textContent = 'Escolha até quando.'; return; }
    if (ate.value < hojeISO()) { msg.textContent = 'A data já passou.'; return; }
    ok.disabled = true; msg.textContent = 'Salvando...';
    const { error } = await banco.from('perfis').update({ suspenso_ate: ate.value, suspenso_motivo: motivo.value.trim() || null }).eq('id', m.id);
    if (error) { ok.disabled = false; msg.textContent = 'Não deu certo: ' + error.message; return; }
    let tiradas = 0;
    if (cb.checked) {
      const fim = somaDiasISO(ate.value, 1) + 'T00:00:00-03:00';
      const r1 = await banco.from('viagens').update({ motorista_id: null, carro_id: null }).eq('motorista_id', m.id).lte('status', 1)
        .gte('saida_prevista', new Date().toISOString()).lt('saida_prevista', fim).select('id');
      const r2 = await banco.from('avulsas').update({ motorista_id: null }).eq('motorista_id', m.id).in('status', ['pedida', 'confirmada'])
        .gte('data', hojeISO()).lte('data', ate.value).select('id');
      tiradas = ((r1.data || []).length) + ((r2.data || []).length);
    }
    alert(m.nome.split(' ')[0] + ' está suspenso até ' + dataLonga(ate.value) + '.' +
      (tiradas ? '\n' + tiradas + ' viagem(ns) ficaram sem motorista: escolha outro na aba Viagens.' : ''));
    await carregarMotoristasG();
    const novo = MG.dados.find((x) => x.id === m.id); if (novo) abrirFichaMG(novo);
  };
  bts.append(nao, ok);
  f.append(lAte, ate, lMot, motivo, tirar, bts, msg);
  lugar.append(f);
  f.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
async function tirarSuspensaoMG(m) {
  if (!confirm('Tirar a suspensão de ' + m.nome + '? Ele volta a usar o app agora.')) return;
  const { error } = await banco.from('perfis').update({ suspenso_ate: null, suspenso_motivo: null }).eq('id', m.id);
  if (error) { alert('Não deu certo: ' + error.message); return; }
  await carregarMotoristasG();
  const novo = MG.dados.find((x) => x.id === m.id); if (novo) abrirFichaMG(novo);
}

// =====================================================================
// 4) VIAGEM EXTRA (fora dos roteiros)
// =====================================================================
async function gAbrirViagemExtra() {
  const app = $('gApp');
  app.innerHTML = ''; app.append(gCabecalho());
  ['blocoViagens', 'blocoContas', 'blocoMotoristasG', 'blocoCadastros'].forEach((x) => { if ($(x)) $(x).hidden = true; });
  const v = gEl('button', 'g-voltar'); v.type = 'button'; v.innerHTML = ICONES.voltar + '<span>Viagens</span>';
  v.onclick = () => abrirAbaGestor('viagens');
  app.append(v);
  gSecao(app, 'Nova viagem extra');
  app.append(gEl('p', 'pequeno', 'Para uma viagem que não está nos roteiros (troca de turno, hora extra, reforço). Se ela vai se repetir, cadastre um roteiro em Cadastros.'));
  const f = gEl('div', 'g-form'); app.append(f);
  window.scrollTo(0, 0);
  const [emps, rots, pass, mots, carros] = await Promise.all([
    banco.from('empresas').select('id, nome').order('nome'),
    banco.from('roteiros').select('*').order('apanha'),
    banco.from('passageiros').select('id, nome, empresa_id, roteiro_id, ativo').order('nome'),
    banco.from('perfis').select('*').eq('papel', 'motorista').order('nome'),
    banco.from('carros').select('id, motorista_id'),
  ]);
  const campo = (rot, el, onde) => { const l = gEl('label', null, rot); (onde || f).append(l, el); return el; };
  const novo = (tag, tipo) => { const e = gEl(tag); if (tipo) e.type = tipo; return e; };
  const emp = campo('Empresa *', novo('select')); emp.append(new Option('Escolha...', ''));
  for (const e of emps.data || []) emp.append(new Option(e.nome, e.id));
  const mod = campo('Usar um roteiro como modelo (opcional)', novo('select'));
  const dois = gEl('div', 'dois'); f.append(dois);
  const c1 = gEl('div'), c2 = gEl('div'); dois.append(c1, c2);
  const dia = campo('Data *', novo('input', 'date'), c1); dia.value = ($('vDia') && $('vDia').value) || hojeISO();
  const hr = campo('Horário *', novo('input', 'time'), c2);
  const sent = campo('Sentido', novo('select'));
  sent.append(new Option('Ida (casa → empresa)', 'ida'), new Option('Volta (empresa → casa)', 'volta'));
  const cid = campo('Cidade / bairro dos passageiros *', novo('input')); cid.placeholder = 'Ex.: Candeias';
  const lp = gEl('label', null, 'Passageiros'); const pl = gEl('div', 'pas-lista'); f.append(lp, pl);
  const mot = campo('Motorista', novo('select'));
  mot.append(new Option('(escolher depois)', ''));
  const hojeDia = () => dia.value || hojeISO();
  const encherMot = () => {
    const atual = mot.value; mot.length = 1;
    for (const m of (mots.data || []).filter((x) => !x.situacao || x.situacao === 'ativo')) {
      const o = new Option(m.nome + (suspensoNoDia(m, hojeDia()) ? ' (🚫 suspenso até ' + dataLonga(m.suspenso_ate) + ')' : ''), m.id);
      o.disabled = suspensoNoDia(m, hojeDia()); mot.append(o);
    }
    mot.value = atual; if (mot.selectedOptions[0] && mot.selectedOptions[0].disabled) mot.value = '';
  };
  encherMot(); dia.onchange = encherMot;
  const dois2 = gEl('div', 'dois'); f.append(dois2);
  const c3 = gEl('div'), c4 = gEl('div'); dois2.append(c3, c4);
  const vr = campo('Receber da empresa (R$)', novo('input', valoresOcultos() ? 'password' : 'number'), c3); vr.step = '0.01';
  const vm = campo('Pagar ao motorista (R$)', novo('input', 'number'), c4); vm.step = '0.01';
  if (valoresOcultos()) f.append(gEl('div', 'dica2', '🔒 O valor a receber fica escondido (senha dos valores). Você pode digitar, mas não vê.'));
  const msg = gEl('p', 'pequeno'); msg.style.color = 'var(--erro)';
  const bts = gEl('div', 'botoes');
  const nao = gEl('button', 'cinza', 'Cancelar'); nao.type = 'button'; nao.onclick = () => abrirAbaGestor('viagens');
  const ok = gEl('button', null, 'Criar viagem'); ok.type = 'button';
  bts.append(nao, ok); f.append(bts, msg);

  const desenharPassageiros = (marcados) => {
    pl.innerHTML = '';
    const lista = (pass.data || []).filter((p) => p.empresa_id === emp.value && p.ativo !== false);
    if (!emp.value) { pl.append(gEl('div', 'dica2', 'Escolha a empresa primeiro.')); return; }
    if (!lista.length) { pl.append(gEl('div', 'dica2', 'Nenhum passageiro cadastrado nesta empresa.')); return; }
    for (const p of lista) {
      const l = gEl('label'); const cb = novo('input', 'checkbox'); cb.value = p.id; cb.checked = !!(marcados && marcados.has(p.id));
      l.append(cb, p.nome); pl.append(l);
    }
  };
  const encherModelos = () => {
    mod.length = 0; mod.append(new Option('(nenhum)', ''));
    for (const r of (rots.data || []).filter((x) => x.empresa_id === emp.value)) mod.append(new Option(r.destino + ' · ' + (r.apanha || '').slice(0, 5) + (r.retorno ? ' / ' + r.retorno.slice(0, 5) : ''), r.id));
  };
  emp.onchange = () => { encherModelos(); desenharPassageiros(); };
  const aplicarModelo = () => {
    const r = (rots.data || []).find((x) => x.id === mod.value); if (!r) return;
    cid.value = r.destino || '';
    const h = sent.value === 'volta' ? r.retorno : r.apanha; if (h) hr.value = h.slice(0, 5);
    if (r.valor != null) vr.value = r.valor; if (r.valor_motorista != null) vm.value = r.valor_motorista;
    if (r.motorista_id) { mot.value = r.motorista_id; if (mot.selectedOptions[0] && mot.selectedOptions[0].disabled) mot.value = ''; }
    desenharPassageiros(new Set((pass.data || []).filter((p) => p.roteiro_id === r.id).map((p) => p.id)));
  };
  mod.onchange = aplicarModelo;
  sent.onchange = () => { if (mod.value) { const r = (rots.data || []).find((x) => x.id === mod.value); const h = r && (sent.value === 'volta' ? r.retorno : r.apanha); if (h) hr.value = h.slice(0, 5); } };
  encherModelos(); desenharPassageiros();

  ok.onclick = async () => {
    if (!emp.value || !dia.value || !hr.value || !cid.value.trim()) { msg.textContent = 'Preencha empresa, data, horário e cidade.'; return; }
    const nomeEmp = emp.selectedOptions[0].text; const cidade = cid.value.trim();
    const num = (x) => (String(x.value).trim() === '' ? null : Number(String(x.value).replace(',', '.')));
    const carro = (carros.data || []).find((c) => c.motorista_id === mot.value);
    ok.disabled = true; msg.textContent = 'Criando...';
    const { data: nova, error } = await banco.from('viagens').insert({
      cooperativa_id: perfil.cooperativa_id, empresa_id: emp.value, saida_prevista: dia.value + 'T' + hr.value + ':00-03:00',
      sentido: sent.value, descricao: sent.value === 'ida' ? cidade + ' x ' + nomeEmp : nomeEmp + ' x ' + cidade,
      valor: num(vr), valor_motorista: num(vm), motorista_id: mot.value || null, carro_id: carro ? carro.id : null,
    }).select('id').single();
    if (error) { ok.disabled = false; msg.textContent = 'Não deu certo: ' + error.message; return; }
    const ids = [...pl.querySelectorAll('input:checked')].map((x) => ({ viagem_id: nova.id, passageiro_id: x.value }));
    if (ids.length) await banco.from('viagem_passageiros').insert(ids);
    if (mot.value) await banco.from('avisos').insert({ cooperativa_id: perfil.cooperativa_id, motorista_id: mot.value,
      texto: '🚐 Viagem extra para você: ' + dataLonga(dia.value) + ' às ' + hr.value + ' · ' + (sent.value === 'ida' ? cidade + ' → ' + nomeEmp : nomeEmp + ' → ' + cidade) +
        (vm.value ? '. Valor para você: ' + reais(num(vm)) : '') + '.' });
    $('vDia').value = dia.value;
    abrirAbaGestor('viagens');
  };
}
