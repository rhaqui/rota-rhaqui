// ROTA RHAQUI · TELA DE CADASTROS DO GESTOR (modo aula)
// Ideia: cada cadastro tem uma "receita" (qual tabela, quais campos, como mostrar na lista).
// Uma função só (abrirCadastro) desenha qualquer cadastro a partir da receita.
// Usa "banco", "$" e "fotoDaInternet", que já existem no index.html.

let COOP = null; // id da cooperativa do gestor (vem do index.html)

// ---------- AJUDANTES ----------
const hora = (t) => (t ? t.slice(0, 5) : '');                       // "06:30:00" -> "06:30"
const dinheiro = (v) => (v == null ? 'sem valor' : 'R$ ' + Number(v).toFixed(2).replace('.', ','));
// Valor A RECEBER (ou "Sobra"): escondido até digitar a senha dos valores (gestao.js).
const rv = (v) => (typeof valoresOcultos === 'function' && valoresOcultos() ? 'R$ •••• 🔒' : dinheiro(v));
const dataBR = (d) => (d ? d.split('-').reverse().join('/') : '');   // "2027-05-08" -> "08/05/2027"
const cpfBonito = (c) => (c || '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
const DIAS = [['seg a sex', 'Segunda a sexta'], ['seg a sab', 'Segunda a sábado'],
              ['todos os dias', 'Todos os dias'], ['dias alternados', 'Dias alternados'],
              ['fins de semana', 'Fins de semana (sáb e dom)'], ['dias escolhidos', 'Dias escolhidos (marque abaixo)']];
const SEMANA = [[1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb'], [7, 'Dom']];
// Periodicidade do roteiro em texto (ex.: "Seg, Qua, Sex").
function periodicidade(r) {
  if (r.dias === 'dias escolhidos') return (r.dias_semana || '').split(',').filter(Boolean).map((d) => (SEMANA.find((x) => String(x[0]) === d) || [0, d])[1]).join(', ') || 'dias escolhidos (nenhum marcado)';
  return (DIAS.find((x) => x[0] === r.dias) || [0, r.dias || ''])[1];
}

// Busca uma lista no banco para virar as opções de um campo "escolha".
async function opcoes(tabela, colunas, rotulo, filtro, valorDe) {
  let q = banco.from(tabela).select(colunas);
  if (filtro) q = filtro(q);
  const { data } = await q;
  return (data || []).map((x) => [valorDe ? valorDe(x) : (x.id || x.placa), rotulo(x)]);
}
// Lista de cidades (o valor guardado é o nome da cidade).
const CIDADES = () => opcoes('cidades', 'nome, distancia_km', (x) => x.nome + (x.distancia_km ? ' (' + x.distancia_km + ' km)' : ''),
  (q) => q.order('distancia_km'), (x) => x.nome);
const STATUS_MOT = { disponivel: '🟢 Disponível', descansando: '😴 Descansando', manutencao: '🔧 Em manutenção', em_rota: '🚐 Em rota' };

// Aviso de vencimento: vermelho se venceu, laranja se vence em até 30 dias.
function vencimento(nome, d) {
  if (!d) return nome + ': sem data';
  const dias = Math.round((new Date(d) - new Date()) / 86400000);
  if (dias < 0) return '🔴 ' + nome + ' vencido em ' + dataBR(d);
  if (dias <= 30) return '🟠 ' + nome + ' vence em ' + dataBR(d) + ' (' + dias + ' dias)';
  return nome + ' até ' + dataBR(d);
}

// ---------- AS RECEITAS ----------
const RECEITAS = {
  empresas: {
    titulo: 'Empresas', tabela: 'empresas', ordem: 'nome',
    aviso: 'Pode cadastrar a empresa mesmo sem roteiro. Os roteiros você coloca depois, em Cadastros → Roteiros.',
    campos: [
      { n: 'nome', r: 'Nome da empresa', obr: true },
      { n: 'cnpj', r: 'CNPJ' },
      { n: 'endereco', r: 'Endereço' },
      { n: 'contato', r: 'Contato (nome e telefone)' },
      { n: 'avulsa_pct_empresa', r: 'Viagem Avulsa: % que a empresa paga', tipo: 'number', padrao: 50 },
    ],
    resumo: (e) => [e.nome, [e.cnpj, e.contato, 'Avulsa: empresa paga ' + (e.avulsa_pct_empresa == null ? 50 : e.avulsa_pct_empresa) + '%'].filter(Boolean).join(' · ')],
  },

  roteiros: {
    titulo: 'Roteiros', tabela: 'roteiros', ordem: 'apanha', select: '*, empresas(nome), perfis(nome)',
    campos: [
      { n: 'empresa_id', r: 'Empresa', tipo: 'escolha', obr: true, op: () => opcoes('empresas', 'id, nome', (x) => x.nome) },
      { n: 'origem', r: 'Cidade de origem', tipo: 'escolha', op: CIDADES },
      { n: 'destino', r: 'Cidade de destino (dos passageiros)', tipo: 'escolha', obr: true, op: CIDADES },
      { n: 'apanha', r: 'Hora da apanha', tipo: 'time', obr: true },
      { n: 'retorno', r: 'Hora do retorno (se tiver)', tipo: 'time' },
      { n: 'dias', r: 'Periodicidade', tipo: 'escolha', obr: true, op: async () => DIAS },
      { n: 'dias_semana', r: 'Quais dias (só para "Dias escolhidos")', tipo: 'semana' },
      { n: 'qtd_passageiros', r: 'Quantidade de passageiros', tipo: 'number' },
      { n: 'itinerario', r: 'Itinerário (caminho e paradas, na ordem)', tipo: 'texto' },
      { n: 'motorista_id', r: 'Motorista fixo (as viagens já nascem com ele)', tipo: 'escolha',
        op: () => opcoes('perfis', 'id, nome', (x) => x.nome, (q) => q.eq('papel', 'motorista').eq('situacao', 'ativo').order('nome')) },
      { n: 'valor', r: 'A RECEBER da empresa por viagem (R$)', tipo: 'number', receber: true },
      { n: 'valor_motorista', r: 'A PAGAR ao motorista por viagem (R$)', tipo: 'number' },
      { n: 'ativo', r: 'Roteiro ativo', tipo: 'marcar', padrao: true },
    ],
    antesDeSalvar: async (novo) => {
      if (novo.dias === 'dias escolhidos' && !novo.dias_semana) throw new Error('marque os dias da semana do roteiro.');
      if (novo.dias !== 'dias escolhidos') novo.dias_semana = null;
      if (novo.qtd_passageiros != null) novo.qtd_passageiros = Math.round(novo.qtd_passageiros);
    },
    // Trocou o motorista fixo? Oferece passar também as viagens que ainda não começaram.
    depoisDeSalvar: async (novo, linha) => {
      if (linha && (novo.motorista_id || null) !== (linha.motorista_id || null) &&
          confirm('Passar também as viagens deste roteiro que ainda não começaram para ' + (novo.motorista_id ? 'o novo motorista' : '"sem motorista"') + '?')) {
        const { data: c } = novo.motorista_id ? await banco.from('carros').select('id').eq('motorista_id', novo.motorista_id).maybeSingle() : { data: null };
        await banco.from('viagens').update({ motorista_id: novo.motorista_id, carro_id: c ? c.id : null })
          .eq('roteiro_id', linha.id).lte('status', 1).gte('saida_prevista', new Date().toISOString());
      }
      abrirCadastro('roteiros');
    },
    // Ao escolher origem e destino, puxa os valores da tabela "Valores por trecho".
    aoMontar: (ent) => {
      const aviso = document.createElement('div'); aviso.className = 'pequeno'; ent.valor_motorista.after(aviso);
      const puxar = async () => {
        const o = ent.origem.value, d = ent.destino.value;
        if (!o || !d) return;
        const { data } = await banco.from('valores_trecho').select('origem, destino, valor, valor_motorista')
          .or('and(origem.eq."' + o + '",destino.eq."' + d + '"),and(origem.eq."' + d + '",destino.eq."' + o + '")');
        const t = (data || [])[0];
        if (!t) { aviso.textContent = 'Sem valor cadastrado para ' + o + ' → ' + d + '. Preencha à mão ou cadastre em "Valores por trecho".'; return; }
        ent.valor.value = t.valor; ent.valor_motorista.value = t.valor_motorista;
        aviso.textContent = '✔ Valores puxados da tabela: ' + t.origem + ' → ' + t.destino + '. Pode mudar se precisar.';
      };
      ent.origem.onchange = puxar; ent.destino.onchange = puxar;
    },
    resumo: (r) => [(r.empresas ? r.empresas.nome : '') + ' x ' + (r.origem ? r.origem + ' → ' : '') + r.destino,
      'Apanha ' + hora(r.apanha) + (r.retorno ? ' · retorno ' + hora(r.retorno) : '') + ' · ' + periodicidade(r) +
      (r.qtd_passageiros ? ' · ' + r.qtd_passageiros + ' passageiro(s)' : '') + ' · Motorista: ' + (r.perfis ? r.perfis.nome : 'nenhum fixo') +
      (r.ativo === false ? ' · INATIVO' : ''),
      'Receber ' + rv(r.valor) + ' · Pagar motorista ' + dinheiro(r.valor_motorista) +
      (r.valor != null && r.valor_motorista != null ? ' · Sobra ' + rv(r.valor - r.valor_motorista) : '')],
  },

  trechos: {
    titulo: 'Valores por trecho', tabela: 'valores_trecho', ordem: 'origem',
    aviso: 'Tabela de preços: escolha a cidade de origem e a de destino, quanto você RECEBE da empresa e quanto PAGA ao motorista por viagem. Ao cadastrar um roteiro com essas cidades, os valores entram sozinhos.',
    campos: [
      { n: 'origem', r: 'Cidade de origem', tipo: 'escolha', obr: true, op: CIDADES },
      { n: 'destino', r: 'Cidade de destino', tipo: 'escolha', obr: true, op: CIDADES },
      { n: 'valor', r: 'A RECEBER da empresa por viagem (R$)', tipo: 'number', obr: true, receber: true },
      { n: 'valor_motorista', r: 'A PAGAR ao motorista por viagem (R$)', tipo: 'number', obr: true },
    ],
    resumo: (t) => [t.origem + ' → ' + t.destino, 'Receber ' + rv(t.valor) + ' · Pagar motorista ' + dinheiro(t.valor_motorista) +
      ' · Sobra ' + rv(t.valor - t.valor_motorista)],
  },

  passageiros: {
    titulo: 'Passageiros', tabela: 'passageiros', ordem: 'nome', select: '*, empresas(nome), roteiros(destino, apanha)',
    campos: [
      { n: 'nome', r: 'Nome completo', obr: true },
      { n: 'empresa_id', r: 'Empresa onde trabalha', tipo: 'escolha', obr: true, op: () => opcoes('empresas', 'id, nome', (x) => x.nome) },
      { n: 'roteiro_id', r: 'Roteiro que usa', tipo: 'escolha',
        op: () => opcoes('roteiros', 'id, destino, apanha, empresas(nome)', (x) => (x.empresas ? x.empresas.nome : '') + ' x ' + x.destino + ' ' + hora(x.apanha)) },
      { n: 'endereco', r: 'Endereço onde o carro busca' },
      { n: 'telefone', r: 'Telefone' },
      { n: 'matricula', r: 'Matrícula ou crachá (opcional)' },
      { n: 'ativo', r: 'Passageiro ativo', tipo: 'marcar', padrao: true },
    ],
    resumo: (p) => [p.nome, (p.empresas ? p.empresas.nome : '') +
      (p.roteiros ? ' · ' + p.roteiros.destino + ' ' + hora(p.roteiros.apanha) : ' · sem roteiro') + (p.ativo === false ? ' · INATIVO' : '')],
  },

  carros: {
    titulo: 'Carros', tabela: 'carros', ordem: 'placa', select: '*, perfis(nome)',
    campos: [
      { n: 'modelo', r: 'Marca e modelo (ex.: Fiat Cronos 1.3)', obr: true },
      { n: 'placa', r: 'Placa', obr: true, limpar: (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, '') },
      { n: 'lugares', r: 'Lugares para passageiros', tipo: 'number', padrao: 4 },
      { n: 'motorista_id', r: 'Motorista', tipo: 'escolha',
        op: () => opcoes('perfis', 'id, nome', (x) => x.nome, (q) => q.eq('papel', 'motorista')) },
      { n: 'vence_licenciamento', r: 'Vencimento do licenciamento', tipo: 'date' },
      { n: 'vence_seguro', r: 'Vencimento do seguro', tipo: 'date' },
    ],
    // Antes de salvar: se o modelo mudou, busca uma foto nova na internet.
    antesDeSalvar: async (novo, velho) => {
      if (!velho || novo.modelo !== velho.modelo) novo.foto_internet = await fotoDaInternet(novo.modelo);
    },
    foto: (c) => c.foto_internet,
    resumo: (c) => [c.modelo + ' · ' + c.placa, (c.perfis ? c.perfis.nome : 'sem motorista') + ' · ' + c.lugares + ' lugares',
      vencimento('Licenciamento', c.vence_licenciamento) + ' · ' + vencimento('Seguro', c.vence_seguro)],
  },

  motoristas: {
    // Agora a lista de motoristas fica na aba "Motoristas". Esta receita só serve para o "Editar dados" de lá.
    titulo: 'Motoristas', tabela: 'perfis', ordem: 'nome', semNovo: true, semExcluir: true, oculto: true,
    filtro: (q) => q.eq('papel', 'motorista'),
    campos: [
      { n: 'nome', r: 'Nome completo', obr: true },
      { n: 'telefone', r: 'Telefone' },
      { n: 'cidade', r: 'Cidade' },
      { n: 'bairro', r: 'Bairro' },
      { n: 'cnh_vence', r: 'Validade da CNH', tipo: 'date' },
    ],
    depoisDeSalvar: () => { $('mgFicha').innerHTML = ''; carregarMotoristasG(); },
    resumo: (m) => [m.nome, (STATUS_MOT[m.status] || '') + ' · ' + (m.telefone || 'sem telefone'), vencimento('CNH', m.cnh_vence)],
  },

  avulsas: {
    titulo: 'Viagem avulsa (benefício)', tabela: 'avulsas', ordem: 'data', select: '*, empresas(nome), perfis(nome)', oculto: true,
    aviso: 'Benefício Viagem Avulsa: a EMPRESA pede pelo link uma viagem fora do roteiro para o funcionário e informa quanto o passageiro paga e quanto a empresa paga. Os pedidos novos aparecem como "Pedida": toque para escolher o motorista e o valor dele, e mude para "Confirmada".',
    topo: (area) => linkPedidoEmpresa(area),
    campos: [
      { n: 'empresa_id', r: 'Empresa', tipo: 'escolha', obr: true, op: () => opcoes('empresas', 'id, nome', (x) => x.nome) },
      { n: 'passageiro_id', r: 'Passageiro cadastrado', tipo: 'escolha', op: () => opcoes('passageiros', 'id, nome', (x) => x.nome) },
      { n: 'passageiro_nome', r: 'Ou nome do passageiro (se não for cadastrado)' },
      { n: 'data', r: 'Data', tipo: 'date', obr: true },
      { n: 'hora', r: 'Hora', tipo: 'time' },
      { n: 'origem', r: 'Cidade de apanha' },
      { n: 'endereco_apanha', r: 'Local de apanha (rua, número, bairro)' },
      { n: 'telefone_passageiro', r: 'Telefone do passageiro' },
      { n: 'destino', r: 'Indo para' },
      { n: 'valor_total', r: 'Valor a COBRAR pela viagem (R$)', tipo: 'number', obr: true, receber: true },
      { n: 'pct_empresa', r: '% que a empresa paga', tipo: 'number' },
      { n: 'valor_motorista', r: 'A PAGAR ao motorista (R$)', tipo: 'number', obr: true },
      { n: 'motorista_id', r: 'Motorista que vai fazer', tipo: 'escolha', obr: true, op: () => opcoes('perfis', 'id, nome', (x) => x.nome, (q) => q.eq('papel', 'motorista')) },
      { n: 'status', r: 'Situação', tipo: 'escolha', obr: true, op: async () => [['pedida', 'Pedida'], ['confirmada', 'Confirmada'], ['feita', 'Feita'], ['cancelada', 'Cancelada']] },
      { n: 'passageiro_pagou', r: 'Passageiro já pagou a parte dele', tipo: 'marcar', padrao: false },
      { n: 'solicitante', r: 'Quem pediu na empresa' },
      { n: 'observacao', r: 'Observação' },
    ],
    // Se o % ficou vazio, usa o % cadastrado na empresa.
    antesDeSalvar: async (novo) => {
      if (novo.pct_empresa == null) {
        const { data } = await banco.from('empresas').select('avulsa_pct_empresa').eq('id', novo.empresa_id).single();
        novo.pct_empresa = data && data.avulsa_pct_empresa != null ? data.avulsa_pct_empresa : 50;
      }
    },
    // Ao enviar a viagem para o motorista: ele recebe um aviso no app com dia, hora e trajeto.
    depoisDeSalvar: async (novo, linha) => {
      if (novo && novo.motorista_id && (!linha || linha.motorista_id !== novo.motorista_id || linha.data !== novo.data || linha.hora !== novo.hora)) {
        await banco.from('avisos').insert({ cooperativa_id: COOP, motorista_id: novo.motorista_id,
          texto: '🚐 Nova viagem avulsa para você: ' + dataBR(novo.data) + (novo.hora ? ' às ' + hora(novo.hora) : '') + ', ' +
            (novo.origem || '?') + ' → ' + (novo.destino || '?') + (novo.passageiro_nome ? ' (passageiro: ' + novo.passageiro_nome + ')' : '') +
            '. Valor para você: ' + dinheiro(novo.valor_motorista) + '. Depois confirme no app se fez.' });
      }
      abrirCadastro('avulsas');
    },
    resumo: (a) => [dataBR(a.data) + ' ' + hora(a.hora) + ' · ' + (a.passageiro_nome || 'passageiro cadastrado') + ' (' + (a.empresas ? a.empresas.nome : '') + ')',
      (a.origem || '?') + ' → ' + (a.destino || '?') + ' · ' + a.status + (a.perfis ? ' · ' + a.perfis.nome : ''),
      'Total ' + rv(a.valor_total) + ' · Empresa ' + rv(a.valor_empresa) + ' (' + a.pct_empresa + '%) · Passageiro ' + dinheiro(a.valor_passageiro) +
      (a.passageiro_pagou ? ' ✔ pago' : ' · a receber') + ' · Motorista ' + dinheiro(a.valor_motorista)],
  },

  cidades: {
    titulo: 'Cidades', tabela: 'cidades', ordem: 'distancia_km',
    aviso: 'Cidades atendidas, com a distância aproximada de Salvador pela estrada. Corrija se precisar.',
    campos: [
      { n: 'nome', r: 'Cidade', obr: true },
      { n: 'distancia_km', r: 'Distância de Salvador (km)', tipo: 'number' },
      { n: 'obs', r: 'Observação' },
    ],
    resumo: (c) => [c.nome, (c.distancia_km != null ? c.distancia_km + ' km' : '') + (c.obs ? ' · ' + c.obs : '')],
  },

  convites: {
    titulo: 'Novo motorista', tabela: 'pre_cadastros', chave: 'cpf', ordem: 'nome',
    filtro: (q) => q.is('usado_em', null), fixos: { papel: 'motorista' },
    aviso: 'Opcional: deixe o CPF do motorista já cadastrado. Ele também pode se cadastrar sozinho pelo link do app ("Primeiro acesso? Criar conta"). Nos dois casos, ele envia foto, CNH e CRLV e fica esperando você aprovar na aba Motoristas.',
    campos: [
      { n: 'nome', r: 'Nome completo', obr: true },
      { n: 'cpf', r: 'CPF (só números)', obr: true, limpar: (v) => v.replace(/\D/g, '') },
      { n: 'telefone', r: 'Telefone' },
      { n: 'cidade', r: 'Cidade' },
      { n: 'bairro', r: 'Bairro' },
      { n: 'placa', r: 'Carro que vai dirigir', tipo: 'escolha', op: () => opcoes('carros', 'placa, modelo', (x) => x.modelo + ' · ' + x.placa) },
      { n: 'cnh_vence', r: 'Validade da CNH', tipo: 'date' },
    ],
    resumo: (p) => [p.nome, 'CPF ' + cpfBonito(p.cpf) + ' · ainda não criou a conta'],
  },
};

// ---------- COLUNAS DE CADA TABELA ----------
// Cada coluna: [título, função que pega o valor da linha]. "foto:" no começo vira imagem.
const simNao = (v) => (v === false ? 'Não' : 'Sim');
const COLUNAS = {
  empresas: [['Empresa', (e) => e.nome], ['CNPJ', (e) => e.cnpj], ['Contato', (e) => e.contato],
    ['Avulsa: empresa paga', (e) => (e.avulsa_pct_empresa == null ? 50 : e.avulsa_pct_empresa) + '%']],
  trechos: [['Trecho', (t) => t.origem + ' → ' + t.destino], ['Receber', (t) => rv(t.valor)],
    ['Pagar motorista', (t) => dinheiro(t.valor_motorista)], ['Sobra', (t) => rv(t.valor - t.valor_motorista)]],
  roteiros: [['Empresa', (r) => r.empresas && r.empresas.nome], ['Origem', (r) => r.origem || ''], ['Destino', (r) => r.destino], ['Apanha', (r) => hora(r.apanha)],
    ['Retorno', (r) => hora(r.retorno)], ['Periodicidade', (r) => periodicidade(r)], ['Passageiros', (r) => r.qtd_passageiros || ''],
    ['Motorista fixo', (r) => (r.perfis ? r.perfis.nome : '—')], ['Itinerário', (r) => r.itinerario || ''], ['Receber', (r) => rv(r.valor)],
    ['Pagar motorista', (r) => dinheiro(r.valor_motorista)],
    ['Sobra', (r) => (r.valor != null && r.valor_motorista != null ? rv(r.valor - r.valor_motorista) : '')], ['Ativo', (r) => simNao(r.ativo)]],
  passageiros: [['Nome', (p) => p.nome], ['Empresa', (p) => p.empresas && p.empresas.nome],
    ['Roteiro', (p) => (p.roteiros ? p.roteiros.destino + ' ' + hora(p.roteiros.apanha) : '')], ['Endereço', (p) => p.endereco],
    ['Telefone', (p) => p.telefone], ['Ativo', (p) => simNao(p.ativo)]],
  carros: [['', (c) => 'foto:' + (c.foto_internet || '')], ['Modelo', (c) => c.modelo], ['Placa', (c) => c.placa], ['Lugares', (c) => c.lugares],
    ['Motorista', (c) => (c.perfis ? c.perfis.nome : '')], ['Licenciamento', (c) => vencimento('', c.vence_licenciamento).replace(': sem data', 'sem data')],
    ['Seguro', (c) => vencimento('', c.vence_seguro).replace(': sem data', 'sem data')]],
  motoristas: [['Nome', (m) => m.nome], ['Status', (m) => STATUS_MOT[m.status]], ['Telefone', (m) => m.telefone],
    ['CNH', (m) => vencimento('', m.cnh_vence).replace(': sem data', 'sem data')]],
  avulsas: [['Situação', (a) => ({ pedida: '🆕 Pedida', confirmada: '✔ Confirmada', feita: '✅ Feita', cancelada: '✖ Cancelada' })[a.status] || a.status],
    ['Data', (a) => dataBR(a.data)], ['Hora', (a) => hora(a.hora)], ['Passageiro', (a) => a.passageiro_nome || 'cadastrado'],
    ['Apanha', (a) => a.endereco_apanha || ''], ['Motorista', (a) => (a.perfis ? a.perfis.nome : 'falta escolher')],
    ['Empresa', (a) => a.empresas && a.empresas.nome], ['Trajeto', (a) => (a.origem || '?') + ' → ' + (a.destino || '?')],
    ['Total', (a) => rv(a.valor_total)], ['Empresa paga', (a) => rv(a.valor_empresa) + ' (' + a.pct_empresa + '%)'],
    ['Passageiro paga', (a) => dinheiro(a.valor_passageiro) + (a.passageiro_pagou ? ' ✔' : '')],
    ['Motorista', (a) => a.perfis && a.perfis.nome], ['Pagar motorista', (a) => dinheiro(a.valor_motorista)], ['Situação', (a) => a.status]],
  cidades: [['Cidade', (c) => c.nome], ['Km de Salvador', (c) => c.distancia_km], ['Observação', (c) => c.obs]],
  convites: [['Nome', (p) => p.nome], ['CPF', (p) => cpfBonito(p.cpf)], ['Telefone', (p) => p.telefone], ['Carro', (p) => p.placa],
    ['CNH', (p) => dataBR(p.cnh_vence)], ['Situação', () => 'ainda não criou a conta']],
};

// ---------- DESENHAR A TELA ----------
function iniciarCadastros(coopId) {
  COOP = coopId;
  if (!$('estiloCad')) {
    const css = document.createElement('style'); css.id = 'estiloCad';
    css.textContent =
      '.barra{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}' +
      '.barra select,.barra input{width:auto;flex:1 1 180px;padding:9px 12px;font-size:14px}' +
      '.barra button{width:auto;margin:0;padding:9px 16px;font-size:13px}' +
      '.rolar{overflow-x:auto;border:1px solid var(--linha);border-radius:12px}' +
      'table.grade{width:100%;border-collapse:collapse;font-size:13px;background:#fff}' +
      'table.grade th{background:var(--creme);text-align:left;padding:8px 10px;font-weight:700;white-space:nowrap;position:sticky;top:0}' +
      'table.grade td{padding:8px 10px;border-top:1px solid var(--linha);vertical-align:middle}' +
      'table.grade tr.clica{cursor:pointer}table.grade tr.clica:hover td{background:#eef7f4}' +
      'table.grade img{width:56px;height:36px;object-fit:cover;border-radius:6px;display:block}' +
      'table.grade select{padding:6px 8px;font-size:13px;width:auto;min-width:150px}' +
      '.formcad{background:var(--creme);border-radius:12px;padding:12px;margin-bottom:10px}' +
      '.formcad .grade-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:0 14px}' +
      '.formcad .botoes{display:flex;flex-wrap:wrap;gap:8px}.formcad .botoes button{margin-top:12px;width:auto;padding:10px 18px}' +
      '.formcad .cinza{background:#fff;color:var(--suave);border:1px solid var(--linha)}' +
      '.formcad .perigo{background:#fff;color:var(--erro);border:1px solid var(--erro)}' +
      '.marcar{display:flex;align-items:center;gap:8px;margin-top:30px}.marcar input{width:auto}' +
      'select{width:100%;padding:12px 14px;border:1px solid var(--linha);border-radius:12px;font:inherit;font-size:16px;background:#fff}';
    document.head.append(css);
  }
  const bloco = $('blocoCadastros');
  // Uma lista para escolher o cadastro + um botão "Novo" (em vez de muitos botões).
  const abas = bloco.querySelector('.abas');
  abas.className = 'abas barra';
  abas.innerHTML = '<select id="qualCadastro"></select><input id="buscaCad" type="search" placeholder="Buscar..."><button type="button" id="novoCad">+ Novo</button>';
  for (const nome of Object.keys(RECEITAS)) if (!RECEITAS[nome].oculto) $('qualCadastro').append(new Option(RECEITAS[nome].titulo, nome));
  $('qualCadastro').onchange = () => abrirCadastro($('qualCadastro').value);
  $('buscaCad').oninput = filtrarTabela;
  abrirCadastro('empresas');
}

// Esconde as linhas que não têm o texto buscado.
function filtrarTabela() {
  const t = $('buscaCad').value.toLowerCase();
  document.querySelectorAll('#areaCadastro table.grade tbody tr').forEach((tr) => {
    tr.hidden = t && !tr.textContent.toLowerCase().includes(t);
  });
}

// Desenha uma tabela (usada também em Viagens). celula pode devolver texto, "foto:link" ou um elemento.
function desenharTabela(onde, titulos, linhas, celula, aoClicar) {
  const caixa = document.createElement('div'); caixa.className = 'rolar';
  const t = document.createElement('table'); t.className = 'grade';
  const th = t.createTHead().insertRow();
  titulos.forEach((x) => { const c = document.createElement('th'); c.textContent = x; th.append(c); });
  const corpo = t.createTBody();
  for (const linha of linhas) {
    const tr = corpo.insertRow();
    if (aoClicar) { tr.className = 'clica'; tr.onclick = (e) => { if (!e.target.closest('select,button,a')) aoClicar(linha); }; }
    titulos.forEach((x, i) => {
      const td = tr.insertCell(); const v = celula(linha, i);
      if (v instanceof Node) td.append(v);
      else if (typeof v === 'string' && v.startsWith('foto:')) { if (v.length > 5) { const im = document.createElement('img'); im.src = v.slice(5); im.alt = ''; td.append(im); } }
      else td.textContent = v == null ? '' : v;
    });
  }
  caixa.append(t); onde.append(caixa);
  return t;
}

// Abre um cadastro: busca as linhas no banco e mostra a tabela. Clicar numa linha abre para editar.
async function abrirCadastro(nome) {
  const rc = RECEITAS[nome];
  $('qualCadastro').value = nome; $('buscaCad').value = '';
  $('novoCad').hidden = !!rc.semNovo;
  // "Novo motorista": botão de gerar o link de entrada no app, ao lado do "+ Novo".
  if (!$('linkCad')) {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'linkCad'; b.textContent = '🔗 Gerar link de entrada';
    b.style.cssText = 'background:#fff;color:var(--teal);border:1.5px solid var(--teal)';
    b.onclick = () => caixaLinkEntrada();
    $('novoCad').after(b);
  }
  $('linkCad').hidden = nome !== 'convites';
  const area = $('areaCadastro');
  area.innerHTML = '<p class="pequeno">Carregando...</p>';
  let q = banco.from(rc.tabela).select(rc.select || '*').order(rc.ordem);
  if (rc.filtro) q = rc.filtro(q);
  const { data, error } = await q;
  area.innerHTML = '';
  if (error) { area.textContent = 'Não deu certo: ' + error.message; return; }
  const formLugar = document.createElement('div'); area.append(formLugar);
  $('novoCad').onclick = () => abrirFormulario(nome, null, formLugar);
  if (rc.topo) rc.topo(area);
  if (rc.aviso) { const p = document.createElement('p'); p.className = 'pequeno'; p.textContent = rc.aviso; area.append(p); }
  if (!data.length) { const p = document.createElement('p'); p.className = 'pequeno'; p.textContent = 'Nada cadastrado ainda. Toque em "+ Novo".'; area.append(p); return; }
  const cols = COLUNAS[nome];
  desenharTabela(area, cols.map((c) => c[0]), data, (linha, i) => cols[i][1](linha),
    (linha) => { abrirFormulario(nome, linha, formLugar); formLugar.scrollIntoView({ behavior: 'smooth' }); });
  const p = document.createElement('p'); p.className = 'pequeno'; p.textContent = data.length + ' registro(s). Clique numa linha para editar.'; area.append(p);
}

// Formulário para adicionar (linha = null) ou editar (linha = a linha escolhida).
async function abrirFormulario(nome, linha, lugar) {
  const rc = RECEITAS[nome];
  const chave = rc.chave || 'id';
  lugar.innerHTML = '';
  const f = document.createElement('div'); f.className = 'formcad';
  const h = document.createElement('strong'); h.textContent = (linha ? 'Editar ' : 'Novo: ') + rc.titulo.toLowerCase(); f.append(h);

  const entradas = {};
  const grade = document.createElement('div'); grade.className = 'grade-form'; f.append(grade);
  for (const c of rc.campos) {
    const id = 'cad_' + c.n;
    let el;
    if (c.tipo === 'escolha') {
      el = document.createElement('select');
      el.append(new Option(c.obr ? 'Escolha...' : '(nenhum)', ''));
      for (const [v, t] of await c.op()) el.append(new Option(t, v));
    } else if (c.tipo === 'marcar') {
      el = document.createElement('input'); el.type = 'checkbox';
    } else if (c.tipo === 'texto') {
      el = document.createElement('textarea'); el.rows = 3; el.style.width = '100%';
    } else if (c.tipo === 'semana') {
      el = document.createElement('input'); el.type = 'hidden';
    } else {
      el = document.createElement('input');
      el.type = c.tipo || 'text';
      if (c.tipo === 'number') el.step = 'any';
      // Valor a receber com a senha dos valores fechada: dá para digitar, mas não para ver.
      if (c.receber && rv(0).includes('🔒')) { el.type = 'password'; el.placeholder = '🔒 oculto'; }
    }
    el.id = id;
    let valor = linha ? linha[c.n] : c.padrao;
    if (c.tipo === 'time' && valor) valor = hora(valor);
    if (c.tipo === 'marcar') el.checked = valor !== false && valor != null ? !!valor : false;
    else if (valor != null) el.value = valor;

    if (c.tipo === 'marcar') {
      const w = document.createElement('label'); w.className = 'marcar'; w.append(el, document.createTextNode(c.r)); grade.append(w);
    } else {
      const caixa = document.createElement('div');
      const l = document.createElement('label'); l.htmlFor = id; l.textContent = c.r + (c.obr ? ' *' : ''); caixa.append(l, el); grade.append(caixa);
      if (c.tipo === 'semana') {
        // 7 quadradinhos (Seg a Dom); o valor guardado fica "1,3,5".
        const fila = document.createElement('div'); fila.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:4px';
        const marcados = new Set(String(el.value || '').split(',').filter(Boolean));
        for (const [n, t] of SEMANA) {
          const w = document.createElement('label'); w.className = 'marcar'; w.style.margin = '0';
          const cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = n; cb.checked = marcados.has(String(n));
          cb.onchange = () => { el.value = [...fila.querySelectorAll('input:checked')].map((x) => x.value).join(','); };
          w.append(cb, document.createTextNode(t)); fila.append(w);
        }
        caixa.append(fila);
      }
    }
    entradas[c.n] = el;
  }
  if (rc.aoMontar) rc.aoMontar(entradas, linha);

  const msg = document.createElement('div'); msg.className = 'pequeno'; msg.style.marginTop = '8px';
  const botoes = document.createElement('div'); botoes.className = 'botoes';
  const salvar = document.createElement('button'); salvar.type = 'button'; salvar.textContent = 'Salvar';
  const cancelar = document.createElement('button'); cancelar.type = 'button'; cancelar.textContent = 'Cancelar'; cancelar.className = 'cinza';
  cancelar.onclick = () => { lugar.innerHTML = ''; };
  botoes.append(salvar, cancelar);

  // SALVAR: junta os valores, confere os obrigatórios e grava no banco.
  salvar.onclick = async () => {
    const novo = {};
    for (const c of rc.campos) {
      const el = entradas[c.n];
      let v = c.tipo === 'marcar' ? el.checked : el.value.trim();
      if (c.limpar && v) v = c.limpar(v);
      if (v === '') v = null;
      if (c.tipo === 'number' && v != null) v = Number(String(v).replace(',', '.'));
      if (c.obr && v == null) { msg.textContent = 'Preencha: ' + c.r; return; }
      novo[c.n] = v;
    }
    if (nome === 'convites' && novo.cpf.length !== 11) { msg.textContent = 'O CPF precisa ter 11 números.'; return; }
    Object.assign(novo, rc.fixos || {});
    msg.textContent = 'Salvando...'; salvar.disabled = true;
    try {
      if (rc.antesDeSalvar) await rc.antesDeSalvar(novo, linha);
      let r;
      if (linha) r = await banco.from(rc.tabela).update(novo).eq(chave, linha[chave]);
      else r = await banco.from(rc.tabela).insert(Object.assign({ cooperativa_id: COOP }, novo));
      if (r.error) throw r.error;
      if (rc.depoisDeSalvar) await rc.depoisDeSalvar(novo, linha); else abrirCadastro(nome);
    } catch (e) {
      salvar.disabled = false;
      msg.textContent = e.message.includes('duplicate') ? 'Já existe um cadastro com esse dado.' : 'Não deu certo: ' + e.message;
    }
  };

  // EXCLUIR: só quando está editando. Se o cadastro estiver em uso, sugere desativar.
  if (linha && !rc.semExcluir) {
    const excluir = document.createElement('button'); excluir.type = 'button'; excluir.textContent = 'Excluir'; excluir.className = 'perigo';
    excluir.onclick = async () => {
      if (!confirm('Excluir este cadastro? Não dá para desfazer.')) return;
      const { error } = await banco.from(rc.tabela).delete().eq(chave, linha[chave]);
      if (error) msg.textContent = 'Não dá para excluir porque está em uso em outro cadastro.' +
        (rc.campos.some((c) => c.n === 'ativo') ? ' Desmarque "ativo" em vez de excluir.' : '');
      else abrirCadastro(nome);
    };
    botoes.append(excluir);
  }
  f.append(botoes, msg);
  lugar.append(f);
}


// LINK DE PEDIDO para a empresa: o gestor escolhe a empresa e manda o link (WhatsApp ou copiar).
// A empresa abre pedido.html, preenche e o pedido aparece aqui como "Pedida".
async function linkPedidoEmpresa(area) {
  const box = document.createElement('div'); box.className = 'link-pedido';
  box.innerHTML = '<strong>🔗 Gerar link de solicitação para a empresa</strong>' +
    '<div class="pequeno">A empresa abre o link, informa passageiro, local de apanha e quanto cada um paga. O pedido cai aqui para você.</div>' +
    '<select aria-label="Empresa"></select><div class="bts"><button type="button" class="zap">Enviar pelo WhatsApp</button>' +
    '<button type="button" class="cop">Copiar link</button></div>';
  area.append(box);
  if (!document.getElementById('cssLinkPedido')) {
    const css = document.createElement('style'); css.id = 'cssLinkPedido';
    css.textContent = '.link-pedido{background:var(--menta);border-radius:14px;padding:12px 14px;margin-bottom:12px;display:flex;flex-direction:column;gap:8px}' +
      '.link-pedido select{padding:10px 12px;border:1px solid var(--linha);border-radius:12px;font:inherit;background:#fff}' +
      '.link-pedido .bts{display:flex;gap:8px;flex-wrap:wrap}.link-pedido button{width:auto;margin:0;padding:10px 16px;font-size:13px}' +
      '.link-pedido .cop{background:#fff;color:var(--verde);border:1px solid var(--linha)}';
    document.head.append(css);
  }
  const sel = box.querySelector('select');
  const { data } = await banco.from('empresas').select('id, nome, token_pedido').order('nome');
  (data || []).forEach((e) => sel.append(new Option(e.nome, e.token_pedido)));
  const link = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'pedido.html?e=' + sel.value;
  const nomeEmp = () => sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
  box.querySelector('.zap').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(
    'Olá! Este é o link da ' + nomeEmp() + ' para pedir VIAGEM AVULSA (benefício) para os funcionários:\n' + link() +
    '\n\nInforme o passageiro, a data, a hora, o local de apanha e quanto o passageiro paga e quanto a empresa paga. Guarde o link para os próximos pedidos.'), '_blank');
  box.querySelector('.cop').onclick = async () => {
    const b = box.querySelector('.cop');
    try { await navigator.clipboard.writeText(link()); } catch (e) { prompt('Copie o link:', link()); return; }
    b.textContent = 'Link copiado ✓'; setTimeout(() => { b.textContent = 'Copiar link'; }, 2500);
  };
}

// LINK DE ENTRADA NO APP (13/12): abre o app já no cadastro do motorista novo, com a cooperativa escolhida.
// Quem já tem conta toca em "Já tenho conta. Entrar".
function caixaLinkEntrada() {
  const link = typeof linkConviteMG === 'function' ? linkConviteMG() : location.origin + location.pathname + '?novo=1&coop=' + COOP;
  const texto = typeof textoConviteMG === 'function' ? textoConviteMG() : link;
  const velho = $('caixaLink'); if (velho) { velho.remove(); return; }
  const f = document.createElement('div'); f.className = 'formcad'; f.id = 'caixaLink';
  f.innerHTML = '<strong>🔗 Link de entrada no app</strong><p class="pequeno" style="margin:4px 0 8px">Mande para o motorista. O link abre o app no cadastro, com a sua cooperativa já escolhida.</p>' +
    '<input readonly style="width:100%;font-size:14px"><div class="botoes"><button type="button">Enviar pelo WhatsApp</button>' +
    '<button type="button" class="cinza">Copiar link</button></div>';
  const inp = f.querySelector('input'); inp.value = link; inp.onclick = () => inp.select();
  const [zap, copiar] = f.querySelectorAll('button');
  zap.onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
  copiar.onclick = async () => {
    try { await navigator.clipboard.writeText(link); } catch (e) { inp.select(); return; }
    copiar.textContent = 'Link copiado ✓'; setTimeout(() => { copiar.textContent = 'Copiar link'; }, 2500);
  };
  $('areaCadastro').prepend(f);
}
