'use strict';
/* ---------- peneira: separa o que tu já sabe do que falta ----------
   S.pen[id] = { r, t, i }
   r: 's' sei, 'm' mais ou menos, 'n' não sei, '' desfeito
   t: quando respondeu (entre dois aparelhos vale a resposta mais nova)
   i: dia em que saiu da fila e virou card ('m' e 'n') */
const chaveRu = (s) => s.normalize('NFC').toLowerCase().replace(/[\[\]\u0301.,!?]/g, '').replace(/\s+/g, ' ').trim();
const PEN = []; // { id, ru, pt, de } na ordem do arquivo
{
  const nasAulas = new Set([...JASEI, ...AULAS.flatMap((a) => ['p1', 'p2'].flatMap((p) => (a[p] ? a[p].frases : [])))].map((x) => chaveRu(x.ru)));
  const vistos = new Set(); let de = '';
  PALAVRAS.split('\n').forEach((l) => {
    if (l.startsWith('#')) { de = l.slice(1).trim(); return; }
    const [r, p] = l.split('|').map((x) => x.trim()); if (!r || !p) return;
    const k = chaveRu(r), id = 'p-' + k.replace(/ /g, '_'); if (vistos.has(id)) return;
    vistos.add(id); PEN.push({ id, ru: r, pt: p, fala: '', de, repetida: nasAulas.has(k) });
  });
}
const LIM_M = 15, LIM_N = 10;

// Card que ainda não foi revisado de verdade: foi o app que criou, não uma resposta tua
const real = (c) => c.n > 0 && !c.x && !(c.n === 1 && c.s === 9 && c.d === 5);

// Palavras que contam na peneira: fora as das aulas, da lista JASEI e as que já são card por outro caminho
function penLista() {
  const outros = new Set([...new Set(Object.keys(S.cards).map((x) => x.split(':')[0]))].filter((id) => !id.startsWith('p-')).map(item).filter(Boolean).map((x) => chaveRu(x.ru)));
  return PEN.filter((x) => S.pen[x.id]?.r || S.cards[x.id + ':f'] || (!x.repetida && !outros.has(chaveRu(x.ru))));
}
const penFeita = (x) => !!(S.pen[x.id]?.r || S.cards[x.id + ':f']);
const penFila = (r) => Object.entries(S.pen).filter(([id, x]) => x.r === r && !x.i && item(id)).sort((a, b) => a[1].t - b[1].t || (a[0] < b[0] ? -1 : 1));
const penEntrou = (r, d) => Object.values(S.pen).filter((x) => x.r === r && x.i === d).length;
const frasesDoDia = (d) => PARTES.filter((x) => S.partes[x.k] === d && !S.nova[x.k]).reduce((n, x) => n + x.a[x.p].frases.length, 0);

// Escolhe, entre 10 e 30 dias, o dia com menos cards marcados
function diaFolgado(usado) {
  const z = new Date(); z.setHours(4, 0, 0, 0);
  const n = Array(31).fill(0); Object.values(S.cards).forEach((c) => { const k = Math.round((c.v - z) / DIA); if (k >= 10 && k <= 30) n[k]++; });
  const op = mist(Array.from({ length: 21 }, (_, i) => i + 10).filter((k) => k !== usado)).sort((a, b) => n[a] - n[b]);
  return { k: op[0], v: +z + op[0] * DIA };
}
function penCards(id) {
  const { r, t } = S.pen[id], agora = Date.now(); let usado = 0;
  [':f', ':o'].forEach((k, j) => {
    if (S.cards[id + k]) return;
    if (r === 's') { const e = diaFolgado(usado); usado = e.k; S.cards[id + k] = { s: e.k, d: 5, u: agora, v: e.v, n: 1, e: 0, x: 1, t }; }
    else if (r === 'm') S.cards[id + k] = { s: 2, d: 6, u: agora - 2 * DIA, v: agora - 1000 + j * 2 * DIA, n: 1, e: 0, x: 1, t };
    else S.cards[id + k] = { s: 0, d: 0, u: 0, v: amanha() + (k === ':o' ? 0 : 1), n: 0, e: 0, t };
  });
}
// Tira das filas o que cabe hoje. Pode rodar quantas vezes quiser no mesmo dia.
function abastece() {
  const h = hoje(); let mudou = abasteceAulas();
  Object.entries(S.pen).forEach(([id, x]) => { if (x.r && (x.r === 's' || x.i) && item(id) && !(S.cards[id + ':f'] && S.cards[id + ':o'])) { penCards(id); mudou = 1; } });
  const P = proxParte(), guarda = P && S.partes[P.k] !== h ? (P.a[P.p].nova ? 6 : P.a[P.p].frases.length) : 0; // deixa lugar pra aula de hoje
  [['m', LIM_M - penEntrou('m', h)], ['n', Math.min(LIM_N, LIM_NOVOS - entrouEm(h)) - penEntrou('n', h) - frasesDoDia(h) - guarda]].forEach(([r, vagas]) => {
    if (vagas > 0) penFila(r).slice(0, vagas).forEach(([id, x]) => { x.i = h; penCards(id); mudou = 1; });
  });
  if (mudou) salva();
}
const penAgora = () => Math.max(Date.now(), 1 + Math.max(0, ...Object.values(S.pen).map((x) => x.t)));
function penResponde(id, r) { S.pen[id] = { r, t: penAgora() }; abastece(); salva(); }
// A última resposta, se os cards dela ainda não foram revisados
function penUltima() {
  const u = Object.entries(S.pen).filter(([, x]) => x.r).sort((a, b) => b[1].t - a[1].t)[0];
  return u && item(u[0]) && ![':f', ':o'].some((k) => S.cards[u[0] + k] && real(S.cards[u[0] + k])) ? u[0] : null;
}
function penDesfaz() {
  const id = penUltima(); if (!id) return null;
  S.pen[id] = { r: '', t: penAgora() }; [':f', ':o'].forEach((k) => delete S.cards[id + k]); abastece(); salva(); return id;
}

/* ---------- telas ---------- */
const penConvite = () => {
  if (S.conv && S.conv !== hoje() || S.convNao) return '';
  const L = penLista(); if (L.some(penFeita) || !L.length) return '';
  if (!S.conv) { S.conv = hoje(); salva(); }
  return `<button class="passo" style="margin-top:6px;padding:10px 14px;background:var(--o);border:0" data-a="peneira"><span class="m"><b>Peneira: ${L.length} palavras</b><small style="color:var(--p)">Diz quais tu já sabe</small></span><span class="t" aria-hidden="true">→</span></button>`;
};
const penBotao = () => { const L = penLista(), n = L.filter(penFeita).length; return `<button class="passo" style="margin-top:12px;padding:12px 14px;background:var(--o);border:0" data-a="penInicio"><span class="m"><b>Peneira</b><small style="color:var(--p)">${n === L.length ? 'Tudo separado' : n ? `${n} de ${L.length} palavras, continua daqui` : `${L.length} palavras pra separar`}</small></span><span class="t" aria-hidden="true">→</span></button>`; };

function tPeneira() {
  const L = penLista(), n = L.filter(penFeita).length, fm = penFila('m').length, fn = penFila('n').length, temas = [...new Set(L.map((x) => x.de))];
  casca(`<main class="tela"><div class="topo"><button class="x" data-a="aba" data-k="cards" aria-label="Voltar">${IC.x}</button><b>Peneira</b></div><div class="pad"><h1 class="t" id="pen-inicio" style="font-size:34px">${n} de ${L.length}</h1><p style="margin-top:8px">Vê a palavra, tenta lembrar e diz a verdade. Pode parar quando quiser.</p>
${n < L.length ? `<button class="bt" style="margin-top:16px" data-a="peneira">${n ? 'Continuar' : 'Começar'}</button>` : '<p style="margin-top:16px;padding:16px;background:var(--o)"><b>Tudo separado.</b> Agora é só revisar.</p>'}
${fm || fn ? `<p class="sub" style="margin-top:14px;font-size:15px">Na fila: ${[fm && `${fm} mais ou menos (até ${LIM_M} por dia)`, fn && `${fn} que tu não sabe (até ${LIM_N} por dia, contando a aula)`].filter(Boolean).join(' e ')}.</p>` : ''}
<h2 style="font-size:17px;margin:22px 0 2px">Por tema</h2>${temas.map((t) => { const x = L.filter((o) => o.de === t), f = x.filter(penFeita).length; return `<div class="passo ${f === x.length ? 'feito' : ''}" style="cursor:default"><span class="m"><b>${esc(t)}</b></span><span class="sub pq">${f} de ${x.length}</span></div>`; }).join('')}</div></main>`);
}

function penAbre() { S.convNao = 1; salva(); sess = { tipo: 'peneira', p: [], i: 0, volta: aba, virou: 0, mexeu: 0 }; penCarta(); }
function penCarta() {
  const L = penLista(), x = L.find((o) => !penFeita(o)), n = L.filter(penFeita).length; if (!x) return penFim();
  const T = L.filter((o) => o.de === x.de), nt = T.filter(penFeita).length, v = sess.virou, tam = x.ru.length > 22 ? 32 : x.ru.length > 12 ? 38 : 46; sess.id = x.id;
  casca(`<main class="tela"><div class="topo"><button class="x" data-a="sair" aria-label="Sair">${IC.x}</button><div class="barra" role="progressbar" aria-label="Peneira" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${L.length}"><i style="width:${100 * n / L.length}%"></i></div><button data-a="penDesfaz" style="min-height:46px;padding:0 4px;font-weight:500;text-decoration:underline;${penUltima() ? '' : 'visibility:hidden'}">Desfazer</button></div>
<div class="pad cresce" style="padding-top:12px"><div style="display:flex;justify-content:space-between;gap:12px"><h1 style="font-size:18px">${esc(x.de)}</h1><span class="sub" aria-label="${nt} de ${T.length} neste tema">${nt} de ${T.length}</span></div>
<div style="position:relative;flex:1;min-height:280px;margin-top:12px;background:var(--v);color:var(--cl);overflow:hidden;padding:26px 24px;display:flex;flex-direction:column">
<svg aria-hidden="true" viewBox="0 0 350 470" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 330L350 210V470H0z" fill="#8E0F14"/><path d="M0 316L350 196V208L0 328z" fill="#E9B23C"/></svg>
<div style="position:relative;display:flex;flex-direction:column;flex:1"><div style="font-size:${tam}px;font-weight:700;line-height:1.15;overflow-wrap:break-word">${ru(x.ru)}</div><div aria-live="polite" style="margin-top:auto;padding-top:16px;${v ? 'font-size:26px;font-weight:700;line-height:1.2' : 'font-size:16px'}">${v ? esc(x.pt) : 'Tenta lembrar antes de ver.'}</div></div></div>
<div style="display:flex;align-items:center;gap:12px;padding-top:14px">${btSom(x.ru)}${v ? '<span class="sub">Tu sabia?</span>' : '<button class="bt p" style="flex:1;width:auto" data-a="penVira" id="virar">Ver tradução</button>'}</div>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px;${v ? '' : 'visibility:hidden'}">${[['n', 'Não sei', 'p', ''], ['m', 'Mais ou menos', '', 'background:var(--c2);color:var(--p)'], ['s', 'Sei', 'o', '']].map(([r, t, c, e]) => `<button class="bt ${c}" style="min-height:66px;padding:4px;font:700 16px/1.2 Rubik,sans-serif;${e}" data-a="penNota" data-r="${r}">${t}</button>`).join('')}</div></div></main>`, false);
  $('.tela').style.animation = v || sess.mexeu ? 'none' : ''; if (!v) auto(x.ru);
}
function penFim() {
  const r = (k) => Object.values(S.pen).filter((x) => x.r === k).length, volta = sess.volta; sess = null; aba = volta; sincroniza();
  tPasso('Peneira feita', `Tu já sabe ${r('s')}, sabe mais ou menos ${r('m')} e vai aprender ${r('n')}. O app espalha tudo nos próximos dias.`, []);
}
const ACOES_PENEIRA = {
  peneira: () => penAbre(), penInicio: () => tPeneira(),
  penVira() { sess.virou = 1; penCarta(); },
  penNota(b) { penResponde(sess.id, b.dataset.r); sess.virou = 0; sess.mexeu = 0; penCarta(); },
  penDesfaz() { if (penDesfaz()) { sess.virou = 0; sess.mexeu = 1; penCarta(); aviso('Desfeito. Responde de novo.'); } }
};
