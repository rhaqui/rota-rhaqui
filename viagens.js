// ROTA RHAQUI · VIAGENS DO DIA (modo aula)
// Parte 1: o GESTOR gera as viagens do dia a partir dos roteiros e escolhe o motorista.
// Parte 2: o MOTORISTA vê as viagens dele, marca presença, colhe a assinatura do voucher,
//          inicia e finaliza a viagem.
// Usa "banco", "$", "eu" e "perfil", que vêm do index.html.

// ---------- AJUDANTES ----------
const hojeISO = () => new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10); // data de hoje na Bahia
const horaDe = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Bahia' });
const reais = (v) => (v == null ? '—' : 'R$ ' + Number(v).toFixed(2).replace('.', ','));
const STATUS_VIAGEM = { 0: '⏳ Agendada', 1: '⏳ Agendada', 2: '🚐 Em andamento', 3: '🚐 Em andamento', 4: '🚐 Em andamento', 5: '✅ Finalizada' };
// Começo e fim de um dia no horário da Bahia (UTC-3), para buscar no banco.
const faixaDoDia = (dia) => [dia + 'T00:00:00-03:00', dia + 'T23:59:59-03:00'];

// Cria um bloco (cartão) novo no painel, antes de outro elemento.
function novoBloco(id, titulo, antesDe) {
  let b = $(id);
  if (b) return b;
  b = document.createElement('div'); b.className = 'bloco'; b.id = id;
  const h = document.createElement('h2'); h.textContent = titulo; b.append(h);
  antesDe.parentNode.insertBefore(b, antesDe);
  return b;
}

// Estilos destas telas.
(function () {
  const css = document.createElement('style');
  css.textContent =
    '.viagem{border-top:1px solid var(--linha);padding:10px 0}' +
    '.viagem .cab{display:flex;justify-content:space-between;gap:8px;align-items:baseline}' +
    '.viagem .cab strong{font-size:15px}' +
    '.viagem select{padding:8px;font-size:14px;margin-top:6px}' +
    '.mini{width:auto!important;margin:6px 6px 0 0!important;padding:7px 12px!important;font-size:12px!important;text-transform:none!important;letter-spacing:0!important}' +
    '.mini.claro{background:#fff;color:var(--teal);border:1.5px solid var(--teal)}' +
    '.mini.perigo{background:#fff;color:var(--erro);border:1px solid var(--erro)}' +
    '.pass{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:8px;margin-top:6px;background:var(--creme);border-radius:10px}' +
    '.pass .nome{flex:1 1 100%;font-weight:600}' +
    '.pass .mini.sim{background:var(--teal);color:#fff;border:0}' +
    '.assinatura-fundo{position:fixed;inset:0;background:rgba(0,0,0,.5);display:grid;place-items:center;z-index:9;padding:16px}' +
    '.assinatura-caixa{background:#fff;border-radius:16px;padding:16px;width:100%;max-width:440px}' +
    '.assinatura-caixa canvas{width:100%;height:200px;border:1.5px dashed var(--linha);border-radius:12px;touch-action:none;background:#fff}';
  document.head.append(css);
})();

// =====================================================================
// PARTE 1 · GESTOR
// =====================================================================
async function iniciarViagensGestor() {
  const bloco = novoBloco('blocoViagens', 'Viagens do dia', $('blocoCadastros'));
  if (!bloco.querySelector('#vDia')) {
    const topo = document.createElement('div');
    topo.innerHTML = '<div class="barra"><input id="vDia" type="date" aria-label="Dia">' +
      '<button type="button" id="vGerar">Gerar viagens pelos roteiros</button></div>' +
      '<p class="pequeno" id="vMsg"></p><div id="vLista"></div>';
    bloco.append(topo);
    $('vDia').value = hojeISO();
    $('vDia').onchange = listarViagensDoDia;
    // Chama a função do banco que cria as viagens (ida e volta) de todos os roteiros do dia.
    $('vGerar').onclick = async () => {
      $('vMsg').textContent = 'Gerando...';
      const { data, error } = await banco.rpc('gerar_viagens', { dia: $('vDia').value });
      $('vMsg').textContent = error ? 'Não deu certo: ' + error.message
        : (data ? data + ' viagem(ns) criada(s).' : 'Nenhuma viagem nova (já estavam criadas ou não há roteiro nesse dia).');
      listarViagensDoDia();
    };
  }
  listarViagensDoDia();
}

async function listarViagensDoDia() {
  const lista = $('vLista'); lista.textContent = 'Carregando...';
  const [ini, fim] = faixaDoDia($('vDia').value);
  const { data: viagens, error } = await banco.from('viagens')
    .select('*, perfis(nome), viagem_passageiros(presente, assinado_em, passageiros(nome))')
    .gte('saida_prevista', ini).lte('saida_prevista', fim).order('saida_prevista');
  if (error) { lista.textContent = 'Não deu certo: ' + error.message; return; }
  // Motoristas e carros (para escolher quem faz cada viagem).
  const { data: mots } = await banco.from('perfis').select('id, nome, status').eq('papel', 'motorista').order('nome');
  const { data: carros } = await banco.from('carros').select('id, motorista_id');
  lista.innerHTML = '';
  if (!viagens.length) { lista.innerHTML = '<p class="pequeno">Nenhuma viagem nesse dia. Toque em "Gerar viagens do dia".</p>'; return; }

  // Uma TABELA: cada linha é uma viagem. Motorista se escolhe na própria linha.
  let totalReceber = 0, totalPagar = 0;
  const ICONE = { disponivel: '🟢', descansando: '😴', manutencao: '🔧', em_rota: '🚐' };
  const colunas = ['Hora', 'Itinerário', 'Sentido', 'Passageiros', 'Motorista', 'Receber', 'Pagar', 'Status', ''];
  desenharTabela(lista, colunas, viagens, (v, i) => {
    if (i === 0) { totalReceber += Number(v.valor || 0); totalPagar += Number(v.valor_motorista || 0); return horaDe(v.saida_prevista); }
    if (i === 1) return v.descricao || '';
    if (i === 2) return v.sentido;
    if (i === 3) return (v.viagem_passageiros || []).map((p) => (p.passageiros ? p.passageiros.nome : '') +
      (p.presente === false ? ' (faltou)' : p.assinado_em ? ' ✔' : '')).join(', ') || v.passageiros_texto || '—';
    if (i === 4) {
      // Escolher o motorista: ao trocar, grava o motorista e o carro dele.
      const sel = document.createElement('select');
      sel.append(new Option(v.motorista_nome || 'Escolher...', ''));
      for (const m of mots || []) sel.append(new Option((ICONE[m.status] || '') + ' ' + m.nome, m.id));
      sel.value = v.motorista_id || '';
      sel.onchange = async () => {
        const carro = (carros || []).find((c) => c.motorista_id === sel.value);
        const { error: e } = await banco.from('viagens').update({ motorista_id: sel.value || null, carro_id: carro ? carro.id : null }).eq('id', v.id);
        $('vMsg').textContent = e ? 'Não deu certo: ' + e.message : 'Motorista salvo.';
      };
      return sel;
    }
    if (i === 5) return reais(v.valor);
    if (i === 6) return reais(v.valor_motorista);
    if (i === 7) return STATUS_VIAGEM[v.status] || '';
    // Cancelar = apagar a viagem (só se ainda não começou). Fica pequeno, no fim da linha.
    if (v.status !== 0) return '';
    const ap = document.createElement('a'); ap.href = '#'; ap.textContent = 'cancelar'; ap.style.color = 'var(--erro)'; ap.style.fontSize = '12px';
    ap.onclick = async (ev) => {
      ev.preventDefault();
      if (!confirm('Cancelar esta viagem? Ela some da lista e da prestação de contas.')) return;
      await banco.from('viagens').delete().eq('id', v.id);
      listarViagensDoDia();
    };
    return ap;
  });
  const t = document.createElement('p'); t.className = 'pequeno'; t.style.fontWeight = '700';
  t.textContent = viagens.length + ' viagens · Receber ' + reais(totalReceber) + ' · Pagar motoristas ' + reais(totalPagar);
  lista.append(t);
}

// =====================================================================
// PARTE 2 · MOTORISTA
// =====================================================================
async function iniciarMinhasViagens() {
  const bloco = novoBloco('blocoMinhasViagens', 'Minhas viagens de hoje', $('blocoCarro'));
  if (!$('mvLista')) {
    const l = document.createElement('div'); l.id = 'mvLista'; bloco.append(l);
    const m = document.createElement('p'); m.className = 'pequeno'; m.id = 'mvMsg'; bloco.append(m);
  }
  listarMinhasViagens();
}

// Pega a posição do celular (GPS). Se a pessoa não deixar, segue sem posição.
function posicao() {
  return new Promise((ok) => {
    if (!navigator.geolocation) return ok(null);
    navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude }), () => ok(null), { timeout: 6000 });
  });
}

// Muda o status da viagem, grava o evento (hora e lugar) e o status do motorista.
async function mudarViagem(v, novoStatus, statusMotorista) {
  // Localização só ao iniciar e ao finalizar a viagem.
  const marco = Number(v.status || 0) <= 1 || novoStatus === 5;
  const pos = marco ? await posicao() : null;
  await banco.from('viagens').update({ status: novoStatus }).eq('id', v.id);
  await banco.from('viagem_eventos').insert({ viagem_id: v.id, status: novoStatus, lat: pos && pos.lat, lng: pos && pos.lng });
  await banco.from('perfis').update({ status: statusMotorista, status_desde: new Date().toISOString() }).eq('id', eu);
  if (pos) await banco.from('posicoes').upsert({ motorista_id: eu, lat: pos.lat, lng: pos.lng, atualizado_em: new Date().toISOString() });
  perfil.status = statusMotorista;
  if (typeof mostrarStatus === 'function') mostrarStatus();
  listarMinhasViagens();
}

async function listarMinhasViagens() {
  const lista = $('mvLista'); lista.textContent = 'Carregando...';
  const [ini, fim] = faixaDoDia(hojeISO());
  const { data: viagens, error } = await banco.from('viagens')
    .select('*, viagem_passageiros(passageiro_id, presente, assinado_em, passageiros(nome, endereco, telefone))')
    .eq('motorista_id', eu).gte('saida_prevista', ini).lte('saida_prevista', fim).order('saida_prevista');
  if (error) { lista.textContent = 'Não deu certo: ' + error.message; return; }
  lista.innerHTML = '';
  if (!viagens.length) { lista.innerHTML = '<p class="pequeno">Nenhuma viagem para você hoje.</p>'; return; }

  for (const v of viagens) {
    const d = document.createElement('div'); d.className = 'viagem';
    d.innerHTML = '<div class="cab"><strong></strong><span class="pequeno"></span></div>';
    d.querySelector('strong').textContent = horaDe(v.saida_prevista) + ' · ' + (v.descricao || '') + ' (' + v.sentido + ')';
    d.querySelector('span').textContent = STATUS_VIAGEM[v.status] || '';

    // Botão principal: Iniciar (se agendada) ou Finalizar (se em andamento).
    if (v.status < 2) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mini'; b.textContent = '▶ Iniciar viagem';
      b.onclick = () => mudarViagem(v, 2, 'em_rota'); d.append(b);
    } else if (v.status < 5) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mini'; b.textContent = '🏁 Finalizar viagem';
      b.onclick = () => mudarViagem(v, 5, 'disponivel'); d.append(b);
    }

    // Passageiros: Embarcou / Faltou / Assinar voucher.
    for (const p of v.viagem_passageiros || []) {
      const ps = p.passageiros || {};
      const linha = document.createElement('div'); linha.className = 'pass';
      const nome = document.createElement('div'); nome.className = 'nome';
      nome.textContent = (ps.nome || 'Passageiro') + (ps.endereco ? ' · ' + ps.endereco : '');
      linha.append(nome);
      const marcar = async (campos) => {
        await banco.from('viagem_passageiros').update(campos).eq('viagem_id', v.id).eq('passageiro_id', p.passageiro_id);
        listarMinhasViagens();
      };
      const emb = document.createElement('button'); emb.type = 'button'; emb.textContent = 'Embarcou';
      emb.className = 'mini ' + (p.presente === true ? 'sim' : 'claro');
      emb.onclick = () => marcar({ presente: true, embarcou_em: new Date().toISOString() });
      const fal = document.createElement('button'); fal.type = 'button'; fal.textContent = 'Faltou';
      fal.className = 'mini ' + (p.presente === false ? 'perigo' : 'claro');
      fal.onclick = () => marcar({ presente: false });
      const ass = document.createElement('button'); ass.type = 'button';
      ass.textContent = p.assinado_em ? '✔ Voucher assinado' : '✍ Assinar voucher';
      ass.className = 'mini ' + (p.assinado_em ? 'sim' : 'claro');
      ass.onclick = () => colherAssinatura(ps.nome || 'Passageiro', async (imagem) =>
        marcar({ assinatura: imagem, assinado_em: new Date().toISOString(), presente: true }));
      linha.append(emb, fal, ass);
      if (ps.telefone) { const tel = document.createElement('a'); tel.href = 'tel:' + ps.telefone; tel.textContent = '📞'; tel.className = 'mini'; linha.append(tel); }
      d.append(linha);
    }
    if (!(v.viagem_passageiros || []).length) {
      const s = document.createElement('div'); s.className = 'pequeno'; s.textContent = 'Sem passageiros cadastrados nesta viagem.'; d.append(s);
    }
    lista.append(d);
  }
}

// VOUCHER: abre uma caixa para o passageiro assinar com o dedo.
// O desenho vira uma imagem pequena (PNG) que fica guardada na viagem.
function colherAssinatura(nome, aoSalvar) {
  const fundo = document.createElement('div'); fundo.className = 'assinatura-fundo';
  fundo.innerHTML = '<div class="assinatura-caixa"><strong></strong><p class="pequeno">Assine com o dedo dentro do quadro.</p>' +
    '<canvas></canvas><div style="display:flex;gap:8px"><button type="button" class="mini claro" data-a="limpar">Limpar</button>' +
    '<button type="button" class="mini claro" data-a="fechar">Cancelar</button><button type="button" class="mini" data-a="salvar">Salvar assinatura</button></div></div>';
  fundo.querySelector('strong').textContent = 'Voucher de ' + nome + ' · ' + new Date().toLocaleDateString('pt-BR');
  document.body.append(fundo);
  const tela = fundo.querySelector('canvas');
  tela.width = tela.offsetWidth; tela.height = 200;
  const ctx = tela.getContext('2d'); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.strokeStyle = '#1d2b27';
  let desenhando = false, rabiscou = false;
  const ponto = (e) => { const r = tela.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  tela.onpointerdown = (e) => { desenhando = true; rabiscou = true; ctx.beginPath(); ctx.moveTo(...ponto(e)); tela.setPointerCapture(e.pointerId); };
  tela.onpointermove = (e) => { if (desenhando) { ctx.lineTo(...ponto(e)); ctx.stroke(); } };
  tela.onpointerup = () => { desenhando = false; };
  fundo.onclick = async (e) => {
    const a = e.target.dataset.a;
    if (a === 'limpar') { ctx.clearRect(0, 0, tela.width, tela.height); rabiscou = false; }
    if (a === 'fechar') fundo.remove();
    if (a === 'salvar') {
      if (!rabiscou) { alert('Falta a assinatura.'); return; }
      fundo.remove();
      await aoSalvar(tela.toDataURL('image/png'));
    }
  };
}
