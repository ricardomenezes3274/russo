'use strict';
/* ---------- utilidades ---------- */
const $ = (s, e = document) => e.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ru = (s) => `<span lang="ru">${esc(s).replace(/\[(.*?)\]/g, '<mark>$1</mark>')}</span>`;
const limpo = (s) => s.replace(/[\[\]\u0301]/g, '');
const semFinal = (s) => s.replace(/[\[\]]/g, '');
const mist = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const DIA = 864e5;
const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const difDias = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / DIA);
const SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const IC = {
  x: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="M4 4l14 14M18 4L4 18" stroke="currentColor" stroke-width="3"/></svg>',
  som: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26"><path d="M3 9h5l7-6v20l-7-6H3z" fill="#E9B23C"/><path d="M19 8c3 3 3 7 0 10" fill="none" stroke="#E9B23C" stroke-width="3"/></svg>',
  ok: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4"/></svg>',
  eng: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="M3 7h18M3 17h18" stroke="currentColor" stroke-width="3"/><circle cx="9" cy="7" r="3.500" fill="currentColor"/><circle cx="15" cy="17" r="3.500" fill="currentColor"/></svg>'
};

/* ---------- memória: fica no aparelho, atualização não apaga ---------- */
const CHAVE = 'russo-dario';
const NOVO = () => ({ v: 1, criado: hoje(), cards: {}, meus: [], partes: {}, dias: {}, seq: 0, ultimo: '', sons: { certo: 0, total: 0 }, diario: [], filmes: {}, voz: 0, mod: 0, pen: {}, conv: '', nova: {}, papo: {}, ent: {} });
let S = (() => { try { return Object.assign(NOVO(), JSON.parse(localStorage.getItem(CHAVE)) || {}); } catch (e) { return NOVO(); } })();
S = migra(S);
const salva = () => { S.mod = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { aviso('Não consegui salvar. Faz um backup em Ajustes.'); } };
const dia = (d = hoje()) => (S.dias[d] = S.dias[d] || { f: {}, mn: {}, min: 0, novas: 0 });
let tAviso; const aviso = (m) => { const a = $('#aviso'); a.textContent = m; a.className = 'v'; clearTimeout(tAviso); tAviso = setTimeout(() => (a.className = ''), 3400); };

/* ---------- voz ---------- */
const temFala = 'speechSynthesis' in window; let vozRu = null;
const achaVoz = () => { if (!temFala) return; const v = speechSynthesis.getVoices().filter((x) => /^ru/i.test(x.lang)); vozRu = v.find((x) => /enhanced|premium|aprimorad|google/i.test(x.name + x.voiceURI)) || v[0] || null; };
if (temFala) { achaVoz(); speechSynthesis.addEventListener?.('voiceschanged', achaVoz); }
function fala(t, dev) {
  achaVoz();
  if (!vozRu) { aviso('Teu aparelho ainda não tem a voz em russo. Vê como baixar em Ajustes.'); return Promise.resolve(false); }
  return new Promise((ok) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(limpo(t)); u.lang = 'ru-RU'; u.voice = vozRu; u.rate = dev ? 0.55 : 0.88; u.onend = () => ok(true); u.onerror = () => ok(false); speechSynthesis.speak(u); });
}
const btSom = (t, dev) => `<button class="som" data-a="fala" data-t="${esc(t)}" ${dev ? 'data-d="1"' : ''} aria-label="Ouvir">${IC.som}</button>`;

/* ---------- repetição espaçada (FSRS 5) ---------- */
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
const D0 = (g) => lim(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);
function proximo(c, g, agora = Date.now()) {
  let { s, d } = c;
  if (!s) { s = W[g - 1]; d = D0(g); } else {
    const t = Math.max(0, (agora - c.u) / DIA), r = Math.pow(1 + (19 / 81) * (t / s), -0.5);
    const nd = lim(W[7] * D0(4) + (1 - W[7]) * (d - W[6] * (g - 3) * (10 - d) / 9), 1, 10);
    if (t < 0.5) s = s * Math.exp(W[17] * (g - 3 + W[18]));
    else if (g === 1) s = Math.min(s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
    else s = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
    d = nd;
  }
  s = lim(s, 0.1, 3650);
  const dias = g === 1 ? 0 : Math.max(1, Math.round(s));
  let v; if (g === 1) v = agora + 6e5; else { const x = new Date(agora); x.setHours(4, 0, 0, 0); v = +x + dias * DIA; }
  return { s, d, u: agora, v, n: (c.n || 0) + 1, e: (c.e || 0) + (g === 1 ? 1 : 0), dias };
}
const quando = (n) => (n === 0 ? '10 min' : n === 1 ? '1 dia' : n < 31 ? n + ' dias' : n < 365 ? Math.round(n / 30) + (Math.round(n / 30) === 1 ? ' mês' : ' meses') : Math.round(n / 365) + ' ano');

/* ---------- itens ---------- */
const ITENS = {};
JASEI.forEach((x) => (ITENS[x.id] = { ...x, de: 'O que tu já sabia' }));
AULAS.forEach((a) => ['p1', 'p2'].forEach((p) => a[p] && a[p].frases.forEach((x) => (ITENS[x.id] = { ...x, de: a.titulo, aula: a.id, parte: p }))));
FILMES.forEach((v) => v.pal.forEach((x) => (ITENS[x.id] = { ...x, de: 'Desenhos' })));
PEN.forEach((x) => (ITENS[x.id] = x));
montaItens();
const item = (id) => ITENS[id] || S.meus.find((m) => m.id === id);
// cada item vira 2 cards: ":o" ouvir e entender, ":f" ver em português e falar. As frases do papo só têm o ":f"
function entra(id, ini) { const so = item(id)?.so; (so ? [':f'] : [':f', ':o']).forEach((k, i) => { if (!S.cards[id + k]) S.cards[id + k] = ini ? { s: 9, d: 5, u: Date.now() - 9 * DIA, v: ini + i * DIA * 2, n: 1, e: 0 } : { s: 0, d: 0, u: 0, v: amanha() + (k === ':o' || so ? 0 : 1), n: 0, e: 0 }; }); }
const amanha = () => { const d = new Date(); d.setHours(4, 0, 0, 0); return +d + DIA; };
if (!Object.keys(S.cards).length) { JASEI.forEach((x, i) => entra(x.id, Date.now() - 1000 + Math.floor(i / 4) * DIA)); salva(); }
const vencidos = () => Object.entries(S.cards).filter(([id, c]) => c.v <= Date.now() && item(id.split(':')[0])).sort((a, b) => a[1].v - b[1].v).map(([id]) => id);

/* ---------- plano do dia ---------- */
const PARTES = AULAS.flatMap((a) => ['p1', 'p2', 'p3'].filter((p) => a[p]).map((p) => ({ k: a.id + '.' + p, a, p, n: a.revisao ? 'revisão' : 'parte ' + p[1] })));
const blocoFechado = () => [3, 2, 1].find((n) => PARTES.filter((x) => x.k[1] === String(n)).every((x) => S.partes[x.k])) || 0;
const feitaAula = (id) => PARTES.filter((x) => x.a.id === id).some((x) => S.partes[x.k]);
const proxParte = () => { const h = hoje(), f = PARTES.find((x) => S.partes[x.k] === h); return !dia().extra && f ? f : PARTES.find((x) => !S.partes[x.k]); };
const filmeAtual = () => FILMES.find((v) => !S.filmes[v.id]) || FILMES[0];
function plano() {
  const w = new Date().getDay(), d = dia(), P = proxParte(), nv = vencidos().length, r = [];
  r.push({ k: 'rev', t: 'Revisar', s: d.f.rev ? 'Cards em dia' : nv ? `${Math.min(nv, 20)} cards pra lembrar` : 'Nada vencido hoje', m: 5 });
  if (P) r.push({ k: 'aula', t: 'Aula', s: `${P.a.titulo}, ${P.n}${!d.f.aula && meioDe(P.k) ? ', continua de onde parou' : ''}`, m: P.a[P.p].nova ? MIN_NOVA : 15 });
  r.push({ k: 'sons', t: 'Sons', s: 'Achar a sílaba forte', m: 4 });
  if (w === 6) r.push({ k: 'ver', t: 'Assistir', s: 'Desenho soviético', m: 15 });
  else if (w === 0) r.push({ k: 'dir', t: 'Conta teu dia', s: 'Escreve e corrige com o Claude', m: 10 });
  else r.push({ k: 'eco', t: 'Repete junto', s: 'Grava tua voz e compara', m: 5 });
  if (d.corrido) return [r[0], { ...r.find((x) => x.k === 'sons'), ...(Object.keys(S.partes).length ? {} : { k: 'eco', t: 'Repete junto', s: 'Fala em voz alta e compara', m: 5 }) }];
  return r;
}
function concluiu(k, min) {
  const d = dia(); if (!d.f[k]) { d.f[k] = 1; d.min += min; d.mn[k] = (d.mn[k] || 0) + min; }
  const todos = plano().every((p) => d.f[p.k]);
  if (todos && S.ultimo !== hoje()) { S.seq = S.ultimo && difDias(S.ultimo, hoje()) === 1 ? S.seq + 1 : 1; S.ultimo = hoje(); }
  if (todos) d.ok = 1;
  salva(); sincroniza(); return todos;
}
const seqViva = () => (S.ultimo && difDias(S.ultimo, hoje()) <= 1 ? S.seq : 0);

/* ---------- telas ---------- */
let aba = 'hoje', sess = null, busca = '';
const app = $('#app');
const casca = (m, comNav = true) => { app.innerHTML = m + (comNav ? nav() : ''); };
const nav = () => `<nav aria-label="Abas">${[['hoje', 'Hoje'], ['cards', 'Cards'], ['sons', 'Sons'], ['mapa', 'Mapa'], ['ver', 'Assistir']].map(([k, n]) => `<button data-a="aba" data-k="${k}" class="${naAba(k) ? 'on' : ''}" ${naAba(k) ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav>`;
const naAba = (k) => (aba === 'trilha' ? 'hoje' : aba) === k;
const vai = (k) => { sess = null; aba = k; ({ hoje: tHoje, cards: tCards, sons: tSons, mapa: tMapa, ver: tVer, ajustes: tAjustes, diario: tDiario, trilha: tTrilha })[k](); };

function tHoje() {
  abastece();
  const p = plano(), d = dia(), ag = p.find((x) => !d.f[x.k]), tudo = !ag, min = p.filter((x) => !d.f[x.k]).reduce((a, x) => a + x.m, 0), n = seqViva();
  casca(`<main class="tela"><header style="position:relative;background:var(--v);color:var(--cl);overflow:hidden;flex:none;padding:calc(24px + env(safe-area-inset-top)) 22px 30px">
<svg aria-hidden="true" viewBox="0 0 390 262" preserveAspectRatio="xMaxYMax slice" style="position:absolute;inset:0;width:100%;height:100%"><path d="M390 0V262H150z" fill="#8E0F14"/><g transform="translate(-6 46)"><circle cx="318" cy="92" r="60" fill="#F3E7CF"/><path d="M318 50l10.100 30.100h31.700l-25.600 18.700 9.700 30.200-25.900-18.500-25.900 18.500 9.700-30.200-25.600-18.700h31.700z" fill="#C4161C"/></g><path d="M176 262L390 150V168L210 262z" fill="#E9B23C"/><path d="M236 262L390 181V190L253 262z" fill="#F3E7CF"/></svg>
<div style="position:relative"><button data-a="aba" data-k="ajustes" aria-label="Ajustes" class="x" style="position:absolute;right:-12px;top:-12px;background:var(--p)">${IC.eng}</button>
<div style="font-weight:500">${SEM[new Date().getDay()]}</div><h1 class="t" lang="ru" style="font-size:41px;margin-top:4px">СЕГОДНЯ</h1><div>hoje</div>
<div class="t" style="font-size:30px;margin-top:22px">${n} ${n === 1 ? 'dia' : 'dias'}</div><div style="font-size:15px;margin-top:2px">${n ? 'sem parar' : 'começa hoje'}</div></div></header>
<div class="pad cresce">${trilhaBotao()}<div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="font-size:18px">Teu caminho</h2><span class="sub pq">${tudo ? 'dia feito' : min + ' min'}</span></div>
<div>${p.map((x, i) => `<button class="passo ${d.f[x.k] ? 'feito' : x === ag ? 'agora' : ''}" data-a="passo" data-k="${x.k}"><span class="num">${d.f[x.k] ? IC.ok : i + 1}</span><span class="m"><b>${x.t}</b><small>${x.s}</small></span><small class="sub" style="font-size:14px">${x.m} min</small></button>`).join('')}</div>${penConvite()}
<div style="margin-top:auto;padding-top:12px">${tudo ? (PARTES.some((x) => !S.partes[x.k]) ? '<button class="bt p" data-a="extra">Fazer mais uma aula</button>' : `<button class="bt p" data-a="resumo">Bloco ${blocoFechado()} fechado: copiar resumo</button>`) : `<button class="bt" data-a="passo" data-k="${ag.k}" id="comecar">${Object.keys(d.f).length ? 'Continuar' : 'Começar'}</button>`}${S.partes[`b${blocoFechado()}r.p1`] === hoje() && PARTES.some((x) => !S.partes[x.k]) ? `<button class="bt f" data-a="resumo">Bloco ${blocoFechado()} fechado: copiar resumo</button>` : ''}${d.corrido ? '<button class="bt f" data-a="normal">Voltar pro dia normal</button>' : tudo || (d.f.rev && !d.cm) ? '' : '<button class="bt f" data-a="corrido">Dia corrido: só 10 min</button>'}</div></div></main>`);
}

function tCards() {
  abastece();
  const nv = vencidos().length, q = limpo(busca).toLowerCase(), ids = [...new Set(Object.keys(S.cards).map((x) => x.split(':')[0]))].filter(item);
  const gr = {}; ids.map(item).filter((x) => !q || limpo(x.ru).toLowerCase().includes(q) || x.pt.toLowerCase().includes(q)).forEach((x) => (gr[x.de || 'Meus cards'] = gr[x.de || 'Meus cards'] || []).push(x));
  const dif = Object.values(S.cards).filter((c) => c.e >= 3).length;
  const foco = document.activeElement?.id === 'busca';
  casca(`<main class="tela"><div class="pad" style="padding-top:calc(28px + env(safe-area-inset-top))"><h1 class="t" style="font-size:34px">Cards</h1><p class="sub" style="margin-top:6px">${ids.length} palavras e frases${dif ? `, ${dif} te dando trabalho` : ''}. As das aulas entram sozinhas.</p>
<button class="bt" style="margin-top:16px" data-a="passo" data-k="rev">${nv ? `Revisar ${Math.min(nv, 20)}` : 'Praticar 10 mesmo assim'}</button>
<div class="g2" style="margin-top:10px"><button class="op" style="min-height:50px;font-size:16px" data-a="novo">Criar card</button><button class="op" style="min-height:50px;font-size:16px" data-a="pacote">Colar pacote</button></div>
<div id="extra"></div>${penBotao()}<label for="busca" style="display:block;font-weight:700;margin:20px 0 6px">Buscar</label><input id="busca" value="${esc(busca)}" autocomplete="off" placeholder="em russo ou português">
${Object.entries(gr).map(([n, xs]) => `<h2 style="font-size:17px;margin:22px 0 2px">${esc(n)}</h2>${xs.map((x) => `<div class="passo" style="cursor:default"><span class="m"><b style="font-size:18px">${ru(x.ru)}</b><small>${esc(x.pt)}</small></span>${btSom(x.ru)}</div>`).join('')}`).join('') || '<p style="margin-top:20px">Nada com esse nome.</p>'}</div></main>`);
  if (foco) { const b = $('#busca'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
}

function tSons() {
  const pc = S.sons.total ? Math.round(100 * S.sons.certo / S.sons.total) : 0, L = AULAS.filter((a) => feitaAula(a.id));
  casca(`<main class="tela"><div class="pad" style="padding-top:calc(28px + env(safe-area-inset-top))"><h1 class="t" style="font-size:34px">Sons</h1><p style="margin-top:8px">Toda palavra russa tem <b>uma sílaba forte</b>. As outras saem curtas, e o <b>о</b> fraco vira A.</p>
<div style="background:var(--v);color:var(--cl);padding:20px;margin-top:18px"><div lang="ru" style="font-size:38px;font-weight:700;line-height:1.1">молоко́</div><div style="margin-top:6px;font-size:18px">mala<b>KÓ</b>, leite</div><p style="margin-top:8px;font-size:15px">Três letras о. Só a última soa O.</p></div>
${L.length ? `<button class="bt p" style="margin-top:18px" data-a="passo" data-k="sons">Treinar agora</button>${S.sons.total ? `<p style="margin-top:16px"><b>${pc}% de acerto</b> em ${S.sons.total} tentativas.</p>` : ''}<h2 style="font-size:17px;margin:22px 0 2px">Palavras do treino</h2>${L.flatMap((a) => a.sons).filter((s, i, z) => z.findIndex((o) => o.join() === s.join()) === i).map((s) => { const w = palavra(s); return `<div class="passo" style="cursor:default"><span class="m"><b lang="ru" style="font-size:19px;font-weight:500">${w.sil.map((x, i) => (i === w.i ? `<span style="font-weight:800;color:var(--v)">${x}</span>` : x)).join('')}</b><small>${w.pt}</small></span>${btSom(w.txt)}</div>`; }).join('')}` : '<p style="margin-top:18px;padding:16px;background:var(--o)">O treino abre quando tu terminar a primeira aula, com as palavras dela.</p>'}</div></main>`);
}
const palavra = (s) => { const n = s.length, i = s[n - 2], sil = s.slice(0, n - 2), v = /[аеёиоуыэюя]/i; return { sil, i, pt: s[n - 1], txt: sil.map((x, k) => (k === i ? x.replace(v, (m) => m + '\u0301') : x)).join('') }; };

function tMapa() {
  const ab = MAPA.filter((m) => m[3] === null || feitaAula(m[3])).length;
  casca(`<main class="tela"><div class="pad" style="padding-top:calc(28px + env(safe-area-inset-top))"><h1 class="t" style="font-size:34px">Mapa dos finais</h1><p style="margin-top:8px">Só aparece o que tu já aprendeu. O resto abre com as aulas.</p>
<table style="margin-top:18px;table-layout:fixed"><thead><tr style="background:var(--p)"><th style="color:var(--cl);width:29%">Pergunta</th><th style="color:var(--cl);width:39%">restaurante</th><th style="color:var(--cl)">carro</th></tr></thead><tbody>
${MAPA.map((m) => { const on = m[3] === null || feitaAula(m[3]); const a = AULAS.find((x) => x.id === m[3]); return `<tr style="height:66px"><td style="font-weight:700;font-size:15px">${m[0]}</td>${on ? `<td>${ru(m[1])}</td><td>${ru(m[2])}</td>` : `<td colspan="2" class="sub" style="font-size:15px">${a ? 'Abre em "' + a.titulo + '"' : 'Abre no ' + m[3].toLowerCase()}</td>`}</tr>`; }).join('')}</tbody></table>
<p style="background:var(--o);padding:15px 17px;margin-top:18px"><b>${ab} de ${MAPA.length} abertos.</b> ${feitaAula('b1a1') ? `No passado: homem <b>л</b>, mulher <b>ла</b>${feitaAula('b1a2') ? ', mais de um <b>ли</b>' : ''}.` : 'Termina a primeira aula pra começar.'}</p>
<h2 style="font-size:18px;margin:24px 0 4px">Rever uma aula</h2>${AULAS.filter((a) => feitaAula(a.id) && !a.revisao).map((a) => `<button class="passo" data-a="rever" data-k="${a.id}"><span class="m"><b>${a.titulo}</b><small>a explicação e as frases</small></span><span class="t" aria-hidden="true">→</span></button>`).join('') || '<p class="sub">As aulas que tu terminar aparecem aqui.</p>'}</div></main>`);
}

const CENA = `<svg aria-hidden="true" viewBox="0 0 390 230" preserveAspectRatio="xMidYMax slice" style="display:block;width:100%;height:100%"><path d="M0 0H390V230H0z" fill="#8FC3CF"/><path d="M0 230V178Q100 138 210 172T390 154V230z" fill="#4E7A3A"/><path d="M0 230V206Q140 172 260 204T390 196V230z" fill="#2F5427"/><path d="M22 92a26 26 0 0 1 30-34 38 38 0 0 1 70 0 28 28 0 0 1 32 34z" fill="#FFF6E4"/><path d="M308 100q-8 50 6 92" fill="none" stroke="#1A1412" stroke-width="2.500"/><ellipse cx="308" cy="56" rx="38" ry="43" fill="#C4161C"/><path d="M308 99a38 43 0 0 0 28-72q0 50-43 68 7 4 15 4z" fill="#8E0F14"/><path d="M62 152h70q12 28 0 56H62q-12-28 0-56z" fill="#E9B23C"/><path d="M114 152h18q12 28 0 56h-22q12-28 4-56z" fill="#BF8420"/><path d="M56 141h82v14H56z" fill="#1A1412"/><path d="M150 134h10M176 160h10M206 146h10" stroke="#1A1412" stroke-width="7" stroke-linecap="round"/></svg>`;
function tVer() {
  casca(`<main class="tela"><div style="height:200px;flex:none">${CENA}</div><div class="pad"><h1 class="t" style="font-size:34px">Assistir</h1><p style="margin-top:8px">Um desenho soviético por sábado. Tu aprende 4 palavras antes e caça elas no vídeo.</p>
<div style="margin-top:10px">${FILMES.map((v, i) => { const ab = i === 0 || S.filmes[FILMES[i - 1].id]; return `<button class="passo ${S.filmes[v.id] ? 'feito' : ab ? 'agora' : ''}" data-a="filme" data-k="${v.id}" ${ab ? '' : 'disabled style="opacity:.6"'}><span class="num">${S.filmes[v.id] ? IC.ok : i + 1}</span><span class="m"><b>${ru(v.ru)}</b><small>${ab ? v.pt : 'Abre depois da parte ' + i}</small></span></button>`; }).join('')}</div>
<h2 style="font-size:18px;margin:26px 0 4px">Conta teu dia</h2><p class="sub">Escreve em russo quando quiser e corrige com o Claude.</p><button class="bt p" style="margin-top:12px" data-a="aba" data-k="diario">Escrever</button></div></main>`);
}

function tDiario() {
  const u = S.diario.filter((x) => !x.ok).pop();
  casca(`<main class="tela"><div class="topo"><button class="x" data-a="aba" data-k="hoje" aria-label="Voltar">${IC.x}</button><b>Uma vez por semana</b></div><div class="pad cresce"><h1 class="t" style="font-size:34px">Conta teu dia</h1><p style="margin-top:8px">Do jeito que der. Errar aqui é o objetivo.</p>
<label for="txt" style="font-weight:700;margin:16px 0 6px">1. O que tu fez ontem?</label><textarea id="txt" lang="ru" rows="4" placeholder="Вчера я...">${esc(u && !u.ok ? u.t : '')}</textarea>
<button class="bt p" style="margin-top:10px" data-a="copiaDiario">Copiar pra corrigir no Claude</button>
<label for="cor" style="font-weight:700;margin:22px 0 6px">2. Cola aqui os cards que ele te devolver</label><textarea id="cor" rows="4" placeholder="Я был в ресторане | Eu tava no restaurante"></textarea>
<button class="bt" style="margin-top:10px" data-a="guardaDiario">Guardar e terminar</button>
${S.diario.some((x) => x.ok) ? `<h2 style="font-size:18px;margin:26px 0 4px">Teus textos</h2>${S.diario.filter((x) => x.ok).slice(-6).reverse().map((x) => `<div class="passo" style="cursor:default"><span class="m"><small>${x.d.split('-').reverse().join('/')}</small><span lang="ru">${esc(x.t)}</span></span></div>`).join('')}` : ''}</div></main>`);
}

function tAjustes() {
  const h = hoje(), min = Object.entries(S.dias).filter(([d]) => difDias(d, h) < 7).reduce((a, [, x]) => a + (x.min || 0), 0), ps = Object.keys(S.partes).length;
  casca(`<main class="tela"><div class="topo"><button class="x" data-a="aba" data-k="hoje" aria-label="Voltar">${IC.x}</button><b>Ajustes e progresso</b></div><div class="pad">
<div class="g2">${[[seqViva(), 'dias seguidos'], [min + ' min', 'nos últimos 7 dias'], [`${ps} de ${PARTES.length}`, 'partes de aula'], [new Set(Object.keys(S.cards).map((x) => x.split(':')[0])).size, 'frases nos cards']].map(([a, b]) => `<div style="background:var(--p);color:var(--cl);padding:16px"><div class="t" style="font-size:26px">${a}</div><div class="pq">${b}</div></div>`).join('')}</div>
<h2 style="font-size:18px;margin:26px 0 6px">Voz em russo</h2><p>${vozRu ? 'Tá funcionando neste aparelho.' : 'Ainda não achei uma voz russa aqui.'}</p><button class="op" style="margin-top:10px" data-a="fala" data-t="Приве́т! Как дела́?">Testar o som</button>
<p class="sub" style="margin-top:12px;font-size:15px"><b>iPhone:</b> Ajustes, Acessibilidade, Conteúdo Falado, Vozes, Russo, baixa a Milena.<br><b>Samsung:</b> Configurações, busca "texto em voz", idioma, Russo. Depois fecha e abre o app.</p>
${secSinc()}<h2 style="font-size:18px;margin:26px 0 6px">Backup</h2><p>Teu progresso mora neste aparelho e as atualizações não mexem nele. O backup serve pra trocar de celular.</p>
<div class="g2" style="margin-top:12px"><button class="op" data-a="baixa">Salvar backup</button><button class="op" data-a="sobe">Abrir backup</button></div><input type="file" id="arq" accept=".json,application/json" hidden>
<h2 style="font-size:18px;margin:26px 0 6px">Conversar com o Claude</h2><p>Copia um texto com tudo que tu já aprendeu. Cola no Claude e abre o modo de voz.</p><button class="op" style="margin-top:12px" data-a="conversa">Copiar conversa</button>
<p class="sub" style="margin-top:28px;font-size:14px">Fontes Russo One e Rubik (licença OFL). Repetição espaçada com o algoritmo aberto FSRS.</p></div></main>`);
}

/* ---------- sessões ---------- */
const topoS = () => `<div class="topo"><button class="x" data-a="sair" aria-label="Sair">${IC.x}</button><div class="barra" role="progressbar" aria-valuenow="${Math.round(100 * sess.i / sess.p.length)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${100 * sess.i / sess.p.length}%"></i></div></div>`;
function abre(tipo, passos, extra = {}) { if (!passos.length) return; sess = { tipo, p: passos, i: 0, ok: 0, tot: 0, ...extra }; passo(); }
function segue() { if (sess.tipo === 'nova') { toca.id = null; if (temFala) speechSynthesis.cancel(); } sess.i++; sess.i >= sess.p.length ? termina() : passo(); }
function passo() { const p = sess.p[sess.i]; if (p.t === 'card' && !(S.cards[p.id] && item(p.id.split(':')[0]))) return segue(); sess.est = {}; if (sess.tipo === 'nova') guardaMeio(); TELA[p.t](p); }
const tela = (m, fundo) => casca(`<main class="tela" ${fundo ? `style="${fundo}"` : ''}>${topoS()}${m}</main>`, false);
const auto = (t) => { if (vozRu) { clearTimeout(auto.t); auto.t = setTimeout(() => fala(t), 280); } };

function geraAula(P) {
  const L = P.a[P.p], s = [{ t: 'intro', P }], fr = L.frases, ant = PARTES.slice(0, PARTES.indexOf(P)).flatMap((x) => x.a[x.p].frases), base = [...fr, ...ant];
  const outros = (x, n, c) => mist(base.filter((o) => o[c] !== x[c])).slice(0, n);
  fr.forEach((x, i) => { s.push({ t: 'frase', x }); if (i === 0 && L.sacada) s.push({ t: 'sacada', L }); if (i > 0 && i % 2 === 1) s.push({ t: 'quiz', x: fr[i - 1], c: 'pt', op: mist([fr[i - 1], fr[i]]) }); });
  if (L.troca) s.push({ t: 'troca', T: L.troca });
  if (L.historia) L.historia.forEach((h) => s.push({ t: 'linha', h }));
  const ex = [];
  mist(fr).forEach((x, i) => { const n = limpo(x.ru).split(' ').length; if (i % 3 === 0) ex.push({ t: 'quiz', x, c: 'ru', op: mist([x, ...outros(x, 2, 'ru')]) }); else if (n >= 3 || i % 3 === 1 && n >= 2) ex.push({ t: 'monta', x }); else ex.push({ t: 'quiz', x, c: 'pt', op: mist([x, ...outros(x, 2, 'pt')]) }); });
  (L.finais || []).forEach((q) => ex.push({ t: 'final', q }));
  if (L.historia) L.historia.slice(0, 3).forEach((h) => ex.push({ t: 'monta', x: { ru: h[0], pt: h[1] } }));
  s.push(...mist(ex));
  if (L.dialogo) s.push({ t: 'dialogo', D: L.dialogo });
  if (L.historia) s.push({ t: 'conta', L });
  return s;
}

const cta = (t, a = 'segue', c = '') => `<div style="margin-top:auto;padding-top:18px"><button class="bt ${c}" data-a="${a}" id="seguir">${t}</button></div>`;
const ARTE = {
  bola: '<circle cx="70" cy="70" r="58" fill="#FFF6E4"/><path d="M70 12a58 58 0 0 1 0 116q36-58 0-116z" fill="#DCCBA9"/><path d="M70 44l25 18-10 29H55L45 62z" fill="#1A1412"/><path d="M70 44V13M95 62l29-10M85 91l19 25M55 91l-19 25M45 62L16 52" stroke="#1A1412" stroke-width="6"/>',
  casa: '<path d="M22 66h96v62H22z" fill="#FFF6E4"/><path d="M84 66h34v62H84z" fill="#DCCBA9"/><path d="M8 70L70 16l62 54z" fill="#C4161C"/><path d="M70 16l62 54H84z" fill="#8E0F14"/><path d="M54 90h28v38H54z" fill="#1A1412"/><path d="M96 82h16v16H96zM30 82h16v16H30z" fill="#E9B23C"/>',
  carro: '<path d="M6 92q0-24 20-26l18-26q4-6 12-6h34q8 0 12 6l14 26q18 2 18 22v14H6z" fill="#C4161C"/><path d="M78 34h12q8 0 12 6l14 26q18 2 18 22v14H78z" fill="#8E0F14"/><path d="M50 46h20v20H37zM78 46h15l11 20H78z" fill="#F3E7CF"/><circle cx="36" cy="104" r="17" fill="#1A1412"/><circle cx="104" cy="104" r="17" fill="#1A1412"/><circle cx="36" cy="104" r="7" fill="#DCCBA9"/><circle cx="104" cy="104" r="7" fill="#DCCBA9"/>',
  prato: '<circle cx="70" cy="74" r="56" fill="#FFF6E4"/><path d="M70 18a56 56 0 0 1 0 112q30-56 0-112z" fill="#DCCBA9"/><circle cx="70" cy="74" r="36" fill="#C4161C"/><path d="M46 78q10-26 24-10t24-6M44 88q14-16 26-4t26-6" fill="none" stroke="#E9B23C" stroke-width="7" stroke-linecap="round"/><path d="M4 28v26a8 8 0 0 0 16 0V28M12 28v90M128 28q12 20 0 44v46" fill="none" stroke="#1A1412" stroke-width="5"/>',
  relogio: '<circle cx="70" cy="70" r="58" fill="#1A1412"/><circle cx="70" cy="70" r="46" fill="#FFF6E4"/><path d="M70 24a46 46 0 0 1 0 92q24-46 0-92z" fill="#DCCBA9"/><path d="M70 40v32l22 14" fill="none" stroke="#C4161C" stroke-width="8" stroke-linecap="round"/>',
  estrela: '<path d="M70 6l16 48h50L95 84l16 48-41-30-41 30 16-48L4 54h50z" fill="#C4161C"/><path d="M70 6l16 48h50L95 84l16 48-41-30z" fill="#8E0F14"/>'
};
const TELA = {
  intro({ P }) {
    const a = P.a, L = a[P.p];
    tela(`<div style="background:${a.cor};margin-top:8px;height:200px;position:relative;overflow:hidden;flex:none"><svg aria-hidden="true" viewBox="0 0 390 200" preserveAspectRatio="xMaxYMax slice" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 200V170L390 80V200z" fill="${a.revisao ? '#1A1412' : '#FFF6E4'}" opacity=".55"/><g transform="translate(${a.arte === 'estrela' ? 232 : 228} 34)">${ARTE[a.arte]}</g></svg></div>
<div class="pad cresce"><div class="sub" style="font-weight:500">${cap(P.n)}</div><h1 class="t" style="font-size:33px;margin-top:4px">${a.titulo}</h1><p style="font-size:18px;margin-top:12px">${P.p === 'p2' ? 'Ontem tu aprendeu as frases. Agora tu troca as peças e monta as tuas.' : a.cena}</p>
${L.antes ? `<div style="border-left:0;background:var(--c2);padding:14px 16px;margin-top:16px"><small class="sub">O que tu escreveu no teste</small><p lang="ru" style="margin-top:4px">${esc(L.antes)}</p></div>` : ''}
<div style="margin-top:18px;padding:16px 18px;background:var(--p);color:var(--cl)"><small>No fim tu consegue</small><p style="font-weight:700;font-size:18px">${L.fim}</p></div>${cta('Bora')}</div>`);
  },
  frase({ x }) {
    tela(`<div class="pad cresce"><p class="sub">Ouve e fala junto</p><h1 style="font-size:${x.ru.length > 24 ? 34 : 40}px;line-height:1.16;font-weight:700;margin-top:8px">${ru(x.ru)}</h1><p style="font-size:20px;margin-top:8px">${esc(x.pt)}</p>
<div style="display:flex;gap:12px;align-items:center;margin-top:20px">${btSom(x.ru)}<button class="op" style="width:auto;min-height:56px;padding:0 20px;font-size:16px" data-a="fala" data-t="${esc(x.ru)}" data-d="1">Devagar</button></div>
<div style="margin-top:24px"><span class="sub pq">Como se fala</span><p style="font-size:23px;font-weight:700;line-height:1.25">${esc(x.fala)}</p></div>
<div style="margin-top:20px;background:var(--o);padding:16px 18px"><b>A sacada</b><p style="margin-top:4px;font-size:17px">${x.nota}</p></div>${cta('Já falei em voz alta')}</div>`); auto(x.ru);
  },
  sacada({ L }) {
    const s = L.sacada; tela(`<div class="pad cresce"><h1 class="t" style="font-size:30px;margin-top:6px">${s.t}</h1><p style="font-size:18px;margin-top:10px">${s.x}</p><table style="margin-top:18px"><thead><tr>${s.cab.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${s.pares.map((r) => `<tr style="height:62px">${r.map((c, i) => `<td style="font-size:${/[а-я]/i.test(c) ? 19 : 16}px;${i ? 'font-weight:700' : ''}">${c.includes('-ть') ? `<span lang="ru">${c.replace('-ть', '')}<s style="color:#8a7560">ть</s></span>` : ru(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${cta('Entendi')}</div>`);
  },
  linha({ h }) { tela(`<div class="pad cresce"><p class="sub">A tua história, parte ${sess.p.slice(0, sess.i + 1).filter((x) => x.t === 'linha').length} de 4</p><h1 style="font-size:32px;line-height:1.2;margin-top:10px">${ru(h[0])}</h1><p style="font-size:19px;margin-top:10px">${h[1]}</p><div style="display:flex;gap:12px;margin-top:20px">${btSom(h[0])}<button class="op" style="width:auto;min-height:56px;padding:0 20px;font-size:16px" data-a="fala" data-t="${esc(h[0])}" data-d="1">Devagar</button></div>${cta('Já falei em voz alta')}</div>`); auto(h[0]); },
  troca({ T }) {
    const e = sess.est; e.q = e.q || 0; e.o = e.o || 0; e.visto = e.visto || new Set(['0.0']);
    const Q = T.quem[e.q], O = T.op[e.o], v = T.v ? [`${cap(Q.ru)} ${T.v[e.q]} ${O[1][e.q]}`, `${T.vpt[e.q]} ${O[2][e.q]}`] : T.pre ? [`${T.pre} ${Q.ru} ${O[1][e.q]}`, `${T.prept} ${O[2][e.q]}`] : [`${Q.ru} ${O[1][e.q]}`, O[2][e.q]];
    e.txt = v[0]; const falta = Math.max(0, 4 - e.visto.size);
    tela(`<div class="pad cresce"><h1 class="t" style="font-size:28px">Troca a peça</h1><p style="margin-top:6px">Mexe nas duas e fala a frase que aparecer.</p>
<div aria-live="polite" style="margin-top:14px;min-height:176px;padding:20px;background:var(--p);color:var(--cl);display:flex;flex-direction:column"><div style="font-size:29px;font-weight:700;line-height:1.25">${ru(v[0])}</div><div style="margin-top:auto;padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px"><span style="font-size:17px">${v[1]}.</span><button data-a="fala" data-t="${esc(v[0])}" aria-label="Ouvir" class="x">${IC.som}</button></div></div>
<h2 style="font-size:16px;margin:18px 0 8px">${T.v || T.pre ? 'Quem' : 'Tenho ou não'}</h2><div class="g2">${T.quem.map((x, i) => `<button class="op ${i === e.q ? 'on' : ''}" aria-pressed="${i === e.q}" data-a="troca" data-q="${i}">${x.n}</button>`).join('')}</div>
<h2 style="font-size:16px;margin:16px 0 8px">${T.tit}</h2><div class="g2">${T.op.map((x, i) => `<button class="op ${i === e.o ? 'on' : ''}" style="font-size:16px" aria-pressed="${i === e.o}" data-a="troca" data-o="${i}">${x[0]}</button>`).join('')}</div>${falta ? `<div style="margin-top:auto;padding-top:18px"><button class="bt p" data-a="faltam">Monta mais ${falta}</button></div>` : cta('Continuar')}</div>`);
    $('.tela').style.animation = e.mexeu ? 'none' : '';
  },
  quiz({ x, c, op }) {
    const ouvir = c === 'pt', cego = ouvir && vozRu;
    tela(`<div class="pad cresce"><h1 style="font-size:22px;margin-top:4px">${ouvir ? (cego ? 'O que tu ouviu?' : 'O que quer dizer?') : 'Como se diz?'}</h1>
${ouvir ? `<div style="margin:22px 0;display:flex;align-items:center;gap:14px">${btSom(x.ru)}<span style="font-size:24px;font-weight:700" id="mostra">${cego ? '<span class="sub" style="font-size:16px;font-weight:400">toca pra ouvir de novo</span>' : ru(semFinal(x.ru))}</span></div>` : `<p style="font-size:26px;font-weight:700;margin:22px 0;line-height:1.2">${esc(x.pt)}</p>`}
<div class="pilha" id="ops">${op.map((o) => `<button class="op" data-a="resp" data-v="${o === x || o.id === x.id ? 1 : 0}" data-x="${esc(ouvir ? semFinal(o.ru) : o.pt)}">${ouvir ? esc(o.pt) : ru(semFinal(o.ru))}</button>`).join('')}</div><div id="r"></div></div>`);
    if (cego) auto(x.ru); sess.est.x = x;
  },
  final({ q }) {
    tela(`<div class="pad cresce"><h1 style="font-size:22px;margin-top:4px">Qual final encaixa?</h1><p lang="ru" id="lac" style="font-size:31px;font-weight:700;margin:26px 0;line-height:1.25">${esc(q[0]).replace('___', '<span style="display:inline-block;min-width:96px;border-bottom:4px solid var(--v)">&nbsp;</span>')}</p>
<div class="pilha" id="ops">${mist(q[1]).map((o) => `<button class="op" style="font-size:21px" lang="ru" data-a="resp" data-v="${o === q[1][0] ? 1 : 0}">${o}</button>`).join('')}</div><div id="r"></div></div>`); sess.est.q = q;
  },
  monta({ x }) {
    const pal = semFinal(x.ru).replace(/[.?!]/g, '').split(' '), e = sess.est; if (!e.ped) { e.ped = mist(pal.map((w, i) => ({ w: i ? w : (/^[А-Я]/.test(w) ? w : w), i }))); if (pal.length > 1 && e.ped.every((p, i) => p.i === i)) e.ped.reverse(); e.r = []; e.x = x; }
    tela(`<div class="pad cresce"><h1 style="font-size:22px;margin-top:4px">Monta a frase</h1><p style="font-size:21px;font-weight:700;margin-top:14px">${esc(x.pt)}</p>
<div style="min-height:122px;margin:20px 0;padding:12px;border:3px dashed var(--m);display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start" aria-label="Tua frase">${e.r.map((k, n) => `<button class="op on" style="width:auto;min-height:48px" lang="ru" data-a="tira" data-n="${n}">${e.ped[k].w}</button>`).join('')}</div>
<div style="display:flex;flex-wrap:wrap;gap:8px">${e.ped.map((p, k) => `<button class="op" style="width:auto;min-height:48px;${e.r.includes(k) ? 'visibility:hidden' : ''}" lang="ru" data-a="poe" data-n="${k}">${p.w}</button>`).join('')}</div><div id="r"></div></div>`);
    $('.tela').style.animation = e.mexeu ? 'none' : '';
  },
  dialogo({ D }) {
    tela(`<div class="pad cresce"><h1 class="t" style="font-size:28px">A conversa</h1><p style="margin-top:6px">Toca numa fala pra ouvir. Tu é o da direita: fala em voz alta.</p><div class="pilha" style="margin-top:18px">${D.map((d, i) => `<button class="bal ${d[0] === 'eu' ? 'eu' : ''}" style="animation-delay:${i * 0.18}s" data-a="fala" data-t="${esc(d[1])}">${d[0] === 'eu' ? '' : `<small lang="ru" style="margin:0 0 2px">${d[0]}</small>`}<b style="font-size:19px;line-height:1.3">${ru(d[1])}</b><small>${d[2]}</small></button>`).join('')}</div>${cta('Falei minha parte')}</div>`);
  },
  conta({ L }) {
    tela(`<div class="pad cresce"><h1 class="t" style="font-size:28px">Agora só tu</h1><p style="margin-top:6px">Conta em russo, sem olhar. Travou, toca na linha.</p><div class="pilha" style="margin-top:18px">${L.historia.map((h) => `<button class="op" style="justify-content:flex-start;text-align:left;font-size:17px" data-a="revela" data-t="${esc(h[0])}">${h[1]}</button>`).join('')}</div>${cta('Consegui contar')}</div>`);
  },
  card({ id }) {
    const [k, l] = id.split(':'), x = item(k), c = S.cards[id], e = sess.est, vt = e.v, cego = l === 'o' && vozRu, dif = c.e >= 4 && !vt && x.nota;
    const frente = l === 'f' ? `<div style="font-size:36px;font-weight:700;line-height:1.15">${esc(x.pt)}</div>` : cego ? `<div style="font-size:30px;font-weight:700;line-height:1.2">Ouve e lembra o que quer dizer</div>` : `<div style="font-size:36px;font-weight:700;line-height:1.2">${ru(semFinal(x.ru))}</div>`;
    const g = [1, 2, 3, 4].map((n) => quando(proximo(c, n).dias));
    tela(`<div class="pad cresce"><h1 style="font-size:20px">${l === 'f' ? 'Fala em russo, em voz alta' : 'O que quer dizer?'}</h1><div style="position:relative;flex:1;min-height:340px;margin-top:14px;background:var(--v);color:var(--cl);overflow:hidden;padding:26px 24px;display:flex;flex-direction:column">
<svg aria-hidden="true" viewBox="0 0 350 470" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 330L350 210V470H0z" fill="#8E0F14"/><path d="M0 316L350 196V208L0 328z" fill="#E9B23C"/></svg>
<div style="position:relative;display:flex;flex-direction:column;flex:1">${vt ? `<div style="font-size:18px">${esc(l === 'f' ? x.pt : '')}</div><div style="font-size:${x.ru.length > 22 ? 32 : 40}px;font-weight:700;line-height:1.15;margin-top:6px">${ru(x.ru).replace(/<mark>/g, '<mark style="background:var(--cl);color:var(--ve)">')}</div><div style="margin-top:auto;padding-top:16px">${l === 'o' ? `<div style="font-size:21px;font-weight:700">${esc(x.pt)}</div>` : ''}<div style="font-size:18px;font-weight:500">${esc(x.fala || '')}</div>${x.nota ? `<div style="font-size:15px;margin-top:6px">${x.nota}</div>` : ''}</div>` : `${frente}<div style="margin-top:auto;font-size:16px">${dif ? `<b>Esse tá te pegando.</b> ${x.nota}` : 'Tenta lembrar antes de virar.'}</div>`}</div></div>
<div style="display:flex;align-items:center;gap:12px;padding-top:14px">${vt || cego ? btSom(x.ru) : ''}${vt ? `<span class="sub pq">Como foi?</span>${x.aula ? `<button class="bt f" style="width:auto;margin-left:auto;font-size:15px;text-decoration:underline" data-a="veraula" data-k="${x.aula}">ver na aula</button>` : ''}` : `<button class="bt p" style="flex:1;width:auto" data-a="virar" id="virar">Virar</button>`}</div>
${vt ? `<div class="g4" style="margin-top:12px">${[['Errei', 'p'], ['Difícil', 'd'], ['Bom', ''], ['Fácil', 'o']].map(([n, cl], i) => `<button class="bt ${cl}" style="flex-direction:column;gap:2px;min-height:66px;padding:4px;font:700 16px Rubik,sans-serif;${cl === 'd' ? 'background:var(--c2);color:var(--p)' : ''}" data-a="nota" data-g="${i + 1}">${n}<span style="font-weight:400;font-size:13px">${g[i]}</span></button>`).join('')}</div>` : ''}</div>`);
    $('.tela').style.animation = vt ? 'none' : ''; if ((cego && !vt) || (vt && l === 'f')) auto(x.ru);
  },
  silaba({ s }) {
    const w = palavra(s), e = sess.est, ok = e.r === w.i, n = w.sil.length, z = n > 4 ? 62 : n > 3 ? 74 : 98;
    tela(`<svg aria-hidden="true" viewBox="0 0 390 760" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;z-index:-1"><path d="M0 0H390V760H0z" fill="#C4161C"/><g fill="none" stroke="#A81117" stroke-width="22"><circle cx="195" cy="370" r="110"/><circle cx="195" cy="370" r="176"/><circle cx="195" cy="370" r="242"/><circle cx="195" cy="370" r="308"/></g></svg>
<div class="pad cresce" style="color:var(--cl)"><h1 style="font-size:26px;line-height:1.2">Qual é a sílaba forte?</h1><p style="margin-top:6px">${vozRu ? 'Ouve e toca nela.' : 'Lembra de como a palavra soa na aula e toca nela.'}</p>
<div style="display:flex;justify-content:center;margin-top:26px"><button class="bt p" style="width:auto;padding:0 28px" data-a="fala" data-t="${esc(w.txt)}" data-d="1">${IC.som} Ouvir</button></div>
<div style="display:flex;justify-content:center;align-items:center;gap:8px;flex:1;min-height:170px" lang="ru">${w.sil.map((x, i) => { const a = ok ? (i === w.i ? z * 1.36 : z * .74) : z; return `<button data-a="sil" data-n="${i}" style="width:${a}px;height:${a}px;flex:none;border-radius:50%;font-weight:700;font-size:${a * .33}px;color:var(--p);background:${ok && i === w.i ? 'var(--o)' : e.err?.includes(i) ? '#D9A08E' : 'var(--cl)'};transition:.2s">${ok && i === w.i ? palavra(s).txt && x.replace(/[аеёиоуыэюя]/i, (m) => m + '\u0301') : x}</button>`; }).join('')}</div>
<div aria-live="polite" style="background:var(--cl);color:var(--p);padding:16px 18px;min-height:104px"><b style="font-size:20px" lang="ru">${ok ? w.txt : e.err ? 'Quase' : w.sil.join('')}</b><p style="margin-top:3px">${ok ? `${cap(w.pt)}. Só essa é longa, o resto sai fraco.` : e.err ? 'A forte é mais longa e mais alta. Ouve de novo.' : cap(w.pt) + '.'}</p></div>
${ok ? cta('Continuar', 'segue', 'o') : '<div style="height:76px"></div>'}</div>`); $('.tela').style.position = 'relative'; $('.tela').style.zIndex = 0; $('.tela').style.animation = e.mexeu ? 'none' : ''; if (!e.mexeu) auto(w.txt);
  },
  eco({ x }) {
    const e = sess.est; tela(`<div class="pad cresce"><h1 class="t" style="font-size:28px">Repete junto</h1><p style="margin-top:6px">Imita o ritmo, não só as letras.</p><div style="background:var(--p);color:var(--cl);padding:20px;margin-top:16px"><div style="font-size:28px;font-weight:700;line-height:1.2">${ru(semFinal(x.ru))}</div><p style="margin-top:6px">${esc(x.pt)}</p><p style="margin-top:12px;color:var(--o);font-weight:500">${esc(x.fala)}</p></div>
<div class="pilha" style="margin-top:20px"><button class="op" data-a="fala" data-t="${esc(x.ru)}">1. Ouvir o original</button><button class="op ${e.g ? 'on' : ''}" data-a="grava">${e.g ? 'Gravando... toca pra parar' : e.url ? '2. Gravar de novo' : '2. Gravar minha voz'}</button><button class="op" data-a="compara" ${e.url ? '' : 'disabled style="opacity:.5"'}>3. Ouvir as duas</button></div>${cta(e.url ? 'Próxima' : 'Já repeti em voz alta')}</div>`); $('.tela').style.animation = e.mexeu ? 'none' : '';
  },
  palavras({ F }) { tela(`<div style="height:170px;flex:none;margin-top:6px">${CENA}</div><div class="pad cresce"><h1 class="t" style="font-size:30px">${ru(limpo(F.ru))}</h1><p style="margin-top:6px">${F.resumo}</p><h2 style="font-size:17px;margin:16px 0 0">Aprende antes</h2>${F.pal.map((x) => `<div class="passo" style="padding:8px 0"><span class="m"><b style="font-size:20px">${ru(x.ru)}</b><small>${x.pt} · ${x.fala}</small></span>${btSom(x.ru)}</div>`).join('')}${cta('Já sei as quatro')}</div>`); },
  caca({ F }) {
    const e = sess.est; e.f = e.f || {}; const n = Object.values(e.f).filter(Boolean).length;
    tela(`<div class="pad cresce"><h1 class="t" style="font-size:28px">Agora caça</h1><p style="margin-top:6px">Abre o desenho. Quando ouvir uma dessas, volta e toca nela. Primeira vez sem tarefa, segunda vez caçando.</p><a class="bt p" style="margin-top:16px" href="${F.url}" target="_blank" rel="noopener">Abrir no YouTube</a>
<div class="g2" style="margin-top:18px">${F.pal.map((x, i) => `<button class="op" style="flex-direction:column;align-items:flex-start;min-height:84px;text-align:left;${e.f[i] ? 'background:var(--o)' : ''}" aria-pressed="${!!e.f[i]}" data-a="achei" data-n="${i}"><b style="font-size:21px">${ru(x.ru)}</b><span style="font-size:15px">${x.pt}</span></button>`).join('')}</div><p aria-live="polite" style="font-weight:700;margin-top:14px">${n} de 4 encontradas</p>${cta('Já assisti')}</div>`); $('.tela').style.animation = e.mexeu ? 'none' : '';
  },
  pergunta({ q }) { tela(`<div class="pad cresce"><h1 style="font-size:26px;margin:8px 0 22px;line-height:1.2">${q[0]}</h1><div class="pilha" id="ops">${mist(q[1]).map((o) => `<button class="op" data-a="resp" data-v="${o === q[1][0] ? 1 : 0}">${o}</button>`).join('')}</div><div id="r"></div></div>`); sess.est.p = q; },
  ...TELA_NOVA
};

function responde(b) {
  const e = sess.est; if (e.fim) return; const ok = b.dataset.v === '1', x = e.x, q = e.q; e.fim = 1; sess.tot++; if (ok) sess.ok++;
  document.querySelectorAll('#ops .op').forEach((o) => { if (o.dataset.v === '1') o.classList.add('ok'); else if (o === b) o.classList.add('no'); o.disabled = true; });
  if (q) { $('#lac').innerHTML = esc(q[0]).replace('___', `<mark>${q[1][0]}</mark>`); fala2(q[0].replace('___', q[1][0])); }
  if (x && $('#mostra')) $('#mostra').innerHTML = ru(x.ru);
  if (x && sess.p[sess.i].c === 'ru') fala2(x.ru);
  if (!ok) repete();
  const dif = !ok && b.dataset.x ? `O que tu marcou é: ${esc(b.dataset.x)}.` : '';
  resultado(ok, q ? q[2] : dif || (x && x.nota) || '');
}
const fala2 = (t) => vozRu && fala(t);
const repete = () => { const p = sess.p[sess.i]; if (!p.rep) sess.p.push({ ...p, rep: 1 }); };
const resultado = (ok, m) => { $('#r').innerHTML = `<div class="resp" aria-live="polite"><b style="font-size:18px;color:${ok ? '#F3D58A' : '#fff'}">${ok ? ['Isso!', 'Boa!', 'Certinho.'][sess.i % 3] : 'Quase. Essa volta no fim.'}</b>${m ? `<p style="margin-top:4px">${m}</p>` : ''}</div><button class="bt" style="margin-top:12px" data-a="segue" id="seguir">Continuar</button>`; $('#seguir').scrollIntoView({ block: 'end' }); if (ok && navigator.vibrate) navigator.vibrate(18); };

function termina() {
  const { tipo, P, F, livre } = sess; let t, m, lista = [], todos;
  if (tipo === 'nova') return terminaNova();
  if (sess.refaz) { t = 'Aula refeita'; m = 'Teu progresso continua igual.'; aba = sess.volta || aba; }
  else if (tipo === 'aula') {
    const nova = !S.partes[P.k]; S.partes[P.k] = S.partes[P.k] || hoje(); P.a[P.p].frases.forEach((x) => entra(x.id)); if (nova) dia().novas += P.a[P.p].frases.length;
    if (dia().extra) delete dia().f.aula; dia().extra = 0; todos = concluiu('aula', 15); t = 'Aula feita'; lista = P.a[P.p].frases.slice(0, 3).map((x) => [x.ru, x.pt]); if (!lista.length) lista = P.a[P.p].historia;
    m = P.a.revisao ? 'Bloco 1 fechado. Compara com o que tu escreveu no teste.' : `${P.a[P.p].frases.length} frases entraram nos teus cards.`;
  } else if (tipo === 'rev') { todos = livre ? false : concluiu('rev', 5); t = 'Revisão feita'; m = `${sess.vistos || 0} cards. Os que tu errou voltam logo.`; }
  else if (tipo === 'sons') { todos = concluiu('sons', 4); t = 'Ouvido treinado'; m = `${sess.ok} de ${sess.tot} de primeira.`; }
  else if (tipo === 'eco') { todos = concluiu('eco', 5); t = 'Boca treinada'; m = 'Repetir em voz alta é o que faz a frase sair sozinha.'; }
  else if (tipo === 'ver') { S.filmes[F.id] = hoje(); F.pal.forEach((x) => S.cards['p-' + chaveRu(x.ru).replace(/ /g, '_') + ':f'] || entra(x.id)); todos = concluiu('ver', 15); t = 'Desenho visto'; m = 'As 4 palavras entraram nos teus cards.'; }
  salva(); sess = null; todos ? tFim() : tPasso(t, m, lista);
}
function tPasso(t, m, lista) {
  const d = dia(), prox = plano().find((x) => !d.f[x.k]);
  casca(`<main class="tela"><div class="pad cresce" style="padding-top:calc(60px + env(safe-area-inset-top))"><div style="width:84px;height:84px;background:var(--v);color:var(--cl);display:flex;align-items:center;justify-content:center">${IC.ok.replace(/24"/g, '46"').replace('0 0 46" 46"', '0 0 24 24"')}</div><h1 class="t" style="font-size:36px;margin-top:22px">${t}</h1><p style="font-size:18px;margin-top:8px">${m}</p>
${lista.length ? `<h2 style="font-size:17px;margin:26px 0 2px">Tu já sabe dizer</h2>${lista.map((l) => `<div style="padding:10px 0;border-bottom:2px solid var(--c2)"><b style="font-size:19px">${ru(l[0])}</b><div class="sub pq">${l[1]}</div></div>`).join('')}` : ''}
<div style="margin-top:auto;padding-top:20px">${prox ? `<button class="bt" data-a="passo" data-k="${prox.k}" id="seguir">Agora: ${prox.t}</button>` : ''}<button class="bt f" data-a="aba" data-k="hoje">Voltar pra Hoje</button></div></div></main>`, false);
}
function tFim() {
  const n = seqViva(), P = PARTES.filter((x) => S.partes[x.k] === hoje()).pop(), L = P ? (S.nova[P.k] ? amostra(P.k) : P.a[P.p].frases.length ? P.a[P.p].frases.slice(0, 3).map((x) => [x.ru, x.pt]) : P.a[P.p].historia.slice(0, 3)) : [];
  casca(`<main class="tela" style="background:var(--p);color:var(--cl)"><div style="position:relative;height:350px;flex:none;overflow:hidden;background:var(--v)"><svg aria-hidden="true" viewBox="0 0 390 350" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%"><g fill="#A81117"><path d="M195 210L-60-40H40zM195 210L110-60H190zM195 210L270-60H350zM195 210L450 0V90zM195 210L450 210V300zM195 210L-60 100V190zM195 210L-60 290V380z"/></g><path d="M0 350V330L390 280V350z" fill="#1A1412"/><path d="M195 84l33 100h105l-85 62 32 100-85-62-85 62 32-100-85-62h105z" fill="#E9B23C"/><path d="M195 84l33 100h105l-138 40z" fill="#F6CC6B"/></svg>
<div style="position:relative;text-align:center;padding-top:calc(26px + env(safe-area-inset-top))"><h1 class="t" lang="ru" style="font-size:38px">ГОТОВО!</h1></div><div class="t" style="position:absolute;left:0;right:0;top:200px;text-align:center;color:var(--p);font-size:46px;line-height:1">${n}</div></div>
<div class="pad cresce"><h2 style="font-size:21px">Dia feito. ${n === 1 ? 'Primeiro da sequência.' : n + ' dias sem parar.'}</h2>${L.map((l) => `<div style="margin-top:14px"><b style="font-size:20px">${ru(l[0])}</b><div style="font-size:15px;color:var(--c2)">${l[1]}</div></div>`).join('')}<div style="margin-top:auto;padding-top:22px"><button class="bt" data-a="aba" data-k="hoje" id="seguir">Até amanhã</button><button class="bt f" style="color:var(--cl)" data-a="conversa">Copiar conversa pro Claude</button></div></div></main>`, false);
}

/* ---------- começar cada passo ---------- */
function comeca(k) {
  if (k === 'rev') { let v = vencidos().slice(0, dia().corrido ? 10 : 20), livre = 0; if (!v.length) { if (aba === 'cards') { v = mist(Object.keys(S.cards).filter((x) => item(x.split(':')[0]))).slice(0, 10); livre = dia().f.rev ? 1 : 0; } else { concluiu('rev', 0); aviso('Nenhum card vencido. Pode seguir.'); return tHoje(); } } abre('rev', v.map((id) => ({ t: 'card', id })), { livre, vistos: 0 }); }
  if (k === 'aula') { const P = proxParte(); if (P) P.a[P.p].nova ? abreNova(P.k) : abre('aula', geraAula(P), { P }); }
  if (k === 'sons') { const L = AULAS.filter((a) => feitaAula(a.id)); if (!L.length) { aviso('Faz a aula primeiro. O treino usa as palavras dela.'); return; } const u = L[L.length - 1].sons, a = L.slice(0, -1).flatMap((x) => x.sons); abre('sons', mist([...mist(u).slice(0, 5), ...mist(a).slice(0, 3)]).map((s) => ({ t: 'silaba', s }))); }
  if (k === 'eco') { const L = PARTES.filter((x) => S.partes[x.k]); const z = L[L.length - 1], u = !z ? [] : S.nova[z.k] ? mist(amostra(z.k, 99)).map(([a, b]) => ({ ru: a, pt: b, fala: '' })) : z.a[z.p].frases; const fr = u.length ? u : JASEI; abre('eco', fr.filter((x) => x.ru.includes(' ')).slice(0, 3).map((x) => ({ t: 'eco', x }))); }
  if (k === 'ver') filme(filmeAtual().id);
  if (k === 'dir') vai('diario');
}
function filme(id) { const F = FILMES.find((v) => v.id === id); abre('ver', [{ t: 'palavras', F }, { t: 'caca', F }, ...F.q.map((q) => ({ t: 'pergunta', q }))], { F }); }

/* ---------- textos pro Claude ---------- */
async function copia(t, ok) { try { await navigator.clipboard.writeText(t); aviso(ok); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); const r = document.execCommand('copy'); a.remove(); aviso(r ? ok : 'Não deu pra copiar. Tenta de novo.'); return r; } }
const aprendi = () => [...new Set(Object.keys(S.cards).map((x) => x.split(':')[0]))].map(item).filter(Boolean).map((x) => limpo(x.ru));
const conversa = () => `Tu é meu parceiro de conversa em russo. Sou o Dário, brasileiro, nível A1 entrando no A2.\nRegras: uma frase curta por vez, devagar, e espera minha resposta. Usa quase só o que eu já sei (lista abaixo), com no máximo 2 palavras novas. Se eu errar, repete minha frase do jeito certo e segue. Se eu travar, dá uma dica em português. Quando eu disser "acabou", mostra meus 3 principais erros.\nTema: o que eu fiz ontem.\nO que eu já sei: ${aprendi().join('; ')}.`;
const corrige = (t) => `Corrige meu texto em russo. Sou brasileiro, nível A1 entrando no A2.\nMeu texto: "${t}"\n1. Mostra a versão certa, natural e simples.\n2. Explica cada erro em uma linha, em português simples, sem termo técnico.\n3. No fim, escreve de 3 a 5 linhas pra eu colar no meu app, exatamente neste formato, sem mais nada na linha:\nfrase em russo | tradução em português`;
function resumo() { const d = Object.entries(S.cards).filter(([, c]) => c.e > 0).sort((a, b) => b[1].e - a[1].e).slice(0, 15).map(([id, c]) => { const x = item(id.split(':')[0]); return x ? `${limpo(x.ru)} (${x.pt}): errei ${c.e}x ${id.endsWith(':f') ? 'falando' : 'ouvindo'}` : ''; }).filter(Boolean); const n = blocoFechado() || 1; return `Terminei o bloco ${n} do meu app de russo.\nSequência: ${seqViva()} dias. Sílaba forte: ${S.sons.certo} de ${S.sons.total}.\nO que mais errei:\n${d.join('\n') || 'nada errado'}\nMeus últimos textos: ${S.diario.filter((x) => x.ok).slice(-3).map((x) => x.t).join(' / ') || 'nenhum'}\n${n < 3 ? 'Me diz em que focar no próximo bloco.' : 'Escreve o bloco 4 em cima disso.'}`; }
function linhas(t) { let n = 0; t.split('\n').forEach((l) => { const m = l.replace(/^[-*\d.\s]+(?=[А-Яа-яЁё])/, '').split('|'); if (m.length < 2 || !/[а-яё]/i.test(m[0])) return; const r = m[0].trim().replace(/[\[\]]/g, ''), p = m[1].trim(); if (!r || !p) return; const ja = [...Object.values(ITENS), ...S.meus].find((x) => limpo(x.ru).toLowerCase() === limpo(r).toLowerCase()); if (ja && S.cards[ja.id + ':f']) return; const id = 'm' + Date.now().toString(36) + APARELHO + n; S.meus.push({ id, ru: r, pt: p, fala: '', de: 'Meus cards' }); entra(id); n++; }); salva(); return n; }

// Texto novo entra no lugar do rascunho que tava na tela. "sub" lembra qual foi, pra ele não voltar do outro aparelho.
function guardaTexto(x) { const r = S.diario.filter((y) => !y.ok).pop(); S.diario = S.diario.filter((y) => y !== r); S.diario.push({ ...x, m: Math.max(Date.now(), 1 + Math.max(0, ...S.diario.map((y) => y.m || 0), r ? r.m : 0)), ...(r ? { sub: [...(r.sub || []), r.m] } : {}) }); }
// Cada aparelho conta os sons dele, e o total é a soma
function contaSom(ok) { const z = (S.sonsPor[APARELHO] = S.sonsPor[APARELHO] || { certo: 0, total: 0 }); z.total++; S.sons.total++; if (ok) { z.certo++; S.sons.certo++; } }

/* ---------- gravação ---------- */
let rec; async function grava() {
  const e = sess.est; e.mexeu = 1; if (e.g) { rec.stop(); return; }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return aviso('Este navegador não grava. Repete em voz alta e segue.');
  try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }), b = []; rec = new MediaRecorder(st); rec.ondataavailable = (v) => b.push(v.data); const redes = () => { if (sess && sess.est === e) sess.tipo === 'nova' ? refazTela() : TELA.eco(sess.p[sess.i]); }; rec.onstop = () => { st.getTracks().forEach((t) => t.stop()); e.g = 0; if (e.url) URL.revokeObjectURL(e.url); const som = new Blob(b, { type: rec.mimeType }); e.url = URL.createObjectURL(som); if (e.guarda) guardaAudio(e.guarda, som); redes(); }; rec.start(); e.g = 1; redes(); } catch (x) { aviso('Sem acesso ao microfone. Libera nas permissões ou só repete em voz alta.'); }
}

/* ---------- toques ---------- */
const A = {
  aba: (b) => vai(b.dataset.k), fala: (b) => fala(b.dataset.t, b.dataset.d), passo: (b) => comeca(b.dataset.k),
  corrido() { poeCorrido(1); if (!dia().f.rev) return comeca('rev'); concluiu('rev', 0); tHoje(); }, extra() { if (dia().corrido) poeCorrido(0); else dia().extra = 1; delete dia().f.aula; salva(); comeca('aula'); },
  sair() { if (rec && rec.state === 'recording') rec.stop(); toca.id = null; if (temFala) speechSynthesis.cancel(); const v = sess && sess.volta; if (sess && sess.tipo === 'peneira') sincroniza(); sess = null; v ? vai(v) : vai(aba); },
  segue() { segue(); }, resp: responde,
  troca(b) { const e = sess.est; e.mexeu = 1; if (b.dataset.q) e.q = +b.dataset.q; if (b.dataset.o) e.o = +b.dataset.o; e.visto.add(e.q + '.' + e.o); TELA.troca(sess.p[sess.i]); fala2(e.txt); },
  faltam: () => aviso('Troca quem ou o quê e fala a frase em voz alta.'),
  poe(b) { const e = sess.est; if (e.fim) return; e.mexeu = 1; e.r.push(+b.dataset.n); TELA.monta(sess.p[sess.i]); if (e.r.length === e.ped.length) { e.fim = 1; const certo = semFinal(e.x.ru).replace(/[.?!]/g, ''), ok = e.r.map((k) => e.ped[k].w).join(' ') === certo; sess.tot++; if (ok) sess.ok++; else repete(); resultado(ok, ok ? '' : `O certo é: ${ru(semFinal(e.x.ru))}`); fala2(e.x.ru); } },
  tira(b) { const e = sess.est; if (e.fim) return; e.mexeu = 1; e.r.splice(+b.dataset.n, 1); TELA.monta(sess.p[sess.i]); },
  virar() { sess.est.v = 1; TELA.card(sess.p[sess.i]); },
  nota(b) { const g = +b.dataset.g, p = sess.p[sess.i]; S.cards[p.id] = proximo(S.cards[p.id], g); delete S.cards[p.id].dias; sess.vistos++; if (g === 1) sess.p.push({ t: 'card', id: p.id }); salva(); segue(); },
  sil(b) { const e = sess.est, w = palavra(sess.p[sess.i].s), n = +b.dataset.n; if (e.r === w.i) return; e.mexeu = 1; if (!e.err && n !== w.i) { sess.tot++; contaSom(0); } if (n === w.i) { if (!e.err) { sess.ok++; sess.tot++; contaSom(1); } e.r = n; } else e.err = [...(e.err || []), n]; salva(); TELA.silaba(sess.p[sess.i]); fala2(w.txt); },
  grava, async compara() { const e = sess.est; await fala(sess.p[sess.i].x.ru); const a = new Audio(e.url); a.play().catch(() => aviso('Não consegui tocar a gravação.')); },
  revela(b) { b.innerHTML = `<b style="font-size:18px">${ru(b.dataset.t)}</b>`; fala2(b.dataset.t); },
  achei(b) { const e = sess.est; e.mexeu = 1; e.f[b.dataset.n] = !e.f[b.dataset.n]; TELA.caca(sess.p[sess.i]); }, filme: (b) => filme(b.dataset.k),
  rever(b) { const a = AULAS.find((x) => x.id === b.dataset.k); aba = 'mapa'; sess = { tipo: 'livre', i: 0, p: [], volta: 'mapa' }; casca(`<main class="tela"><div class="topo"><button class="x" data-a="sair" aria-label="Voltar">${IC.x}</button><b>${a.titulo}</b></div><div class="pad">${a.p1.sacada ? `<h1 class="t" style="font-size:27px">${a.p1.sacada.t}</h1><p style="margin-top:8px">${a.p1.sacada.x}</p>` : `<h1 class="t" style="font-size:27px">${a.titulo}</h1>`}${[...a.p1.frases, ...(S.partes[a.id + '.p2'] ? a.p2.frases : [])].map((x) => `<div style="padding:16px 0;border-bottom:2px solid var(--c2);display:flex;gap:12px;align-items:center"><div style="flex:1"><b style="font-size:20px">${ru(x.ru)}</b><div>${esc(x.pt)}</div><div class="sub pq" style="margin-top:4px">${x.nota}</div></div>${btSom(x.ru)}</div>`).join('')}${Object.keys(S.nova).filter((k) => k.startsWith(a.id + '.')).sort().map(reverNova).join('')}</div></main>`); },
  veraula(b) { const s = sess; A.rever(b); sess.volta = null; const x = $('.topo .x'); x.dataset.a = 'voltaCard'; A.voltaCard = () => { sess = s; aba = 'hoje'; TELA.card(s.p[s.i]); }; $('nav').remove(); },
  conversa: () => copia(conversa(), 'Copiado. Cola no Claude e abre o modo de voz.'), resumo: () => copia(resumo(), 'Copiado. Cola no Claude.'),
  novo() { $('#extra').innerHTML = `<div style="background:var(--c2);padding:16px;margin-top:12px"><label for="nr" style="font-weight:700">Em russo</label><input id="nr" lang="ru" style="margin:6px 0 12px"><label for="np" style="font-weight:700">Em português</label><input id="np" style="margin:6px 0 12px"><button class="bt p" data-a="salvaNovo">Salvar card</button></div>`; $('#nr').focus(); },
  salvaNovo() { const n = linhas($('#nr').value + '|' + $('#np').value); if (!n) return aviso('Preenche os dois, com a frase em letra russa. Se já existe, não repito.'); tCards(); aviso('Card criado. Aparece amanhã.'); },
  pacote() { $('#extra').innerHTML = `<div style="background:var(--c2);padding:16px;margin-top:12px"><label for="pc" style="font-weight:700">Uma por linha: russo | português</label><textarea id="pc" rows="5" style="margin:6px 0 12px" placeholder="Я люблю футбол | Eu amo futebol"></textarea><button class="bt p" data-a="salvaPacote">Adicionar</button></div>`; $('#pc').focus(); },
  salvaPacote() { const n = linhas($('#pc').value); if (!n) return aviso('Não achei linha nova no formato russo | português.'); tCards(); aviso(n === 1 ? '1 card novo.' : `${n} cards novos.`); },
  async copiaDiario() { const t = $('#txt').value.trim(); if (!t) { aviso('Escreve pelo menos uma frase.'); return $('#txt').focus(); } guardaTexto({ d: hoje(), t }); salva(); copia(corrige(t), 'Copiado. Cola no Claude e volta com os cards.'); },
  guardaDiario() { const t = $('#txt').value.trim(); if (!t) { aviso('Escreve pelo menos uma frase.'); return $('#txt').focus(); } const n = linhas($('#cor').value); guardaTexto({ d: hoje(), t, ok: 1 }); const todos = concluiu('dir', 10); aba = 'hoje'; todos ? tFim() : tPasso('Texto guardado', n ? `${n} cards novos com os teus erros.` : 'Daqui a um mês tu relê e vê a diferença.', []); },
  baixa() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `russo-backup-${hoje()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, sobe: () => $('#arq').click(),
  entrar() { tHoje(); }, ...ACOES_PENEIRA, ...ACOES_NOVA, ...ACOES_TRILHA, ...ACOES_SINC
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b); });
document.addEventListener('input', (e) => { if (e.target.id === 'busca') { busca = e.target.value; tCards(); } });
document.addEventListener('change', async (e) => { if (e.target.id !== 'arq' || !e.target.files[0]) return; try { const n = JSON.parse(await e.target.files[0].text()); if (!n || typeof n.cards !== 'object' || typeof n.partes !== 'object') throw 0; if (!confirm('Trocar o progresso deste aparelho pelo do backup?')) return; localStorage.setItem(CHAVE + '-antes', JSON.stringify(S)); S = migra(Object.assign(NOVO(), n)); salva(); vai('hoje'); sincroniza(); aviso('Backup aberto.'); } catch (x) { aviso('Esse arquivo não é um backup do app.'); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !sess && aba === 'hoje' && $('nav') && app.dataset.d !== hoje()) { app.dataset.d = hoje(); tHoje(); } });

/* ---------- abertura ---------- */
function abertura() {
  app.dataset.d = hoje(); const f = S.ultimo ? difDias(S.ultimo, hoje()) : 0, sumiu = f > 2;
  casca(`<main class="tela" style="background:#5c0a10;color:var(--cl);animation:none"><div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;background:radial-gradient(circle at 50% 62%,#C4161C,#6a0c12 85%)"><video id="urso" src="abertura.mp4" poster="abertura.jpg" autoplay muted loop playsinline preload="auto" disablepictureinpicture aria-label="Urso comandante de quepe, com charuto e garrafa de vodka" style="display:block;aspect-ratio:1;width:100%;max-height:100%;object-fit:cover;object-position:50% 0;-webkit-mask-image:linear-gradient(transparent,#000 16%);mask-image:linear-gradient(transparent,#000 16%)"></video></div><div style="background:var(--p);padding:22px 22px calc(22px + env(safe-area-inset-bottom))"><h1 class="t" lang="ru" style="font-size:31px">${sumiu ? 'ГДЕ ТЫ БЫЛ?' : S.ultimo ? 'К БОЮ!' : 'ПРИВЕТ, ДАРИО!'}</h1><p style="margin:6px 0 16px;font-size:17px">${sumiu ? `Onde tu tava? Faz ${f} dias. Teu progresso tá salvo, bora voltar.` : S.ultimo ? 'À luta. O de hoje te espera.' : 'Oi, Dário! Tu começa do teu nível, sem alfabeto e sem "oi, tudo bem".'}</p><button class="bt" data-a="entrar" id="entrar">${sumiu ? 'Voltei, comandante' : S.ultimo ? 'Bora' : 'Começar'}</button></div></main>`, false);
  const v = $('#urso'); v.muted = true; v.play().catch(() => {}); // sem vídeo, fica o pôster
  v.onerror = () => { const i = new Image(); i.src = 'abertura.jpg'; i.alt = v.getAttribute('aria-label'); i.style.cssText = v.style.cssText; v.replaceWith(i); };
}
if (S.aberto !== hoje()) { S.aberto = hoje(); salva(); }
abertura();
sincroniza();
navigator.storage?.persist?.().catch(() => {}); // pede pro celular nunca limpar o progresso
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
