// ROTA RHAQUI · APP DO MOTORISTA (modo aula)
// Tela no estilo de aplicativo de celular, com 4 abas embaixo:
//   Início (foto, carro, status, ganhos do mês, programação do dia)
//   Vouchers (calendário: escolhe o dia e vê as viagens)
//   Ganhos (quanto recebeu em cada mês do ano)
//   Perfil (minha foto, meu carro, sair)
// Tocar numa viagem abre o VOUCHER: origem → destino, empresa, data, valor, passageiros, UMA assinatura e o botão Iniciar/Finalizar.
// Usa "banco", "eu", "perfil", "$" (do index.html) e "horaDe", "reais", "hojeISO", "posicao", "colherAssinatura" (de viagens.js).

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const diaBahia = (ts) => new Date(new Date(ts).getTime() - 3 * 3600000).toISOString().slice(0, 10);  // "2026-12-07"
const doisDig = (n) => String(n).padStart(2, '0');
let MOT = { aba: 'inicio', mesVisto: null, diaVisto: null, esconder: false, coop: '' };

// Guarda no celular se a pessoa quer esconder os valores (o "olhinho").
try { MOT.esconder = localStorage.getItem('rotaEsconder') === '1'; } catch (e) { /* sem problema */ }
const valor = (v) => (MOT.esconder ? 'R$ ••••' : reais(v || 0));

// Ícones simples (desenhos em SVG), para não depender de nada de fora.
const ICONES = {
  inicio: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  vouchers: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>',
  ganhos: '<svg viewBox="0 0 24 24"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>',
  perfil: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  entrada: '<svg viewBox="0 0 24 24"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M4 12h11M11 8l4 4-4 4"/></svg>',
  saida: '<svg viewBox="0 0 24 24"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M9 12h11M16 8l4 4-4 4"/></svg>',
  olho: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  olhoFechado: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/></svg>',
  voltar: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  fixo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  extra: '<svg viewBox="0 0 24 24"><path d="M5 17h14l-1.5-6.5A2 2 0 0 0 15.6 9H8.4a2 2 0 0 0-1.9 1.5zM7 17v2M17 17v2"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/></svg>',
};

function estilosMotorista() {
  if ($('estiloMot')) return;
  const css = document.createElement('style'); css.id = 'estiloMot';
  css.textContent =
    // O cartão branco some: a tela inteira vira o "aplicativo".
    'body.motorista{display:block;padding:0}' +
    'body.motorista .cartao{max-width:480px;margin:0 auto;overflow-x:hidden;border:0;border-radius:0;background:var(--creme);padding:16px 16px 96px;min-height:100vh}' +
    'body.motorista .cartao>.marca,body.motorista .topo,body.motorista #sair,body.motorista #aviso2{display:none!important}' +
    '.app svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.app-cab{display:flex;align-items:center;gap:12px;margin-bottom:4px}' +
    '.app-cab .logo{width:52px;height:52px;display:grid;place-items:center}' +
    '.app-cab .logo img{width:52px;height:52px;object-fit:contain}' +
    '.app-cab .rot{font-size:12px;color:var(--suave)}' +
    '.av-ganho{background:#fff;border-radius:14px;padding:12px 14px;margin:8px 0;box-shadow:0 1px 4px rgba(0,0,0,.08)}.av-ganho>b{display:block}.av-ganho small{color:#667}.av-ganho ul{list-style:none;margin:8px 0 0;padding:0}.av-ganho li b{white-space:nowrap}.av-ganho li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px dashed #e3e3e3;font-size:14px}.av-ganho li.ok{color:#1f7a4d}.av-ganho li.pend{color:#b86a10}' +
    '.app-cab .coop{font-family:"Sora",sans-serif;font-weight:700;font-size:18px;color:var(--verde);line-height:1.15}' +
    '.app-cab .eu{margin-left:auto;width:52px;height:52px;border-radius:14px;object-fit:cover;background:var(--menta);display:grid;place-items:center;font-weight:700;color:var(--verde)}' +
    '.olhinho{margin:0 0 0 auto;width:auto;background:none;color:#E58A1F;padding:6px}' +
    '.secao{display:flex;align-items:center;gap:12px;margin:20px 0 10px;color:var(--verde);font-size:16px;font-weight:600}' +
    '.secao::after{content:"";flex:1;height:1.5px;background:#E58A1F;opacity:.7}' +
    '.subtitulo{color:var(--verde);font-size:15px;border-bottom:1.5px solid #E58A1F;padding-bottom:4px;margin:6px 0 12px}' +
    '.heroi{display:grid;grid-template-columns:120px 1fr;gap:10px;align-items:center;margin-top:12px}' +
    '.heroi .foto{width:120px;height:140px;border-radius:22px;object-fit:cover;background:var(--menta);display:grid;place-items:center;font:700 30px "Sora";color:var(--verde)}' +
    '.heroi .carro{width:100%;height:140px;object-fit:contain}' +
    '.heroi .semcarro{height:140px;border-radius:22px;border:1.5px dashed var(--linha);display:grid;place-items:center;color:var(--suave);font-size:13px;text-align:center;padding:10px}' +
    '.nome-mot{margin:14px 0 0;font-size:14px;color:var(--suave)}.nome-mot b{font:700 22px "Sora",sans-serif;color:var(--verde);margin-left:4px}' +
    '.chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}' +
    '.chips button{width:auto;margin:0;white-space:nowrap;padding:8px 12px;font-size:12px;text-transform:none;letter-spacing:0;background:#fff;color:var(--verde);border:1.5px solid var(--linha)}' +
    '.chips button.ativo{background:var(--teal);color:#fff;border-color:var(--teal)}' +
    '.mes2{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.mcard{border-radius:22px;overflow:hidden;background:#fff}' +
    '.mcard .topo-m{padding:12px 14px;min-height:96px}' +
    '.mcard.fixo .topo-m{background:#e4e2dd}.mcard.extra .topo-m{background:var(--menta)}' +
    '.mcard .ic{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff}' +
    '.mcard.fixo .ic{background:var(--teal)}.mcard.extra .ic{background:var(--verde)}' +
    '.mcard .tit{float:right;text-align:right;font-weight:700;color:var(--verde);font-size:15px}.mcard .tit small{display:block;font-weight:400;color:var(--suave);font-size:12px}' +
    '.mcard .val{clear:both;margin-top:14px;font-size:17px;font-weight:700;color:var(--verde)}' +
    '.mcard .rod{display:flex;justify-content:space-between;padding:12px 14px;font-size:13px;color:var(--suave)}' +
    '.vcard{display:flex;align-items:stretch;background:#fff;border-radius:22px;overflow:hidden;margin-bottom:10px;cursor:pointer}' +
    '.vcard .faixa{width:16px;background:var(--teal)}.vcard.andamento .faixa{background:#E58A1F}.vcard.feita .faixa{background:#b9c2bf}' +
    '.vcard .meio{flex:1;padding:12px 12px;border-right:1.5px solid var(--linha);margin:10px 0}' +
    '.vcard .meio small{color:var(--suave);font-size:13px}.vcard .meio small b{color:var(--teal)}' +
    '.vcard .meio .traj{font:700 17px "Sora",sans-serif;color:var(--teal);margin:4px 0}' +
    '.vcard .hora{padding:12px 10px;text-align:center;display:flex;flex-direction:column;justify-content:center;font-size:12px;color:var(--suave)}' +
    '.vcard .hora b{font:700 19px "Sora",sans-serif;color:var(--verde)}' +
    '.vcard .acao{margin:10px 10px 10px 0;width:76px;border-radius:18px;background:#e3f4ef;color:var(--teal);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;font-weight:700;gap:4px}' +
    '.vazio{background:#fff;border-radius:18px;padding:16px;color:var(--suave);font-size:14px;text-align:center}' +
    // Calendário
    '.cal{background:#fff;border-radius:18px;padding:12px}' +
    '.cal .cab-cal{display:flex;align-items:center;justify-content:space-between;font-size:17px;color:var(--verde);font-weight:600;text-transform:capitalize}' +
    '.cal .cab-cal button{width:auto;margin:0;background:none;color:var(--verde);padding:6px 10px;font-size:18px}' +
    '.cal .grade-cal{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;gap:4px;margin-top:8px}' +
    '.cal .sem{font-size:12px;color:var(--suave);padding:6px 0}' +
    '.cal .dia{position:relative;margin:0 auto;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:15px;color:var(--verde);cursor:pointer}' +
    '.cal .dia.fora{color:#c9c6c0;cursor:default}.cal .dia.tem::after{content:"";position:absolute;bottom:3px;width:5px;height:5px;border-radius:50%;background:var(--teal)}' +
    '.cal .dia.hoje{outline:1.5px solid var(--teal)}.cal .dia.sel{background:#E58A1F;color:#fff}.cal .dia.sel::after{background:#fff}' +
    // Ganhos
    '.ano{display:flex;align-items:center;justify-content:space-between;color:var(--verde);font-size:15px}.ano select{width:auto;min-width:120px;padding:10px 14px;border-radius:14px;border:0;background:#fff;font:inherit;font-weight:700}' +
    '.barras{background:#fff;border-radius:18px;padding:14px 10px 8px;margin-top:12px;display:grid;grid-template-columns:repeat(12,1fr);gap:4px;align-items:end;height:180px}' +
    '.barras div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:10px;color:var(--suave)}' +
    '.barras i{display:block;width:70%;border-radius:6px 6px 0 0;background:linear-gradient(#E58A1F,#f6c98f);min-height:2px;margin-bottom:4px}' +
    '.linha-mes{display:flex;justify-content:space-between;align-items:center;background:#fff;border-radius:18px;padding:16px 18px;margin-bottom:8px;font-weight:700;color:var(--verde);text-transform:capitalize}' +
    '.linha-mes span{font-weight:400;color:var(--suave);text-transform:none;font-size:14px}.linha-mes span b{color:#E58A1F;font-weight:700}' +
    // Voucher (tela cheia)
    '.voucher{position:fixed;inset:0;z-index:20;background:var(--creme);overflow-y:auto;padding-bottom:110px}' +
    '.voucher .faixa-top{background:var(--verde);color:#fff;padding:16px 16px 70px}' +
    '.voucher .faixa-top button{width:auto;margin:0;background:none;padding:4px;color:#fff}' +
    '.voucher .od{display:flex;justify-content:space-between;align-items:flex-end;margin-top:8px}' +
    '.voucher .od small{display:block;opacity:.8;font-size:13px}.voucher .od b{font:700 22px "Sora",sans-serif}' +
    '.voucher .od .seta{font-size:20px;opacity:.8}' +
    '.voucher .vc{background:#fff;border-radius:24px;margin:-56px 16px 0;padding:16px;box-shadow:0 6px 20px rgba(0,0,0,.06)}' +
    '.voucher .emp{display:flex;gap:12px;align-items:center;padding-bottom:12px;border-bottom:1.5px solid var(--linha)}' +
    '.voucher .emp .sigla{width:64px;height:64px;border-radius:18px;background:var(--teal);color:#fff;display:grid;place-items:center;font:700 22px "Sora"}' +
    '.voucher .emp b{font:700 18px "Sora",sans-serif;color:var(--texto);text-transform:uppercase}' +
    '.voucher .quando{text-align:center;padding:12px 0;border-bottom:1.5px solid var(--linha)}' +
    '.voucher .quando small{color:var(--suave);font-size:14px}.voucher .quando b{display:block;font:700 19px "Sora",sans-serif;color:var(--teal);margin:4px 0;text-transform:capitalize}' +
    '.voucher .quando div{font-size:14px}' +
    '.voucher .rodape{display:flex;align-items:center;justify-content:space-between;padding-top:12px;font-size:14px;color:var(--suave)}' +
    '.voucher .num{background:var(--menta);color:var(--verde);font-weight:700;border-radius:16px;padding:10px 16px}' +
    '.voucher .pas{background:#fff;border-radius:18px;padding:12px 14px;margin:0 16px 8px}' +
    '.voucher .pas .n{font-weight:700;color:var(--teal);text-transform:uppercase}' +
    '.voucher .pas .e{font-size:13px;color:var(--suave);margin:2px 0 8px}' +
    '.voucher .pas .bts{display:flex;gap:6px;flex-wrap:wrap}' +
    '.voucher .pas .bts button,.voucher .pas .bts a{width:auto;margin:0;padding:7px 12px;font-size:12px;text-transform:none;letter-spacing:0;border-radius:999px;background:#eceae5;color:var(--texto);text-decoration:none;font-weight:600}' +
    '.voucher .pas .bts .sim{background:var(--teal);color:#fff}.voucher .pas .bts .nao{background:var(--erro);color:#fff}' +
    '.voucher .avancar{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;width:calc(100% - 32px);max-width:448px;margin:0;padding:16px;font-size:17px;background:#E58A1F;color:#fff;border-radius:999px;box-shadow:0 6px 16px rgba(229,138,31,.35)}' +
    '.voucher .avancar:disabled{background:#d6d2cb;box-shadow:none}' +
    '.voucher .secao{margin:18px 16px 10px}' +
    '.assinatura-fundo{z-index:30!important}' +
    // Barra de abas embaixo
    '.abas-baixo{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:#fff;border-top:1px solid var(--linha);display:grid;grid-template-columns:repeat(4,1fr);padding:6px 0 10px;z-index:10}' +
    '.abas-baixo button{margin:0;background:none;color:#8a9692;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0;font-size:11px;text-transform:none;letter-spacing:0;font-weight:600}' +
    '.abas-baixo button.ativo{color:#E58A1F}' +
    '.aviso-gestor{background:#fff8ef;border:1.5px solid #E58A1F;border-radius:16px;padding:14px;margin-top:14px}' +
    '.aviso-gestor b{color:#b0600c}.aviso-gestor p{margin:6px 0 0;white-space:pre-line;font-size:14px;line-height:1.45}' +
    '.aviso-gestor button{margin-top:10px;padding:10px}' +
    '.fornecido{display:flex;align-items:center;justify-content:center;gap:8px;margin:28px 0 8px;font-size:11px;color:var(--suave)}' +
    '.fornecido img{height:16px;width:auto}';
  document.head.append(css);
}

// ---------- MONTAR O APLICATIVO ----------
async function iniciarAppMotorista() {
  estilosMotorista();
  document.body.classList.add('motorista');
  const { data: coop } = await banco.from('cooperativas').select('nome, logo').maybeSingle();
  MOT.coop = coop ? coop.nome : 'Rota RHAqui';
  MOT.logo = coop && coop.logo;   // logo da cooperativa (se não tiver, usa a da RHAqui)
  let app = $('appMot');
  if (!app) {
    app = document.createElement('div'); app.id = 'appMot'; app.className = 'app';
    $('painel').prepend(app);
    const nav = document.createElement('nav'); nav.className = 'abas-baixo app';
    [['inicio', 'Início'], ['vouchers', 'Vouchers'], ['ganhos', 'Ganhos'], ['perfil', 'Perfil']].forEach(([id, rot]) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.aba = id;
      b.innerHTML = ICONES[id] + '<span></span>'; b.querySelector('span').textContent = rot;
      b.onclick = () => abrirAba(id); nav.append(b);
    });
    document.body.append(nav);
  }
  abrirAba(MOT.aba);
}

function abrirAba(id) {
  MOT.aba = id;
  document.querySelectorAll('.abas-baixo button').forEach((b) => b.classList.toggle('ativo', b.dataset.aba === id));
  // Os blocos antigos (status, carro, foto) são "emprestados" pelas abas; primeiro escondemos todos.
  // Antes de limpar a tela, devolvemos esses blocos para o painel (senão seriam apagados junto).
  ['blocoStatus', 'blocoCarro', 'blocoFoto', 'blocoMinhasViagens'].forEach((x) => { if ($(x)) { $(x).hidden = true; $('painel').append($(x)); } });
  const app = $('appMot'); app.innerHTML = '';
  app.append(cabecalho());
  if (id === 'inicio') telaInicio(app);
  if (id === 'vouchers') telaVouchers(app);
  if (id === 'ganhos') telaGanhos(app);
  if (id === 'perfil') telaPerfil(app);
  app.append(assinaturaRHAqui());
  window.scrollTo(0, 0);
}

// Topo: logo da cooperativa + nome da cooperativa + olhinho para esconder valores.
function cabecalho() {
  const c = document.createElement('div'); c.className = 'app-cab';
  c.innerHTML = '<div class="logo"><img src="/img/rhaqui_logo_verde.webp" alt="RHAqui"></div><div><div class="rot">Cooperativa</div><div class="coop"></div></div>';
  c.querySelector('.coop').textContent = MOT.coop;
  if (MOT.logo) { c.querySelector('.logo img').src = MOT.logo; c.querySelector('.logo img').alt = MOT.coop; }
  const olho = document.createElement('button'); olho.type = 'button'; olho.className = 'olhinho';
  olho.title = MOT.esconder ? 'Mostrar valores' : 'Esconder valores';
  olho.innerHTML = MOT.esconder ? ICONES.olhoFechado : ICONES.olho;
  olho.onclick = () => {
    MOT.esconder = !MOT.esconder;
    try { localStorage.setItem('rotaEsconder', MOT.esconder ? '1' : '0'); } catch (e) { /* sem problema */ }
    abrirAba(MOT.aba);
  };
  c.append(olho);
  return c;
}

// Rodapé: mostra que o sistema é fornecido pela RHAqui (logo oficial), como no Ponto RHAqui.
function assinaturaRHAqui() {
  const r = document.createElement('div'); r.className = 'fornecido';
  r.innerHTML = '<span>Sistema Rota · fornecido por</span><img src="/img/rhaqui_logo_verde.webp" alt="RHAqui">';
  return r;
}

function secao(onde, texto) { const s = document.createElement('div'); s.className = 'secao'; s.textContent = texto; onde.append(s); return s; }

// Foto da pessoa (link temporário, porque o armário de fotos é privado).
async function minhaFoto(el) {
  if (!perfil.foto) { el.textContent = perfil.nome.split(' ').map((p) => p[0]).slice(0, 2).join(''); return; }
  const { data } = await banco.storage.from('rota').createSignedUrl(perfil.foto, 3600);
  if (data && data.signedUrl) { const img = document.createElement('img'); img.className = el.className; img.alt = 'Minha foto'; img.src = data.signedUrl; el.replaceWith(img); }
  else el.textContent = perfil.nome[0];
}

// ---------- BUSCAR DADOS ----------
// Viagens do motorista entre dois dias (inclui o 1º, exclui o último).
async function minhasViagens(diaIni, diaFim) {
  const { data, error } = await banco.from('viagens')
    .select('*, empresas(nome), viagem_passageiros(passageiro_id, presente, assinado_em, passageiros(nome, endereco, telefone))')
    .eq('motorista_id', eu).gte('saida_prevista', diaIni + 'T00:00:00-03:00').lt('saida_prevista', diaFim + 'T00:00:00-03:00')
    .order('saida_prevista');
  if (error) throw error;
  return data || [];
}
async function minhasAvulsas(diaIni, diaFim) {
  const { data } = await banco.from('avulsas').select('data, valor_motorista, valor_passageiro, passageiro_pagou, status').eq('motorista_id', eu).gte('data', diaIni).lt('data', diaFim);
  return data || [];
}
const proxMes = (a, m) => (m === 12 ? (a + 1) + '-01-01' : a + '-' + doisDig(m + 1) + '-01');
const amanha = (dia) => new Date(new Date(dia + 'T12:00:00Z').getTime() + 86400000).toISOString().slice(0, 10);

// ---------- ABA INÍCIO ----------
async function telaInicio(app) {
  // Foto do motorista + foto do carro (da internet).
  const h = document.createElement('div'); h.className = 'heroi';
  h.innerHTML = '<div class="foto"></div>';
  if (carro && carro.foto_internet) { const i = document.createElement('img'); i.className = 'carro'; i.alt = carro.modelo; i.src = carro.foto_internet; h.append(i); }
  else { const s = document.createElement('div'); s.className = 'semcarro'; s.textContent = carro ? carro.modelo + ' · ' + carro.placa : 'Nenhum carro ligado a você ainda'; h.append(s); }
  app.append(h);
  minhaFoto(h.querySelector('.foto'));
  const n = document.createElement('p'); n.className = 'nome-mot'; n.innerHTML = 'Nome:<b></b>'; n.querySelector('b').textContent = perfil.nome; app.append(n);
  if (!perfil.foto && $('blocoFoto')) { $('blocoFoto').hidden = false; app.append($('blocoFoto')); }

  // Avisos do gestor que o motorista ainda não leu (cartão laranja com botão "Entendi").
  const lugarAvisos = document.createElement('div'); app.append(lugarAvisos);   // reserva o lugar antes de esperar o banco
  banco.from('avisos').select('id, texto, criado_em').eq('motorista_id', eu).is('lido_em', null).order('criado_em').then(({ data: avisos }) => {
  for (const a of avisos || []) {
    const c = document.createElement('div'); c.className = 'aviso-gestor';
    c.innerHTML = '<b>📣 Aviso do gestor</b><p></p><button type="button">Entendi</button>';
    c.querySelector('p').textContent = a.texto;
    c.querySelector('button').onclick = async () => {
      await banco.from('avisos').update({ lido_em: new Date().toISOString() }).eq('id', a.id);
      c.remove();
    };
    lugarAvisos.append(c);
  }
  });

  // Meu status em "chips" (botões pequenos lado a lado).
  secao(app, 'Meu status agora');
  const chips = document.createElement('div'); chips.className = 'chips'; app.append(chips);
  [['disponivel', '🟢 Disponível'], ['em_rota', '🚐 Em rota'], ['descansando', '😴 Descansando'], ['manutencao', '🔧 Manutenção']].forEach(([st, rot]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = rot; b.classList.toggle('ativo', perfil.status === st);
    b.onclick = async () => {
      const { error } = await banco.from('perfis').update({ status: st, status_desde: new Date().toISOString() }).eq('id', eu);
      if (!error) { perfil.status = st; chips.querySelectorAll('button').forEach((x) => x.classList.toggle('ativo', x === b)); }
    };
    chips.append(b);
  });

  // Mês atual: viagens fixas (dos roteiros) e extras (avulsas), só as finalizadas.
  const hoje = hojeISO(); const [a, m] = hoje.split('-').map(Number);
  secao(app, 'Mês atual');
  const caixa = document.createElement('div'); caixa.className = 'mes2'; app.append(caixa);
  const prog = secao(app, 'Programação do dia');
  const lista = document.createElement('div'); app.append(lista);
  lista.innerHTML = '<div class="vazio">Carregando...</div>';
  try {
    const ini = a + '-' + doisDig(m) + '-01';
    const [vs, avs] = await Promise.all([minhasViagens(ini, proxMes(a, m)), minhasAvulsas(ini, proxMes(a, m))]);
    const feitas = vs.filter((v) => v.status === 5 && !v.avulsa_id); const avFeitas = avs.filter((x) => x.status === 'feita');
    const soma = (l) => l.reduce((t, x) => t + Number(x.valor_motorista || 0), 0);
    caixa.append(cartaoMes('fixo', MESES[m - 1], 'Fixos e turnos', soma(feitas), feitas.length),
                 cartaoMes('extra', MESES[m - 1], 'Extras (avulsas)', soma(avFeitas), avFeitas.length));
    mostrarCartoes(lista, vs.filter((v) => diaBahia(v.saida_prevista) === hoje), 'Nenhuma viagem para você hoje.');
  } catch (e) { lista.innerHTML = ''; lista.textContent = 'Não deu certo: ' + e.message; }
  prog.hidden = false;
}

function cartaoMes(tipo, mes, sub, total, qtd) {
  const c = document.createElement('div'); c.className = 'mcard ' + tipo;
  c.innerHTML = '<div class="topo-m"><div class="tit"></div><div class="ic"></div><div class="val"></div></div><div class="rod"><span>Nº de viagens</span><b></b></div>';
  c.querySelector('.ic').innerHTML = ICONES[tipo];
  c.querySelector('.tit').innerHTML = '<span></span><small></small>';
  c.querySelector('.tit span').textContent = mes; c.querySelector('.tit small').textContent = sub;
  c.querySelector('.val').textContent = valor(total);
  c.querySelector('.rod b').textContent = MOT.esconder ? '••' : qtd;
  return c;
}

// Cartões de viagem (iguais no Início e no calendário). Tocar abre o voucher.
function mostrarCartoes(lista, viagens, textoVazio) {
  lista.innerHTML = '';
  if (!viagens.length) { const d = document.createElement('div'); d.className = 'vazio'; d.textContent = textoVazio; lista.append(d); return; }
  for (const v of viagens) {
    const c = document.createElement('div');
    c.className = 'vcard' + (v.status === 5 ? ' feita' : v.status >= 2 ? ' andamento' : '');
    c.innerHTML = '<div class="faixa"></div><div class="meio"><small>Tipo: <b></b></small><div class="traj"></div><small>Passageiros: <b class="np"></b></small></div>' +
      '<div class="hora">Horário<b></b></div><div class="acao"></div>';
    const tipo = v.avulsa_id ? 'Avulsa' : 'Fixo';
    c.querySelector('.meio b').textContent = v.status === 5 ? tipo + ' · finalizada' : v.status >= 2 ? tipo + ' · em andamento' : tipo;
    c.querySelector('.traj').textContent = v.descricao || '';
    c.querySelector('.np').textContent = (v.viagem_passageiros || []).length || (v.passageiros_texto ? v.passageiros_texto.split(',').length : 0);
    c.querySelector('.hora b').textContent = horaDe(v.saida_prevista);
    c.querySelector('.acao').innerHTML = (v.sentido === 'volta' ? ICONES.saida : ICONES.entrada) + '<span>' + (v.sentido === 'volta' ? 'Saída' : 'Entrada') + '</span>';
    c.onclick = () => abrirVoucher(v.id);
    lista.append(c);
  }
}

// ---------- ABA VOUCHERS (calendário) ----------
async function telaVouchers(app) {
  const hoje = hojeISO();
  if (!MOT.mesVisto) MOT.mesVisto = hoje.slice(0, 7);
  if (!MOT.diaVisto) MOT.diaVisto = hoje;
  const t = document.createElement('div'); t.className = 'subtitulo'; t.textContent = 'Histórico de vouchers'; app.append(t);
  const cal = document.createElement('div'); cal.className = 'cal'; app.append(cal);
  secao(app, 'Registros do dia');
  const lista = document.createElement('div'); app.append(lista);
  const [a, m] = MOT.mesVisto.split('-').map(Number);
  let vs = [];
  try { vs = await minhasViagens(MOT.mesVisto + '-01', proxMes(a, m)); } catch (e) { lista.textContent = 'Não deu certo: ' + e.message; }
  const dias = new Set(vs.map((v) => diaBahia(v.saida_prevista)));

  cal.innerHTML = '<div class="cab-cal"><button type="button" data-m="-1">◀</button><span></span><button type="button" data-m="1">▶</button></div><div class="grade-cal"></div>';
  cal.querySelector('span').textContent = MESES[m - 1] + ' ' + a;
  cal.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => {
    const d = new Date(Date.UTC(a, m - 1 + Number(b.dataset.m), 1));
    MOT.mesVisto = d.toISOString().slice(0, 7); abrirAba('vouchers');
  });
  const g = cal.querySelector('.grade-cal');
  ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].forEach((d) => { const s = document.createElement('div'); s.className = 'sem'; s.textContent = d; g.append(s); });
  const primeiro = new Date(Date.UTC(a, m - 1, 1)).getUTCDay();
  const total = new Date(Date.UTC(a, m, 0)).getUTCDate();
  for (let i = 0; i < primeiro; i++) { const s = document.createElement('div'); g.append(s); }
  for (let d = 1; d <= total; d++) {
    const iso = MOT.mesVisto + '-' + doisDig(d);
    const s = document.createElement('div'); s.className = 'dia';
    if (dias.has(iso)) s.classList.add('tem');
    if (iso === hoje) s.classList.add('hoje');
    if (iso === MOT.diaVisto) s.classList.add('sel');
    s.textContent = d;
    s.onclick = () => { MOT.diaVisto = iso; abrirAba('vouchers'); };
    g.append(s);
  }
  mostrarCartoes(lista, vs.filter((v) => diaBahia(v.saida_prevista) === MOT.diaVisto), 'Nenhuma viagem neste dia.');
}

// ---------- ABA GANHOS ----------
async function telaGanhos(app) {
  const t = document.createElement('div'); t.className = 'subtitulo'; t.textContent = 'Relatório de ganhos'; app.append(t);
  const anoAtual = Number(hojeISO().slice(0, 4));
  if (!MOT.ano) MOT.ano = anoAtual;
  const sel = document.createElement('div'); sel.className = 'ano'; sel.innerHTML = '<span>Selecione um ano:</span><select></select>'; app.append(sel);
  for (let y = anoAtual; y >= anoAtual - 2; y--) sel.querySelector('select').append(new Option(y, y));
  sel.querySelector('select').value = MOT.ano;
  sel.querySelector('select').onchange = (e) => { MOT.ano = Number(e.target.value); abrirAba('ganhos'); };
  const barras = document.createElement('div'); barras.className = 'barras'; app.append(barras);
  secao(app, 'Resumo por mês');
  const lista = document.createElement('div'); app.append(lista);
  const avBox = document.createElement('div'); app.append(avBox);   // avulsas do mês (preenchido no fim)
  let vs = [], avs = [];
  try { [vs, avs] = await Promise.all([minhasViagens(MOT.ano + '-01-01', (MOT.ano + 1) + '-01-01'), minhasAvulsas(MOT.ano + '-01-01', (MOT.ano + 1) + '-01-01')]); }
  catch (e) { lista.textContent = 'Não deu certo: ' + e.message; return; }
  const porMes = Array.from({ length: 12 }, () => ({ total: 0, qtd: 0 }));
  for (const v of vs) if (v.status === 5 && !v.avulsa_id) { const i = Number(diaBahia(v.saida_prevista).slice(5, 7)) - 1; porMes[i].total += Number(v.valor_motorista || 0); porMes[i].qtd++; }
  for (const x of avs) if (x.status === 'feita') { const i = Number(x.data.slice(5, 7)) - 1; porMes[i].total += Number(x.valor_motorista || 0); porMes[i].qtd++; }
  const maior = Math.max(1, ...porMes.map((p) => p.total || p.qtd));
  porMes.forEach((p, i) => {
    const d = document.createElement('div'); const barra = document.createElement('i');
    barra.style.height = Math.round(((p.total || p.qtd) / maior) * 130) + 'px';
    d.append(barra, document.createTextNode(MESES[i].slice(0, 3))); barras.append(d);
  });
  const comViagem = porMes.map((p, i) => [i, p]).filter(([, p]) => p.qtd).reverse();
  if (!comViagem.length) { const d = document.createElement('div'); d.className = 'vazio'; d.textContent = 'Nenhuma viagem finalizada neste ano.'; lista.append(d); }
  for (const [i, p] of comViagem) {
    const l = document.createElement('div'); l.className = 'linha-mes';
    l.innerHTML = '<div></div><span></span>';
    l.firstChild.textContent = MESES[i];
    l.querySelector('span').innerHTML = (MOT.esconder ? '••' : p.qtd) + ' viagens · <b></b>';
    l.querySelector('span b').textContent = valor(p.total);
    if (!p.total) l.querySelector('span b').textContent = MOT.esconder ? 'R$ ••••' : 'valor a definir';
    lista.append(l);
  }
  await avulsasDoMes(avBox);
}

// Viagens avulsas do mês atual: quanto é do motorista, o que ele já recebeu
// do passageiro em mãos e a parte da empresa (pendente ou paga à cooperativa).
async function avulsasDoMes(app) {
  const hoje = hojeISO(); const [a, m] = hoje.split('-').map(Number);
  const { data } = await banco.from('avulsas')
    .select('data, hora, origem, destino, status, valor_motorista, valor_passageiro, valor_empresa, passageiro_pagou, empresa_pagou, passageiro_nome, empresas(nome), passageiros(nome)')
    .eq('motorista_id', eu).neq('status', 'cancelada').gte('data', a + '-' + doisDig(m) + '-01').lt('data', proxMes(a, m)).order('data');
  if (!data || !data.length) return;
  secao(app, 'Viagens avulsas de ' + MESES[m - 1]);
  for (const x of data) {
    const emMaos = x.passageiro_pagou ? Math.min(Number(x.valor_passageiro || 0), Number(x.valor_motorista || 0)) : 0;
    const falta = Math.max(0, Number(x.valor_motorista || 0) - emMaos);
    const c = document.createElement('div'); c.className = 'av-ganho';
    c.innerHTML = '<b></b><small></small><ul></ul>';
    c.querySelector('b').textContent = x.data.split('-').reverse().join('/') + ' · ' + (x.origem || '') + ' → ' + (x.destino || '');
    c.querySelector('small').textContent = ((x.passageiros && x.passageiros.nome) || x.passageiro_nome || '') + (x.empresas ? ' · ' + x.empresas.nome : '') +
      (x.status === 'feita' ? ' · finalizada' : ' · a fazer');
    const ul = c.querySelector('ul');
    const item = (txt, val, cls) => { const li = document.createElement('li'); if (cls) li.className = cls; li.innerHTML = '<span></span><b></b>'; li.firstChild.textContent = txt; li.lastChild.textContent = valor(val); ul.append(li); };
    item('Sua parte', x.valor_motorista);
    if (emMaos) item('✔ Recebido do passageiro em mãos', emMaos, 'ok');
    item(falta ? '⏳ A receber da ' + MOT.coop + (Number(x.valor_empresa || 0) && !x.empresa_pagou ? ' (quando a empresa pagar)' : '') : '✔ Nada a receber da ' + MOT.coop, falta, falta ? 'pend' : 'ok');
    if (Number(x.valor_empresa || 0)) item((x.empresa_pagou ? '✔ ' : '⏳ ') + (x.empresas ? x.empresas.nome : 'Empresa') + ' paga à ' + MOT.coop + (x.empresa_pagou ? ' (pago)' : ' (pendente)'), x.valor_empresa, x.empresa_pagou ? 'ok' : 'pend');
    app.append(c);
  }
}

// ---------- ABA PERFIL ----------
function telaPerfil(app) {
  const t = document.createElement('div'); t.className = 'subtitulo'; t.textContent = 'Meu perfil'; app.append(t);
  const h = document.createElement('div'); h.className = 'heroi'; h.innerHTML = '<div class="foto"></div><div></div>'; app.append(h);
  h.lastChild.innerHTML = '<b></b><div class="pequeno">Motorista</div>'; h.querySelector('b').textContent = perfil.nome;
  minhaFoto(h.querySelector('.foto'));
  // Trocar a foto (usa o bloco de foto que já existe).
  if ($('blocoFoto')) { $('blocoFoto').hidden = false; $('blocoFoto').querySelector('h2').textContent = perfil.foto ? 'Trocar minha foto' : 'Envie sua foto'; app.append($('blocoFoto')); }
  // Meus documentos (CNH e CRLV) + cidade e bairro.
  const docs = document.createElement('div'); app.append(docs);
  blocoMeusDocumentos(docs, false);
  // Meu carro + Alterar carro (bloco que já existe).
  if ($('blocoCarro')) { $('blocoCarro').hidden = false; app.append($('blocoCarro')); }
  const sair = document.createElement('button'); sair.type = 'button'; sair.textContent = 'Sair'; sair.className = 'botao2';
  sair.onclick = () => $('sair').click();
  app.append(sair);
}

// ---------- MEUS DOCUMENTOS (usado no Perfil e na tela de espera do motorista novo) ----------
// Foto da CNH e do CRLV (vão para a pasta do motorista no armário privado 'rota')
// e a cidade e o bairro onde ele está. "espera" = true quando ainda não foi aprovado.
function blocoMeusDocumentos(onde, espera) {
  const b = document.createElement('div'); b.className = 'bloco';
  b.innerHTML = '<h2></h2><div class="docs"></div>' +
    '<label for="mCidade">Cidade onde você está</label><input id="mCidade">' +
    '<label for="mBairro">Bairro</label><input id="mBairro">' +
    '<button type="button" class="botao2" id="mSalvarLocal">Salvar cidade e bairro</button><div class="pequeno" id="mMsgDoc"></div>';
  b.querySelector('h2').textContent = espera ? '2. Envie seus documentos (CNH válida é obrigatória)' : 'Meus documentos';
  b.querySelector('#mCidade').value = perfil.cidade || '';
  b.querySelector('#mBairro').value = perfil.bairro || '';
  onde.append(b);
  const msg = b.querySelector('#mMsgDoc');
  const lista = b.querySelector('.docs');

  // Uma linha para cada documento: situação, miniatura (se já enviou) e o botão de enviar.
  [['cnh_foto', 'CNH (carteira de motorista)', 'cnh.jpg'], ['crlv_foto', 'CRLV (documento do carro)', 'crlv.jpg']].forEach(([campo, rotulo, arquivo]) => {
    const l = document.createElement('div'); l.className = 'linha-mot';
    l.innerHTML = '<div style="flex:1"><strong></strong><div class="pequeno"></div>' +
      '<input type="file" accept="image/*" style="margin-top:6px"><button type="button" class="mini">Enviar foto</button></div>';
    l.querySelector('strong').textContent = rotulo;
    l.querySelector('.pequeno').textContent = perfil[campo] ? '✔ Enviado (pode trocar)' : 'Falta enviar: foto nítida do documento aberto ou print do documento digital.';
    const ehCnh = campo === 'cnh_foto';
    if (ehCnh) {
      // CNH: além da foto, a VALIDADE é obrigatória e não pode estar vencida.
      const hoje = new Date().toISOString().slice(0, 10);
      const ok = perfil.cnh_vence && perfil.cnh_vence >= hoje;
      l.querySelector('strong').textContent = rotulo + ' · obrigatória';
      l.querySelector('.pequeno').textContent = !perfil.cnh_foto ? 'Falta enviar: foto nítida da CNH aberta ou print da CNH Digital.' :
        !perfil.cnh_vence ? '⚠️ Falta informar a validade da CNH.' :
        ok ? '✔ Enviada · válida até ' + perfil.cnh_vence.split('-').reverse().join('/') : '🔴 CNH vencida em ' + perfil.cnh_vence.split('-').reverse().join('/') + '. Envie a CNH nova.';
      const lv = document.createElement('label'); lv.textContent = 'Validade da CNH (está escrita na carteira)'; lv.style.marginTop = '8px';
      const iv = document.createElement('input'); iv.type = 'date'; iv.className = 'mVence'; iv.value = perfil.cnh_vence || '';
      l.querySelector('input[type=file]').before(lv, iv);
      if (typeof campoData === 'function') campoData(iv);   // dá para digitar a data ou usar o calendário
      l.querySelector('button').textContent = 'Salvar CNH';
    }
    if (perfil[campo]) {
      linkDaFoto(perfil[campo]).then((link) => {
        if (!link) return;
        const im = document.createElement('img'); im.src = link; im.alt = rotulo;
        im.style.cssText = 'width:72px;height:52px;object-fit:cover;border-radius:8px;flex:none';
        l.prepend(im);
      });
    }
    l.querySelector('button').onclick = async () => {
      const f = l.querySelector('input[type=file]').files[0];
      const vence = ehCnh ? l.querySelector('.mVence').value : '';
      if (ehCnh) {
        if (!f && !perfil.cnh_foto) { msg.textContent = 'Escolha a foto da CNH primeiro.'; return; }
        if (!vence) { msg.textContent = 'Informe a validade da CNH.'; return; }
        if (vence < new Date().toISOString().slice(0, 10)) { msg.textContent = 'Essa CNH está vencida. Para dirigir pela cooperativa, a CNH precisa estar na validade.'; return; }
      } else if (!f) { msg.textContent = 'Escolha a foto do documento primeiro.'; return; }
      msg.textContent = 'Enviando...';
      try {
        const mudou = {};
        if (f) mudou[campo] = await enviar(f, arquivo);
        if (ehCnh) mudou.cnh_vence = vence;
        const caminho = mudou[campo] || perfil[campo];
        const { error } = await banco.from('perfis').update(mudou).eq('id', eu);
        if (error) throw error;
        Object.assign(perfil, mudou);
        // O CRLV também fica no carro, se o motorista já tem carro ligado a ele.
        if (campo === 'crlv_foto' && typeof carro !== 'undefined' && carro) await banco.from('carros').update({ foto_documento: caminho }).eq('id', carro.id);
        msg.textContent = rotulo.split(' ')[0] + ' enviado!';
        onde.innerHTML = ''; blocoMeusDocumentos(onde, espera);
      } catch (e) { msg.textContent = 'Não deu certo: ' + e.message; }
    };
    lista.append(l);
  });

  b.querySelector('#mSalvarLocal').onclick = async () => {
    const cidade = b.querySelector('#mCidade').value.trim(), bairro = b.querySelector('#mBairro').value.trim();
    if (!cidade || !bairro) { msg.textContent = 'Preencha a cidade e o bairro.'; return; }
    const { error } = await banco.from('perfis').update({ cidade, bairro }).eq('id', eu);
    if (error) { msg.textContent = 'Não deu certo: ' + error.message; return; }
    perfil.cidade = cidade; perfil.bairro = bairro;
    msg.textContent = 'Cidade e bairro salvos!';
  };
}

// ---------- APRESENTAÇÃO AO PASSAGEIRO NOVO ----------
// Texto pronto (dá para mudar antes de mandar): nome do motorista, carro, e pede para o
// passageiro confirmar o local de apanha e o horário. Envia pelo WhatsApp ou copia.
async function apresentarMot(info, v) {
  const [{ data: coop }, { data: car }] = await Promise.all([
    banco.from('cooperativas').select('nome').maybeSingle(),
    banco.from('carros').select('modelo, placa').eq('motorista_id', eu).maybeSingle(),
  ]);
  const dt = new Date(v.saida_prevista);
  const dia = dt.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', timeZone: 'America/Bahia' });
  const primeiro = (info.nome || '').split(' ')[0];
  const texto = 'Olá' + (primeiro ? ', ' + primeiro : '') + '! Tudo bem?\n' +
    'Sou ' + perfil.nome + ', motorista da ' + ((coop && coop.nome) || 'cooperativa') + '. Vou fazer o seu transporte' +
    (v.empresas && v.empresas.nome ? ' para a ' + v.empresas.nome : '') + '.\n' +
    (car ? '🚗 Meu carro: ' + (car.modelo || '') + ' · placa ' + car.placa + '\n' : '') +
    '\nPor favor, confirme para mim:\n' +
    '📍 Local de apanha: ' + (info.endereco || '(me mande seu endereço)') + '\n' +
    '🕐 Horário: ' + dia + ', às ' + horaDe(v.saida_prevista) + '\n\n' +
    'Está certo? Responda SIM ou me mande o endereço/horário correto. Obrigado!';

  const fundo = document.createElement('div');
  fundo.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);display:flex;align-items:flex-end';
  const caixa = document.createElement('div');
  caixa.style.cssText = 'background:#fff;width:100%;border-radius:22px 22px 0 0;padding:16px;max-height:90vh;overflow:auto';
  caixa.innerHTML = '<strong style="font-size:17px">👋 Apresentação para o passageiro</strong>' +
    '<div class="pequeno" style="margin:4px 0 8px">Texto pronto. Pode mudar o que quiser antes de enviar.</div>' +
    '<textarea rows="11" style="width:100%;font-size:14px"></textarea>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="zap">Enviar no WhatsApp</button>' +
    '<button type="button" class="botao2 copiar">Copiar texto</button><button type="button" class="botao2 fechar">Fechar</button></div><div class="pequeno msg"></div>';
  const ta = caixa.querySelector('textarea'); ta.value = texto;
  const tel = String(info.telefone || '').replace(/\D/g, '');
  const zap = caixa.querySelector('.zap');
  if (!tel) { zap.disabled = true; zap.textContent = 'Passageiro sem telefone'; }
  zap.onclick = () => window.open('https://wa.me/' + (tel.length <= 11 ? '55' + tel : tel) + '?text=' + encodeURIComponent(ta.value), '_blank', 'noopener');
  caixa.querySelector('.copiar').onclick = async () => {
    try { await navigator.clipboard.writeText(ta.value); caixa.querySelector('.msg').textContent = 'Texto copiado!'; }
    catch (e) { ta.select(); caixa.querySelector('.msg').textContent = 'Selecionei o texto: copie e cole.'; }
  };
  caixa.querySelector('.fechar').onclick = () => fundo.remove();
  fundo.onclick = (e) => { if (e.target === fundo) fundo.remove(); };
  fundo.append(caixa); document.body.append(fundo);
}

// ---------- VOUCHER (tela cheia ao tocar numa viagem) ----------
async function abrirVoucher(id) {
  let tela = $('telaVoucher');
  if (!tela) { tela = document.createElement('div'); tela.id = 'telaVoucher'; tela.className = 'voucher app'; document.body.append(tela); }
  tela.innerHTML = '<div class="vazio" style="margin:30px 16px">Carregando...</div>';
  const { data: v, error } = await banco.from('viagens')
    .select('*, empresas(nome), viagem_passageiros(passageiro_id, presente, assinado_em, passageiros(nome, endereco, telefone))')
    .eq('id', id).maybeSingle();
  if (error || !v) { tela.innerHTML = ''; tela.textContent = 'Não deu certo: ' + (error ? error.message : 'viagem não encontrada'); return; }
  tela.innerHTML = '';

  // Faixa de cima: voltar + Origem ▶ Destino.
  const partes = (v.descricao || ' x ').split(' x ');
  const top = document.createElement('div'); top.className = 'faixa-top';
  top.innerHTML = '<button type="button" aria-label="Voltar"></button><div class="od"><div><small>Origem</small><b></b></div><div class="seta">▶</div><div style="text-align:right"><small>Destino</small><b></b></div></div>';
  top.querySelector('button').innerHTML = ICONES.voltar;
  top.querySelector('button').onclick = () => { tela.remove(); abrirAba(MOT.aba); };
  top.querySelectorAll('.od b')[0].textContent = partes[0] || '—';
  top.querySelectorAll('.od b')[1].textContent = partes.slice(1).join(' x ') || '—';
  tela.append(top);

  // Cartão branco: empresa, data e hora, assinado em, valor e número.
  const vc = document.createElement('div'); vc.className = 'vc';
  const emp = (v.empresas && v.empresas.nome) || 'Empresa';
  vc.innerHTML = '<div class="emp"><div class="sigla"></div><div><b></b><div class="pequeno"></div></div></div>' +
    '<div class="quando"><small>Data e horário:</small><b></b><div>Assinado em: <span></span></div></div>' +
    '<div class="rodape"><span>Valor: <b></b></span><span class="num"></span></div>';
  vc.querySelector('.sigla').textContent = emp.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  vc.querySelector('.emp b').textContent = emp;
  vc.querySelector('.emp .pequeno').textContent = (STATUS_VIAGEM[v.status] || '') + ' · ' + (v.sentido === 'volta' ? 'Saída (volta)' : 'Entrada (ida)');
  const dt = new Date(v.saida_prevista);
  vc.querySelector('.quando b').textContent = dt.toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'America/Bahia' }) + ', ' +
    dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'America/Bahia' }) + ', ' + horaDe(v.saida_prevista);
  const assinados = (v.viagem_passageiros || []).filter((p) => p.assinado_em).map((p) => p.assinado_em).sort();
  vc.querySelector('.quando span').textContent = assinados.length
    ? new Date(assinados[assinados.length - 1]).toLocaleString('pt-BR', { timeZone: 'America/Bahia', dateStyle: 'short', timeStyle: 'short' }) : '--/--/----';
  vc.querySelector('.rodape b').textContent = v.valor_motorista == null ? (MOT.esconder ? 'R$ ••••' : 'a definir') : valor(v.valor_motorista);
  vc.querySelector('.num').textContent = v.numero || v.id.slice(0, 5).toUpperCase();
  tela.append(vc);

  // Itinerário do roteiro (caminho e paradas), quando o gestor preencheu.
  if (v.roteiro_id) {
    const lugarIt = document.createElement('div'); tela.append(lugarIt);
    banco.from('roteiros').select('itinerario, qtd_passageiros').eq('id', v.roteiro_id).maybeSingle().then(({ data: ro }) => {
      if (!ro || (!ro.itinerario && !ro.qtd_passageiros)) return;
      secao(lugarIt, 'Itinerário');
      const d = document.createElement('div'); d.className = 'pas'; d.style.whiteSpace = 'pre-line';
      d.textContent = (ro.itinerario || '') + (ro.qtd_passageiros ? (ro.itinerario ? '\n' : '') + '👥 ' + ro.qtd_passageiros + ' passageiro(s) previstos' : '');
      lugarIt.append(d);
    });
  }

  // Passageiros: Embarcou / Faltou / Assinar / Ligar.
  secao(tela, 'Passageiros');
  const ps = v.viagem_passageiros || [];
  if (!ps.length) { const d = document.createElement('div'); d.className = 'pas'; d.textContent = v.passageiros_texto || 'Sem passageiros cadastrados nesta viagem.'; tela.append(d); }
  for (const p of ps) {
    const info = p.passageiros || {};
    const d = document.createElement('div'); d.className = 'pas';
    d.innerHTML = '<div class="n"></div><div class="e"></div><div class="bts"></div>';
    d.querySelector('.n').textContent = info.nome || 'Passageiro';
    d.querySelector('.e').textContent = (info.endereco || 'sem endereço') + (p.assinado_em ? ' · ✔ assinou o voucher' : '');
    const bts = d.querySelector('.bts');
    const marcar = async (campos) => {
      await banco.from('viagem_passageiros').update(campos).eq('viagem_id', v.id).eq('passageiro_id', p.passageiro_id);
      abrirVoucher(v.id);
    };
    const b = (texto, classe, acao) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = texto; if (classe) x.className = classe; x.onclick = acao; bts.append(x); };
    b('Embarcou', p.presente === true ? 'sim' : '', () => marcar({ presente: true, embarcou_em: new Date().toISOString() }));
    b('Faltou', p.presente === false ? 'nao' : '', () => marcar({ presente: false }));
    if (info.telefone) { const a = document.createElement('a'); a.href = 'tel:' + info.telefone; a.textContent = '📞 Ligar'; bts.append(a); }
    b('👋 Apresentar', '', () => apresentarMot(info, v));
    tela.append(d);
  }

  // ASSINATURA DO VOUCHER: basta UM passageiro assinar pela viagem toda,
  // de preferência o último a descer (já vem escolhido o último da lista).
  secao(tela, 'Assinatura do voucher');
  const caixaAss = document.createElement('div'); caixaAss.className = 'pas'; tela.append(caixaAss);
  const quemAssinou = ps.find((p) => p.assinado_em);
  if (quemAssinou) {
    caixaAss.innerHTML = '<div class="n"></div><div class="e"></div>';
    caixaAss.querySelector('.n').textContent = '✔ Assinado por ' + ((quemAssinou.passageiros || {}).nome || 'passageiro');
    caixaAss.querySelector('.e').textContent = 'Em ' + new Date(quemAssinou.assinado_em).toLocaleString('pt-BR', { timeZone: 'America/Bahia', dateStyle: 'short', timeStyle: 'short' });
  } else if (!ps.length) {
    caixaAss.textContent = 'Sem passageiros cadastrados nesta viagem. Peça ao gestor para cadastrar e assim colher a assinatura.';
  } else {
    // Quem pode assinar: quem não faltou. Sugestão: o último da lista (último a descer).
    const podem = ps.filter((p) => p.presente !== false);
    caixaAss.innerHTML = '<div class="e">Só um passageiro assina pela viagem, de preferência o último a descer.</div>' +
      '<select aria-label="Quem vai assinar"></select><div class="bts" style="margin-top:8px"></div>';
    const sel = caixaAss.querySelector('select');
    sel.style.cssText = 'width:100%;padding:10px 12px;border:1px solid var(--linha);border-radius:12px;font:inherit;background:#fff';
    podem.forEach((p, i) => sel.append(new Option(((p.passageiros || {}).nome || 'Passageiro') + (i === podem.length - 1 ? ' (último a descer)' : ''), p.passageiro_id)));
    sel.value = podem.length ? podem[podem.length - 1].passageiro_id : '';
    const bAss = document.createElement('button'); bAss.type = 'button'; bAss.className = 'sim'; bAss.textContent = '✍ Assinar voucher';
    bAss.disabled = !podem.length;
    bAss.onclick = () => {
      const p = podem.find((x) => x.passageiro_id === sel.value); if (!p) return;
      colherAssinatura((p.passageiros || {}).nome || 'Passageiro', async (img) => {
        await banco.from('viagem_passageiros').update({ assinatura: img, assinado_em: new Date().toISOString(), presente: true })
          .eq('viagem_id', v.id).eq('passageiro_id', p.passageiro_id);
        abrirVoucher(v.id);
      });
    };
    caixaAss.querySelector('.bts').append(bAss);
  }

  // Botão grande embaixo: Iniciar → Finalizar (só nas viagens de hoje).
  const av = document.createElement('button'); av.type = 'button'; av.className = 'avancar';
  const ehHoje = diaBahia(v.saida_prevista) === hojeISO();
  if (v.status === 5) { av.textContent = 'Viagem finalizada ✔'; av.disabled = true; }
  else if (!ehHoje) { av.textContent = 'Disponível só no dia da viagem'; av.disabled = true; }
  else if (v.status < 2) { av.textContent = 'Iniciar viagem'; av.onclick = () => avancarViagem(v, 2, 'em_rota', av); }
  else {
    av.textContent = 'Finalizar viagem';
    av.onclick = () => {
      if (ps.length && !quemAssinou && !confirm('Nenhum passageiro assinou o voucher. Finalizar mesmo assim?')) return;
      avancarViagem(v, 5, 'disponivel', av);
    };
  }
  tela.append(av);
}

// Grava a mudança da viagem (com o lugar pelo GPS) e o novo status do motorista.
async function avancarViagem(v, novoStatus, statusMotorista, botao) {
  botao.disabled = true; botao.textContent = 'Salvando...';
  // Localização só ao INICIAR (saindo de agendada) e ao FINALIZAR a viagem. Nada de rastreamento contínuo.
  const marco = Number(v.status || 0) <= 1 || novoStatus === 5;
  const pos = marco ? await posicao() : null;
  const { error } = await banco.from('viagens').update({ status: novoStatus }).eq('id', v.id);
  if (error) { botao.disabled = false; botao.textContent = 'Não deu certo. Tente de novo.'; return; }
  await banco.from('viagem_eventos').insert({ viagem_id: v.id, status: novoStatus, lat: pos && pos.lat, lng: pos && pos.lng });
  await banco.from('perfis').update({ status: statusMotorista, status_desde: new Date().toISOString() }).eq('id', eu);
  if (pos) await banco.from('posicoes').upsert({ motorista_id: eu, lat: pos.lat, lng: pos.lng, atualizado_em: new Date().toISOString() });
  perfil.status = statusMotorista;
  abrirVoucher(v.id);
}
