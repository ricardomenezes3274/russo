'use strict';
/* ---------- aula nova: 7 passos por parte ----------
   Os textos vêm de novas.js, gerado do aulas-novas-russo.md.
   S.nova[parte] = dia em que terminou a versão nova (S.partes continua sendo "parte feita")
   S.ent[item]   = dia em que o item saiu da fila e virou card
   O ponto onde parou fica só neste aparelho, em russo-dario-meio */
const LIM_NOVOS = 12, CH_MEIO = 'russo-dario-meio', CH_MODO = 'russo-dario-modo';
const BLOCO_NOMES = [
  { id: 'b1', nome: 'Ontem', sub: 'o que fiz, onde tava, pra onde fui', nomes: ['O que eu fiz ontem', 'Onde eu tava', 'Pra onde eu fui', 'O que eu comi e vi', 'Muito e não tem', 'Tua história de ontem'] },
  { id: 'b2', nome: 'Tem e não tem', sub: 'comprar, ter, faltar', nomes: ['Quanto custa', 'Tem aqui?', 'Meu, teu e dele', 'Quantos gols', 'Sem e depois de', 'Revisão'] },
  { id: 'b3', nome: 'Gente', sub: 'família, amigos, gostos', nomes: ['Ligar pra mãe', 'Dar presente', 'Com quem eu fui', 'Do que eu gosto', 'Quantos anos', 'Revisão'] }
];
{ // As partes novas entram nas aulas que já existem, e as aulas novas entram no fim
  const cor = ['#F3C9A0', '#8FC3CF', '#D98E4A', '#E9B23C', '#A9BF7A', '#E9B23C'], arte = { b2: ['prato', 'casa', 'carro', 'bola', 'relogio', 'estrela'], b3: ['casa', 'prato', 'carro', 'bola', 'relogio', 'estrela'] };
  Object.entries(NOVAS).forEach(([k, N]) => {
    const [id, p] = k.split('.'), b = id.slice(0, 2), rev = id.endsWith('r'), i = rev ? 5 : +id.slice(3) - 1;
    let a = AULAS.find((x) => x.id === id); if (!a) AULAS.push(a = { id, bloco: b, titulo: N.aula, cor: cor[i], arte: arte[b][i], sons: [], ...(rev ? { revisao: true } : {}) });
    a[p] = { ...(a[p] || {}), frases: a[p]?.frases || [], fim: N.fim, nova: N };
  });
}
const dadosNova = (k) => NOVAS[k] || REFORCO[k];
const lerMeio = () => { try { return JSON.parse(localStorage.getItem(CH_MEIO)) || {}; } catch (e) { return {}; } };
const poeMeio = (f) => { const m = lerMeio(); f(m); try { localStorage.setItem(CH_MEIO, JSON.stringify(m)); } catch (e) { /* o progresso tem prioridade */ } };
const meioDe = (k, modo = 'aula') => lerMeio()[modo + ':' + k];
function guardaMeio(mais = 0) { const { k, modo, p, ok, tot, pv, tx } = sess, i = sess.i + mais; if (i) poeMeio((m) => (m[modo + ':' + k] = { p, i, ok, tot, pv, tx })); }

/* ---------- palavras ---------- */
const semAcento = (s) => s.normalize('NFC').replace(/[\[\]\u0301]/g, '');
const norma = (s) => semAcento(s).toLowerCase().replace(/ё/g, 'е').replace(/[.,!?…:;"«»„“”()]/g, ' ').replace(/(^|\s)[-–—]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
const pecas = (s) => s.replace(/[.,!?…:;"«»()]/g, ' ').split(/\s+/).filter((w) => /[а-яё\d]/i.test(w));
const russas = (s) => pecas(s).filter((w) => /[а-яё]/i.test(w));
// Nomes próprios: aparecem com maiúscula no meio de uma frase
const NOMES = new Set(Object.values(NOVAS).flatMap((N) => N.texto).flatMap((l) => l[1].split(/(?<=[.!?])\s+/).flatMap((f) => pecas(f).slice(1))).filter((w) => /^[А-ЯЁ]/.test(w)).map(norma));
const minusc = (w) => (NOMES.has(norma(w)) ? w : w.charAt(0).toLowerCase() + w.slice(1));

/* ---------- itens e fila dos cards ---------- */
const IDRU = new Map(); // texto em russo -> id que já existia
const RECONHECE = SO_RECONHECER.map((x) => norma(x).split(' '));
const soReconhece = (s) => { const t = norma(s).split(' '); return RECONHECE.some((r) => (r.length > 1 ? norma(s) === r.join(' ') : t.includes(r[0]))); };
function montaItens() {
  [...JASEI, ...AULAS.flatMap((a) => ['p1', 'p2', 'p3'].flatMap((p) => a[p]?.frases || [])), ...PEN, ...FILMES.flatMap((v) => v.pal)].forEach((x) => { const k = chaveRu(x.ru); if (!IDRU.has(k)) IDRU.set(k, x.id); });
  const poe = (ru, pt, nota, k) => { const id = 'w-' + chaveRu(ru).replace(/ /g, '_'), aula = k.split('.')[0]; if (!ITENS[id]) ITENS[id] = { id, ru, pt, fala: '', nota: esc(nota || ''), de: AULAS.find((a) => a.id === aula).titulo, aula }; return id; };
  [...Object.entries(NOVAS), ...Object.entries(REFORCO)].forEach(([k, N]) => (N.ids = N.pal.filter((x) => !soReconhece(x[0])).map((x) => poe(x[0], x[1], x[2], k))));
  Object.entries(PAPOS).forEach(([k, x]) => {
    const [aula] = k.split('.'), de = AULAS.find((a) => a.id === aula).titulo;
    x.ids = x.fr.map(([r, p], i) => { const id = `f-${k}.${i + 1}`; ITENS[id] = { id, ru: r, pt: p, fala: '', nota: '', de, aula, so: 'f' }; return id; });
    x.ids.push(poe(x.cola[0], x.cola[1], '', k));
  });
}
const ordemPartes = () => [...PARTES.map((x) => x.k), ...Object.keys(REFORCO)];
const feitasEm = (o) => { const z = ordemPartes(); return Object.entries(o).sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : z.indexOf(a[0]) - z.indexOf(b[0]))).map(([k]) => k); };
const comCard = () => new Set([...new Set(Object.keys(S.cards).map((x) => x.split(':')[0]))].map(item).filter(Boolean).map((x) => chaveRu(x.ru)));
// Primeiro o Papo, depois as palavras da parte, depois as frases antigas dela. O que já é card fica como tá.
function filaAulas() {
  const tem = comCard(), visto = new Set(), papo = feitasEm(S.papo).flatMap((k) => PAPOS[k]?.ids || []);
  const pal = feitasEm(S.nova).flatMap((k) => { const [a, p] = k.split('.'); return [...(dadosNova(k)?.ids || []), ...(AULAS.find((x) => x.id === a)?.[p]?.frases || []).map((x) => x.id)]; });
  return [...papo, ...pal].map((id) => { const c = chaveRu(item(id).ru); return { c, id: S.cards[id + ':f'] ? id : IDRU.get(c) || id }; }).filter((x) => !tem.has(x.c) && !visto.has(x.c) && visto.add(x.c) && !S.ent[x.id]).map((x) => x.id);
}
const entrouEm = (d) => Object.values(S.ent).filter((x) => x === d).length;
function abasteceAulas() {
  const h = hoje(), P = proxParte(); let mudou = 0, tem;
  Object.keys(S.ent).forEach((id) => { if (!S.cards[id + ':f'] && item(id)) { tem = tem || comCard(); if (!tem.has(chaveRu(item(id).ru))) { entra(id); mudou = 1; } } });
  const espera = P && S.partes[P.k] !== h ? 6 : 0; // lugar pro Papo da aula de hoje
  const vagas = LIM_NOVOS - entrouEm(h) - frasesDoDia(h) - penEntrou('n', h) - espera;
  if (vagas > 0) filaAulas().slice(0, vagas).forEach((id) => { entra(id); S.ent[id] = h; dia().novas++; mudou = 1; });
  return mudou;
}

/* ---------- significado ao tocar ---------- */
let INDICE = null;
const pega = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
function significado(tok, N) {
  const w = norma(tok), g = pega(PALAVRINHAS, w); if (g) return [tok, g, ''];
  if (!INDICE) { INDICE = [...Object.values(NOVAS), ...Object.values(REFORCO)].flatMap((x) => x.pal).concat(Object.values(ITENS).map((x) => [x.ru, x.pt, ''])).filter((x) => !/[.!?]/.test(x[0]) || /\.\.\./.test(x[0])).map((x) => ({ x, t: norma(x[0]).split(' ') })); INDICE.sort((a, b) => a.t.length - b.t.length); }
  const local = N.pal.map((x) => ({ x, t: norma(x[0]).split(' ') })), igual = (l) => l.find((o) => o.t.includes(w)), so = (l) => l.find((o) => o.t.length === 1 && o.t[0] === w);
  const junto = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
  const parente = (l) => l.filter((o) => o.t.length === 1).map((o) => ({ o, n: junto(o.t[0], w) })).filter(({ o, n }) => n >= 3 && n >= Math.max(o.t[0].length, w.length) - 3 && n >= Math.min(o.t[0].length, w.length) - 2).sort((a, b) => b.n - a.n)[0]?.o;
  return (so(local) || igual(local) || so(INDICE) || parente(local) || parente(INDICE) || igual(INDICE.filter((o) => o.t.length < 4)))?.x || null;
}
const tocavel = (s, n) => s.split(/(\s+)/).map((w) => (/[а-яё]/i.test(w) ? `<span role="button" class="pal" data-a="nSig" data-l="${n}" data-w="${esc(w)}">${esc(w)}</span>` : esc(w))).join('');

/* ---------- começar, guardar e terminar ---------- */
function passosAula(k) {
  const N = dadosNova(k), s = [{ t: 'nIntro' }], lig = (n, f) => Array.from({ length: n }, (_, i) => ({ t: 'nEx', f, n: i }));
  s.push(...lig(5, 'prova'), { t: 'nPula' }, { t: 'nOuve' }, { t: 'nLe' }); for (let i = 0; i < N.pal.length; i += 4) s.push({ t: 'nPal', n: i });
  s.push({ t: 'nRegra' }, ...mist(lig(N.treino.length, 'treino')), ...lig(N.ditado.length, 'ditado'));
  if (N.conv) s.push(...[1, 2, 3].map((n) => ({ t: 'nConv', n }))); if (k === 'b2a1.p1') s.push({ t: 'nPrecos' });
  s.push({ t: 'nFala' }); return s;
}
function abreNova(k, modo = 'aula', volta = '') {
  const N = dadosNova(k), P = PARTES.find((x) => x.k === k), m = meioDe(k, modo), x = { k, modo, N, P, volta, pv: 0, tx: '' };
  if (m && m.p && m.i < m.p.length) { sess = { tipo: 'nova', ...x, ...m }; passo(); } else abre('nova', modo === 'papo' ? passosPapo(k) : [...passosAula(k), ...(PAPOS[k] ? passosPapo(k) : [])], x);
}
const semMeio = (k, modo) => poeMeio((m) => delete m[modo + ':' + k]);
function terminaNova() {
  const { k, modo, P, N, volta } = sess, d = dia(); let todos = false, primeira = false;
  if (modo === 'aula') S.nova[k] = S.nova[k] || hoje(); if (PAPOS[k]) S.papo[k] = S.papo[k] || hoje();
  if (modo === 'aula' && P && (!S.partes[k] || (S.partes[k] === hoje() && !d.f.aula))) { primeira = !S.partes[k]; S.partes[k] = hoje(); delete d.f.aula; d.extra = 0; todos = concluiu('aula', MIN_NOVA); }
  semMeio(k, modo); const antes = Object.keys(S.ent).length; abastece(); salva(); sincroniza();
  const n = Object.keys(S.ent).length - antes, fila = filaAulas().length; sess = null; if (volta) aba = volta;
  if (todos) return tFim();
  tPasso(modo === 'papo' ? 'Papo feito' : primeira ? 'Aula feita' : k in REFORCO ? 'Reforço feito' : 'Aula refeita', [n ? `${n} ${n === 1 ? 'item novo entrou' : 'itens novos entraram'} nos teus cards.` : '', fila ? `${fila} na fila, até ${LIM_NOVOS} por dia.` : ''].filter(Boolean).join(' ') || 'Teu progresso continua igual.', N && modo === 'aula' ? amostra(k) : []);
}
const MIN_NOVA = 30;
const amostra = (k) => dadosNova(k).texto.filter((l) => !l[0] || l[0] === 'eu').slice(0, 3).map((l) => [l[1], l[2]]);

/* ---------- som do texto inteiro ---------- */
const toca = { id: null };
async function tocaLinhas(ls, dev, marca) {
  const id = (toca.id = {}); if (!vozRu) return fala('');
  for (let i = 0; i < ls.length; i++) { if (toca.id !== id) break; marca?.(i); if (!(await fala(ls[i], dev))) break; await new Promise((r) => setTimeout(r, 260)); }
  if (toca.id === id) { toca.id = null; marca?.(-1); }
}

/* ---------- exercícios ---------- */
function exDe(p) {
  const N = sess.N;
  if (p.f === 'prova') return { g: 'Prova rápida', q: N.prova[p.n][0], r: N.prova[p.n][1], irmas: N.prova.map((x) => x[1]) };
  if (p.f === 'ditado') { const r = N.ditado[p.n], l = N.texto.find((x) => norma(x[1]) === norma(r)); return { g: 'Ditado', q: vozRu ? 'Escreve o que tu ouvir.' : l ? l[2] : 'Monta a frase.', r, som: r, irmas: N.ditado }; }
  if (p.f === 'papo') { const x = PAPOS[sess.k].fr[p.n]; return { g: 'Fala ou monta em russo', q: x[1], r: x[0], fala: 1, irmas: PAPOS[sess.k].fr.map((y) => y[0]) }; }
  const e = N.treino[p.n]; return { ...e, g: N.g[e.g], irmas: N.treino.filter((x) => x.g === e.g && !x.op).map((x) => x.r) };
}
// Tudo que vale como resposta certa
function aceitas(x) {
  const l = [x.r], q = x.q.replace(/\([^)]*\)/g, ''); if (q.includes('___')) l.push(q.replace('___', x.r));
  if (x.j) { const c = pecas(x.r).filter((w) => !['можно', 'пожалуйста', 'я', 'буду', 'дайте'].includes(norma(w))).join(' '); l.push(`Можно ${c} пожалуйста`, `Можно ${c}`, `Можно пожалуйста ${c}`, `Я буду ${c}`, `Я буду ${c} пожалуйста`, `Дайте пожалуйста ${c}`, `Дайте ${c} пожалуйста`); }
  return l.map(norma);
}
// Posição da única letra diferente, ou -1
function umaLetra(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return -1; let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = a.length > b.length ? [a.slice(i + 1), b.slice(i)] : a.length < b.length ? [a.slice(i), b.slice(i + 1)] : [a.slice(i + 1), b.slice(i + 1)]; return x === y ? i : -1;
}
function avalia(resp, x) {
  const t = norma(resp), l = aceitas(x); if (l.includes(t)) return { v: 'ok' }; if (!t) return { v: 'nao' };
  const c = l.find((y) => umaLetra(t, y) >= 0); if (c) return { v: 'quase', c, i: umaLetra(t, c), t };
  if (t.split(' ').sort().join(' ') === l[0].split(' ').sort().join(' ')) return { v: 'ordem' };
  const a = t.split(' '), b = l[0].split(' '), d = a.length === b.length ? b.map((w, i) => i).filter((i) => a[i] !== b[i]) : []; return { v: 'nao', d: d.length === 1 ? [a[d[0]], b[d[0]]] : null };
}
const modoEsc = () => { try { return localStorage.getItem(CH_MODO) || 'pecas'; } catch (e) { return 'pecas'; } };
function preparaPecas(e, x) {
  const alvo = pecas(x.r), n = alvo.map(norma), fora = [], cabe = (w) => { const k = norma(w); if (k && !n.includes(k) && !fora.some((y) => norma(y) === k)) fora.push(w); };
  if (alvo.length > 1) { if (!x.som || vozRu) { mist(russas(x.q.replace('___', ''))).slice(0, 6).forEach((w) => fora.length < 3 && cabe(w)); mist((x.irmas || []).flatMap(russas)).forEach((w) => fora.length < 2 && cabe(w)); } }
  e.letras = alvo.length === 1; const z = e.letras ? [...semAcento(minusc(alvo[0]))] : [...alvo, ...fora].map(minusc);
  e.ped = mist(z); if (z.length > 1 && e.ped.slice(0, alvo.length).join('|') === z.slice(0, alvo.length).join('|')) e.ped.reverse(); e.r = [];
}
const textoPecas = (e) => e.r.map((k) => e.ped[k]).join(e.letras ? '' : ' ');
// A pergunta errada volta no fim do bloco dela, até 3 vezes
function voltaNoFim() { const p = sess.p[sess.i]; if (p.f === 'prova' || (p.v || 0) >= 3) return false; let u = sess.i; sess.p.forEach((x, i) => { if (x.t === 'nEx' && x.f === p.f) u = Math.max(u, i); }); sess.p.splice(u + 1, 0, { ...p, v: (p.v || 0) + 1 }); return true; }
function corrigeNova(resp) {
  const e = sess.est, x = e.x, p = sess.p[sess.i]; if (e.fim) return; e.fim = 1; const a = avalia(resp, x), ok = a.v === 'ok'; sess.tot++; if (ok) { sess.ok++; if (p.f === 'prova') sess.pv++; }
  const volta = !ok && voltaNoFim(); guardaMeio(1); document.querySelectorAll('#zona button,#zona input,#ops .op').forEach((b) => (b.disabled = true));
  const certo = a.v === 'quase' ? `${esc(a.c.slice(0, a.i))}<mark>${esc(a.c.charAt(a.i) || '·')}</mark>${esc(a.c.slice(a.i + 1))}` : '';
  const m = [ok ? '' : `<p lang="ru" style="font-size:21px;font-weight:700;margin-top:6px">${esc(x.r)}</p>`,
    a.v === 'quase' ? `<p style="margin-top:4px">Uma letra só: <span lang="ru">${certo}</span>. Tu escreveu <span lang="ru">${esc(a.t)}</span>.</p>` : a.v === 'ordem' ? '<p style="margin-top:4px">As palavras tão certas, só a ordem que muda.</p>' : a.d ? `<p style="margin-top:4px">Tu botou <b lang="ru">${esc(a.d[0])}</b>, o certo é <b lang="ru">${esc(a.d[1])}</b>.</p>` : '', x.n ? `<p style="margin-top:4px">${esc(x.n)}</p>` : ''].join('');
  $('#r').innerHTML = `<div class="resp" aria-live="polite"><b style="font-size:18px;color:${ok ? '#F3D58A' : '#fff'}">${ok ? ['Isso!', 'Boa!', 'Certinho.'][sess.i % 3] : a.v === 'quase' ? 'Quase!' : a.v === 'ordem' ? 'Quase, olha a ordem.' : 'O certo é:'}${volta ? ' <span style="font-weight:400;font-size:15px">Essa volta no fim.</span>' : ''}</b>${m}</div>${!ok && p.f === 'treino' ? '<button class="bt f" data-a="nVerRegra">Ver a regra</button>' : ''}<button class="bt" style="margin-top:12px" data-a="segue" id="seguir">Continuar</button>`;
  $('#acoes')?.remove(); $('#seguir').scrollIntoView({ block: 'end' }); if (ok && navigator.vibrate) navigator.vibrate(18);
  fala2(x.q.includes('___') ? x.q.replace(/\([^)]*\)/g, '').replace('___', x.r) : x.r);
}

const nCab = (g, t) => `<p class="sub">${g}</p><h1 class="t" style="font-size:29px;margin-top:4px">${t}</h1>`;
const btLento = (t) => `<button class="op" style="width:auto;min-height:56px;padding:0 20px;font-size:16px" data-a="fala" data-t="${esc(t)}" data-d="1">Devagar</button>`;
const TELA_NOVA = {
  nIntro() {
    const { N, P, k } = sess, a = AULAS.find((x) => x.id === k.split('.')[0]);
    tela(`<div style="background:${a.cor};margin-top:8px;height:170px;position:relative;overflow:hidden;flex:none"><svg aria-hidden="true" viewBox="0 0 390 170" preserveAspectRatio="xMaxYMax slice" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 170V145L390 70V170z" fill="${a.revisao ? '#1A1412' : '#FFF6E4'}" opacity=".55"/><g transform="translate(232 18)">${ARTE[a.arte]}</g></svg></div>
<div class="pad cresce"><div class="sub" style="font-weight:500">${esc(a.titulo)}, ${P ? P.n : 'reforço ' + k.slice(-1)}</div><h1 class="t" style="font-size:31px;margin-top:4px">${esc(N.tit)}</h1>
<p style="margin-top:12px">Prova rápida, texto, palavras, regra, treino pesado, ditado e fala${PAPOS[k] ? ', e no fim o papo do dia' : ''}. Pode sair no meio: tu volta no mesmo ponto.</p>
<div style="margin-top:18px;padding:16px 18px;background:var(--p);color:var(--cl)"><small>No fim tu consegue</small><p style="font-weight:700;font-size:18px">${esc(N.fim)}</p></div>${cta('Bora')}</div>`);
  },
  nPula() {
    if (sess.pv < 5) return segue();
    tela(`<div class="pad cresce">${nCab('Prova rápida', '5 de 5')}<p style="font-size:18px;margin-top:12px">Tu já sabe a base dessa. Tu escolhe: vê tudo, ou só o texto e vai direto pro treino pesado.</p><div style="margin-top:auto;padding-top:18px" class="pilha"><button class="bt" data-a="nPular">Já sei, ir pro treino pesado</button><button class="bt p" data-a="segue" id="seguir">Quero ver tudo</button></div></div>`);
  },
  nOuve() {
    const { N } = sess, e = sess.est; e.op = e.op || mist(N.perg[1]);
    tela(`<div class="pad cresce">${nCab('Texto', vozRu ? 'Primeiro só ouve' : 'Lê o texto')}${vozRu ? `<div style="display:flex;gap:12px;margin-top:18px"><button class="bt p" style="flex:1;width:auto" data-a="nTocar">${IC.som} Tocar o texto</button><button class="op" style="width:auto;min-height:58px;padding:0 16px;font-size:16px" data-a="nTocar" data-d="1">Devagar</button></div>` : `<p class="sub" style="margin-top:8px">Sem voz russa neste aparelho, então lê. Em Ajustes tem como baixar a voz.</p><div style="margin-top:12px">${N.texto.map((l) => `<p style="font-size:18px;margin-top:6px">${l[0] ? `<b>${ru(l[0])}:</b> ` : ''}${ru(l[1])}</p>`).join('')}</div>`}
<h2 style="font-size:21px;margin:24px 0 14px">${esc(N.perg[0])}</h2><div class="pilha" id="ops">${e.op.map((o) => `<button class="op" data-a="nGeral" data-v="${o === N.perg[1][0] ? 1 : 0}">${esc(o)}</button>`).join('')}</div><div id="r"></div></div>`);
  },
  nLe() {
    const { N } = sess;
    tela(`<div class="pad cresce" style="padding-bottom:0">${nCab('Texto', 'Agora ouve e lê')}<div style="display:flex;gap:10px;margin-top:14px"><button class="op" style="min-height:50px;font-size:16px" data-a="nTocar">Tocar tudo</button><button class="op" style="min-height:50px;font-size:16px" data-a="nTrad" aria-pressed="false">Ver tradução</button></div><p class="sub pq" style="margin-top:10px">Toca numa palavra pra ver o que é.</p>
<div id="texto" class="semtrad">${N.texto.map((l, i) => `<div class="lin" id="l${i}"><button class="som mini" data-a="fala" data-t="${esc(l[1])}" aria-label="Ouvir">${IC.som}</button><div style="flex:1;min-width:0">${l[0] ? `<small class="sub">${ru(l[0] === 'eu' ? 'Tu' : l[0])}</small>` : ''}<p lang="ru" style="font-size:20px;line-height:1.45;font-weight:500">${tocavel(l[1], i)}</p><p class="trad">${esc(l[2])}</p></div></div>`).join('')}</div>
<div style="position:sticky;bottom:0;background:var(--c);margin:auto -20px 0;padding:10px 20px calc(16px + env(safe-area-inset-bottom))"><div id="sig" aria-live="polite"></div><button class="bt" data-a="segue" id="seguir">Já li tudo</button></div></div>`);
  },
  nPal({ n }) {
    const { N } = sess, L = N.pal.slice(n, n + 4), tot = Math.ceil(N.pal.length / 4);
    const ex = (r) => { const t = norma(r).split(' ').filter((w) => w.length > 2), raiz = (w) => w.slice(0, Math.max(3, w.length - 2)); const nota = (l) => { const z = norma(l[1]); return z.includes(norma(r)) ? 99 : t.filter((w) => z.split(' ').some((y) => y.startsWith(raiz(w)))).length; }; const m = N.texto.map((l) => [nota(l), l]).sort((a, b) => b[0] - a[0])[0]; return m[0] ? m[1] : null; };
    tela(`<div class="pad cresce">${nCab(`Palavras do texto, ${n / 4 + 1} de ${tot}`, 'Ouve e fala junto')}<div style="margin-top:8px">${L.map((x) => { const l = ex(x[0]); return `<div style="display:flex;gap:14px;padding:14px 0;border-bottom:2px solid var(--c2)">${btSom(x[0])}<div style="flex:1;min-width:0"><b style="font-size:21px;line-height:1.25">${ru(x[0])}</b><div style="font-size:17px">${esc(x[1])}</div>${x[2] ? `<div class="sub" style="font-size:15px;margin-top:2px">${esc(x[2])}</div>` : ''}${l ? `<div class="exe"><span lang="ru">${esc(l[1])}</span><br><span class="sub">${esc(l[2])}</span></div>` : ''}</div></div>`; }).join('')}</div>${cta(n + 4 < N.pal.length ? 'Próximas' : 'Ir pra regra')}</div>`);
  },
  nRegra() { const { N } = sess; tela(`<div class="pad cresce">${nCab('Regra', esc(N.regraT ? cap(N.regraT) : 'Como funciona'))}<div class="regra">${N.regra}</div>${cta('Bora treinar')}</div>`); },
  nEx(p) {
    const e = sess.est; if (!e.x) { e.x = exDe(p); if (e.x.op) e.op = mist(e.x.op); else preparaPecas(e, e.x); }
    const x = e.x, dig = modoEsc() === 'digita', q = esc(x.q).replace('___', '<span style="display:inline-block;min-width:80px;border-bottom:4px solid var(--v)">&nbsp;</span>'), nf = sess.p.filter((y) => y.t === 'nEx' && y.f === p.f), at = nf.indexOf(sess.p[sess.i]) + 1;
    tela(`<div class="pad cresce"><div style="display:flex;justify-content:space-between;gap:12px"><h1 style="font-size:18px;line-height:1.3">${esc(x.g)}</h1><span class="sub pq" style="white-space:nowrap">${at} de ${nf.length}</span></div>
<p style="font-size:${x.q.length > 60 ? 21 : 25}px;font-weight:700;margin-top:14px;line-height:1.3">${q}</p>${x.som && vozRu ? `<div style="display:flex;gap:12px;margin-top:16px">${btSom(x.som)}${btLento(x.som)}</div>` : ''}
${e.op ? `<div class="pilha" id="ops" style="padding-top:22px">${e.op.map((o) => `<button class="op" style="font-size:21px" lang="ru" data-a="nOp" data-t="${esc(o)}">${esc(o)}</button>`).join('')}</div>`
    : `<div id="zona" style="margin-top:18px">${dig ? `<label for="resp" class="sub pq">Tua resposta em russo</label><input id="resp" lang="ru" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(e.tx || '')}" style="margin-top:4px">`
      : `<div class="monte" aria-label="Tua resposta">${e.r.map((k, n) => `<button class="op on pc" lang="ru" data-a="nTira" data-n="${n}">${esc(e.ped[k])}</button>`).join('')}</div><div style="display:flex;flex-wrap:wrap;gap:8px">${e.ped.map((w, k) => `<button class="op pc" style="${e.r.includes(k) ? 'visibility:hidden' : ''}" lang="ru" data-a="nPoe" data-n="${k}">${esc(w)}</button>`).join('')}</div>`}</div>
<div id="acoes" style="margin-top:auto;padding-top:18px"><button class="bt" data-a="nConfere">Conferir</button><div class="g2"><button class="bt f" data-a="nModo">${dig ? 'Montar com peças' : 'Digitar'}</button><button class="bt f" data-a="${x.fala ? 'nFalei' : 'nNaoSei'}">${x.fala ? 'Falei em voz alta' : 'Não sei'}</button></div></div>`}<div id="r"></div></div>`);
    $('.tela').style.animation = e.mexeu ? 'none' : ''; if (x.som && !e.mexeu) auto(x.som); if (dig && !e.op) $('#resp').focus({ preventScroll: true });
  },
  // Três níveis: 1 lendo, 2 só com a tradução, 3 sem nada
  nConv({ n }) {
    const e = sess.est, T = sess.N.texto, minhas = T.map((l, i) => i).filter((i) => T[i][0] === 'eu'); e.v = e.v || 0; const fim = e.v >= minhas.length, ate = fim ? T.length - 1 : minhas[e.v];
    tela(`<div class="pad cresce">${nCab(`A conversa, nível ${n} de 3`, ['Lendo', 'Só com a tradução', 'Sem nada'][n - 1])}<div class="pilha" style="margin-top:16px">${T.slice(0, ate + 1).map((l, i) => {
      if (l[0] !== 'eu') return `<button class="bal" data-a="fala" data-t="${esc(l[1])}"><small lang="ru" style="margin:0 0 2px">${esc(l[0])}</small><b style="font-size:18px;line-height:1.3">${ru(l[1])}</b>${n < 3 ? `<small>${esc(l[2])}</small>` : ''}</button>`;
      const agora = !fim && i === ate, ve = !agora || n === 1 || e.dica; return `<button class="bal eu" data-a="${ve ? 'fala' : 'nDica'}" data-t="${esc(l[1])}">${agora ? '<small style="margin:0 0 2px">Tua vez, em voz alta</small>' : ''}${ve ? `<b style="font-size:18px;line-height:1.3">${ru(l[1])}</b>` : ''}${n < 3 || ve ? `<small style="${ve ? '' : 'font-size:17px'}">${esc(l[2])}</small>` : ''}${ve ? '' : '<small style="text-decoration:underline">Travei, me mostra</small>'}</button>`;
    }).join('')}</div>${fim ? cta('Continuar') : cta('Falei', 'nFalaVez')}</div>`);
    $('.tela').style.animation = e.mexeu ? 'none' : ''; const novas = T.slice(e.dito || 0, ate + 1).filter((l) => l[0] !== 'eu').map((l) => l[1]); if (vozRu && novas.length) tocaLinhas(novas); e.dito = ate + 1; $('#seguir').scrollIntoView({ block: 'end' });
  },
  nPrecos() {
    const e = sess.est; if (!e.l) { e.l = Array.from({ length: 10 }, () => 11 + Math.floor(Math.random() * 989)); e.i = 0; }
    const v = e.l[e.i], u = v % 100 > 10 && v % 100 < 15 ? 0 : v % 10, t = `${v} ${u === 1 ? 'рубль' : u > 1 && u < 5 ? 'рубля' : 'рублей'}`; e.t = t; clearTimeout(e.tm); if (!e.som) e.tm = setTimeout(() => { if (sess && sess.est === e) { e.som = 1; e.mexeu = 1; TELA.nPrecos(); fala2(t); } }, 5000);
    tela(`<div class="pad cresce">${nCab(`Preço ${e.i + 1} de 10`, 'Fala em 5 segundos')}<div class="t" style="font-size:76px;text-align:center;margin:auto 0;padding:30px 0">${v} ₽</div><div style="height:12px;background:var(--c2)"><i class="${e.som ? '' : 'conta5'}" style="display:block;height:100%;background:var(--v);width:0"></i></div><p style="min-height:52px;margin-top:14px;text-align:center">${e.som ? 'Tempo. Confere o som e segue.' : 'Em voz alta, antes da barra acabar.'}</p><div style="display:flex;gap:12px;align-items:center">${btSom(t)}<button class="bt" style="flex:1;width:auto" data-a="nPreco" id="seguir">${e.i < 9 ? 'Próximo' : 'Terminei'}</button></div></div>`); $('.tela').style.animation = e.mexeu ? 'none' : '';
  },
  nFala() {
    const { N, k } = sess, e = sess.est, prova = /^b\dr\.p1$/.test(k), escreve = /escrev/i.test(N.fala); if (prova && !e.velhas) { e.guarda = k; e.velhas = []; lerAudios().then((l) => { if (sess && sess.est === e) { e.velhas = l.filter(([z]) => z <= k); if (e.velhas.length) TELA.nFala(); } }); }
    tela(`<div class="pad cresce">${nCab('Fala', 'Agora só tu')}<div class="regra">${N.fala}</div>
<div class="pilha" style="margin-top:18px"><button class="op ${e.g ? 'on' : ''}" data-a="grava">${e.g ? 'Gravando... toca pra parar' : e.url ? 'Gravar de novo' : 'Gravar minha voz'}</button>${e.url ? '<button class="op" data-a="nMinha">Ouvir minha gravação</button>' : ''}<button class="op" data-a="nTocar">Tocar o texto pra comparar</button>${N.modelo ? `<button class="op" data-a="nModelo">Ver o modelo</button><div id="modelo"></div>` : ''}${(e.velhas || []).map(([z]) => `<button class="op" data-a="nVelha" data-k="${z}">Tocar a prova do bloco ${z[1]}</button>`).join('')}</div>
${escreve ? `<label for="meutx" style="font-weight:700;margin:22px 0 6px">Escreve aqui</label><textarea id="meutx" lang="ru" rows="6">${esc(sess.tx || '')}</textarea><button class="bt p" style="margin-top:10px" data-a="nCopia">Copiar com o pedido de correção</button>` : ''}${cta('Terminei de falar', 'nFalaFim')}</div>`); $('.tela').style.animation = e.mexeu ? 'none' : '';
  }
};

/* ---------- gravações das provas de bloco: ficam só neste aparelho ---------- */
const banco = () => new Promise((ok, no) => { const r = indexedDB.open('russo-dario-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => ok(r.result); r.onerror = no; });
async function guardaAudio(k, b) { try { const d = await banco(); const t = d.transaction('a', 'readwrite'); t.objectStore('a').put(await b.arrayBuffer().then((x) => ({ x, t: b.type })), k); t.onerror = () => aviso('Não consegui guardar a gravação.'); } catch (e) { aviso('Não consegui guardar a gravação.'); } }
async function lerAudios() { try { const d = await banco(); return await new Promise((ok) => { const l = [], c = d.transaction('a').objectStore('a').openCursor(); c.onsuccess = () => { const r = c.result; if (!r) return ok(l); l.push([r.key, new Blob([r.value.x], { type: r.value.t })]); r.continue(); }; c.onerror = () => ok(l); }); } catch (e) { return []; } }
const tocaAudio = (u) => new Audio(u).play().catch(() => aviso('Não consegui tocar a gravação.'));

const refazTela = () => { const e = sess.est; e.mexeu = 1; if ($('#resp')) e.tx = $('#resp').value; const y = $('.tela').scrollTop, p = sess.p[sess.i]; TELA[p.t](p); $('.tela').scrollTop = y; };
const ACOES_NOVA = {
  nPular() { sess.p = sess.p.filter((x, i) => i <= sess.i || !['nPal', 'nRegra'].includes(x.t)); segue(); },
  nTocar(b) { const m = $('#texto') ? (i) => { document.querySelectorAll('.lin').forEach((l) => l.classList.remove('on')); const l = $('#l' + i); if (l) { l.classList.add('on'); l.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } : null; tocaLinhas(sess.N.texto.map((l) => l[1]), b.dataset.d, m); },
  nTrad(b) { const on = $('#texto').classList.toggle('semtrad'); b.textContent = on ? 'Ver tradução' : 'Esconder tradução'; b.setAttribute('aria-pressed', !on); },
  nSig(b) { const w = b.dataset.w.replace(/[.,!?…:;"«»()]/g, ''), l = sess.N.texto[b.dataset.l], s = significado(w, sess.N); document.querySelectorAll('.pal.on').forEach((x) => x.classList.remove('on')); b.classList.add('on'); $('#sig').innerHTML = `<div class="resp" style="margin:0 0 10px;padding:12px 16px">${s ? `<b lang="ru" style="font-size:19px">${esc(s[0])}</b> <span>${esc(s[1])}</span>${s[2] ? `<div class="pq" style="opacity:.85">${esc(s[2])}</div>` : ''}` : `<b lang="ru" style="font-size:19px">${esc(w)}</b><div class="pq">Na frase: ${esc(l[2])}</div>`}</div>`; fala2(w); },
  nGeral(b) { const e = sess.est; if (e.fim) return; e.fim = 1; const ok = b.dataset.v === '1'; document.querySelectorAll('#ops .op').forEach((o) => { if (o.dataset.v === '1') o.classList.add('ok'); else if (o === b) o.classList.add('no'); o.disabled = true; }); $('#r').innerHTML = `<div class="resp" aria-live="polite"><b style="font-size:18px">${ok ? 'Isso!' : 'Não foi dessa vez. Agora tu lê e confere.'}</b></div><button class="bt" style="margin-top:12px" data-a="segue" id="seguir">Ouvir e ler</button>`; $('#seguir').scrollIntoView({ block: 'end' }); },
  nOp(b) { document.querySelectorAll('#ops .op').forEach((o) => { if (norma(o.dataset.t) === norma(sess.est.x.r)) o.classList.add('ok'); else if (o === b) o.classList.add('no'); }); corrigeNova(b.dataset.t); },
  nPoe(b) { sess.est.r.push(+b.dataset.n); refazTela(); }, nTira(b) { sess.est.r.splice(+b.dataset.n, 1); refazTela(); },
  nConfere() { const e = sess.est, t = $('#resp') ? $('#resp').value : textoPecas(e); if (!norma(t)) return aviso($('#resp') ? 'Escreve a resposta primeiro.' : 'Monta a resposta primeiro.'); $('#resp')?.blur(); corrigeNova(t); },
  nNaoSei: () => corrigeNova(''),
  nFalei() { const e = sess.est; e.fim = 1; $('#acoes').remove(); $('#zona').remove(); $('#r').innerHTML = `<div class="resp"><small>O modelo</small><p lang="ru" style="font-size:22px;font-weight:700;margin-top:4px">${esc(e.x.r)}</p></div><div style="display:flex;gap:12px;margin-top:14px">${btSom(e.x.r)}${btLento(e.x.r)}</div><button class="bt" style="margin-top:14px" data-a="segue" id="seguir">Continuar</button>`; fala2(e.x.r); },
  nModo() { try { localStorage.setItem(CH_MODO, modoEsc() === 'digita' ? 'pecas' : 'digita'); } catch (e) { /* segue no padrão */ } refazTela(); },
  nVerRegra(b) { const d = document.createElement('div'); d.className = 'regra'; d.innerHTML = sess.N.regra; b.replaceWith(d); },
  nDica() { sess.est.dica = 1; refazTela(); }, nFalaVez() { const e = sess.est; e.v++; e.dica = 0; refazTela(); $('#seguir').scrollIntoView({ block: 'end' }); },
  nPreco() { const e = sess.est; clearTimeout(e.tm); if (e.i >= 9) return segue(); e.i++; e.som = 0; refazTela(); },
  nMinha: () => tocaAudio(sess.est.url), nVelha(b) { const v = sess.est.velhas.find(([z]) => z === b.dataset.k); if (v) tocaAudio(URL.createObjectURL(v[1])); },
  nModelo(b) { $('#modelo').innerHTML = `<p style="padding:14px 16px;background:var(--c2)">${ru(sess.N.modelo)}</p>`; b.remove(); },
  nCopia() { const t = $('#meutx').value.trim(); if (!t) { aviso('Escreve pelo menos uma frase.'); return $('#meutx').focus(); } copia(`${PEDIDO_CORRECAO}\n\n${t}`, 'Copiado. Cola no Claude.'); },
  nFalaFim() { if (rec && rec.state === 'recording') rec.stop(); const t = (sess.tx || '').trim(); if (t && !S.diario.some((x) => x.ok && x.t === t)) { S.diario.push({ d: hoje(), t, ok: 1, m: Math.max(Date.now(), 1 + Math.max(0, ...S.diario.map((y) => y.m || 0))) }); salva(); } sess.tx = ''; segue(); }
};
document.addEventListener('input', (e) => { if (e.target.id === 'meutx' && sess) { sess.tx = e.target.value; guardaMeio(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'resp') { e.preventDefault(); A.nConfere(); } });

/* ---------- sílabas pro treino de sons das aulas novas ---------- */
function silabasDe(s, pt) {
  const p = s.normalize('NFC'), v = 'аеиоуыэюя'; if (/[\s.ё-]/i.test(p) || !p.includes('\u0301')) return null;
  const lim = p.replace(/\u0301/g, ''), forte = p.indexOf('\u0301') - 1, vs = [...lim].map((c, i) => (v.includes(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0); if (vs.length < 2 || vs.length > 4) return null;
  const cortes = [0]; for (let j = 0; j < vs.length - 1; j++) { const a = vs[j] + 1, n = vs[j + 1] - a; let c = n <= 1 ? a : a + 1; while (c < vs[j + 1] && 'ьъ'.includes(lim[c])) c++; if (n === 1 && lim[a] === 'й') c = a + 1; cortes.push(c); }
  const sil = cortes.map((c, i) => lim.slice(c, cortes[i + 1])); return [...sil, vs.indexOf(forte), pt];
}
AULAS.forEach((a) => { if (!a.sons.length) a.sons = ['p1', 'p2', 'p3'].flatMap((p) => a[p]?.nova?.pal || []).map((x) => silabasDe(x[0], x[1])).filter(Boolean).slice(0, 8); });

/* ---------- rever ---------- */
const reverNova = (k) => { const N = dadosNova(k); return `<h2 class="t" style="font-size:22px;margin-top:28px">${esc(N.tit)}</h2><div class="regra">${N.regra}</div>${N.pal.map((x) => `<div style="padding:14px 0;border-bottom:2px solid var(--c2);display:flex;gap:12px;align-items:center"><div style="flex:1"><b style="font-size:19px">${ru(x[0])}</b><div>${esc(x[1])}</div>${x[2] ? `<div class="sub pq">${esc(x[2])}</div>` : ''}</div>${btSom(x[0])}</div>`).join('')}`; };
// Palavras que aparecem no texto e não têm linha em nenhuma tabela
const PALAVRINHAS = Object.fromEntries(`была=era, tava (mulher)|был=era, tava (homem)|были=eram, estavam|рублей=rublos|максим=Maksim (nome)|максима=Maksim (nome)|максимом=Maksim (nome)|него=dele, ele|нее=dela, ela|ней=ela|ним=ele|вот=aqui tá, olha|ездил=fui, foi (de carro ou transporte)|ездили=fomos, foram (de carro ou transporte)|ездила=foi (mulher, de carro ou transporte)|андрей=Andrei (nome)|андрея=Andrei (nome)|андреем=Andrei (nome)|тебя=te, tu|тебе=pra ti|вас=vocês, o senhor, a senhora|вам=pra vocês, pro senhor, pra senhora|нам=pra gente|сколько=quanto|ваш=teu, de vocês|вашей=tua, de vocês|ходил=fui, foi (a pé)|ходили=fomos, foram (a pé)|ходила=foi (mulher, a pé)|длинный=comprido|лена=Lena (nome)|лене=Lena (nome)|кем=com quem, o que (ser)|рок=rock|куда=pra onde|туда=pra lá|где=onde|кто=quem|анна=Anna (nome)|анну=Anna (nome)|анны=Anna (nome)|разговаривали=conversamos, conversaram|ой=opa, ai|пешком=a pé|теперь=agora|номере=quarto (de hotel)|бразильскую=brasileira|бразильская=brasileira|поужинал=jantei|позвоню=vou ligar|позвонить=ligar|приготовила=preparou (mulher)|нравятся=agradam (mais de um)|понравятся=vão agradar|понравились=agradaram|гуаражубу=Guarajuba|техас=Texas|комедию=comédia|мою=minha|моей=minha|моего=meu|моему=meu|пицца=pizza|во=em, pra|эти=estes, estas|этим=este, com isso|интернет=internet|хожу=vou (sempre, a pé)|третьем=terceiro|вай-фая=wi-fi|проверим=vamos conferir|теряйте=percam|радости=alegria|болеешь=torce, tu torce|спартак=Spartak (time de Moscou)|свободного=livre|аллергия=alergia|аллергии=alergia|прочитайте=leia|инструкцию=bula, instruções|поможет=vai ajudar|идите=vá, vão|пишу=escrevo|грамматику=gramática|алло=alô|поздравьте=dê os parabéns|каждое=cada|хочешь=tu quer|хочет=quer (ele, ela)|людьми=pessoas|ого=caramba|чем=com o quê|занимаешься=tu faz, tu pratica|сыграешь=vai jogar, vai tocar|фото=foto|баскетбол=basquete|похожа=parecida|темные=escuros|чашку=xícara|девятнадцать=19|одиннадцать=11|тридцать=30|сорок=40|пятьдесят=50|шестьдесят=60|девяносто=90|три-два=três a dois|в=em, pra|с=com (às vezes: de, desde)|со=com, desde|на=em, pra, de (transporte)|не=não|к=pra, até (alguém)|у=com, na casa de|до=até, antes de|за=por, atrás de|от=de, da parte de|из=de (origem)|для=pra (destinado a)|без=sem|после=depois de|через=daqui a, depois de|по=por, aos|что=o que, que|это=isto, é|все=tudo, todos|всю=toda|весь=todo|я=eu|ты=tu|мы=a gente, nós|вы=vocês, o senhor, a senhora|мне=pra mim|меня=me, de mim|мной=comigo (com мной)|нас=nós, da gente|ей=pra ela|как=como|какая=qual, que (feminino)|какую=qual, que (feminino)|эта=esta|этот=este|этой=esta|этом=este, isto|такая=tão, assim|наша=nossa|чья=de quem|две=duas|два=dois|двух=dois|двести=200|триста=300|пятьсот=500|шестьсот=600|тысяч=mil|плавал=nadei|плавали=nadamos, nadaram|голов=gols|гола=gols|гол=gol|забила=fez gol (mulher ou time)|болею=torço, tô doente|потому=por isso (потому что: porque)|поэтому=por isso|борщ=borsch, sopa de beterraba|простите=desculpa|видели=vimos, viram|курсе=ano da faculdade|первом=primeiro|первый=primeiro|учится=estuda|разных=diferentes, vários|другом=amigo|друга=amigo|другу=amigo|друзей=amigos|друзьями=amigos|дома=em casa|больше=mais|давно=faz tempo|лег=deitei|спать=dormir|лет=anos|часа=horas|часов=horas|супер=super, ótimo|много=muito|людей=pessoas|еще=ainda, mais|есть=tem, há (ou: comer)|ну=bom, então|бы=ia, -ria|быть=ser, estar|было=era, tava, foi|день=dia|дня=dia|раз=vez|времени=tempo|время=tempo|хорошая=boa|хорошего=bom|хорошо=bem, tá bom|думаю=penso, acho|русским=russo|работал=trabalhei, trabalhou|работала=trabalhou (mulher)|работает=trabalha|работаю=trabalho|работаешь=tu trabalha|старший=mais velho|младшая=mais nova|весело=divertido|брата=irmão|надо=precisa|ночей=noites|ночи=noites, madrugada|десять=10|десяти=10|семи=sete|три=três|пять=cinco|раза=vezes|неделю=semana|хочу=quero|хотел=eu queria|хотела=queria (mulher)|сестра=irmã|брат=irmão|вечером=à noite|утром=de manhã|может=pode|могу=posso|дела=coisas|маме=pra mãe|интересно=interessante|нравится=agrada (eu gosto)|нужна=é preciso (feminino)|сестрой=irmã|завтрака=café da manhã|устал=fiquei cansado|кино=cinema|море=mar|чай=chá|все-таки=mesmo assim`.split('|').map((x) => x.split('=')));
