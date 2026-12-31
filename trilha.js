'use strict';
/* ---------- trilha: o caminho inteiro, com o progresso de verdade ----------
   Medidas do trilha-modelo.html, feito em 390 px de largura */
const TRILHA = [...BLOCO_NOMES,
  { id: 'b4', nome: 'Ir', sub: 'a pé, de carro, de avião', nomes: ['A pé ou de carro', 'Agora ou sempre', 'Chegar e sair', 'De onde pra onde', 'No aeroporto', 'Revisão'] },
  { id: 'b5', nome: 'Fazia ou fiz', sub: 'contar direito o passado', nomes: ['Tava fazendo', 'Terminei', 'Uma vez ou todo dia', 'Comecei e parei', 'Contar uma história', 'Revisão'] },
  { id: 'b6', nome: 'Amanhã', sub: 'planos, convites, pedidos', nomes: ['Vou fazer', 'Planos', 'Convite', 'Pedido', 'Se der tempo', 'Revisão'] }];
const PARADAS = TRILHA.flatMap((b, i) => b.nomes.map((nome, j) => { const id = b.id + (j < 5 ? 'a' + (j + 1) : 'r'); return { id, nome, bloco: i, j, a: AULAS.find((x) => x.id === id), x: [133, 87, 133, 257, 303, 257].map((x) => (i % 2 ? 390 - x : x))[j], y: 284 + 668 * i + 92 * j }; }));
const partesDe = (id) => PARTES.filter((x) => x.a.id === id);
// feita = todas as partes feitas; atual = onde tá a primeira parte que falta
function estadoParada(p) { if (!p.a) return 'vem'; const L = partesDe(p.id); return L.every((x) => S.partes[x.k]) ? 'feita' : p.id === PARTES.find((x) => !S.partes[x.k])?.a.id ? 'atual' : 'fechada'; }
const ESTRELA = '<svg aria-hidden="true" width="36" height="36" viewBox="-1 -1 2 2"><path d="M0,-1 .235,-.324 .951,-.309 .38,.124 .588,.809 0,.4 -.588,.809 -.38,.124 -.951,-.309 -.235,-.324Z" fill="#1A1412"/></svg>';
const CADEADO = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#5C4A3D" stroke-width="2.6"/><rect x="4.5" y="10.5" width="15" height="11" rx="2" fill="#5C4A3D"/></svg>';
const parteAtual = (id) => { const L = partesDe(id), i = L.findIndex((x) => !S.partes[x.k]); return `parte ${i + 1} de ${L.length}`; };

const trilhaBotao = () => {
  const p = PARADAS.find((x) => estadoParada(x) === 'atual'), n = PARADAS.filter((x) => estadoParada(x) === 'feita').length;
  return `<button class="trilhabt" data-a="aba" data-k="trilha"><img src="abertura.jpg" alt="" width="58" height="58"><span class="m"><b class="t">Trilha</b><small>${p ? `${esc(p.nome)}, ${parteAtual(p.id)}` : `${n} aulas feitas`}</small></span><span class="t" aria-hidden="true">→</span></button>`;
};

function tTrilha() {
  const fx = Math.min(innerWidth, 480) / 390, X = (x) => +(x * fx).toFixed(1), E = PARADAS.map(estadoParada), fim = E.lastIndexOf('atual') >= 0 ? E.lastIndexOf('atual') : E.lastIndexOf('feita');
  const linha = (L) => L.slice(1).reduce((s, b, i) => { const a = L[i], m = (a.y + b.y) / 2; return `${s} C${X(a.x)},${m} ${X(b.x)},${m} ${X(b.x)},${b.y}`; }, L.length ? `M${X(L[0].x)},${L[0].y}` : '');
  const trilho = (d, c) => (d ? [[26, c[0], 1], [16, c[1]], [9, c[2]], [9, c[3], 1]].map(([w, cor, dash]) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" ${dash ? 'stroke-dasharray="5 11"' : ''}/>`).join('') : '');
  const bloco = (b, i) => { const L = E.slice(i * 6, i * 6 + 6), n = L.filter((x) => x === 'feita').length, ab = n > 0 || L.includes('atual'); return `<section style="top:${136 + 668 * i}px;${ab ? 'background:var(--p);color:var(--cl)' : 'background:var(--c2)'}"><div><h2 class="t">${i + 1}. ${b.nome}</h2><p>${b.sub}</p></div><b>${ab ? `${n} de 6` : 'Fechado'}</b></section>`; };
  const parada = (p, i) => {
    const e = E[i], r = e === 'feita' ? 32 : e === 'atual' ? 42 : 28, dir = p.x < 195, papo = e !== 'vem' && partesDe(p.id).some((x) => papoSolto(x.k));
    const sub = e === 'atual' ? `<small style="color:var(--ve)">Tu tá aqui, ${parteAtual(p.id)}</small>` : e === 'feita' ? `<small>${papo ? 'Feita, tem papo extra' : 'Feita, dá pra refazer'}</small>` : '';
    return `<button class="parada ${e}" data-a="parada" data-k="${p.id}" ${e === 'atual' ? 'id="aqui"' : ''} aria-label="${esc(p.nome)}, ${e === 'feita' ? 'feita' : e === 'atual' ? 'tu tá aqui' : 'fechada'}" style="top:${p.y - 46}px"><span class="roda" style="left:${X(p.x) - r}px;top:${46 - r}px;width:${2 * r}px;height:${2 * r}px;${p.j === 5 && e !== 'feita' && e !== 'atual' ? 'border-radius:14px' : ''}">${e === 'feita' ? ESTRELA : e === 'atual' ? '<img src="abertura.jpg" alt="">' : CADEADO}</span><span class="nome" style="${dir ? `left:${X(p.x) + r + 14}px;right:16px;text-align:left` : `left:16px;right:calc(100% - ${X(p.x) - r - 14}px);text-align:right`}">${esc(p.nome)}${sub}</span></button>`;
  };
  casca(`<main class="tela"><div id="trilha" style="height:4178px"><h1 class="t">Trilha</h1><p class="abre">6 blocos, 36 paradas. Cada uma abre a próxima.</p><svg aria-hidden="true" width="100%" height="4178" style="position:absolute;left:0;top:0">${trilho(linha(PARADAS.slice(Math.max(0, fim))), ['#DCCBA9', '#CDB98F', '#F3E7CF', '#DCCBA9'])}${trilho(linha(PARADAS.slice(0, fim + 1)), ['#8E0F14', '#C4161C', '#F3E7CF', '#8E0F14'])}</svg>${TRILHA.map(bloco).join('')}${PARADAS.map(parada).join('')}</div></main>`);
  const t = $('.tela'), p = PARADAS[Math.max(0, fim)]; t.style.animation = 'none'; t.scrollTop = $('#trilha').offsetTop + p.y - t.clientHeight / 2;
}

// Uma aula por dentro: fazer a parte de agora, refazer as feitas, e os extras
function tParada(id) {
  const p = PARADAS.find((x) => x.id === id), L = partesDe(id), at = PARTES.find((x) => !S.partes[x.k]), e = estadoParada(p), ref = Object.keys(REFORCO).filter((k) => k.startsWith(id + '.')), nome = (x) => (x.a[x.p].nova && (S.nova[x.k] || !S.partes[x.k]) ? x.a[x.p].nova.tit : '');
  const lin = (a, k, ic, t, s) => `<button class="passo" data-a="${a}" data-k="${k}"><span class="num" style="background:${ic === 'agora' ? 'var(--v)' : 'var(--o)'};color:${ic === 'agora' ? 'var(--cl)' : 'var(--p)'}">${ic === 'agora' ? '→' : ic === 'feita' ? IC.ok : '+'}</span><span class="m"><b>${t}</b><small>${s}</small></span></button>`;
  sess = { tipo: 'livre', i: 0, p: [], volta: 'trilha' }; aba = 'trilha';
  casca(`<main class="tela"><div class="topo"><button class="x" data-a="sair" aria-label="Voltar pra trilha">${IC.x}</button><b>Trilha</b></div><div class="pad cresce"><p class="sub">Bloco ${p.bloco + 1}, ${esc(TRILHA[p.bloco].nome)}</p><h1 class="t" style="font-size:31px;margin-top:4px">${esc(p.nome)}</h1>
<div style="margin-top:12px">${L.map((x) => { const m = meioDe(x.k), n = nome(x); if (S.partes[x.k]) return lin('refaz', x.k, 'feita', cap(x.n), `${n ? esc(n) + '. ' : ''}${m ? 'Continuar de onde parou' : 'Feita. Refazer'}`); return x === at ? lin('fazAtual', x.k, 'agora', cap(x.n), `${n ? esc(n) + '. ' : ''}${m ? 'Continuar de onde parou' : 'É a tua próxima'}`) : `<div class="passo" style="cursor:default"><span class="num" style="background:var(--c2)">${CADEADO}</span><span class="m"><b>${cap(x.n)}</b><small>${esc(n)}</small></span></div>`; }).join('')}
${L.filter((x) => PAPOS[x.k] && S.partes[x.k]).map((x) => lin('papoExtra', x.k, papoSolto(x.k) ? 'mais' : 'feita', `Papo do dia: ${esc(PAPOS[x.k].tit)}`, papoSolto(x.k) ? 'Extra, uns 5 minutos' : 'Feito. Repetir')).join('')}</div>
${e === 'feita' && ref.length ? `<h2 style="font-size:18px;margin-top:22px">Reforço</h2><p class="sub">Opcional. Não é tarefa do dia e não trava nada.</p>${ref.map((k) => lin('reforco', k, S.nova[k] ? 'feita' : 'mais', `Parte ${k.slice(-1)}`, esc(REFORCO[k].tit) + (meioDe(k) ? '. Continuar' : ''))).join('')}` : ''}
<p class="sub" style="margin-top:auto;padding-top:20px;font-size:15px">Refazer não apaga nada: a estrela, os cards e os dias continuam iguais.</p></div></main>`, false);
}
function abreParte(k, refaz) { const P = PARTES.find((x) => x.k === k); aba = 'trilha'; if (P.a[P.p].nova) abreNova(k, 'aula', 'trilha'); else abre('aula', geraAula(P), { P, refaz, volta: 'trilha' }); }
const ACOES_TRILHA = {
  parada(b) {
    const p = PARADAS.find((x) => x.id === b.dataset.k), e = estadoParada(p); if (e === 'vem') return aviso('Essa aula ainda vai chegar');
    if (e === 'fechada') return aviso(`Abre depois de "${PARADAS[PARADAS.indexOf(p) - 1].nome}".`); tParada(p.id);
  },
  fazAtual: (b) => abreParte(b.dataset.k), refaz: (b) => abreParte(b.dataset.k, 1),
  papoExtra: (b) => abreNova(b.dataset.k, 'papo', 'trilha'), reforco: (b) => abreNova(b.dataset.k, 'aula', 'trilha')
};
let largura = innerWidth; addEventListener('resize', () => { if (innerWidth === largura) return; largura = innerWidth; if ($('#trilha')) { const y = $('.tela').scrollTop; tTrilha(); $('.tela').scrollTop = y; } });
