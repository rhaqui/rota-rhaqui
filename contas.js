// ROTA RHAQUI · PRESTAÇÃO DE CONTAS (modo aula)
// A RECEBER: relatório do mês por EMPRESA (viagens finalizadas + parte da empresa nas viagens avulsas).
// A PAGAR: quanto cada MOTORISTA tem para receber no mês.
// Botão "Imprimir / salvar PDF" usa a impressão do navegador.
// Usa "banco", "$", "novoBloco", "reais" e "horaDe" (de viagens.js).

(function () {
  const css = document.createElement('style');
  css.textContent =
    '#relatorio table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px}' +
    '#relatorio th,#relatorio td{border-bottom:1px solid var(--linha);padding:5px 4px;text-align:left;vertical-align:top}' +
    '#relatorio td.num,#relatorio th.num{text-align:right;white-space:nowrap}' +
    '#relatorio .total td{font-weight:700;border-top:2px solid var(--verde)}' +
    '#relatorio h3{font-family:"Sora",sans-serif;font-size:15px;margin:14px 0 2px}' +
    '.tabela-rolar{overflow-x:auto}' +
    // Na impressão, só o relatório aparece.
    '@media print{body *{visibility:hidden}#relatorio,#relatorio *{visibility:visible}' +
    '#relatorio{position:absolute;left:0;top:0;width:100%;padding:0 8mm}.nao-imprimir{display:none!important}}';
  document.head.append(css);
})();

const mesAtual = () => new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 7);  // "2026-12"
function faixaDoMes(mes) {
  const [a, m] = mes.split('-').map(Number);
  const prox = m === 12 ? (a + 1) + '-01' : a + '-' + String(m + 1).padStart(2, '0');
  return [mes + '-01T00:00:00-03:00', prox + '-01T00:00:00-03:00', mes + '-01', prox + '-01'];
}
const nomeDoMes = (mes) => new Date(mes + '-15').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
const dataCurta = (ts) => new Date(ts).toLocaleDateString('pt-BR', { timeZone: 'America/Bahia' });

async function iniciarContas() {
  const bloco = novoBloco('blocoContas', 'Prestação de contas', $('blocoCadastros'));
  if ($('cMes')) return;
  const { data: empresas } = await banco.from('empresas').select('id, nome').order('nome');
  const topo = document.createElement('div'); topo.className = 'nao-imprimir';
  // Uma linha só: mês + qual relatório + imprimir. O relatório aparece sozinho ao escolher.
  topo.innerHTML = '<div class="barra"><input id="cMes" type="month" aria-label="Mês"><select id="cTipo" aria-label="Relatório"></select>' +
    '<button type="button" id="cImprimir">Imprimir / PDF</button></div>';
  bloco.append(topo);
  const rel = document.createElement('div'); rel.id = 'relatorio'; bloco.append(rel);
  $('cMes').value = mesAtual();
  for (const e of empresas || []) $('cTipo').append(new Option('A RECEBER · ' + e.nome, 'empresa:' + e.id));
  $('cTipo').append(new Option('A PAGAR · Motoristas', 'motoristas'));
  $('cMes').onchange = gerarRelatorio; $('cTipo').onchange = gerarRelatorio;
  gerarRelatorio();
  $('cImprimir').onclick = () => window.print();
}

async function gerarRelatorio() {
  const rel = $('relatorio'); rel.textContent = 'Gerando...';
  const mes = $('cMes').value; const tipo = $('cTipo').value;
  const [ini, fim, d1, d2] = faixaDoMes(mes);
  const { data: coop } = await banco.from('cooperativas').select('nome').single();
  rel.innerHTML = '';
  const cab = document.createElement('div');
  cab.innerHTML = '<img src="/img/rhaqui_logo_verde.webp" alt="RHAqui" style="height:22px"><h3></h3><div class="pequeno"></div>';
  rel.append(cab);

  if (tipo.startsWith('empresa:') && typeof valoresOcultos === 'function' && valoresOcultos()) {
    rel.innerHTML = '<p class="pequeno">🔒 Valores a receber ocultos. Digite a senha dos valores em Contas › A receber.</p>'; return;
  }
  if (tipo.startsWith('empresa:')) {
    // ---------- A RECEBER DA EMPRESA ----------
    const empresaId = tipo.slice(8);
    const { data: emp } = await banco.from('empresas').select('nome, cnpj').eq('id', empresaId).single();
    cab.querySelector('h3').textContent = 'Prestação de contas · ' + emp.nome;
    cab.querySelector('.pequeno').textContent = (coop ? coop.nome : '') + ' · ' + nomeDoMes(mes) + (emp.cnpj ? ' · CNPJ ' + emp.cnpj : '');

    const { data: viagens } = await banco.from('viagens')
      .select('numero, saida_prevista, descricao, sentido, valor, motorista_nome, passageiros_texto, perfis(nome), viagem_passageiros(presente, passageiros(nome))')
      .eq('empresa_id', empresaId).eq('status', 5).is('avulsa_id', null).gte('saida_prevista', ini).lt('saida_prevista', fim)
      .order('saida_prevista');
    const linhas = (viagens || []).map((v) => [
      v.numero || '', dataCurta(v.saida_prevista), horaDe(v.saida_prevista), v.descricao || '',
      ((v.viagem_passageiros || []).filter((p) => p.presente !== false).map((p) => p.passageiros && p.passageiros.nome).filter(Boolean).join(', ')) || v.passageiros_texto || '',
      v.perfis ? v.perfis.nome : (v.motorista_nome || ''), Number(v.valor || 0)]);
    const totalV = tabela(rel, 'Viagens', ['Nº', 'Data', 'Hora', 'Itinerário', 'Passageiros', 'Motorista', 'Valor'], linhas);

    const { data: avs } = await banco.from('avulsas')
      .select('data, hora, passageiro_nome, origem, destino, valor_total, pct_empresa, valor_empresa, empresa_pagou, passageiros(nome)')
      .eq('empresa_id', empresaId).eq('status', 'feita').gte('data', d1).lt('data', d2).order('data');
    let totalA = 0;
    if ((avs || []).length) {
      totalA = tabela(rel, 'Benefício Viagem Avulsa (parte da empresa)', ['Data', 'Passageiro', 'Trajeto', 'Total', '% empresa', 'Situação', 'Empresa paga'],
        avs.map((a) => [a.data.split('-').reverse().join('/'), (a.passageiros ? a.passageiros.nome : a.passageiro_nome) || '',
          (a.origem || '') + ' → ' + (a.destino || ''), reais(a.valor_total), a.pct_empresa + '%', a.empresa_pagou ? '✅ Recebido' : '⏳ Pendente', Number(a.valor_empresa || 0)]));
    }
    resumoFinal(rel, [['Viagens (' + linhas.length + ')', totalV], ['Viagens avulsas', totalA], ['TOTAL A RECEBER', totalV + totalA]]);
  } else {
    // ---------- A PAGAR AOS MOTORISTAS ----------
    cab.querySelector('h3').textContent = 'A pagar aos motoristas';
    cab.querySelector('.pequeno').textContent = (coop ? coop.nome : '') + ' · ' + nomeDoMes(mes);
    const { data: viagens } = await banco.from('viagens')
      .select('valor_motorista, motorista_nome, perfis(nome)')
      .eq('status', 5).is('avulsa_id', null).gte('saida_prevista', ini).lt('saida_prevista', fim);
    const { data: avs } = await banco.from('avulsas').select('valor_motorista, valor_passageiro, passageiro_pagou, perfis(nome)')
      .eq('status', 'feita').gte('data', d1).lt('data', d2);
    // Antecipações já pagas deste mês (saem do pagamento do dia combinado).
    const { data: ants } = await banco.from('antecipacoes').select('valor, taxa, perfis(nome)').eq('mes', d1).eq('status', 'paga');
    const antPor = {};
    for (const a of ants || []) { const n = a.perfis ? a.perfis.nome : '?'; antPor[n] = (antPor[n] || 0) + Number(a.valor); }
    // Soma por motorista.
    const por = {};
    const somar = (nome, campo, valor) => {
      por[nome] = por[nome] || { viagens: 0, semValor: 0, valorViagens: 0, avulsas: 0, valorAvulsas: 0, emMaos: 0 };
      por[nome][campo]++;
      if (valor == null) por[nome].semValor++;
      else por[nome][campo === 'viagens' ? 'valorViagens' : 'valorAvulsas'] += Number(valor);
    };
    for (const v of viagens || []) somar(v.perfis ? v.perfis.nome : (v.motorista_nome || 'Sem motorista'), 'viagens', v.valor_motorista);
    for (const a of avs || []) {
      const n = a.perfis ? a.perfis.nome : 'Sem motorista';
      somar(n, 'avulsas', a.valor_motorista);
      // Parte do passageiro que ele pagou direto ao motorista (já está com o motorista).
      if (a.passageiro_pagou) por[n].emMaos += Math.min(Number(a.valor_passageiro || 0), Number(a.valor_motorista || 0));
    }
    const linhas = Object.entries(por).sort().map(([nome, x]) => [nome, x.viagens, x.avulsas,
      x.semValor ? x.semValor + ' sem valor' : '', reais(x.valorViagens + x.valorAvulsas), x.emMaos ? '− ' + reais(x.emMaos) : '', antPor[nome] ? '− ' + reais(antPor[nome]) : '',
      Number(x.valorViagens + x.valorAvulsas - x.emMaos - (antPor[nome] || 0))]);
    const total = tabela(rel, 'Resumo por motorista', ['Motorista', 'Viagens', 'Avulsas', 'Atenção', 'Ganhou', 'Recebeu do passageiro', 'Antecipado', 'A pagar no dia'], linhas);
    if (linhas.some((l) => l[3])) {
      const p = document.createElement('p'); p.className = 'pequeno';
      p.textContent = 'Atenção: há viagens sem "valor a pagar ao motorista". Preencha o valor no roteiro (vale para as próximas viagens).';
      rel.append(p);
    }
    const totalAnt = (ants || []).reduce((t, a) => t + Number(a.valor), 0);
    const taxas = (ants || []).reduce((t, a) => t + Number(a.taxa), 0);
    const totalMaos = Object.values(por).reduce((t, x) => t + x.emMaos, 0);
    const resumo = [];
    if (totalAnt || totalMaos) resumo.push(['Ganhos dos motoristas', total + totalAnt + totalMaos]);
    if (totalMaos) resumo.push(['Já recebido dos passageiros (em mãos)', -totalMaos]);
    if (totalAnt) resumo.push(['Já antecipado', -totalAnt], ['Taxas de antecipação (cooperativa)', taxas]);
    resumo.push([totalAnt ? 'TOTAL A PAGAR NO DIA DO PAGAMENTO' : 'TOTAL A PAGAR', total]);
    resumoFinal(rel, resumo);
  }
}

// Desenha uma tabela. A última coluna é o valor (somado no rodapé). Devolve o total.
function tabela(onde, titulo, colunas, linhas) {
  const h = document.createElement('h3'); h.textContent = titulo; onde.append(h);
  if (!linhas.length) { const p = document.createElement('p'); p.className = 'pequeno'; p.textContent = 'Nada neste mês.'; onde.append(p); return 0; }
  const caixa = document.createElement('div'); caixa.className = 'tabela-rolar';
  const t = document.createElement('table'); t.className = 'grade';
  const cab = t.insertRow();
  colunas.forEach((c, i) => { const th = document.createElement('th'); th.textContent = c; if (i === colunas.length - 1) th.className = 'num'; cab.append(th); });
  let total = 0;
  for (const l of linhas) {
    const r = t.insertRow();
    l.forEach((v, i) => {
      const td = r.insertCell();
      if (i === l.length - 1) { td.className = 'num'; td.textContent = reais(v); total += v; } else td.textContent = v;
    });
  }
  const r = t.insertRow(); r.className = 'total';
  const c1 = r.insertCell(); c1.colSpan = colunas.length - 1; c1.textContent = 'Total';
  const c2 = r.insertCell(); c2.className = 'num'; c2.textContent = reais(total);
  caixa.append(t); onde.append(caixa);
  return total;
}

function resumoFinal(onde, itens) {
  const d = document.createElement('div'); d.style.cssText = 'margin-top:12px;padding:10px;background:var(--menta);border-radius:12px';
  for (const [rotulo, valor] of itens) {
    const l = document.createElement('div'); l.style.cssText = 'display:flex;justify-content:space-between;font-weight:' + (rotulo.startsWith('TOTAL') ? '700' : '400');
    l.innerHTML = '<span></span><span></span>'; l.children[0].textContent = rotulo; l.children[1].textContent = reais(valor);
    d.append(l);
  }
  onde.append(d);
}
