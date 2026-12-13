// ROTA RHAQUI · APP DO GESTOR (modo aula)
// Mesma cara do app do motorista: topo com a cooperativa e o olhinho, cartões, e 5 abas embaixo:
//   Início (o que precisa de você, números de hoje, resumo do mês, próximas viagens)
//   Viagens (fileira de dias + cartões das viagens; escolhe o motorista no próprio cartão)
//   Contas (A receber das empresas · A pagar aos motoristas, por mês)
//   Motoristas (aprovação + equipe; código em motoristas.js)
//   Cadastros (quadrados grandes: Empresas, Roteiros, Passageiros...; código em cadastros.js)
// Este arquivo é carregado por ÚLTIMO e só "veste" as telas que já existem com o visual novo.
// Usa "banco", "$", "perfil" (index.html), "reais", "horaDe", "hojeISO", "faixaDoDia", "STATUS_VIAGEM" (viagens.js),
// "mesAtual", "faixaDoMes", "nomeDoMes", "gerarRelatorio" (contas.js), "RECEITAS", "abrirCadastro", "STATUS_MOT" (cadastros.js),
// "MOT", "ICONES", "MESES" (motorista.js: o olhinho é o mesmo do motorista).

let GA = { aba: 'inicio', coop: '', logo: null, mes: null, conta: 'receber', cadastro: null };
const gv = (v) => (MOT.esconder ? 'R$ ••••' : reais(v || 0));       // valor em reais (ou escondido pelo olhinho)
const gEl = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
const gIniciais = (nome) => (nome || '?').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
const gSomaDias = (dia, n) => new Date(new Date(dia + 'T12:00:00Z').getTime() + n * 86400000).toISOString().slice(0, 10);

// Ícones (desenhos em SVG) das abas e dos quadrados de cadastro.
const GICONES = {
  inicio: ICONES.inicio,
  viagens: ICONES.vouchers,
  contas: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 10v.01M18 15v.01"/></svg>',
  motoristas: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5M15 15c3 0 5 1.5 6 4.5"/></svg>',
  cadastros: '<svg viewBox="0 0 24 24"><path d="M8 4h8v3H8zM6 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1M8 12h8M8 16h5"/></svg>',
  empresas: '<svg viewBox="0 0 24 24"><path d="M3 21V8l6-4v17M9 21h12V10l-6-3M13 12h4M13 16h4"/></svg>',
  roteiros: '<svg viewBox="0 0 24 24"><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/></svg>',
  passageiros: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5M15 15c3 0 5 1.5 6 4.5"/></svg>',
  carros: ICONES.extra,
  avulsas: ICONES.vouchers,
  cidades: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  convites: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  alerta: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c1-3.5 3.5-5 6-5s5 1.5 6 5M18 7v5M18 15v.01"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h4M7 14h7"/></svg>',
  receber: '<svg viewBox="0 0 24 24"><path d="M12 3v14M6 11l6 6 6-6M4 21h16"/></svg>',
  pagar: '<svg viewBox="0 0 24 24"><path d="M12 21V7M6 13l6-6 6 6M4 3h16"/></svg>',
};

// ---------- ESTILO (mesmas cores e formas do app do motorista) ----------
function estilosGestorApp() {
  if ($('estiloGApp')) return;
  const css = document.createElement('style'); css.id = 'estiloGApp';
  css.textContent =
    'body.gapp{display:block;padding:0}' +
    'body.gapp .cartao{max-width:560px!important;margin:0 auto;border:0;border-radius:0;background:var(--creme);padding:16px 16px 100px;min-height:100vh}' +
    '.g-avulsa{width:100%;display:flex;align-items:center;gap:12px;text-align:left;background:#fff8ef;color:var(--texto);border:1.5px solid #E58A1F;border-radius:16px;padding:12px 14px;margin:6px 0 14px;text-transform:none;letter-spacing:0;position:relative}' +
    '.g-avulsa .ic{font-size:26px}.g-avulsa .tx{display:flex;flex-direction:column;flex:1}.g-avulsa b{font:700 15px "Sora",sans-serif;color:var(--verde)}.g-avulsa small{font-weight:400;font-size:12px;color:var(--suave)}' +
    '.g-avulsa i{font-style:normal;background:#d64545;color:#fff;font-size:11px;font-weight:700;border-radius:999px;padding:3px 8px;white-space:nowrap}' +
    'body.gapp .cartao>.marca,body.gapp .topo,body.gapp #menuGestor,body.gapp #painel>#sair,body.gapp #painel>#rodapeRHAqui{display:none!important}' +
    'body.gapp .bloco{border:0;padding:0;margin-top:8px;background:none}' +
    'body.gapp #blocoViagens>h2,body.gapp #blocoContas>h2,body.gapp #blocoMotoristasG>h2,body.gapp #blocoCadastros>h2{display:none}' +
    '.gapp svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    // Topo
    '.g-cab{display:flex;align-items:center;gap:12px}.g-cab img.logo{width:52px;height:52px;object-fit:contain}' +
    '.g-cab .rot{font-size:12px;color:var(--suave)}.g-cab .coop{font:700 18px "Sora",sans-serif;color:var(--verde);line-height:1.15}' +
    '.g-cab .olhinho{margin:0 0 0 auto;width:auto;background:none;color:#E58A1F;padding:6px}' +
    '.g-ola{display:flex;align-items:center;gap:12px;margin-top:14px}' +
    '.g-ola .av{width:52px;height:52px;border-radius:14px;background:var(--menta);display:grid;place-items:center;font:700 18px "Sora";color:var(--verde);object-fit:cover}' +
    '.g-ola small{color:var(--suave);font-size:13px}.g-ola b{display:block;font:700 22px "Sora",sans-serif;color:var(--verde)}' +
    '.g-sec{display:flex;align-items:center;gap:12px;margin:22px 0 10px;color:var(--verde);font-size:16px;font-weight:600}' +
    '.g-sec::after{content:"";flex:1;height:1.5px;background:#E58A1F;opacity:.7}' +
    '.g-sec a{order:2;font-size:13px;color:var(--teal);font-weight:700;cursor:pointer}' +
    // Alertas "Precisa de você"
    '.g-alerta{display:flex;gap:12px;align-items:center;background:#fdf1e3;border:1.5px solid #E58A1F;border-radius:20px;padding:14px;margin-bottom:8px;cursor:pointer}' +
    '.g-alerta .ic{width:44px;height:44px;border-radius:50%;background:#E58A1F;color:#fff;display:grid;place-items:center;flex:none}' +
    '.g-alerta b{color:var(--verde);font-size:15px}.g-alerta small{display:block;color:var(--suave);font-size:13px}' +
    '.g-alerta .ir{margin-left:auto;color:#E58A1F;font-weight:700;font-size:13px;white-space:nowrap}' +
    '.g-alerta.ver{background:#fbeeee;border-color:#e3a3a3}.g-alerta.ver .ic{background:#c43c3c}.g-alerta.ver .ir{color:#c43c3c}' +
    '.g-ok{background:#fff;border-radius:18px;padding:14px;color:var(--suave);font-size:14px;text-align:center}' +
    // Números
    '.g-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
    '.g-kpi{background:#fff;border-radius:18px;padding:12px 8px;text-align:center}' +
    '.g-kpi b{display:block;font:700 22px "Sora",sans-serif;color:var(--verde);white-space:nowrap}.g-kpi small{font-size:12px;color:var(--suave)}' +
    '.g-mes2{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.g-mcard{border-radius:22px;overflow:hidden;background:#fff;cursor:pointer}' +
    '.g-mcard .topo-m{padding:12px 14px;min-height:96px}.g-mcard.rec .topo-m{background:var(--menta)}.g-mcard.pag .topo-m{background:#e4e2dd}' +
    '.g-mcard .ic{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff}' +
    '.g-mcard.rec .ic{background:var(--verde)}.g-mcard.pag .ic{background:var(--teal)}' +
    '.g-mcard .tit{float:right;text-align:right;font-weight:700;color:var(--verde);font-size:15px}.g-mcard .tit small{display:block;font-weight:400;color:var(--suave);font-size:12px}' +
    '.g-mcard .val{clear:both;margin-top:14px;font-size:17px;font-weight:700;color:var(--verde)}' +
    '.g-mcard .rod{display:flex;justify-content:space-between;padding:12px 14px;font-size:13px;color:var(--suave)}' +
    // Cartão de viagem
    '.g-v{display:flex;align-items:stretch;background:#fff;border-radius:22px;overflow:hidden;margin-bottom:10px}' +
    '.g-v .faixa{width:14px;flex:none;background:var(--teal)}.g-v.and .faixa{background:#E58A1F}.g-v.feita .faixa{background:#b9c2bf}.g-v.sem .faixa{background:#c43c3c}' +
    '.g-v .meio{flex:1;min-width:0;padding:12px;border-right:1.5px solid var(--linha);margin:10px 0}' +
    '.g-v .meio small{color:var(--suave);font-size:13px}.g-v .meio small b{color:var(--teal)}' +
    '.g-v .traj{font:700 16px "Sora",sans-serif;color:var(--teal);margin:3px 0 6px}' +
    '.g-v .mot{display:flex;align-items:center;gap:8px;font-size:13px}' +
    '.g-v .mot select{flex:1;min-width:0;padding:6px 8px;font-size:13px;border-radius:999px;border:1.5px solid var(--linha);background:#fff}' +
    '.g-v.sem .mot select{border-color:#e3a3a3;color:#c43c3c;font-weight:700}' +
    '.g-v .pas{font-size:12px;color:var(--suave);margin-top:6px}' +
    '.g-v .din{font-size:12px;color:var(--suave);margin-top:4px}.g-v .din b{color:var(--verde)}' +
    '.g-v .hora{padding:12px;text-align:center;display:flex;flex-direction:column;justify-content:center;align-items:center;font-size:12px;color:var(--suave);min-width:92px}' +
    '.g-v .hora b{font:700 19px "Sora",sans-serif;color:var(--verde)}.g-v .hora a{color:var(--erro);font-size:11px;margin-top:6px;cursor:pointer}' +
    '.g-mini{width:26px;height:26px;border-radius:50%;background:var(--menta);display:grid;place-items:center;font:700 11px "Sora";color:var(--verde);flex:none}' +
    '.g-pill{display:inline-block;margin-top:6px;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#e3f4ef;color:var(--teal);white-space:nowrap}' +
    '.g-pill.lar{background:#fdf1e3;color:#b8650c}.g-pill.cinza{background:#eceae6;color:var(--suave)}.g-pill.ver{background:#fbe3e3;color:#c43c3c}' +
    // Dias e mês
    '.g-dias{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}' +
    '.g-dia{flex:none;width:54px;border-radius:16px;background:#fff;text-align:center;padding:8px 0;color:var(--suave);font-size:12px;cursor:pointer}' +
    '.g-dia b{display:block;font:700 18px "Sora",sans-serif;color:var(--verde)}.g-dia.ativo{background:var(--teal);color:#e6f4f1}.g-dia.ativo b{color:#fff}' +
    '.g-dia.hoje:not(.ativo){box-shadow:inset 0 0 0 1.5px #E58A1F}' +
    '.g-mesnav{display:flex;align-items:center;justify-content:space-between;margin:14px 0 4px;color:var(--verde);font:700 17px "Sora",sans-serif}' +
    '.g-mesnav button{width:36px;height:36px;margin:0;padding:0;border-radius:50%;background:#fff;color:var(--teal);font-size:20px;display:grid;place-items:center}' +
    '.g-seg{display:grid;grid-template-columns:1fr 1fr;background:#fff;border-radius:999px;padding:4px}' +
    '.g-seg button{margin:0;padding:10px 6px;border-radius:999px;background:none;color:var(--suave);font-size:12.5px;text-transform:none;letter-spacing:0}' +
    '.g-seg button.ativo{background:var(--verde);color:#fff}' +
    '.g-total{background:var(--verde);color:#fff;border-radius:22px;padding:16px 18px;margin-top:12px}.g-total.pag{background:var(--teal)}' +
    '.g-total small{color:#cfe4dd;font-size:13px}.g-total b{display:block;font:700 26px "Sora",sans-serif;margin-top:4px}' +
    '.g-total .lin{display:flex;justify-content:space-between;gap:8px;margin-top:10px;font-size:13px;color:#cfe4dd}' +
    // Cartão de lista (empresa, motorista)
    '.g-l{display:flex;align-items:center;gap:12px;background:#fff;border-radius:20px;padding:12px 14px;margin-bottom:10px;cursor:pointer}' +
    '.g-l .av{width:46px;height:46px;border-radius:14px;background:var(--menta);display:grid;place-items:center;font:700 15px "Sora";color:var(--verde);flex:none}' +
    '.g-l .tx{flex:1;min-width:0}.g-l .tx b{display:block;color:var(--verde);font-size:15px}.g-l .tx small{color:var(--suave);font-size:12.5px}' +
    '.g-l .dir{text-align:right;font-size:12px;color:var(--suave)}.g-l .dir b{display:block;font:700 15px "Sora",sans-serif;color:var(--verde);white-space:nowrap}' +
    // Quadrados de cadastro
    '.g-grade{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.g-tile{background:#fff;border-radius:22px;padding:16px 14px;min-height:112px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer}' +
    '.g-tile .ic{width:42px;height:42px;border-radius:14px;background:var(--menta);color:var(--verde);display:grid;place-items:center}' +
    '.g-tile b{color:var(--verde);font-size:15px;margin-top:10px}.g-tile small{color:var(--suave);font-size:12px}' +
    '.g-tile.novo{grid-column:1/-1;min-height:0;flex-direction:row;align-items:center;gap:12px;justify-content:flex-start}.g-tile.novo b{margin:0}' +
    '.g-tile.novo .ic{background:#E58A1F;color:#fff}' +
    '.g-voltar{display:inline-flex;align-items:center;gap:4px;width:auto;margin:14px 0 4px;padding:0;background:none;color:var(--teal);text-transform:none;letter-spacing:0;font-size:14px}' +
    '.g-voltar svg{width:18px;height:18px}' +
    '.g-bt2{background:#fff;color:var(--teal);border:1.5px solid var(--teal)}' +
    // Barras de filtro e botões das telas antigas, no estilo novo
    'body.gapp .barra select,body.gapp .barra input{border-radius:999px;background:#fff}' +
    'body.gapp #vDia{display:none}body.gapp #blocoViagens .barra{margin-top:12px}body.gapp #blocoContas{margin-top:16px}body.gapp #blocoViagens .barra button{flex:1 1 100%;padding:13px}' +
    'body.gapp .pendente{background:#fff;border-radius:22px}' +
    'body.gapp .mg-resumo div{background:#fff;border-radius:18px}' +
    'body.gapp .mg-ficha,body.gapp .formcad{background:#fff;border-radius:22px}' +
    'body.gapp #relatorio{background:#fff;border-radius:22px;padding:14px;margin-top:12px}' +
    // TABELAS viram CARTÕES (cada linha é um cartão; o título da coluna aparece antes do valor)
    'body.gapp .rolar{border:0;overflow:visible;max-width:none}' +
    'table.gcards,table.gcards tbody,table.gcards tr,table.gcards td{display:block}' +
    'table.gcards{background:none;font-size:13px}table.gcards thead{display:none}' +
    'table.gcards tr{display:flex;flex-wrap:wrap;align-items:center;gap:3px 12px;background:#fff;border-radius:20px;padding:12px 14px;margin-bottom:10px;border-left:6px solid var(--teal)}' +
    'table.gcards tr.clica:hover td{background:none}table.gcards tr.clica:hover{box-shadow:0 0 0 1.5px var(--teal)}' +
    'table.gcards td{border:0!important;padding:0!important;color:var(--suave);font-size:12.5px}' +
    'table.gcards td.vazio{display:none}' +
    'table.gcards td.tit{flex:1 1 60%;font:700 15px "Sora",sans-serif;color:var(--verde)}' +
    'table.gcards td.ft{flex:none}table.gcards td.ft img{width:56px;height:40px;border-radius:10px}' +
    'table.gcards td.ft+td.tit{flex-basis:50%}' +
    'table.gcards td:not(.tit):not(.ft)[data-label]:not([data-label=""])::before{content:attr(data-label) ": ";font-weight:700;color:var(--verde)}' +
    '#mgLista table.gcards td[data-label="Situação"],#mgLista table.gcards td[data-label="Bairro"],#mgLista table.gcards td[data-label="Avulsas"],' +
    '#mgLista table.gcards td[data-label="Vouchers assinados"],#mgLista table.gcards td[data-label="Cidade"]{display:none}' +
    // Barra de abas embaixo (5 abas)
    '.g-abas{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:560px;background:#fff;border-top:1px solid var(--linha);display:grid;grid-template-columns:repeat(5,1fr);padding:6px 0 10px;z-index:10}' +
    '.g-abas button{margin:0;background:none;color:#8a9692;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;font-size:11px;text-transform:none;letter-spacing:0;font-weight:600;position:relative}' +
    '.g-abas button.ativo{color:#E58A1F}' +
    '.g-abas i{position:absolute;top:0;left:56%;background:#c43c3c;color:#fff;font-style:normal;font-size:10px;font-weight:700;border-radius:999px;padding:1px 6px}' +
    '.assinatura-fundo{z-index:30!important}' +
    '@media print{.g-abas,#gApp{display:none!important}}';
  document.head.append(css);
}

// ---------- TABELAS VIRAM CARTÕES ----------
// Usamos a função antiga (cadastros.js) e só marcamos cada coluna com o nome dela.
const desenharTabelaAntiga = desenharTabela;
desenharTabela = function (onde, titulos, linhas, celula, aoClicar) {
  const t = desenharTabelaAntiga(onde, titulos, linhas, celula, aoClicar);
  t.classList.add('gcards');
  t.querySelectorAll('tbody tr').forEach((tr) => {
    let temTitulo = false;
    [...tr.cells].forEach((td, i) => {
      td.dataset.label = titulos[i] || '';
      if (td.querySelector('img, .mg-foto') && !td.querySelector('select')) td.classList.add('ft');
      else if (!td.textContent.trim() && !td.children.length) td.classList.add('vazio');
      else if (!temTitulo && !td.querySelector('select')) { td.classList.add('tit'); temTitulo = true; }
    });
  });
  return t;
};

// ---------- MONTAR O APLICATIVO ----------
async function iniciarAppGestor() {
  estilosGestorApp();
  document.body.classList.add('gapp');
  GA.mes = mesAtual();
  const { data: coop } = await banco.from('cooperativas').select('nome, logo').maybeSingle();
  GA.coop = coop ? coop.nome : 'Rota RHAqui'; GA.logo = coop && coop.logo;
  let app = $('gApp');
  if (!app) {
    app = gEl('div', 'gapp'); app.id = 'gApp';
    $('painel').prepend(app);
    const nav = gEl('nav', 'g-abas gapp');
    [['inicio', 'Início'], ['viagens', 'Viagens'], ['contas', 'Contas'], ['motoristas', 'Motoristas'], ['cadastros', 'Cadastros']].forEach(([id, rot]) => {
      const b = gEl('button'); b.type = 'button'; b.dataset.aba = id;
      b.innerHTML = GICONES[id] + '<span></span>'; b.querySelector('span').textContent = rot;
      b.onclick = () => abrirAbaGestor(id); nav.append(b);
    });
    document.body.append(nav);
  }
  contarPendentes();
  abrirAbaGestor(GA.aba);
}

// Bolinha vermelha na aba Motoristas: quantos esperam aprovação.
async function contarPendentes() {
  const { count } = await banco.from('perfis').select('id', { count: 'exact', head: true }).eq('papel', 'motorista').eq('situacao', 'pendente');
  const b = document.querySelector('.g-abas button[data-aba="motoristas"]'); if (!b) return;
  let i = b.querySelector('i'); if (!i) { i = gEl('i'); b.append(i); }
  i.textContent = count || ''; i.hidden = !count;
  return count || 0;
}

function abrirAbaGestor(id) {
  GA.aba = id;
  document.querySelectorAll('.g-abas button').forEach((b) => b.classList.toggle('ativo', b.dataset.aba === id));
  ['blocoViagens', 'blocoContas', 'blocoMotoristasG', 'blocoCadastros'].forEach((x) => { if ($(x)) $(x).hidden = true; });
  // A caixa "Envie sua foto" (de quem ainda não tem foto) aparece só no Início.
  if ($('blocoFoto')) $('blocoFoto').hidden = id !== 'inicio' || !!perfil.foto;
  const app = $('gApp'); app.innerHTML = '';
  app.append(gCabecalho());
  if (id === 'inicio') gTelaInicio(app);
  if (id === 'viagens') gTelaViagens(app);
  if (id === 'contas') gTelaContas(app);
  if (id === 'motoristas') gTelaMotoristas(app);
  if (id === 'cadastros') gTelaCadastros(app);
  window.scrollTo(0, 0);
}

// Topo: logo + nome da cooperativa + olhinho (o mesmo do motorista: esconde os valores em reais).
function gCabecalho() {
  const c = gEl('div', 'g-cab');
  const im = gEl('img', 'logo'); im.src = GA.logo || '/img/rhaqui_logo_verde.webp'; im.alt = GA.coop;
  const tx = gEl('div'); tx.append(gEl('div', 'rot', 'Cooperativa'), gEl('div', 'coop', GA.coop));
  const olho = gEl('button', 'olhinho'); olho.type = 'button';
  olho.title = MOT.esconder ? 'Mostrar valores' : 'Esconder valores';
  olho.innerHTML = MOT.esconder ? ICONES.olhoFechado : ICONES.olho;
  olho.onclick = () => {
    MOT.esconder = !MOT.esconder;
    try { localStorage.setItem('rotaEsconder', MOT.esconder ? '1' : '0'); } catch (e) { /* sem problema */ }
    abrirAbaGestor(GA.aba);
  };
  c.append(im, tx, olho);
  return c;
}
function gSecao(onde, texto, link, aoClicar) {
  const s = gEl('div', 'g-sec', texto);
  if (link) { const a = gEl('a', null, link); a.onclick = aoClicar; s.append(a); }
  onde.append(s); return s;
}
function gOla(onde, sub) {
  const d = gEl('div', 'g-ola');
  const av = gEl('div', 'av', gIniciais(perfil.nome));
  if (perfil.foto) linkDaFoto(perfil.foto).then((l) => { if (l) { const i = gEl('img', 'av'); i.src = l; i.alt = ''; av.replaceWith(i); } });
  const t = gEl('div'); t.append(gEl('small', null, sub), gEl('b', null, 'Olá, ' + perfil.nome.split(' ')[0] + '!'));
  d.append(av, t); onde.append(d);
}

// ---------- SOMAS DO MÊS (usadas no Início e em Contas) ----------
async function gTotaisMes(mes) {
  const [ini, fim, d1, d2] = faixaDoMes(mes);
  const [vs, avs, emps] = await Promise.all([
    banco.from('viagens').select('empresa_id, valor, valor_motorista, motorista_id, motorista_nome, perfis(nome)')
      .eq('status', 5).is('avulsa_id', null).gte('saida_prevista', ini).lt('saida_prevista', fim),
    banco.from('avulsas').select('empresa_id, valor_empresa, valor_motorista, valor_passageiro, passageiro_pagou, motorista_id, perfis(nome)')
      .eq('status', 'feita').gte('data', d1).lt('data', d2),
    banco.from('empresas').select('id, nome').order('nome'),
  ]);
  const T = { receber: 0, pagar: 0, viagens: 0, avulsas: 0, semValor: 0, empresas: {}, motoristas: {} };
  for (const e of emps.data || []) T.empresas[e.id] = { id: e.id, nome: e.nome, viagens: 0, avulsas: 0, total: 0 };
  const emp = (id) => (T.empresas[id] = T.empresas[id] || { id, nome: 'Sem empresa', viagens: 0, avulsas: 0, total: 0 });
  const mot = (nome) => (T.motoristas[nome] = T.motoristas[nome] || { nome, viagens: 0, avulsas: 0, total: 0, semValor: 0 });
  for (const v of vs.data || []) {
    T.viagens++; T.receber += Number(v.valor || 0); T.pagar += Number(v.valor_motorista || 0);
    const e = emp(v.empresa_id); e.viagens++; e.total += Number(v.valor || 0);
    const m = mot(v.perfis ? v.perfis.nome : (v.motorista_nome || 'Sem motorista')); m.viagens++;
    if (v.valor_motorista == null) { m.semValor++; T.semValor++; } else m.total += Number(v.valor_motorista);
  }
  for (const a of avs.data || []) {
    const emMaos = a.passageiro_pagou ? Math.min(Number(a.valor_passageiro || 0), Number(a.valor_motorista || 0)) : 0;
    T.avulsas++; T.receber += Number(a.valor_empresa || 0); T.pagar += Number(a.valor_motorista || 0) - emMaos;
    const e = emp(a.empresa_id); e.avulsas++; e.total += Number(a.valor_empresa || 0);
    const m = mot(a.perfis ? a.perfis.nome : 'Sem motorista'); m.avulsas++; m.total += Number(a.valor_motorista || 0);
  }
  return T;
}

function gCartaoMes(classe, icone, titulo, total, rotulo, qtd, aoClicar) {
  const c = gEl('div', 'g-mcard ' + classe);
  c.innerHTML = '<div class="topo-m"><div class="ic">' + icone + '</div><div class="tit"><span></span><small></small></div><div class="val"></div></div><div class="rod"><span></span><b></b></div>';
  c.querySelector('.tit span').textContent = MESES[Number(GA.mes.slice(5)) - 1];
  c.querySelector('.tit small').textContent = titulo;
  c.querySelector('.val').textContent = gv(total);
  c.querySelector('.rod span').textContent = rotulo; c.querySelector('.rod b').textContent = qtd;
  c.onclick = aoClicar;
  return c;
}

// ---------- INÍCIO ----------
async function gTelaInicio(app) {
  gOla(app, 'Gestor');
  const avisos = gEl('div'); gSecao(app, 'Precisa de você'); app.append(avisos);
  const hoje = hojeISO(); const limite = gSomaDias(hoje, 30);
  const dataTxt = new Date(hoje + 'T12:00:00Z').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', timeZone: 'UTC' });
  gSecao(app, 'Hoje · ' + dataTxt); const kpis = gEl('div', 'g-kpis'); app.append(kpis);
  gSecao(app, 'Mês atual'); const mes = gEl('div', 'g-mes2'); app.append(mes);
  gSecao(app, 'Próximas viagens', 'Ver todas', () => abrirAbaGestor('viagens')); const prox = gEl('div'); app.append(prox);
  app.append(gRodape());

  const [ini, fim] = faixaDoDia(hoje);
  const [pend, cnh, carros, mots, vs, T] = await Promise.all([
    banco.from('perfis').select('nome').eq('papel', 'motorista').eq('situacao', 'pendente').order('nome'),
    banco.from('perfis').select('nome, cnh_vence').eq('papel', 'motorista').eq('situacao', 'ativo').lte('cnh_vence', limite).order('cnh_vence'),
    banco.from('carros').select('placa, modelo, vence_licenciamento, vence_seguro'),
    banco.from('perfis').select('status').eq('papel', 'motorista').eq('situacao', 'ativo'),
    banco.from('viagens').select('id, status, saida_prevista, descricao, sentido, motorista_id, confirmacao, motivo_nao_fiz, perfis(nome), viagem_passageiros(passageiro_id)')
      .gte('saida_prevista', ini).lte('saida_prevista', fim).order('saida_prevista'),
    gTotaisMes(GA.mes),
  ]);
  if (GA.aba !== 'inicio') return;   // a pessoa já trocou de aba

  // Avisos
  const alerta = (classe, icone, titulo, sub, aoClicar) => {
    const okAntes = avisos.querySelector('.g-ok'); if (okAntes) okAntes.remove();   // chegou um aviso: tira o "Tudo em dia"
    const a = gEl('div', 'g-alerta ' + classe);
    a.innerHTML = '<div class="ic">' + icone + '</div><div><b></b><small></small></div><span class="ir">Ver ›</span>';
    a.querySelector('b').textContent = titulo; a.querySelector('small').textContent = sub; a.onclick = aoClicar;
    avisos.append(a);
  };
  const p = pend.data || [];
  if (p.length) alerta('', GICONES.alerta, p.length + (p.length > 1 ? ' motoristas esperando aprovação' : ' motorista esperando aprovação'),
    p.map((x) => x.nome.split(' ')[0]).join(', '), () => abrirAbaGestor('motoristas'));
  banco.from('avulsas').select('passageiro_nome, empresas(nome)').eq('status', 'pedida').then(({ data: ped }) => {
    if (ped && ped.length && GA.aba === 'inicio') alerta('', GICONES.alerta, ped.length + (ped.length > 1 ? ' pedidos de viagem avulsa' : ' pedido de viagem avulsa'),
      ped.slice(0, 3).map((x) => (x.empresas ? x.empresas.nome + ': ' : '') + (x.passageiro_nome || '')).join(' · '), () => gAbrirAvulsas());
  });
  // Pedidos de antecipação dos motoristas (gestao.js).
  banco.from('antecipacoes').select('valor, perfis(nome)').eq('status', 'pedida').then(({ data: ant }) => {
    if (ant && ant.length && GA.aba === 'inicio') alerta('', GICONES.pagar, ant.length + (ant.length > 1 ? ' pedidos de antecipação' : ' pedido de antecipação'),
      ant.slice(0, 3).map((x) => (x.perfis ? x.perfis.nome.split(' ')[0] : '') + ' ' + gv(x.valor)).join(' · '), () => { GA.conta = 'pagar'; abrirAbaGestor('contas'); });
  });
  const dias = (d) => Math.round((new Date(d + 'T12:00:00Z') - new Date(hoje + 'T12:00:00Z')) / 86400000);
  const quando = (d) => (dias(d) < 0 ? 'venceu em ' + dataBR(d) : dias(d) === 0 ? 'vence hoje' : 'vence em ' + dias(d) + ' dia(s)');
  for (const m of cnh.data || []) alerta(dias(m.cnh_vence) <= 7 ? 'ver' : '', GICONES.doc, 'CNH de ' + m.nome.split(' ')[0] + ' ' + quando(m.cnh_vence),
    'Peça a CNH nova ao motorista', () => abrirAbaGestor('motoristas'));
  for (const c of carros.data || []) {
    for (const [campo, nome] of [['vence_licenciamento', 'Licenciamento'], ['vence_seguro', 'Seguro']]) {
      if (c[campo] && c[campo] <= limite) alerta(dias(c[campo]) <= 7 ? 'ver' : '', GICONES.doc, nome + ' do carro ' + c.placa + ' ' + quando(c[campo]),
        c.modelo || '', () => { abrirAbaGestor('cadastros'); gAbrirCadastro('carros'); });
    }
  }
  const vh = vs.data || [];
  const semMot = vh.filter((v) => !v.motorista_id && v.status < 5).length;
  if (semMot) alerta('ver', GICONES.viagens, semMot + ' viagem(ns) de hoje sem motorista', 'Toque para escolher quem faz', () => abrirAbaGestor('viagens'));
  if (!avisos.children.length) avisos.append(gEl('div', 'g-ok', '✔ Tudo em dia. Nada pendente agora.'));

  // Números de hoje
  const st = (mots.data || []).map((m) => m.status);
  [[vh.length, 'viagens'], [st.filter((s) => s === 'em_rota').length, 'em rota agora'], [st.filter((s) => s === 'disponivel').length, 'motoristas livres']]
    .forEach(([n, t]) => { const k = gEl('div', 'g-kpi'); k.append(gEl('b', null, n), gEl('small', null, t)); kpis.append(k); });

  // Mês (o A RECEBER só aparece com a senha dos valores: gestao.js)
  const cartaoRec = gCartaoMes('rec', GICONES.receber, 'A receber das empresas', T.receber, 'Viagens', T.viagens + T.avulsas, () => { GA.conta = 'receber'; abrirAbaGestor('contas'); });
  if (valoresOcultos()) { cartaoRec.querySelector('.val').textContent = 'R$ •••• 🔒'; cartaoRec.onclick = () => pedirSenhaValores(() => abrirAbaGestor('inicio')); }
  mes.append(
    cartaoRec,
    gCartaoMes('pag', GICONES.pagar, 'A pagar aos motoristas', T.pagar, 'Motoristas', Object.keys(T.motoristas).length, () => { GA.conta = 'pagar'; abrirAbaGestor('contas'); }));

  // Próximas viagens (as que ainda não terminaram)
  const abertas = vh.filter((v) => v.status < 5).slice(0, 3);
  if (!abertas.length) prox.append(gEl('div', 'g-ok', vh.length ? 'Todas as viagens de hoje já terminaram.' : 'Nenhuma viagem hoje.'));
  for (const v of abertas) prox.append(gCartaoViagem(v, null));
}

// ---------- VIAGENS ----------
function gTelaViagens(app) {
  // Botão exclusivo do Benefício Viagem Avulsa (com a bolinha dos pedidos novos das empresas).
  const av = gEl('button', 'g-avulsa'); av.type = 'button';
  av.innerHTML = '<span class="ic">🎁</span><span class="tx"><b>Viagem avulsa (benefício)</b><small>Pedidos das empresas, link de solicitação e motorista</small></span><i hidden></i>';
  av.onclick = () => gAbrirAvulsas();
  app.append(av);
  // Viagem fora dos roteiros (gestao.js).
  const ex = gEl('button', 'g-extra'); ex.type = 'button';
  ex.innerHTML = '<span class="ic">➕</span><span class="tx"><b>Viagem extra (fora do roteiro)</b><small>Criar uma viagem só para um dia: hora extra, troca de turno, reforço</small></span>';
  ex.onclick = () => gAbrirViagemExtra();
  app.append(ex);
  banco.from('avulsas').select('id', { count: 'exact', head: true }).eq('status', 'pedida').then(({ count }) => {
    if (count) { const i = av.querySelector('i'); i.hidden = false; i.textContent = count + (count > 1 ? ' pedidos novos' : ' pedido novo'); }
  });
  gSecao(app, 'Viagens do dia');
  const dias = gEl('div', 'g-dias'); app.append(dias);
  const hoje = hojeISO(); const escolhido = $('vDia').value || hoje;
  const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  for (let n = -7; n <= 14; n++) {
    const d = gSomaDias(escolhido < gSomaDias(hoje, -7) || escolhido > gSomaDias(hoje, 14) ? escolhido : hoje, n);
    const b = gEl('div', 'g-dia' + (d === escolhido ? ' ativo' : '') + (d === hoje ? ' hoje' : ''));
    b.append(SEM[new Date(d + 'T12:00:00Z').getUTCDay()]); b.append(gEl('b', null, d.slice(8)));
    b.title = dataBR(d);
    b.onclick = () => { $('vDia').value = d; dias.querySelectorAll('.g-dia').forEach((x) => x.classList.toggle('ativo', x === b)); listarViagensDoDia(); };
    dias.append(b);
  }
  setTimeout(() => { const a = dias.querySelector('.ativo'); if (a) dias.scrollLeft = a.offsetLeft - dias.offsetWidth / 2 + 27; }, 0);
  $('vDia').value = escolhido;
  $('blocoViagens').hidden = false; app.after($('blocoViagens'));
  listarViagensDoDia();
}

// Cartão de UMA viagem (no Início e em Viagens). Se vier a lista de motoristas, mostra a escolha do motorista.
function gCartaoViagem(v, escolha) {
  const semMot = !v.motorista_id && v.status < 5;
  const classe = v.status >= 5 ? 'feita' : v.status >= 2 ? 'and' : semMot ? 'sem' : '';
  const c = gEl('div', 'g-v ' + classe);
  c.append(gEl('div', 'faixa'));
  const meio = gEl('div', 'meio');
  const tipo = gEl('small'); tipo.append('Sentido: '); tipo.append(gEl('b', null, v.sentido || '')); meio.append(tipo);
  meio.append(gEl('div', 'traj', v.descricao || 'Viagem'));
  const qtd = (v.viagem_passageiros || []).length;
  const mot = gEl('div', 'mot');
  const nome = v.perfis ? v.perfis.nome : v.motorista_nome;
  if (escolha) { mot.append(escolha); }
  else {
    const mini = gEl('span', 'g-mini', nome ? gIniciais(nome) : '?'); if (!nome) mini.style.cssText = 'background:#fbe3e3;color:#c43c3c';
    mot.append(mini, (nome ? nome.split(' ').slice(0, 2).join(' ') : 'Sem motorista') + ' · ' + qtd + ' passag.');
  }
  meio.append(mot);
  c.append(meio);
  const h = gEl('div', 'hora'); h.append('Horário'); h.append(gEl('b', null, horaDe(v.saida_prevista)));
  const pill = v.confirmacao === 'nao_fiz' ? ['ver', 'Não feita ✖'] : v.status >= 5 ? ['cinza', v.confirmacao === 'fiz' ? 'Feita ✔ (confirmada)' : 'Feita ✔']
    : v.status >= 2 ? ['lar', 'Em rota'] : semMot ? ['ver', 'Falta motorista'] : ['', 'Agendada'];
  h.append(gEl('span', 'g-pill ' + pill[0], pill[1]));
  // O motorista disse que não fez: o motivo aparece no cartão.
  if (v.confirmacao === 'nao_fiz') meio.append(gEl('small', 'g-motivo', '✖ Motorista: ' + (v.motivo_nao_fiz || 'não fez')));
  c.append(h);
  return c;
}

// Troca a lista de viagens (tabela) por cartões. viagens.js chama esta função quando muda o dia ou gera viagens.
listarViagensDoDia = async function () {
  const lista = $('vLista'); lista.textContent = 'Carregando...';
  const [ini, fim] = faixaDoDia($('vDia').value);
  const [r, motsR, carrosR] = await Promise.all([
    banco.from('viagens').select('*, perfis(nome), viagem_passageiros(presente, assinado_em, passageiros(nome))')
      .gte('saida_prevista', ini).lte('saida_prevista', fim).order('saida_prevista'),
    banco.from('perfis').select('*').eq('papel', 'motorista').order('nome'),
    banco.from('carros').select('id, motorista_id'),
  ]);
  if (r.error) { lista.textContent = 'Não deu certo: ' + r.error.message; return; }
  const viagens = r.data || []; const mots = (motsR.data || []).filter((m) => !m.situacao || m.situacao === 'ativo');
  lista.innerHTML = '';
  // Resumo do dia
  const rec = viagens.reduce((t, v) => t + Number(v.valor || 0), 0), pag = viagens.reduce((t, v) => t + Number(v.valor_motorista || 0), 0);
  const k = gEl('div', 'g-kpis'); k.style.marginTop = '12px';
  [[viagens.length, 'viagens'], [gvr(rec).replace(',00', ''), 'a receber'], [gv(pag).replace(',00', ''), 'a pagar']].forEach(([n, t], i) => {
    const d = gEl('div', 'g-kpi'); const b = gEl('b', null, n); if (i) b.style.cssText = 'font-size:16px;line-height:28px';
    d.append(b, gEl('small', null, t)); k.append(d);
  });
  $('blocoViagens').querySelector('.barra').before(k);
  if ($('gKpisDia')) $('gKpisDia').remove(); k.id = 'gKpisDia';
  if (!viagens.length) { lista.append(gEl('div', 'g-ok', 'Nenhuma viagem nesse dia. Toque em "Gerar viagens pelos roteiros".')); return; }
  gSecao(lista, viagens.length + (viagens.length > 1 ? ' viagens' : ' viagem'));
  const ICONE = { disponivel: '🟢', descansando: '😴', manutencao: '🔧', em_rota: '🚐' };
  for (const v of viagens) {
    // Escolher o motorista no próprio cartão: grava o motorista e o carro dele.
    const sel = gEl('select'); sel.setAttribute('aria-label', 'Motorista');
    sel.append(new Option(v.motorista_nome || '⚠ Escolher motorista...', ''));
    for (const m of mots) {
      // Motorista suspenso nesse dia aparece apagado (não dá para escolher).
      const susp = suspensoNoDia(m, $('vDia').value);
      const o = new Option((susp ? '🚫' : ICONE[m.status] || '') + ' ' + m.nome + (susp ? ' (suspenso até ' + dataLonga(m.suspenso_ate) + ')' : ''), m.id);
      o.disabled = susp && m.id !== v.motorista_id; sel.append(o);
    }
    sel.value = v.motorista_id || '';
    sel.disabled = v.status >= 5;
    sel.onchange = async () => {
      const carro = (carrosR.data || []).find((c) => c.motorista_id === sel.value);
      const { error: e } = await banco.from('viagens').update({ motorista_id: sel.value || null, carro_id: carro ? carro.id : null }).eq('id', v.id);
      $('vMsg').textContent = e ? 'Não deu certo: ' + e.message : 'Motorista salvo.';
      if (!e) listarViagensDoDia();
    };
    const c = gCartaoViagem(v, sel);
    const meio = c.querySelector('.meio');
    const pas = (v.viagem_passageiros || []).map((p) => (p.passageiros ? p.passageiros.nome.split(' ')[0] : '') +
      (p.presente === false ? ' (faltou)' : p.assinado_em ? ' ✔' : '')).filter(Boolean).join(', ') || v.passageiros_texto;
    if (pas) meio.append(gEl('div', 'pas', '👥 ' + pas));
    const din = gEl('div', 'din'); din.append('Receber '); din.append(gEl('b', null, gvr(v.valor))); din.append(' · Pagar '); din.append(gEl('b', null, gv(v.valor_motorista)));
    meio.append(din);
    if (v.status === 0) {
      const a = gEl('a', null, 'cancelar');
      a.onclick = async () => {
        if (!confirm('Cancelar esta viagem? Ela some da lista e da prestação de contas.')) return;
        await banco.from('viagens').delete().eq('id', v.id);
        listarViagensDoDia();
      };
      c.querySelector('.hora').append(a);
    }
    lista.append(c);
  }
};

// ---------- CONTAS ----------
async function gTelaContas(app) {
  gSecao(app, 'Prestação de contas');
  const seg = gEl('div', 'g-seg');
  [['receber', 'A receber · empresas'], ['pagar', 'A pagar · motoristas']].forEach(([id, t]) => {
    const b = gEl('button', GA.conta === id ? 'ativo' : '', t); b.type = 'button';
    b.onclick = () => { GA.conta = id; abrirAbaGestor('contas'); }; seg.append(b);
  });
  app.append(seg);
  const nav = gEl('div', 'g-mesnav');
  const mudar = (n) => { const [a, m] = GA.mes.split('-').map(Number); const d = new Date(Date.UTC(a, m - 1 + n, 15)); GA.mes = d.toISOString().slice(0, 7); abrirAbaGestor('contas'); };
  const ant = gEl('button', null, '‹'); ant.type = 'button'; ant.onclick = () => mudar(-1);
  const prox = gEl('button', null, '›'); prox.type = 'button'; prox.onclick = () => mudar(1);
  nav.append(ant, gEl('span', null, nomeDoMes(GA.mes)), prox); app.append(nav);
  const receber = GA.conta === 'receber';
  // A RECEBER só com a senha dos valores (gestao.js).
  if (receber && valoresOcultos()) { gTelaTrancada(app); return; }
  if (receber) gLinksSenha(app);
  const corpo = gEl('div', null); corpo.append(gEl('p', 'pequeno', 'Somando...')); app.append(corpo);
  const T = await gTotaisMes(GA.mes);
  if (GA.aba !== 'contas') return;
  corpo.innerHTML = '';
  const tot = gEl('div', 'g-total' + (receber ? '' : ' pag'));
  tot.append(gEl('small', null, receber ? 'Total a receber no mês' : 'Total a pagar no mês'), gEl('b', null, gv(receber ? T.receber : T.pagar)));
  const lin = gEl('div', 'lin');
  const empresasComValor = Object.values(T.empresas).filter((e) => e.viagens || e.avulsas);
  lin.append(gEl('span', null, receber ? T.viagens + ' viagens · ' + empresasComValor.length + ' empresa(s)' : T.viagens + ' viagens · ' + Object.keys(T.motoristas).length + ' motorista(s)'),
    gEl('span', null, T.avulsas + ' avulsa(s)'));
  tot.append(lin); corpo.append(tot);
  // A PAGAR: dia do pagamento, pedidos de antecipação e saldo do dia do pagamento (gestao.js).
  const antecipado = receber ? {} : await gBlocoPagar(corpo, GA.mes, T.pagar);
  if (GA.aba !== 'contas') return;
  if (!receber && T.semValor) corpo.append(gEl('p', 'pequeno', '⚠ ' + T.semValor + ' viagem(ns) sem "valor a pagar ao motorista". Preencha o valor no roteiro.'));
  gSecao(corpo, receber ? 'Por empresa' : 'Por motorista');
  const itens = receber ? Object.values(T.empresas) : Object.values(T.motoristas).sort((a, b) => a.nome.localeCompare(b.nome));
  if (!itens.length) corpo.append(gEl('div', 'g-ok', 'Nada neste mês.'));
  for (const x of itens) {
    const l = gEl('div', 'g-l');
    const tx = gEl('div', 'tx'); tx.append(gEl('b', null, x.nome), gEl('small', null, x.viagens + ' viagem(ns)' + (x.avulsas ? ' · ' + x.avulsas + ' avulsa(s)' : '') + (x.semValor ? ' · ' + x.semValor + ' sem valor' : '') +
      (antecipado[x.nome] ? ' · antecipado ' + gv(antecipado[x.nome]) : '')));
    const dir = gEl('div', 'dir'); dir.append(gEl('b', null, gv(x.total)), gEl('span', 'g-pill', 'Ver relatório ›'));
    l.append(gEl('div', 'av', gIniciais(x.nome)), tx, dir);
    l.onclick = () => gRelatorio(receber ? 'empresa:' + x.id : 'motoristas');
    corpo.append(l);
  }
  const imp = gEl('button', 'g-bt2', receber ? 'Relatório completo / PDF' : 'Relatório dos motoristas / PDF'); imp.type = 'button';
  imp.onclick = () => gRelatorio(receber ? (empresasComValor[0] ? 'empresa:' + empresasComValor[0].id : $('cTipo').options[0].value) : 'motoristas');
  corpo.append(imp);
}

// Mostra o relatório detalhado (contas.js) logo abaixo, pronto para imprimir ou salvar em PDF.
function gRelatorio(tipo) {
  if (tipo.startsWith('empresa:') && valoresOcultos()) { pedirSenhaValores(() => gRelatorio(tipo)); return; }
  $('cMes').value = GA.mes;
  if ([...$('cTipo').options].some((o) => o.value === tipo)) $('cTipo').value = tipo;
  $('blocoContas').hidden = false; $('gApp').after($('blocoContas'));
  gerarRelatorio();
  setTimeout(() => $('blocoContas').scrollIntoView({ behavior: 'smooth' }), 50);
}

// ---------- MOTORISTAS ----------
function gTelaMotoristas(app) {
  gSecao(app, 'Motoristas');
  $('blocoMotoristasG').hidden = false; app.after($('blocoMotoristasG'));
  if (typeof carregarMotoristasG === 'function') carregarMotoristasG().then(contarPendentes);
}

// ---------- CADASTROS ----------
function gTelaCadastros(app) {
  if (GA.cadastro) { gAbrirCadastro(GA.cadastro); return; }
  gOla(app, 'Gestor');
  gSecao(app, 'Cadastros');
  const grade = gEl('div', 'g-grade'); app.append(grade);
  for (const nome of Object.keys(RECEITAS)) {
    const rc = RECEITAS[nome]; if (rc.oculto) continue;
    const t = gEl('div', 'g-tile' + (nome === 'convites' ? ' novo' : ''));
    t.innerHTML = '<div class="ic">' + (GICONES[nome] || GICONES.cadastros) + '</div>';
    const tx = gEl('div'); tx.append(gEl('b', null, rc.titulo), gEl('br'), gEl('small', null, nome === 'convites' ? 'pré-cadastro por CPF' : '...'));
    t.append(tx);
    t.onclick = () => gAbrirCadastro(nome);
    grade.append(t);
    // Quantos registros tem (só o número, sem baixar tudo).
    if (nome !== 'convites') {
      let q = banco.from(rc.tabela).select('*', { count: 'exact', head: true });
      if (rc.filtro) q = rc.filtro(q);
      q.then(({ count }) => { if (count != null) t.querySelector('small').textContent = count + (count === 1 ? ' cadastrado' : ' cadastrados'); });
    }
  }
  const sair = gEl('button', 'g-bt2', 'Sair'); sair.type = 'button'; sair.style.marginTop = '16px';
  sair.onclick = () => $('sair').click();
  app.append(sair);
  app.append(gRodape());
}

function gAbrirCadastro(nome) {
  GA.cadastro = nome;
  const app = $('gApp');
  app.innerHTML = ''; app.append(gCabecalho());
  const v = gEl('button', 'g-voltar'); v.type = 'button'; v.innerHTML = ICONES.voltar + '<span>Cadastros</span>';
  v.onclick = () => { GA.cadastro = null; abrirAbaGestor('cadastros'); };
  app.append(v);
  gSecao(app, RECEITAS[nome].titulo);
  $('blocoCadastros').hidden = false; app.after($('blocoCadastros'));
  $('qualCadastro').hidden = true;      // a escolha agora é pelos quadrados
  $('novoCad').textContent = '+ Novo';
  abrirCadastro(nome);
}

// Tela do Benefício Viagem Avulsa (aberta pela aba Viagens; o "voltar" leva para Viagens).
function gAbrirAvulsas() {
  const app = $('gApp');
  app.innerHTML = ''; app.append(gCabecalho());
  const v = gEl('button', 'g-voltar'); v.type = 'button'; v.innerHTML = ICONES.voltar + '<span>Viagens</span>';
  v.onclick = () => abrirAbaGestor('viagens');
  app.append(v);
  gSecao(app, 'Viagem avulsa (benefício)');
  $('blocoCadastros').hidden = false; app.after($('blocoCadastros'));
  $('qualCadastro').hidden = true;
  $('novoCad').textContent = '+ Lançar avulsa';
  abrirCadastro('avulsas');
  window.scrollTo(0, 0);
}

function gRodape() {
  const r = gEl('div', 'fornecido');
  r.innerHTML = '<span>Sistema Rota · fornecido por</span><img src="/img/rhaqui_logo_verde.webp" alt="RHAqui">';
  return r;
}
