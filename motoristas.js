// ROTA RHAQUI · ABA "MOTORISTAS" DO GESTOR (modo aula)
// 1) APROVAR: motoristas novos (pendentes) aparecem no topo, com foto, CNH e CRLV, e os botões Aprovar / Recusar.
// 2) LISTA: todos os motoristas, com filtro por situação (ativos, pendentes, inativos, recusados)
//    e por status de agora (disponível, em rota...), cidade e bairro.
// 3) DESEMPENHO: no mês escolhido, viagens feitas, avulsas, vouchers assinados e quanto cada um tem a receber.
// Usa "banco", "$", "linkDaFoto" (index.html), "novoBloco", "reais" (viagens.js), "mesAtual", "faixaDoMes", "nomeDoMes" (contas.js),
// "desenharTabela", "abrirFormulario", "STATUS_MOT", "vencimento", "dataBR" (cadastros.js).

const SITUACAO = { ativo: '✅ Ativo', pendente: '⏳ Pendente', inativo: '⏸️ Inativo', recusado: '⛔ Recusado' };
let MG = { situacao: 'ativo', status: '', mes: null, dados: [] };

async function iniciarMotoristasGestor() {
  const bloco = novoBloco('blocoMotoristasG', 'Motoristas', $('blocoCadastros'));
  if (!$('mgLista')) {
    MG.mes = mesAtual();
    const css = document.createElement('style');
    css.textContent =
      '.pendente{display:flex;flex-wrap:wrap;gap:12px;align-items:center;border:1.5px solid #E58A1F;background:#fff8ef;border-radius:14px;padding:12px;margin-bottom:10px}' +
      '.pendente .quem{flex:1 1 200px;min-width:0}.pendente .docs{display:flex;gap:8px}' +
      '.pendente .doc{width:84px;text-align:center;font-size:11px;color:var(--suave)}' +
      '.pendente .doc img,.pendente .doc .falta{width:84px;height:60px;border-radius:8px;object-fit:cover;display:grid;place-items:center;border:1px dashed var(--linha);background:#fff}' +
      '.pendente .acoes{display:flex;gap:8px}.pendente .acoes button{width:auto;margin:0;padding:10px 16px;font-size:13px}' +
      '.mg-foto{width:36px;height:36px;border-radius:50%;object-fit:cover;background:var(--menta);display:grid;place-items:center;font-weight:700;color:var(--verde);font-size:12px}' +
      'table.grade img.mg-foto{width:36px;height:36px;border-radius:50%}' +
      '.mg-resumo{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:8px 0 12px}' +
      '.mg-resumo div{background:var(--creme);border-radius:12px;padding:10px 12px;font-size:12px;color:var(--suave)}' +
      '.mg-resumo b{display:block;font:700 20px "Sora",sans-serif;color:var(--verde)}' +
      '.mg-ficha{background:var(--creme);border-radius:14px;padding:14px;margin-bottom:12px}' +
      '.mg-ficha .cab{display:flex;gap:12px;align-items:center}.mg-ficha .cab .mg-foto{width:64px;height:64px;font-size:18px}' +
      '.mg-ficha .botoes{display:flex;flex-wrap:wrap;gap:8px}.mg-ficha .botoes button{width:auto;margin-top:10px;padding:9px 16px;font-size:13px}' +
      '.mg-ficha .cinza{background:#fff;color:var(--suave);border:1px solid var(--linha)}' +
      '.mg-ficha .perigo{background:#fff;color:var(--erro);border:1px solid var(--erro)}' +
      '.mg-docs{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}.mg-docs a{font-size:12px;color:var(--teal);text-align:center}' +
      '.mg-convite{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:var(--menta);border-radius:14px;padding:12px 14px;margin-bottom:12px}' +
      '.mg-convite>div:first-child{flex:1 1 200px}.mg-convite .bts{display:flex;gap:8px;flex-wrap:wrap}' +
      '.mg-convite button{width:auto;margin:0;padding:10px 16px;font-size:13px}' +
      '.mg-convite .cinza{background:#fff;color:var(--verde);border:1px solid var(--linha)}' +
      '.mg-entrada{background:#fff;border:1.5px solid var(--menta)}' +
      '.mg-mes-grade{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:8px}' +
      '.mg-mes-grade .q{background:#fff;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;border-left:4px solid var(--linha)}' +
      '.mg-mes-grade .q span{font-size:12px;color:var(--suave)}.mg-mes-grade .q b{font:700 22px "Sora",sans-serif;color:var(--verde)}.mg-mes-grade .q small{font-size:12px;color:var(--suave)}' +
      '.mg-mes-grade .ok{border-left-color:#0f766e}.mg-mes-grade .pend{border-left-color:#E58A1F}.mg-mes-grade .nao{border-left-color:#d64545}.mg-mes-grade .fut{border-left-color:#9aa5a2}' +
      '.mg-pend-lista{background:#fff8ef;border-radius:10px;padding:8px 10px;margin-bottom:8px}' +
      '.mg-docs img{width:120px;height:84px;object-fit:cover;border-radius:10px;display:block;margin-bottom:4px}' +
      '.mg-rev{position:fixed;inset:0;z-index:60;background:#fff;overflow:auto;padding:16px 16px 90px}' +
      '.mg-rev .mg-foto,.mg-rev .doc-g img.mg-foto{width:64px;height:64px;flex:none;font-size:18px;border-radius:50%;object-fit:cover;margin:0}.mg-rev .tt{display:flex;align-items:center;gap:10px;margin-bottom:10px}.mg-rev .tt button{width:auto;margin:0;padding:8px 14px;font-size:13px}' +
      '.mg-rev .doc-g{background:var(--creme);border-radius:14px;padding:12px;margin-bottom:12px}' +
      '.mg-rev .doc-g img{width:100%;max-height:70vh;object-fit:contain;border-radius:10px;background:#fff;display:block;margin-top:8px}' +
      '.mg-rev .doc-g .falta{padding:24px;text-align:center;border:1px dashed var(--erro);border-radius:10px;color:var(--erro);margin-top:8px;background:#fff}' +
      '.mg-rev .rodape{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid var(--linha);padding:10px 16px;display:flex;gap:8px}' +
      '.mg-rev .rodape button{margin:0}.mg-rev .rodape button:disabled{opacity:.45}' +
      '.mg-zoom{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px}' +
      '.mg-zoom img{max-width:100%;max-height:85vh;object-fit:contain}.mg-zoom button{width:auto;margin-top:12px}';
    document.head.append(css);
    const topo = document.createElement('div');
    topo.innerHTML =
      '<div id="mgConvite" class="mg-convite"><div><strong>📲 Convidar motorista novo</strong>' +
      '<div class="pequeno">Mande o link. Ele cria a conta e aparece aqui para você aprovar.</div></div>' +
      '<div class="bts"><button type="button" id="mgZap">Enviar pelo WhatsApp</button>' +
      '<button type="button" id="mgCopiar" class="cinza">Copiar link</button></div></div>' +
      '<div class="mg-convite mg-entrada"><div><strong>🔗 Link de entrada no app</strong>' +
      '<div class="pequeno">Para quem já tem conta: abre o app direto na tela de entrar (CPF e senha).</div></div>' +
      '<div class="bts"><button type="button" id="mgEntZap">Enviar pelo WhatsApp</button>' +
      '<button type="button" id="mgEntCopiar" class="cinza">Copiar link</button></div></div>' +
      '<div id="mgPend"></div>' +
      '<div class="barra">' +
      '<select id="mgSituacao" aria-label="Situação"><option value="">Todas as situações</option></select>' +
      '<select id="mgStatus" aria-label="Status agora"><option value="">Qualquer status agora</option></select>' +
      '<input id="mgMes" type="month" aria-label="Mês do desempenho">' +
      '<input id="mgBusca" type="search" placeholder="Buscar nome, cidade, bairro..."></div>' +
      '<div id="mgFicha"></div><div id="mgResumo" class="mg-resumo"></div><div id="mgLista"></div>';
    bloco.append(topo);
    for (const [v, t] of Object.entries(SITUACAO)) $('mgSituacao').append(new Option(t.slice(t.indexOf(' ') + 1) + 's', v));
    for (const [v, t] of Object.entries(STATUS_MOT)) $('mgStatus').append(new Option(t, v));
    $('mgSituacao').value = MG.situacao; $('mgMes').value = MG.mes;
    $('mgSituacao').onchange = () => { MG.situacao = $('mgSituacao').value; desenharListaMG(); };
    $('mgStatus').onchange = () => { MG.status = $('mgStatus').value; desenharListaMG(); };
    $('mgBusca').oninput = desenharListaMG;
    $('mgZap').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(textoConviteMG()), '_blank');
    $('mgCopiar').onclick = async () => {
      try { await navigator.clipboard.writeText(linkConviteMG()); } catch (e) { prompt('Copie o link:', linkConviteMG()); return; }
      $('mgCopiar').textContent = 'Link copiado ✓'; setTimeout(() => { $('mgCopiar').textContent = 'Copiar link'; }, 2500);
    };
    // Link de entrada (13/12): o endereço do app, sem o cadastro.
    const linkEntrada = location.origin + location.pathname;
    $('mgEntZap').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(
      'Olá! Este é o link do app Rota RHAqui da nossa cooperativa:\n' + linkEntrada + '\n\nEntre com o seu CPF e a sua senha.'), '_blank');
    $('mgEntCopiar').onclick = async () => {
      try { await navigator.clipboard.writeText(linkEntrada); } catch (e) { prompt('Copie o link:', linkEntrada); return; }
      $('mgEntCopiar').textContent = 'Link copiado ✓'; setTimeout(() => { $('mgEntCopiar').textContent = 'Copiar link'; }, 2500);
    };
    $('mgMes').onchange = () => { MG.mes = $('mgMes').value || mesAtual(); carregarMotoristasG(); };
  }
  bloco.hidden = true;
  await carregarMotoristasG();
}

// Link de convite: abre o app já no "Criar conta", com a cooperativa do gestor escolhida.
function linkConviteMG() {
  return location.origin + location.pathname + '?novo=1' + (typeof COOP !== 'undefined' && COOP ? '&coop=' + COOP : '');
}
function textoConviteMG() {
  return 'Olá! Você foi convidado para dirigir com a nossa cooperativa no app Rota RHAqui.\n\n' +
    '1) Abra o link: ' + linkConviteMG() + '\n' +
    '2) Preencha seus dados e escolha sua foto, a CNH e o CRLV (pode ser print).\n' +
    '3) Toque em "Conferir dados e enviar".\n\n' +
    'Assim que o gestor aprovar, seu acesso é liberado.';
}

// Foto redonda pequena (ou iniciais). Devolve o elemento na hora e troca pela foto quando o link chega.
function fotoMG(m, classe) {
  const d = document.createElement('div'); d.className = classe || 'mg-foto';
  d.textContent = m.nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  if (m.foto) linkDaFoto(m.foto).then((link) => {
    if (!link) return;
    const im = document.createElement('img'); im.className = d.className; im.src = link; im.alt = m.nome; d.replaceWith(im);
  });
  return d;
}

// Mostra uma foto em tela cheia, dentro do próprio app (fundo escuro + botão Fechar).
function zoomMG(link, rotulo) {
  const z = document.createElement('div'); z.className = 'mg-zoom';
  const im = document.createElement('img'); im.src = link; im.alt = rotulo;
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Fechar';
  z.append(im, b); z.onclick = () => z.remove(); document.body.append(z);
}

// A CNH vale? Precisa ter foto E validade de hoje em diante.
function cnhOkMG(m) {
  const hoje = new Date().toISOString().slice(0, 10);
  if (!m.cnh_foto) return [false, 'Falta a foto da CNH'];
  if (!m.cnh_vence) return [false, 'Falta a validade da CNH'];
  if (m.cnh_vence < hoje) return [false, 'CNH vencida em ' + dataBR(m.cnh_vence)];
  return [true, 'CNH válida até ' + dataBR(m.cnh_vence)];
}

// TELA DE AVALIAÇÃO: todos os documentos grandes, um embaixo do outro, e Aprovar / Recusar no rodapé.
// Só deixa aprovar com CNH válida (o banco também confere).
function avaliarMG(m) {
  const t = document.createElement('div'); t.className = 'mg-rev';
  const topo = document.createElement('div'); topo.className = 'tt';
  const voltar = document.createElement('button'); voltar.type = 'button'; voltar.className = 'botao2'; voltar.textContent = '‹ Voltar';
  voltar.onclick = () => t.remove();
  const h = document.createElement('strong'); h.style.fontSize = '17px'; h.textContent = 'Avaliar cadastro';
  topo.append(voltar, h); t.append(topo);

  const cab = document.createElement('div'); cab.className = 'doc-g'; cab.style.display = 'flex'; cab.style.gap = '12px'; cab.style.alignItems = 'center';
  const info = document.createElement('div');
  info.innerHTML = '<strong style="font-size:16px"></strong><div class="pequeno"></div><div class="pequeno"></div>';
  info.querySelector('strong').textContent = m.nome;
  info.querySelectorAll('.pequeno')[0].textContent = '📞 ' + (m.telefone || 'sem telefone');
  info.querySelectorAll('.pequeno')[1].textContent = '📍 ' + ([m.bairro, m.cidade].filter(Boolean).join(', ') || 'cidade e bairro não informados');
  cab.append(fotoMG(m), info); t.append(cab);

  const [ok, txtCnh] = cnhOkMG(m);
  const docs = [
    [m.foto, '1. Foto do motorista', 'Confira se é a mesma pessoa da CNH.'],
    [m.cnh_foto, '2. CNH (carteira de motorista) · obrigatória', (ok ? '✅ ' : '🔴 ') + txtCnh + '. Confira nome, foto e validade.'],
    [m.crlv, '3. CRLV (documento do carro)', m.carro ? m.carro.modelo + ' · ' + m.carro.placa : 'Carro ainda não ligado a ele.'],
  ];
  for (const [cam, tit, obs] of docs) {
    const d = document.createElement('div'); d.className = 'doc-g';
    d.innerHTML = '<strong></strong><div class="pequeno"></div>';
    d.querySelector('strong').textContent = tit; d.querySelector('.pequeno').textContent = obs;
    if (!cam) { const f = document.createElement('div'); f.className = 'falta'; f.textContent = 'Não enviado'; d.append(f); }
    else {
      const im = document.createElement('img'); im.alt = tit; d.append(im);
      linkDaFoto(cam).then((link) => { if (link) { im.src = link; im.onclick = () => zoomMG(link, tit); } });
    }
    t.append(d);
  }

  const rod = document.createElement('div'); rod.className = 'rodape';
  const sim = document.createElement('button'); sim.type = 'button'; sim.textContent = ok ? 'Aprovar' : 'Aprovar (falta CNH válida)'; sim.disabled = !ok;
  const nao = document.createElement('button'); nao.type = 'button'; nao.className = 'botao2'; nao.textContent = 'Recusar';
  sim.onclick = async () => { await mudarSituacaoMG(m, 'ativo'); t.remove(); };
  nao.onclick = async () => {
    if (!confirm('Recusar ' + m.nome + '?\n\nO cadastro dele será APAGADO (fotos e documentos também). Ele poderá se cadastrar de novo com o mesmo CPF.')) return;
    await recusarMG(m); t.remove();
  };
  rod.append(sim, nao); t.append(rod);
  document.body.append(t);
}

// Miniatura de documento (CNH/CRLV). Toque abre a foto grande dentro do app.
function docMG(caminho, rotulo, grande) {
  const c = document.createElement(grande ? 'a' : 'div');
  if (!grande) c.className = 'doc';
  if (!caminho) { c.innerHTML = '<div class="falta">falta</div>'; c.append(rotulo); return c; }
  const im = document.createElement('img'); im.alt = rotulo; c.append(im, document.createTextNode(rotulo + ' ✔'));
  linkDaFoto(caminho).then((link) => {
    if (!link) return;
    im.src = link;
    im.style.cursor = 'zoom-in';
    c.onclick = (e) => { e.preventDefault(); zoomMG(link, rotulo); };
  });
  return c;
}

// Busca motoristas, carros, viagens e avulsas do mês e calcula o desempenho de cada um.
async function carregarMotoristasG() {
  $('mgLista').innerHTML = '<p class="pequeno">Carregando...</p>';
  const [ini, fim, dIni, dFim] = faixaDoMes(MG.mes);
  const [mots, carros, viagens, avulsas] = await Promise.all([
    banco.from('perfis').select('*').eq('papel', 'motorista').order('nome'),
    banco.from('carros').select('motorista_id, modelo, placa, foto_documento'),
    banco.from('viagens').select('motorista_id, status, valor_motorista, viagem_passageiros(assinado_em)').is('avulsa_id', null)
      .gte('saida_prevista', ini).lt('saida_prevista', fim),
    banco.from('avulsas').select('motorista_id, status, valor_motorista').gte('data', dIni).lt('data', dFim),
  ]);
  if (mots.error) { $('mgLista').textContent = 'Não deu certo: ' + mots.error.message; return; }
  MG.dados = (mots.data || []).map((m) => {
    const c = (carros.data || []).find((x) => x.motorista_id === m.id);
    const vs = (viagens.data || []).filter((v) => v.motorista_id === m.id);
    const feitas = vs.filter((v) => v.status === 5);
    const avs = (avulsas.data || []).filter((a) => a.motorista_id === m.id && a.status === 'feita');
    const soma = (l) => l.reduce((t, x) => t + Number(x.valor_motorista || 0), 0);
    return Object.assign({}, m, {
      carro: c, crlv: m.crlv_foto || (c && c.foto_documento),
      viagens: vs.length, feitas: feitas.length, avulsas: avs.length,
      assinadas: feitas.filter((v) => (v.viagem_passageiros || []).some((p) => p.assinado_em)).length,
      receber: soma(feitas) + soma(avs),
    });
  });
  desenharPendentesMG();
  desenharListaMG();
}

// TOPO: cartões laranja dos motoristas que esperam aprovação.
function desenharPendentesMG() {
  const area = $('mgPend'); area.innerHTML = '';
  const pend = MG.dados.filter((m) => m.situacao === 'pendente');
  $('qtdPendentes').textContent = pend.length ? ' (' + pend.length + ')' : '';
  if (!pend.length) return;
  const t = document.createElement('p'); t.innerHTML = '<strong></strong>';
  t.firstChild.textContent = '⏳ ' + pend.length + ' motorista(s) esperando sua aprovação';
  area.append(t);
  for (const m of pend) {
    const c = document.createElement('div'); c.className = 'pendente';
    const quem = document.createElement('div'); quem.className = 'quem';
    quem.innerHTML = '<strong></strong><div class="pequeno"></div><div class="pequeno"></div>';
    quem.querySelector('strong').textContent = m.nome;
    quem.querySelectorAll('.pequeno')[0].textContent = (m.telefone || 'sem telefone') + ' · ' + [m.bairro, m.cidade].filter(Boolean).join(', ');
    const falta = [!m.foto && 'foto', !m.cnh_foto && 'CNH', !m.crlv && 'CRLV'].filter(Boolean);
    const [cnhOk, cnhTxt] = cnhOkMG(m);
    quem.querySelectorAll('.pequeno')[1].textContent = (falta.length ? '⚠️ Ainda falta: ' + falta.join(', ') : 'Enviou foto, CNH e CRLV') +
      ' · ' + (cnhOk ? '✅ ' : '🔴 ') + cnhTxt;
    const docs = document.createElement('div'); docs.className = 'docs';
    docs.append(docMG(m.cnh_foto, 'CNH'), docMG(m.crlv, 'CRLV'));
    const acoes = document.createElement('div'); acoes.className = 'acoes';
    const ok = document.createElement('button'); ok.type = 'button'; ok.textContent = 'Ver documentos e aprovar';
    const nao = document.createElement('button'); nao.type = 'button'; nao.textContent = 'Recusar'; nao.className = 'botao2'; nao.style.marginTop = '0';
    ok.onclick = () => avaliarMG(m);
    nao.onclick = () => { if (confirm('Recusar ' + m.nome + '?\n\nO cadastro dele será APAGADO (fotos e documentos também). Ele poderá se cadastrar de novo com o mesmo CPF.')) recusarMG(m); };
    acoes.append(ok, nao);
    c.append(fotoMG(m), quem, docs, acoes);
    area.append(c);
  }
}

// RECUSAR: apaga a conta do motorista (função recusar_motorista no banco) para ele poder se cadastrar de novo.
async function recusarMG(m) {
  const { data, error } = await banco.rpc('recusar_motorista', { p_id: m.id });
  if (error || data !== 'ok') { alert('Não deu certo: ' + (error ? error.message : data)); return; }
  $('mgFicha').innerHTML = '';
  carregarMotoristasG();
}

async function mudarSituacaoMG(m, nova) {
  const { error } = await banco.from('perfis').update({ situacao: nova }).eq('id', m.id);
  if (error) { alert(/cnh/i.test(error.message) ? 'Não dá para aprovar: o motorista precisa enviar a CNH com validade em dia.' : 'Não deu certo: ' + error.message); return; }
  $('mgFicha').innerHTML = '';
  carregarMotoristasG();
}

// LISTA em tabela, com os filtros aplicados e o resumo do mês em cima.
function desenharListaMG() {
  const busca = ($('mgBusca').value || '').toLowerCase();
  const lista = MG.dados.filter((m) => (!MG.situacao || m.situacao === MG.situacao) && (!MG.status || m.status === MG.status) &&
    (!busca || [m.nome, m.cidade, m.bairro, m.telefone].join(' ').toLowerCase().includes(busca)));
  const tot = (k) => lista.reduce((t, m) => t + m[k], 0);
  const r = $('mgResumo'); r.innerHTML = '';
  [[lista.length, 'motorista(s) na lista'], [tot('feitas'), 'viagens feitas em ' + nomeDoMes(MG.mes)], [tot('avulsas'), 'avulsas feitas'],
   [reais(tot('receber')), 'a pagar aos motoristas']].forEach(([n, t]) => {
    const d = document.createElement('div'); d.innerHTML = '<b></b>'; d.firstChild.textContent = n; d.append(t); r.append(d);
  });
  const area = $('mgLista'); area.innerHTML = '';
  if (!lista.length) { area.innerHTML = '<p class="pequeno">Nenhum motorista com esses filtros.</p>'; return; }
  const COLS = [
    ['', (m) => fotoMG(m)],
    ['Nome', (m) => m.nome],
    ['Situação', (m) => SITUACAO[m.situacao] || m.situacao],
    ['Suspenso', (m) => (typeof suspensoNoDia === 'function' && suspensoNoDia(m) ? '🚫 até ' + dataBR(m.suspenso_ate) : '')],
    ['Agora', (m) => (m.situacao === 'ativo' ? STATUS_MOT[m.status] || '' : '')],
    ['Cidade', (m) => m.cidade || '—'],
    ['Bairro', (m) => m.bairro || '—'],
    ['Carro', (m) => (m.carro ? m.carro.modelo + ' · ' + m.carro.placa : 'sem carro')],
    ['Viagens feitas', (m) => m.feitas + (m.viagens > m.feitas ? ' de ' + m.viagens : '')],
    ['Avulsas', (m) => m.avulsas],
    ['Vouchers assinados', (m) => (m.feitas ? m.assinadas + ' de ' + m.feitas : '—')],
    ['A receber no mês', (m) => reais(m.receber)],
    ['CNH', (m) => vencimento('', m.cnh_vence).replace(': sem data', 'sem data')],
    ['Documentos', (m) => (m.cnh_foto ? 'CNH ✔' : 'CNH falta') + ' · ' + (m.crlv ? 'CRLV ✔' : 'CRLV falta')],
  ];
  desenharTabela(area, COLS.map((c) => c[0]), lista, (m, i) => COLS[i][1](m), (m) => abrirFichaMG(m));
  const p = document.createElement('p'); p.className = 'pequeno'; p.textContent = 'Clique num motorista para ver a ficha, os documentos e o desempenho dos últimos meses.';
  area.append(p);
}

// FICHA de um motorista: dados, documentos, botões e desempenho dos últimos 6 meses.
async function abrirFichaMG(m) {
  const f = $('mgFicha'); f.innerHTML = '';
  const c = document.createElement('div'); c.className = 'mg-ficha'; f.append(c);
  const cab = document.createElement('div'); cab.className = 'cab';
  const txt = document.createElement('div');
  txt.innerHTML = '<strong style="font-size:17px"></strong><div class="pequeno"></div><div class="pequeno"></div>';
  txt.querySelector('strong').textContent = m.nome;
  txt.querySelectorAll('.pequeno')[0].textContent = (SITUACAO[m.situacao] || '') + (m.situacao === 'ativo' && STATUS_MOT[m.status] ? ' · ' + STATUS_MOT[m.status] : '') +
    ' · ' + (m.telefone || 'sem telefone');
  txt.querySelectorAll('.pequeno')[1].textContent = '📍 ' + ([m.bairro, m.cidade].filter(Boolean).join(', ') || 'cidade e bairro não informados') +
    ' · ' + (m.carro ? m.carro.modelo + ' · ' + m.carro.placa : 'sem carro');
  cab.append(fotoMG(m), txt); c.append(cab);
  // Suspenso: faixa vermelha com a data e o motivo (gestao.js).
  if (typeof suspensoNoDia === 'function' && suspensoNoDia(m)) {
    const s = document.createElement('div'); s.className = 'g-susp';
    s.textContent = '🚫 Suspenso até ' + dataBR(m.suspenso_ate) + (m.suspenso_motivo ? ' · Motivo: ' + m.suspenso_motivo : '');
    c.append(s);
  }

  const docs = document.createElement('div'); docs.className = 'mg-docs';
  docs.append(docMG(m.cnh_foto, 'CNH', true), docMG(m.crlv, 'CRLV', true)); c.append(docs);

  // Resumo do mês escolhido: feitas, pendentes de confirmação, não feitas e a fazer.
  const resumo = document.createElement('div'); resumo.className = 'mg-mes'; resumo.textContent = 'Carregando...'; c.append(resumo);

  // Desempenho: últimos 6 meses (até o mês escolhido).
  const tit = document.createElement('p'); tit.innerHTML = '<strong>Desempenho dos últimos 6 meses</strong>'; c.append(tit);
  const lugarTab = document.createElement('div'); lugarTab.textContent = 'Carregando...'; c.append(lugarTab);
  const meses = [];
  let [a, mm] = MG.mes.split('-').map(Number);
  for (let i = 0; i < 6; i++) { meses.unshift(a + '-' + String(mm).padStart(2, '0')); mm--; if (!mm) { mm = 12; a--; } }
  const [ini, , dIni0] = faixaDoMes(meses[0]); const [, fim, , dFim] = faixaDoMes(MG.mes);
  const [vs, avs] = await Promise.all([
    banco.from('viagens').select('saida_prevista, status, valor_motorista, confirmacao, descricao, viagem_passageiros(assinado_em)').eq('motorista_id', m.id).is('avulsa_id', null)
      .gte('saida_prevista', ini).lt('saida_prevista', fim),
    banco.from('avulsas').select('data, hora, status, valor_motorista, confirmacao, origem, destino').eq('motorista_id', m.id).gte('data', dIni0).lt('data', dFim),
  ]);
  const mesDe = (ts) => new Date(new Date(ts).getTime() - 3 * 3600000).toISOString().slice(0, 7);
  resumoMesMG(resumo, m, (vs.data || []).filter((x) => mesDe(x.saida_prevista) === MG.mes), (avs.data || []).filter((x) => x.data.slice(0, 7) === MG.mes));
  const linhas = meses.map((mes) => {
    const v = (vs.data || []).filter((x) => mesDe(x.saida_prevista) === mes);
    const fe = v.filter((x) => x.status === 5);
    const av = (avs.data || []).filter((x) => x.data.slice(0, 7) === mes && x.status === 'feita');
    const s = (l) => l.reduce((t, x) => t + Number(x.valor_motorista || 0), 0);
    return { mes, feitas: fe.length, canceladas: v.length - fe.length, avulsas: av.length,
      assinadas: fe.filter((x) => (x.viagem_passageiros || []).some((p) => p.assinado_em)).length, total: s(fe) + s(av) };
  }).reverse();
  lugarTab.innerHTML = '';
  const COLS = [['Mês', (l) => nomeDoMes(l.mes)], ['Viagens feitas', (l) => l.feitas], ['Não finalizadas', (l) => l.canceladas],
    ['Avulsas', (l) => l.avulsas], ['Vouchers assinados', (l) => (l.feitas ? l.assinadas + ' de ' + l.feitas : '—')], ['A receber', (l) => reais(l.total)]];
  desenharTabela(lugarTab, COLS.map((x) => x[0]), linhas, (l, i) => COLS[i][1](l));

  // Botões: aprovar / inativar / reativar / editar dados / fechar.
  const botoes = document.createElement('div'); botoes.className = 'botoes';
  const botao = (texto, classe, acao) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = texto; if (classe) b.className = classe; b.onclick = acao; botoes.append(b); };
  if (m.situacao === 'pendente') botao('Aprovar', '', () => mudarSituacaoMG(m, 'ativo'));
  if (m.situacao === 'ativo') botao('Inativar', 'perigo', () => { if (confirm('Inativar ' + m.nome + '? Ele não consegue mais usar o app até você reativar.')) mudarSituacaoMG(m, 'inativo'); });
  if (m.situacao === 'inativo' || m.situacao === 'recusado') botao('Reativar', '', () => mudarSituacaoMG(m, 'ativo'));
  const lugarForm = document.createElement('div');
  if (m.situacao === 'ativo') botao('📣 Enviar aviso', '', () => formAvisoMG(m, lugarForm));
  if (m.situacao === 'ativo' && typeof formSuspenderMG === 'function') {
    if (suspensoNoDia(m)) botao('▶ Tirar suspensão', '', () => tirarSuspensaoMG(m));
    else botao('🚫 Suspender por um tempo', 'perigo', () => formSuspenderMG(m, lugarForm));
  }
  if (m.situacao === 'ativo') botao('🔁 Transferir rota', '', () => formTransferirMG(m, lugarForm));
  botao('🔑 Zerar senha (1 a 9)', 'cinza', () => zerarSenhaMG(m, lugarForm));
  botao('Editar dados', 'cinza', () => abrirFormulario('motoristas', m, lugarForm));
  botao('Fechar', 'cinza', () => { f.innerHTML = ''; });
  c.append(botoes, lugarForm);
  f.scrollIntoView({ behavior: 'smooth' });
}

// Resumo do mês na ficha: quantos roteiros fez, quantos estão pendentes (passou o horário e ele não confirmou),
// quantos ele disse que não fez e quantos ainda vão acontecer. Com os valores a pagar ao motorista.
function resumoMesMG(lugar, m, vs, avs) {
  const agora = Date.now();
  const quando = (x) => (x.saida_prevista ? new Date(x.saida_prevista).getTime() : new Date(x.data + 'T' + (x.hora || '00:00') + '-03:00').getTime());
  const feita = (x) => x.status === 5 || x.status === 'feita';
  const naoFez = (x) => x.confirmacao === 'nao_fiz' || x.status === 'cancelada';
  const todas = vs.concat(avs);
  const g = { feitas: todas.filter(feita), naofeitas: todas.filter((x) => !feita(x) && naoFez(x)),
    pend: todas.filter((x) => !feita(x) && !naoFez(x) && quando(x) < agora),
    afazer: todas.filter((x) => !feita(x) && !naoFez(x) && quando(x) >= agora) };
  const soma = (l) => l.reduce((t, x) => t + Number(x.valor_motorista || 0), 0);
  lugar.innerHTML = '';
  const t = document.createElement('p'); t.innerHTML = '<strong></strong>'; t.firstChild.textContent = 'Roteiros em ' + nomeDoMes(MG.mes); lugar.append(t);
  const grade = document.createElement('div'); grade.className = 'mg-mes-grade'; lugar.append(grade);
  [['ok', '✔ Feitos', g.feitas, 'a pagar'], ['pend', '⏳ Pendentes', g.pend, 'esperando confirmar'],
   ['nao', '✖ Não feitos', g.naofeitas, 'fora do pagamento'], ['fut', '📅 A fazer', g.afazer, 'ainda vão acontecer']].forEach(([cl, nome, l, sub]) => {
    const d = document.createElement('div'); d.className = 'q ' + cl;
    d.innerHTML = '<span></span><b></b><small></small>';
    d.querySelector('span').textContent = nome; d.querySelector('b').textContent = l.length;
    d.querySelector('small').textContent = reais(soma(l)) + ' · ' + sub;
    grade.append(d);
  });
  if (g.pend.length) {
    const p = document.createElement('div'); p.className = 'pequeno mg-pend-lista';
    p.textContent = 'Pendentes: ' + g.pend.sort((a, b) => quando(a) - quando(b)).slice(0, 8).map((x) => {
      const d = new Date(quando(x) - 3 * 3600000).toISOString();
      return d.slice(8, 10) + '/' + d.slice(5, 7) + ' ' + d.slice(11, 16) + ' ' + (x.descricao || ((x.origem || '?') + ' → ' + (x.destino || '?')));
    }).join(' · ') + (g.pend.length > 8 ? ' ...' : '');
    lugar.append(p);
  }
}

// AVISO para o motorista: o texto aparece no Início do app dele até ele tocar em "Entendi".
async function formAvisoMG(m, lugar) {
  lugar.innerHTML = '';
  const f = document.createElement('div'); f.className = 'formcad'; f.style.marginTop = '10px';
  f.innerHTML = '<strong></strong><textarea rows="6" style="width:100%;margin-top:8px;padding:10px;border:1px solid var(--linha);border-radius:12px;font:inherit"></textarea>' +
    '<div class="botoes"><button type="button">Enviar aviso</button><button type="button" class="cinza">Cancelar</button></div><div class="pequeno"></div>';
  f.querySelector('strong').textContent = 'Aviso para ' + m.nome.split(' ')[0];
  const [enviarB, cancelar] = f.querySelectorAll('button'); const msg = f.querySelector('.pequeno');
  cancelar.onclick = () => { lugar.innerHTML = ''; };
  // Lista dos avisos já mandados (e se ele já leu).
  const { data: antigos } = await banco.from('avisos').select('texto, criado_em, lido_em').eq('motorista_id', m.id).order('criado_em');
  enviarB.onclick = async () => {
    const texto = f.querySelector('textarea').value.trim();
    if (!texto) { msg.textContent = 'Escreva o aviso.'; return; }
    const { error } = await banco.from('avisos').insert({ cooperativa_id: COOP, motorista_id: m.id, texto });
    if (error) { msg.textContent = 'Não deu certo: ' + error.message; return; }
    formAvisoMG(m, lugar); 
  };
  lugar.append(f);
  for (const a of (antigos || []).slice().reverse()) {
    const d = document.createElement('div'); d.className = 'pequeno'; d.style.cssText = 'border-top:1px solid var(--linha);padding:6px 0;white-space:pre-line';
    d.textContent = dataCurta(a.criado_em) + ' · ' + (a.lido_em ? '✔ lido' : 'ainda não leu') + '\n' + a.texto;
    f.append(d);
  }
}

// ---------- ZERAR SENHA (13/12) ----------
// O motorista errou a data de nascimento e não consegue recuperar a senha: o gestor zera para 123456789.
// No próximo acesso o app pede para ele conferir a data de nascimento e criar uma senha nova.
async function zerarSenhaMG(m, lugar) {
  const primeiro = m.nome.split(' ')[0];
  if (!confirm('Zerar a senha de ' + m.nome + '?\n\nA senha dele passa a ser 123456789. Quando ele entrar, o app pede para conferir a data de nascimento e criar uma senha nova.')) return;
  const { data, error } = await banco.rpc('zerar_senha_motorista', { p_id: m.id });
  if (error || data !== 'ok') { alert('Não deu certo: ' + (error ? error.message : data)); return; }
  lugar.innerHTML = '';
  const f = document.createElement('div'); f.className = 'formcad'; f.style.marginTop = '10px';
  f.innerHTML = '<strong></strong><p class="pequeno" style="margin:6px 0 0"></p><div class="botoes"><button type="button">Avisar pelo WhatsApp</button><button type="button" class="cinza">Fechar</button></div>';
  f.querySelector('strong').textContent = '✔ Senha de ' + primeiro + ' zerada: agora é 123456789';
  f.querySelector('p').textContent = 'Avise o motorista: entrar com o CPF e a senha 123456789, conferir a data de nascimento e criar a senha nova.';
  const texto = 'Olá, ' + primeiro + '! Zerei a sua senha do app Rota RHAqui.\n\n' +
    '1) Abra o app: ' + location.origin + location.pathname + '\n' +
    '2) Entre com o seu CPF e a senha 123456789\n' +
    '3) Confira a sua data de nascimento (é ela que você usa se esquecer a senha) e crie uma senha nova.';
  const [zap, fechar] = f.querySelectorAll('button');
  const tel = (m.telefone || '').replace(/\D/g, '');
  zap.onclick = () => window.open('https://wa.me/' + (tel ? (tel.length <= 11 ? '55' : '') + tel : '') + '?text=' + encodeURIComponent(texto), '_blank');
  fechar.onclick = () => { lugar.innerHTML = ''; };
  lugar.append(f);
}

// ---------- TRANSFERIR ROTA (13/12) ----------
// Passa os roteiros fixos de um motorista (e as viagens marcadas que ainda não começaram) para outro.
// Sem data "até": transfere de vez (o roteiro muda de motorista fixo).
// Com data "até": só cobre um período (férias, folga): passa as viagens desses dias e o roteiro continua com ele.
async function formTransferirMG(m, lugar) {
  lugar.innerHTML = '<p class="pequeno">Carregando...</p>';
  const agora = new Date().toISOString();
  const [rots, outros, viagens] = await Promise.all([
    banco.from('roteiros').select('id, origem, destino, apanha, retorno, empresas(nome)').eq('motorista_id', m.id).order('apanha'),
    banco.from('perfis').select('id, nome, suspenso_ate').eq('papel', 'motorista').eq('situacao', 'ativo').neq('id', m.id).order('nome'),
    banco.from('viagens').select('id, roteiro_id, saida_prevista').eq('motorista_id', m.id).lte('status', 1).gte('saida_prevista', agora),
  ]);
  lugar.innerHTML = '';
  const f = document.createElement('div'); f.className = 'formcad'; f.style.marginTop = '10px';
  const tit = document.createElement('strong'); tit.textContent = '🔁 Transferir rota de ' + m.nome.split(' ')[0]; f.append(tit);
  const lista = rots.data || [];
  const vs = viagens.data || [];
  const semRoteiro = vs.filter((v) => !v.roteiro_id).length;
  if (!lista.length && !vs.length) {
    const p = document.createElement('p'); p.className = 'pequeno';
    p.textContent = m.nome.split(' ')[0] + ' não tem roteiro fixo nem viagens marcadas para transferir.';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cinza'; b.textContent = 'Fechar'; b.onclick = () => { lugar.innerHTML = ''; };
    f.append(p, b); lugar.append(f); return;
  }
  const hora = (h) => (h || '').slice(0, 5);
  const p1 = document.createElement('label'); p1.textContent = '1. Quais roteiros?'; f.append(p1);
  const marcas = [];
  for (const r of lista) {
    const l = document.createElement('label'); l.className = 'marcar'; l.style.marginTop = '6px';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = true; cb.value = r.id;
    const n = vs.filter((v) => v.roteiro_id === r.id).length;
    l.append(cb, (r.empresas ? r.empresas.nome : '') + ' x ' + (r.origem ? r.origem + ' → ' : '') + r.destino + ' · ' + hora(r.apanha) +
      (r.retorno ? '/' + hora(r.retorno) : '') + ' · ' + n + ' viagem(ns) marcada(s)');
    marcas.push(cb); f.append(l);
  }
  let cbExtra = null;
  if (semRoteiro) {
    const l = document.createElement('label'); l.className = 'marcar'; l.style.marginTop = '6px';
    cbExtra = document.createElement('input'); cbExtra.type = 'checkbox'; cbExtra.checked = true;
    l.append(cbExtra, 'Viagens extras (fora dos roteiros): ' + semRoteiro); f.append(l);
  }
  const p2 = document.createElement('label'); p2.textContent = '2. Para qual motorista?'; f.append(p2);
  const sel = document.createElement('select'); sel.append(new Option('Escolha...', ''));
  const hojeD = new Date().toISOString().slice(0, 10);
  for (const o of outros.data || []) sel.append(new Option(o.nome + (o.suspenso_ate && o.suspenso_ate >= hojeD ? ' (suspenso)' : ''), o.id));
  f.append(sel);
  const p3 = document.createElement('label'); p3.textContent = '3. A partir de quando?'; f.append(p3);
  const de = document.createElement('input'); de.type = 'date'; de.value = hojeD; f.append(de);
  const p4 = document.createElement('label'); p4.textContent = 'Até (opcional: só para cobrir férias ou folga)'; f.append(p4);
  const ate = document.createElement('input'); ate.type = 'date'; f.append(ate);
  if (typeof campoData === 'function') { campoData(de); campoData(ate); }
  const dica = document.createElement('p'); dica.className = 'pequeno';
  const explicar = () => {
    dica.textContent = ate.value
      ? '➜ Só as viagens desse período passam para o outro motorista. O roteiro continua sendo de ' + m.nome.split(' ')[0] + '.'
      : '➜ Transferência de vez: o roteiro passa a ser do outro motorista e as viagens futuras também.';
  };
  ate.addEventListener('change', explicar); explicar(); f.append(dica);
  const msg = document.createElement('p'); msg.className = 'pequeno';
  const bts = document.createElement('div'); bts.className = 'botoes';
  const ok = document.createElement('button'); ok.type = 'button'; ok.textContent = 'Transferir';
  const nao = document.createElement('button'); nao.type = 'button'; nao.className = 'cinza'; nao.textContent = 'Cancelar';
  nao.onclick = () => { lugar.innerHTML = ''; };
  ok.onclick = async () => {
    const ids = marcas.filter((c) => c.checked).map((c) => c.value);
    const extras = !!(cbExtra && cbExtra.checked);
    if (!ids.length && !extras) { msg.textContent = 'Marque pelo menos um roteiro.'; return; }
    if (!sel.value) { msg.textContent = 'Escolha o motorista que vai assumir.'; return; }
    if (!de.value) { msg.textContent = 'Informe a partir de quando.'; return; }
    if (ate.value && ate.value < de.value) { msg.textContent = 'A data "até" é antes da data "a partir de".'; return; }
    const novoNome = sel.selectedOptions[0].text;
    if (!confirm('Transferir para ' + novoNome + '?')) return;
    ok.disabled = true; msg.textContent = 'Transferindo...';
    try {
      const { data: c } = await banco.from('carros').select('id').eq('motorista_id', sel.value).maybeSingle();
      const inicio = new Date(de.value + 'T00:00:00-03:00').toISOString();
      const desde = inicio > agora ? inicio : agora;   // nunca mexe no que já passou
      const fimISO = ate.value ? new Date(new Date(ate.value + 'T00:00:00-03:00').getTime() + 86400000).toISOString() : null;
      let total = 0;
      const passar = async (filtro) => {
        let q = banco.from('viagens').update({ motorista_id: sel.value, carro_id: c ? c.id : null })
          .eq('motorista_id', m.id).lte('status', 1).gte('saida_prevista', desde);
        if (fimISO) q = q.lt('saida_prevista', fimISO);
        const r = await filtro(q).select('id');
        if (r.error) throw r.error;
        total += (r.data || []).length;
      };
      if (ids.length) await passar((q) => q.in('roteiro_id', ids));
      if (extras) await passar((q) => q.is('roteiro_id', null));
      // Sem "até": o roteiro muda de dono (as viagens geradas daqui para frente já nascem com o novo motorista).
      if (!ate.value && ids.length) {
        const r = await banco.from('roteiros').update({ motorista_id: sel.value }).in('id', ids);
        if (r.error) throw r.error;
      }
      alert('Pronto! ' + total + ' viagem(ns) passaram para ' + novoNome + '.' +
        (!ate.value && ids.length ? '\n' + ids.length + ' roteiro(s) agora são de ' + novoNome + '.' : '') +
        (c ? '' : '\nAtenção: ' + novoNome + ' não tem carro ligado. Escolha o carro na aba Cadastros > Carros.'));
      lugar.innerHTML = '';
      carregarMotoristasG();
    } catch (e) { ok.disabled = false; msg.textContent = 'Não deu certo: ' + e.message; }
  };
  bts.append(ok, nao);
  f.append(bts, msg);
  lugar.append(f);
  f.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
