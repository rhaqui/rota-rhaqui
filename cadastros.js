// ROTA RHAQUI · TELA DE CADASTROS DO GESTOR (modo aula)
// Ideia: cada cadastro tem uma "receita" (qual tabela, quais campos, como mostrar na lista).
// Uma função só (abrirCadastro) desenha qualquer cadastro a partir da receita.
// Usa "banco", "$" e "fotoDaInternet", que já existem no index.html.

let COOP = null; // id da cooperativa do gestor (vem do index.html)

// ---------- AJUDANTES ----------
const hora = (t) => (t ? t.slice(0, 5) : '');                       // "06:30:00" -> "06:30"
const dinheiro = (v) => (v == null ? 'sem valor' : 'R$ ' + Number(v).toFixed(2).replace('.', ','));
const dataBR = (d) => (d ? d.split('-').reverse().join('/') : '');   // "2027-05-08" -> "08/05/2027"
const cpfBonito = (c) => (c || '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
const DIAS = [['seg a sex', 'Segunda a sexta'], ['seg a sab', 'Segunda a sábado'],
              ['todos os dias', 'Todos os dias'], ['dias alternados', 'Dias alternados']];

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
    titulo: 'Roteiros', tabela: 'roteiros', ordem: 'apanha', select: '*, empresas(nome)',
    campos: [
      { n: 'empresa_id', r: 'Empresa', tipo: 'escolha', obr: true, op: () => opcoes('empresas', 'id, nome', (x) => x.nome) },
      { n: 'destino', r: 'Cidade dos passageiros', tipo: 'escolha', obr: true, op: CIDADES },
      { n: 'apanha', r: 'Hora da apanha', tipo: 'time', obr: true },
      { n: 'retorno', r: 'Hora do retorno (se tiver)', tipo: 'time' },
      { n: 'dias', r: 'Dias', tipo: 'escolha', obr: true, op: async () => DIAS },
      { n: 'valor', r: 'A RECEBER da empresa por viagem (R$)', tipo: 'number' },
      { n: 'valor_motorista', r: 'A PAGAR ao motorista por viagem (R$)', tipo: 'number' },
      { n: 'ativo', r: 'Roteiro ativo', tipo: 'marcar', padrao: true },
    ],
    resumo: (r) => [(r.empresas ? r.empresas.nome : '') + ' x ' + r.destino,
      'Apanha ' + hora(r.apanha) + (r.retorno ? ' · retorno ' + hora(r.retorno) : '') + ' · ' + r.dias +
      (r.ativo === false ? ' · INATIVO' : ''),
      'Receber ' + dinheiro(r.valor) + ' · Pagar motorista ' + dinheiro(r.valor_motorista) +
      (r.valor != null && r.valor_motorista != null ? ' · Sobra ' + dinheiro(r.valor - r.valor_motorista) : '')],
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
    titulo: 'Motoristas', tabela: 'perfis', ordem: 'nome', semNovo: true, semExcluir: true,
    filtro: (q) => q.eq('papel', 'motorista'),
    aviso: 'Aqui aparecem os motoristas que já criaram a conta. Para cadastrar um novo, use "Novo motorista".',
    campos: [
      { n: 'nome', r: 'Nome completo', obr: true },
      { n: 'telefone', r: 'Telefone' },
      { n: 'cnh_vence', r: 'Validade da CNH', tipo: 'date' },
    ],
    resumo: (m) => [m.nome, (STATUS_MOT[m.status] || '') + ' · ' + (m.telefone || 'sem telefone'), vencimento('CNH', m.cnh_vence)],
  },

  avulsas: {
    titulo: 'Viagens avulsas', tabela: 'avulsas', ordem: 'data', select: '*, empresas(nome), perfis(nome)',
    aviso: 'Benefício Viagem Avulsa: o funcionário pede uma viagem fora do roteiro. A empresa paga um percentual e o passageiro paga o resto. Se deixar o % vazio, uso o % cadastrado na empresa.',
    campos: [
      { n: 'empresa_id', r: 'Empresa', tipo: 'escolha', obr: true, op: () => opcoes('empresas', 'id, nome', (x) => x.nome) },
      { n: 'passageiro_id', r: 'Passageiro cadastrado', tipo: 'escolha', op: () => opcoes('passageiros', 'id, nome', (x) => x.nome) },
      { n: 'passageiro_nome', r: 'Ou nome do passageiro (se não for cadastrado)' },
      { n: 'data', r: 'Data', tipo: 'date', obr: true },
      { n: 'hora', r: 'Hora', tipo: 'time' },
      { n: 'origem', r: 'Saindo de', tipo: 'escolha', op: CIDADES },
      { n: 'destino', r: 'Indo para', tipo: 'escolha', op: CIDADES },
      { n: 'valor_total', r: 'Valor total da viagem (R$)', tipo: 'number', obr: true },
      { n: 'pct_empresa', r: '% que a empresa paga', tipo: 'number' },
      { n: 'valor_motorista', r: 'A PAGAR ao motorista (R$)', tipo: 'number' },
      { n: 'motorista_id', r: 'Motorista', tipo: 'escolha', op: () => opcoes('perfis', 'id, nome', (x) => x.nome, (q) => q.eq('papel', 'motorista')) },
      { n: 'status', r: 'Situação', tipo: 'escolha', obr: true, op: async () => [['pedida', 'Pedida'], ['confirmada', 'Confirmada'], ['feita', 'Feita'], ['cancelada', 'Cancelada']] },
      { n: 'passageiro_pagou', r: 'Passageiro já pagou a parte dele', tipo: 'marcar', padrao: false },
    ],
    // Se o % ficou vazio, usa o % cadastrado na empresa.
    antesDeSalvar: async (novo) => {
      if (novo.pct_empresa == null) {
        const { data } = await banco.from('empresas').select('avulsa_pct_empresa').eq('id', novo.empresa_id).single();
        novo.pct_empresa = data && data.avulsa_pct_empresa != null ? data.avulsa_pct_empresa : 50;
      }
    },
    resumo: (a) => [dataBR(a.data) + ' ' + hora(a.hora) + ' · ' + (a.passageiro_nome || 'passageiro cadastrado') + ' (' + (a.empresas ? a.empresas.nome : '') + ')',
      (a.origem || '?') + ' → ' + (a.destino || '?') + ' · ' + a.status + (a.perfis ? ' · ' + a.perfis.nome : ''),
      'Total ' + dinheiro(a.valor_total) + ' · Empresa ' + dinheiro(a.valor_empresa) + ' (' + a.pct_empresa + '%) · Passageiro ' + dinheiro(a.valor_passageiro) +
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
    aviso: 'Cadastre o CPF do motorista. Depois mande para ele o link do app: ele toca em "Primeiro acesso? Criar conta", digita o CPF e cria a senha. Ele entra direto como motorista.',
    campos: [
      { n: 'nome', r: 'Nome completo', obr: true },
      { n: 'cpf', r: 'CPF (só números)', obr: true, limpar: (v) => v.replace(/\D/g, '') },
      { n: 'telefone', r: 'Telefone' },
      { n: 'placa', r: 'Carro que vai dirigir', tipo: 'escolha', op: () => opcoes('carros', 'placa, modelo', (x) => x.modelo + ' · ' + x.placa) },
      { n: 'cnh_vence', r: 'Validade da CNH', tipo: 'date' },
    ],
    resumo: (p) => [p.nome, 'CPF ' + cpfBonito(p.cpf) + ' · ainda não criou a conta'],
  },
};

// ---------- DESENHAR A TELA ----------
function iniciarCadastros(coopId) {
  COOP = coopId;
  // Estilos só desta tela (abas em forma de pílula, como no site).
  const css = document.createElement('style');
  css.textContent =
    '.abas{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}' +
    '.abas button{width:auto;margin:0;padding:7px 12px;font-size:12px;background:#fff;color:var(--teal);border:1.5px solid var(--teal)}' +
    '.abas button.ativa{background:var(--teal);color:#fff}' +
    '.item{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--linha)}' +
    '.item img{width:64px;height:44px;object-fit:cover;border-radius:8px;flex:none}' +
    '.item .txt{flex:1;min-width:0}.item .txt div{font-size:13px;color:var(--suave)}' +
    '.item button{width:auto;margin:0;padding:6px 12px;font-size:12px;background:#fff;color:var(--teal);border:1.5px solid var(--teal)}' +
    '.formcad{background:var(--creme);border-radius:12px;padding:12px;margin-bottom:10px}' +
    '.formcad .botoes{display:flex;gap:8px}.formcad .botoes button{margin-top:12px}' +
    '.formcad .cinza{background:#fff;color:var(--suave);border:1px solid var(--linha)}' +
    '.formcad .perigo{background:#fff;color:var(--erro);border:1px solid var(--erro)}' +
    '.marcar{display:flex;align-items:center;gap:8px}.marcar input{width:auto}' +
    'select{width:100%;padding:12px 14px;border:1px solid var(--linha);border-radius:12px;font:inherit;font-size:16px;background:#fff}';
  document.head.append(css);

  const bloco = $('blocoCadastros');
  bloco.hidden = false;
  const abas = bloco.querySelector('.abas');
  abas.innerHTML = '';
  for (const nome of Object.keys(RECEITAS)) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = RECEITAS[nome].titulo; b.dataset.nome = nome;
    b.onclick = () => abrirCadastro(nome);
    abas.append(b);
  }
  abrirCadastro('empresas');
}

// Abre um cadastro: busca as linhas no banco e mostra a lista.
async function abrirCadastro(nome) {
  const rc = RECEITAS[nome];
  document.querySelectorAll('#blocoCadastros .abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.nome === nome));
  const area = $('areaCadastro');
  area.innerHTML = '<p class="pequeno">Carregando...</p>';

  let q = banco.from(rc.tabela).select(rc.select || '*').order(rc.ordem);
  if (rc.filtro) q = rc.filtro(q);
  const { data, error } = await q;
  area.innerHTML = '';
  if (error) { area.textContent = 'Não deu certo: ' + error.message; return; }

  if (rc.aviso) { const p = document.createElement('p'); p.className = 'pequeno'; p.textContent = rc.aviso; area.append(p); }
  const formLugar = document.createElement('div'); area.append(formLugar);
  if (!rc.semNovo) {
    const novo = document.createElement('button');
    novo.type = 'button'; novo.textContent = '+ Adicionar'; novo.style.marginTop = '0';
    novo.onclick = () => abrirFormulario(nome, null, formLugar);
    area.append(novo);
  }
  if (!data.length) { const p = document.createElement('p'); p.className = 'pequeno'; p.textContent = 'Nada cadastrado ainda.'; area.append(p); }

  for (const linha of data) {
    const item = document.createElement('div'); item.className = 'item';
    if (rc.foto && rc.foto(linha)) { const im = document.createElement('img'); im.src = rc.foto(linha); im.alt = ''; item.append(im); }
    const txt = document.createElement('div'); txt.className = 'txt';
    rc.resumo(linha).forEach((t, i) => {
      const el = document.createElement(i === 0 ? 'strong' : 'div'); el.textContent = t; txt.append(el);
    });
    const ed = document.createElement('button'); ed.type = 'button'; ed.textContent = 'Editar';
    ed.onclick = () => { abrirFormulario(nome, linha, formLugar); formLugar.scrollIntoView({ behavior: 'smooth' }); };
    item.append(txt, ed);
    area.append(item);
  }
}

// Formulário para adicionar (linha = null) ou editar (linha = a linha escolhida).
async function abrirFormulario(nome, linha, lugar) {
  const rc = RECEITAS[nome];
  const chave = rc.chave || 'id';
  lugar.innerHTML = '';
  const f = document.createElement('div'); f.className = 'formcad';
  const h = document.createElement('strong'); h.textContent = (linha ? 'Editar ' : 'Novo: ') + rc.titulo.toLowerCase(); f.append(h);

  const entradas = {};
  for (const c of rc.campos) {
    const id = 'cad_' + c.n;
    let el;
    if (c.tipo === 'escolha') {
      el = document.createElement('select');
      el.append(new Option(c.obr ? 'Escolha...' : '(nenhum)', ''));
      for (const [v, t] of await c.op()) el.append(new Option(t, v));
    } else if (c.tipo === 'marcar') {
      el = document.createElement('input'); el.type = 'checkbox';
    } else {
      el = document.createElement('input');
      el.type = c.tipo || 'text';
      if (c.tipo === 'number') el.step = 'any';
    }
    el.id = id;
    let valor = linha ? linha[c.n] : c.padrao;
    if (c.tipo === 'time' && valor) valor = hora(valor);
    if (c.tipo === 'marcar') el.checked = valor !== false && valor != null ? !!valor : false;
    else if (valor != null) el.value = valor;

    if (c.tipo === 'marcar') {
      const w = document.createElement('label'); w.className = 'marcar'; w.append(el, document.createTextNode(c.r)); f.append(w);
    } else {
      const l = document.createElement('label'); l.htmlFor = id; l.textContent = c.r + (c.obr ? ' *' : ''); f.append(l, el);
    }
    entradas[c.n] = el;
  }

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
      abrirCadastro(nome);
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
