// Rota RHAqui · CONFIRMAR VIAGENS (motorista) · 06/12/2026
// O motorista confirma cada viagem: "✔ Fiz" ou "✖ Não fiz" (com o motivo).
//  - 1 hora depois do horário previsto, a viagem que não foi finalizada vira PENDENTE:
//    aparece no Início (cartão vermelho), a aba Início ganha uma bolinha e o celular avisa (se o motorista ativou).
//  - Ao tocar em "Iniciar viagem", se houver viagem anterior pendente, ele confirma antes de começar.
// Carrega DEPOIS de motorista.js. Usa: banco, eu, $, horaDe, diaBahia, hojeISO, telaInicio, avancarViagem, mostrarCartoes.

const CONF = { pend: [], avisadas: new Set(JSON.parse(localStorage.getItem('rotaAvisadas') || '[]')), timer: null };
const MOTIVOS = ['Passageiro não compareceu', 'Empresa cancelou', 'Outro motorista fez', 'Carro com problema', 'Outro motivo'];
const UMA_HORA = 3600000;

// Busca as viagens pendentes. "antesDe" (opcional): só as que eram antes deste horário (usado no Iniciar).
async function viagensPendentes(antesDe) {
  const agora = Date.now();
  const limite = antesDe ? new Date(antesDe).toISOString() : new Date(agora - UMA_HORA).toISOString();
  const desde = new Date(agora - 31 * 24 * UMA_HORA).toISOString();
  const [r1, r2] = await Promise.all([
    banco.from('viagens').select('id, saida_prevista, descricao, sentido, status, empresas(nome)')
      .eq('motorista_id', eu).lt('status', 5).is('confirmacao', null).is('avulsa_id', null)
      .gte('saida_prevista', desde).lt('saida_prevista', limite).order('saida_prevista'),
    banco.from('avulsas').select('id, data, hora, origem, destino, status, empresas(nome)')
      .eq('motorista_id', eu).in('status', ['pedida', 'confirmada']).is('confirmacao', null)
      .gte('data', desde.slice(0, 10)).order('data'),
  ]);
  const fixas = (r1.data || [])
    // Viagem já iniciada (em rota) só fica pendente depois de 4 horas: dá tempo de terminar.
    .filter((v) => v.status < 2 || new Date(v.saida_prevista).getTime() < agora - 4 * UMA_HORA)
    .map((v) => ({ tipo: 'fixa', id: v.id, quando: v.saida_prevista, titulo: v.descricao || 'Viagem fixa',
      sub: (v.empresas ? v.empresas.nome + ' · ' : '') + (v.sentido === 'volta' ? 'Retorno' : 'Ida') }));
  const avulsas = (r2.data || []).map((a) => ({ tipo: 'avulsa', id: a.id,
    quando: new Date(a.data + 'T' + (a.hora || '00:00') + '-03:00').toISOString(),
    titulo: 'Avulsa: ' + (a.origem || '?') + ' → ' + (a.destino || '?'), sub: a.empresas ? a.empresas.nome : '' }))
    .filter((a) => new Date(a.quando).getTime() < new Date(limite).getTime());
  return fixas.concat(avulsas).sort((a, b) => a.quando.localeCompare(b.quando));
}

// Grava a resposta do motorista.
async function responderViagem(p, fiz, motivo) {
  if (p.tipo === 'avulsa') {
    const { error } = await banco.rpc('confirmar_avulsa', { p_id: p.id, p_fiz: fiz, p_motivo: motivo || null });
    return error;
  }
  const muda = { confirmacao: fiz ? 'fiz' : 'nao_fiz', confirmada_em: new Date().toISOString(), motivo_nao_fiz: fiz ? null : motivo };
  if (fiz) muda.status = 5;                      // "Fiz" = viagem finalizada (entra nas contas)
  const { error } = await banco.from('viagens').update(muda).eq('id', p.id);
  if (!error && fiz) await banco.from('viagem_eventos').insert({ viagem_id: p.id, status: 5 });
  return error;
}

// Data curta: "06/12 às 13:30" (ou "Hoje às 13:30").
function quandoCurto(ts) {
  const d = diaBahia(ts);
  return (d === hojeISO() ? 'Hoje' : d.slice(8, 10) + '/' + d.slice(5, 7)) + ' às ' + horaDe(ts);
}

// Monta a lista de pendentes com os botões. "aoTerminar" é chamado quando não sobra nenhuma.
function listaPendentes(onde, pend, aoTerminar) {
  onde.innerHTML = '';
  const restam = () => onde.querySelectorAll('.pend-item').length;
  for (const p of pend) {
    const it = document.createElement('div'); it.className = 'pend-item';
    it.innerHTML = '<div class="q"><b></b><span></span><small></small></div><div class="bts"></div><div class="nao" hidden></div>';
    it.querySelector('.q b').textContent = quandoCurto(p.quando);
    it.querySelector('.q span').textContent = p.titulo;
    it.querySelector('.q small').textContent = p.sub;
    const bts = it.querySelector('.bts'); const nao = it.querySelector('.nao');
    const sim = document.createElement('button'); sim.type = 'button'; sim.className = 'fiz'; sim.textContent = '✔ Fiz';
    const nfiz = document.createElement('button'); nfiz.type = 'button'; nfiz.className = 'naofiz'; nfiz.textContent = '✖ Não fiz';
    bts.append(sim, nfiz);
    const feito = (texto) => {
      it.classList.add('ok'); it.innerHTML = ''; it.textContent = texto;
      setTimeout(() => { it.remove(); atualizarBolinha(); if (!restam() && aoTerminar) aoTerminar(); }, 900);
    };
    sim.onclick = async () => {
      sim.disabled = nfiz.disabled = true; sim.textContent = 'Salvando...';
      const e = await responderViagem(p, true);
      if (e) { sim.disabled = nfiz.disabled = false; sim.textContent = '✔ Fiz'; alert('Não deu certo: ' + e.message); return; }
      CONF.pend = CONF.pend.filter((x) => x.id !== p.id); feito('✔ Confirmada: ' + quandoCurto(p.quando));
    };
    nfiz.onclick = () => {
      bts.hidden = true; nao.hidden = false;
      nao.innerHTML = '<label>Por que não fez?</label><select></select><input placeholder="Explique (opcional)"><div class="bts"></div>';
      const sel = nao.querySelector('select'); MOTIVOS.forEach((m) => sel.append(new Option(m, m)));
      const env = document.createElement('button'); env.type = 'button'; env.className = 'naofiz'; env.textContent = 'Enviar';
      const vol = document.createElement('button'); vol.type = 'button'; vol.className = 'volta'; vol.textContent = 'Voltar';
      nao.querySelector('.bts').append(env, vol);
      vol.onclick = () => { nao.hidden = true; bts.hidden = false; };
      env.onclick = async () => {
        const extra = nao.querySelector('input').value.trim();
        const motivo = sel.value + (extra ? ': ' + extra : '');
        env.disabled = true; env.textContent = 'Salvando...';
        const e = await responderViagem(p, false, motivo);
        if (e) { env.disabled = false; env.textContent = 'Enviar'; alert('Não deu certo: ' + e.message); return; }
        CONF.pend = CONF.pend.filter((x) => x.id !== p.id); feito('Informado ao gestor: não fez ' + quandoCurto(p.quando));
      };
    };
    onde.append(it);
  }
}

// Cartão vermelho no Início.
function cartaoPendentes(lugar) {
  lugar.innerHTML = '';
  if (!CONF.pend.length) return;
  const c = document.createElement('div'); c.className = 'pend-cartao';
  c.innerHTML = '<b></b><p>Confirme se você fez cada viagem. Só as confirmadas entram no seu pagamento.</p><div class="itens"></div>';
  c.querySelector('b').textContent = '⚠ ' + CONF.pend.length + (CONF.pend.length > 1 ? ' viagens para confirmar' : ' viagem para confirmar');
  listaPendentes(c.querySelector('.itens'), CONF.pend, () => c.remove());
  lugar.append(c);
}

// Bolinha vermelha na aba Início com o número de pendentes.
function atualizarBolinha() {
  const b = document.querySelector('.abas-baixo button[data-aba="inicio"]'); if (!b) return;
  let s = b.querySelector('.bolinha-pend');
  if (!CONF.pend.length) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('i'); s.className = 'bolinha-pend'; b.append(s); }
  s.textContent = CONF.pend.length;
}

// Confere as pendentes e avisa no celular as que ainda não foram avisadas.
async function conferirPendentes() {
  if (typeof eu === 'undefined' || !eu || !$('appMot')) return;
  try { CONF.pend = await viagensPendentes(); } catch (e) { return; }
  atualizarBolinha();
  const novas = CONF.pend.filter((p) => !CONF.avisadas.has(p.id));
  if (novas.length && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification('Rota RHAqui · confirme sua viagem', {
        body: novas.length > 1 ? 'Você tem ' + novas.length + ' viagens para confirmar.' : 'Você fez a viagem de ' + quandoCurto(novas[0].quando) + '? Toque para confirmar.',
        icon: '/img/rhaqui_logo_verde.webp', tag: 'rota-confirmar',
      }).onclick = () => { window.focus(); abrirAba('inicio'); };
    } catch (e) { /* alguns celulares só avisam pelo app instalado */ }
  }
  novas.forEach((p) => CONF.avisadas.add(p.id));
  localStorage.setItem('rotaAvisadas', JSON.stringify([...CONF.avisadas].slice(-200)));
  const lugar = $('pendLugar'); if (lugar) cartaoPendentes(lugar);
}

// Botão "Ativar avisos no celular" (o navegador pede permissão uma vez).
function botaoAtivarAvisos(onde) {
  if (!('Notification' in window) || Notification.permission !== 'default') return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ativar-avisos';
  b.textContent = '🔔 Ativar avisos no celular';
  b.onclick = async () => { await Notification.requestPermission(); b.remove(); conferirPendentes(); };
  onde.append(b);
}

// Janela por cima da tela (usada no "Iniciar viagem").
function janelaPendentes(pend, aoTerminar) {
  const fundo = document.createElement('div'); fundo.className = 'pend-fundo';
  fundo.innerHTML = '<div class="pend-janela"><b>Antes de iniciar</b><p>Você tem viagem anterior sem confirmar. Confirme se fez ou não fez:</p><div class="itens"></div>' +
    '<button type="button" class="volta">Agora não</button></div>';
  document.body.append(fundo);
  fundo.querySelector('.volta').onclick = () => fundo.remove();
  listaPendentes(fundo.querySelector('.itens'), pend, () => { fundo.remove(); aoTerminar(); });
}

// ---------- LIGAR NAS TELAS DO MOTORISTA ----------
(function () {
  const css = document.createElement('style');
  css.textContent =
    '.pend-cartao{border:1.5px solid #d64545;background:#fff4f4;border-radius:16px;padding:14px;margin:12px 0}' +
    '.pend-cartao>b{color:#b83232;font:700 16px "Sora",sans-serif}.pend-cartao>p{margin:4px 0 10px;font-size:13px;color:var(--suave)}' +
    '.pend-item{background:#fff;border:1px solid var(--linha);border-radius:12px;padding:10px 12px;margin-top:8px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.pend-item.ok{color:var(--verde);font-weight:600;font-size:13px}' +
    '.pend-item .q{flex:1 1 170px;display:flex;flex-direction:column;font-size:13px}.pend-item .q b{font-size:15px}.pend-item .q small{color:var(--suave)}' +
    '.pend-item .bts{display:flex;gap:8px}.pend-item button{width:auto;margin:0;padding:9px 14px;font-size:13px;border-radius:999px}' +
    '.pend-item .fiz{background:var(--teal,#0f766e);color:#fff;border:0}.pend-item .naofiz{background:#fff;color:#b83232;border:1.5px solid #d64545}' +
    '.pend-item .volta{background:#fff;color:var(--suave);border:1px solid var(--linha)}' +
    '.pend-item .nao{flex:1 1 100%;display:flex;flex-direction:column;gap:6px;font-size:13px}' +
    '.pend-item .nao select,.pend-item .nao input{padding:9px 10px;border:1px solid var(--linha);border-radius:10px;font:inherit}' +
    '.bolinha-pend{position:absolute;top:4px;margin-left:16px;background:#d64545;color:#fff;font:700 10px sans-serif;border-radius:999px;padding:2px 6px;font-style:normal}' +
    '.abas-baixo button{position:relative}' +
    '.ativar-avisos{width:100%;margin:8px 0;background:#fff;color:var(--verde);border:1px dashed var(--teal,#0f766e);border-radius:12px;padding:10px;font-size:13px}' +
    '.vcard.naofeita{opacity:.7}.vcard.naofeita .faixa{background:#d64545}' +
    '.pend-fundo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:grid;place-items:center;padding:16px}' +
    '.pend-janela{background:#fff;border-radius:18px;padding:16px;max-width:420px;width:100%;max-height:85vh;overflow:auto}' +
    '.pend-janela>b{font:700 17px "Sora",sans-serif}.pend-janela>p{font-size:13px;color:var(--suave);margin:4px 0}' +
    '.pend-janela>.volta{width:100%;margin-top:12px;background:#fff;color:var(--suave);border:1px solid var(--linha)}';
  document.head.append(css);

  // Início: cartão das pendentes logo abaixo do nome do motorista.
  const inicioOriginal = telaInicio;
  telaInicio = async function (app) {
    const espera = inicioOriginal(app);
    const lugar = document.createElement('div'); lugar.id = 'pendLugar';
    const nome = app.querySelector('.nome-mot'); if (nome) nome.after(lugar); else app.append(lugar);
    botaoAtivarAvisos(lugar.parentNode.insertBefore(document.createElement('div'), lugar.nextSibling));
    cartaoPendentes(lugar);
    conferirPendentes();
    return espera;
  };

  // Iniciar viagem: antes, confirmar as viagens anteriores pendentes.
  const avancarOriginal = avancarViagem;
  avancarViagem = async function (v, novoStatus, statusMotorista, botao) {
    if (novoStatus === 2) {
      const texto = botao.textContent; botao.disabled = true; botao.textContent = 'Conferindo...';
      let pend = [];
      try { pend = (await viagensPendentes(v.saida_prevista)).filter((p) => p.id !== v.id); } catch (e) { /* segue */ }
      botao.disabled = false; botao.textContent = texto;
      if (pend.length) { janelaPendentes(pend, () => avancarOriginal(v, novoStatus, statusMotorista, botao)); return; }
    }
    return avancarOriginal(v, novoStatus, statusMotorista, botao);
  };

  // Cartões da agenda: viagem que o motorista disse que NÃO fez aparece marcada.
  const cartoesOriginal = mostrarCartoes;
  mostrarCartoes = function (lista, viagens, textoVazio) {
    cartoesOriginal(lista, viagens, textoVazio);
    const cs = lista.querySelectorAll('.vcard');
    viagens.forEach((v, i) => {
      if (v.confirmacao === 'nao_fiz' && cs[i]) { cs[i].classList.add('naofeita'); cs[i].querySelector('.meio b').textContent = 'Fixo · não feita'; }
    });
  };

  // A cada 5 minutos (com o app aberto) confere de novo.
  CONF.timer = setInterval(conferirPendentes, 5 * 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirPendentes(); });
})();
