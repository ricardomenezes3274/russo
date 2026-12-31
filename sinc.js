'use strict';
/* ---------- sincronização: junta os aparelhos, nunca troca um pelo outro ----------
   O progresso inteiro mora em cada aparelho. A nuvem (Worker + KV, chave "russo") é só o ponto de encontro:
   baixa, junta com o que tem aqui e manda o resultado de volta. */
const NUVEM = { url: 'https://russo.ricardomenezes3274.workers.dev/russo' }; // endereço da rota /russo do Worker
const CH_SINC = 'russo-dario-sinc'; // { cod, hora }: fica fora do progresso e do backup
const APARELHO = (() => { const k = 'russo-dario-aparelho'; let v = null; try { v = localStorage.getItem(k); if (!v) { v = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(36)).join(''); localStorage.setItem(k, v); } } catch (e) { v = 'x'; } return v; })();
const lerSinc = () => { try { return JSON.parse(localStorage.getItem(CH_SINC)) || {}; } catch (e) { return {}; } };
const poeSinc = (o) => { try { localStorage.setItem(CH_SINC, JSON.stringify({ ...lerSinc(), ...o })); } catch (e) { /* sem espaço: o progresso tem prioridade */ } };

/* ---------- preparar dados de versões antigas (pode rodar sempre, não apaga nada) ---------- */
const MIN = { rev: 5, aula: 15, sons: 4, ver: 15, dir: 10, eco: 5 };
const maisDias = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return hoje(x); };
function migra(s) {
  s.pen = s.pen || {}; s.diario.forEach((x, i) => { if (!x.ok && !x.m) x.m = Date.now() + i; });
  if (!s.sonsPor) s.sonsPor = s.sons.total ? { [APARELHO]: { ...s.sons } } : {};
  Object.values(s.dias).forEach((d) => {
    d.f = d.f || {}; if (d.mn) return;
    d.mn = {}; Object.keys(d.f).forEach((k) => (d.mn[k] = MIN[k] || 0));
    let r = (d.min || 0) - soma(d.mn); if (r < 0 && d.mn.rev) { d.mn.rev = 0; r += 5; } if (r > 0) d.mn.mais = r;
  });
  for (let i = 0; s.ultimo && i < s.seq; i++) { const d = maisDias(s.ultimo, -i); s.dias[d] = s.dias[d] || { f: {}, mn: {}, min: 0, novas: 0 }; s.dias[d].ok = 1; }
  return s;
}
const soma = (o) => Object.values(o).reduce((a, b) => a + b, 0);

/* ---------- juntar ---------- */
const fixo = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((c) => [c, x[c]])) : x));
const primeiro = (a, b) => (!a ? b : !b ? a : a < b ? a : b);
const une = (a = {}, b = {}, f) => { const r = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => (r[k] = !(k in a) ? b[k] : !(k in b) ? a[k] : f(a[k], b[k]))); return r; };
// Vale a revisão mais recente. Card só criado pelo app nunca ganha de um que tu revisou.
function melhorCard(a, b) {
  const ra = real(a), rb = real(b); if (ra !== rb) return ra ? a : b;
  const c = ra ? (b.u - a.u || b.n - a.n) : ((b.t || 0) - (a.t || 0) || a.u - b.u || a.v - b.v);
  return c ? (c < 0 ? a : b) : fixo(a) <= fixo(b) ? a : b;
}
function juntaPen(a, b) { if (a.t !== b.t) return a.t > b.t ? a : b; const i = primeiro(a.i, b.i); return i ? { ...b, ...a, i } : a; }
// Dia corrido liga e desliga: vale a última escolha (cm = hora dela), nos dois aparelhos
const poeCorrido = (v) => { const d = dia(); d.corrido = v; d.cm = Math.max(Date.now(), (d.cm || 0) + 1); salva(); };
function juntaCorrido(r, a, b) {
  const x = a.cm || 0, y = b.cm || 0; if (!x && !y) { if (a.corrido || b.corrido) r.corrido = 1; return; }
  r.cm = Math.max(x, y); r.corrido = (x === y ? a.corrido && b.corrido : x > y ? a.corrido : b.corrido) ? 1 : 0;
}
function juntaDia(a, b) {
  const r = { ...b, ...a, f: une(a.f, b.f, () => 1), mn: une(a.mn, b.mn, Math.max), novas: Math.max(a.novas || 0, b.novas || 0) };
  r.min = soma(r.mn); juntaCorrido(r, a, b); if (b.ok) r.ok = 1; return r;
}
function juntaDiario(a, b) {
  const m = new Map(); [...b, ...a].forEach((x) => { const k = x.m || x.d + '|' + x.t; if (!m.get(k)?.ok) m.set(k, x); });
  const l = [...m.values()], trocados = new Set(l.flatMap((x) => x.sub || [])); // rascunhos que viraram texto pronto
  return l.filter((x) => x.ok || !trocados.has(x.m)).sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : (x.m || 0) - (y.m || 0) || (x.t < y.t ? -1 : 1)));
}
function diaCompleto(s, d) {
  const f = s.dias[d].f, w = new Date(d + 'T12:00').getDay(); if (s.dias[d].corrido) return !!(f.rev && (f.sons || f.eco));
  const semAula = PARTES.every((x) => s.partes[x.k] && s.partes[x.k] < d);
  return !!(f.rev && f.sons && f[w === 6 ? 'ver' : w === 0 ? 'dir' : 'eco'] && (f.aula || semAula));
}
function contaSeguidos(s) {
  Object.keys(s.dias).forEach((d) => { if (!s.dias[d].ok && diaCompleto(s, d)) s.dias[d].ok = 1; });
  const ok = Object.keys(s.dias).filter((d) => s.dias[d].ok).sort(); if (!ok.length) return;
  s.ultimo = ok[ok.length - 1]; s.seq = 1; while (s.dias[maisDias(s.ultimo, -s.seq)]?.ok) s.seq++;
}
function junta(a, b) {
  b = migra(Object.assign(NOVO(), b));
  const r = { ...b, ...a }; // campo que esta versão não conhece passa adiante
  r.criado = primeiro(a.criado, b.criado); r.cards = une(a.cards, b.cards, melhorCard); r.pen = une(a.pen, b.pen, juntaPen);
  r.partes = une(a.partes, b.partes, primeiro); r.filmes = une(a.filmes, b.filmes, primeiro); ['nova', 'papo', 'ent'].forEach((k) => (r[k] = une(a[k], b[k], primeiro))); r.dias = une(a.dias, b.dias, juntaDia);
  r.meus = [...a.meus, ...b.meus.filter((x) => !a.meus.some((y) => y.id === x.id))].sort((x, y) => (x.id < y.id ? -1 : 1));
  r.diario = juntaDiario(a.diario, b.diario);
  r.sonsPor = une(a.sonsPor, b.sonsPor, (x, y) => (x.total >= y.total ? x : y));
  r.sons = Object.values(r.sonsPor).reduce((s, x) => ({ certo: s.certo + x.certo, total: s.total + x.total }), { certo: 0, total: 0 });
  r.conv = primeiro(a.conv, b.conv); if (a.convNao || b.convNao) r.convNao = 1;
  // Resposta da peneira desfeita ou trocada no outro aparelho: sai o card que o app criou, fica o que tu revisou
  Object.entries(r.pen).forEach(([id, p]) => [':f', ':o'].forEach((k) => { const c = r.cards[id + k]; if (c && c.t && !real(c) && (!p.r || c.t !== p.t)) delete r.cards[id + k]; }));
  contaSeguidos(r); return r;
}
// O que é só deste aparelho não viaja
const pacote = (s) => { const { aberto, mod, voz, ...r } = s; return { ...r, dias: Object.fromEntries(Object.entries(s.dias).filter(([, d]) => Object.keys(d.f).length || d.ok || d.corrido || d.cm || d.novas).map(([k, { extra, ...d }]) => [k, d])) }; };

/* ---------- conversa com a nuvem ---------- */
let sincIndo = false, sincDeNovo = false, sincMsg = '';
const estadoSinc = (m) => { sincMsg = m; const e = $('#sinc'); if (e) e.textContent = textoSinc(); };
const textoSinc = () => { if (sincMsg) return sincMsg; const h = lerSinc().hora; if (!h) return 'Ainda não sincronizou.'; const d = new Date(h); return `Sincronizado ${hoje(d) === hoje() ? 'hoje' : 'em ' + hoje(d).split('-').reverse().slice(0, 2).join('/')} às ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}.`; };
const pede = (metodo, cod, body) => fetch(NUVEM.url, { method: metodo, body, cache: 'no-store', headers: { Authorization: 'Bearer ' + cod, ...(body ? { 'Content-Type': 'application/json' } : {}) }, signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });

async function sincroniza(novo) {
  const { cod } = lerSinc(); if (!NUVEM.url || !cod) return;
  if (sincIndo) { sincDeNovo = true; return; }
  if (!navigator.onLine) return estadoSinc('Sem internet. Sincroniza sozinho quando voltar.');
  sincIndo = true; estadoSinc('Sincronizando...');
  try {
    const r = await pede('GET', cod);
    if (r.status === 403) { if (novo) poeSinc({ cod: '' }); throw { m: novo === 'criar' ? 'Já existe um código. Usa o que tá no outro aparelho.' : 'Esse código não confere. Copia de novo do outro aparelho.', novo }; }
    if (r.status === 404 && novo === 'usar') { poeSinc({ cod: '' }); throw { m: 'Não achei esse código. Cria no outro aparelho, espera 1 minuto e tenta de novo.', novo }; }
    if (!r.ok && r.status !== 404) throw 0;
    const veio = r.status === 404 ? null : JSON.parse(await r.text());
    if (lerSinc().cod !== cod) return;
    if (veio) { if (typeof veio.cards !== 'object' || typeof veio.partes !== 'object') throw 0; const antes = fixo(pacote(S)); S = junta(S, veio); abastece(); if (fixo(pacote(S)) !== antes) { salva(); redesenha(); } }
    const vai = pacote(S);
    if (!veio || fixo(vai) !== fixo(veio)) { const p = await pede('PUT', cod, JSON.stringify(vai)); if (!p.ok) throw 0; }
    poeSinc({ hora: Date.now() }); estadoSinc(''); if (novo) { if (aba === 'ajustes' && !sess) tAjustes(); aviso('Sincronizado.'); }
  } catch (e) {
    estadoSinc(e?.m || 'Não deu agora. Teu progresso tá salvo aqui e eu tento de novo depois.');
    if (e?.novo) { sincMsg = ''; if (aba === 'ajustes' && !sess) tAjustes(); aviso(e.m); }
  } finally { sincIndo = false; if (sincDeNovo) { sincDeNovo = false; setTimeout(sincroniza, 1500); } }
}
// Só atualiza telas com abas, e nunca por cima do que tu tá escrevendo
function redesenha() {
  if (sess || !$('nav') || aba === 'diario' || document.activeElement?.matches('input,textarea') || $('#extra')?.innerHTML || ($('#cod') && $('#cod').value)) return;
  const y = $('.tela').scrollTop; if ($('#pen-inicio')) tPeneira(); else vai(aba); $('.tela').style.animation = 'none'; $('.tela').scrollTop = y;
}
addEventListener('online', () => sincroniza());
document.addEventListener('visibilitychange', () => { if (!document.hidden) sincroniza(); });

/* ---------- Ajustes ---------- */
const limpaCod = (t) => (t.toUpperCase().match(/[A-Z0-9]/g) || []).join('').replace(/(.{4})(?=.)/g, '$1-');
function secSinc() {
  if (!NUVEM.url) return ''; const { cod } = lerSinc();
  return `<h2 style="font-size:18px;margin:26px 0 6px">Sincronizar</h2>${cod ? `<p>Usa este código no outro aparelho. Não mostra pra ninguém.</p><div style="background:var(--p);color:var(--cl);padding:14px 16px;margin-top:10px;font-weight:700;font-size:20px;text-align:center">${esc(cod)}</div><p id="sinc" role="status" class="sub" style="margin-top:10px;font-size:15px">${textoSinc()}</p>
<div class="g2" style="margin-top:12px"><button class="op" data-a="sincJa">Sincronizar</button><button class="op" data-a="sincCopia">Copiar código</button></div><button class="bt f" data-a="sincSai">Usar outro código</button>`
    : `<p>Junta o progresso dos teus dois celulares. Cria o código em um e escreve ele no outro.</p><button class="op" style="margin-top:12px" data-a="sincCria">Criar código</button><label for="cod" style="display:block;font-weight:700;margin:16px 0 6px">Já tenho um código</label><input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="op" style="margin-top:10px" data-a="sincUsa">Usar este código</button>`}`;
}
const ACOES_SINC = {
  normal() { poeCorrido(0); sincroniza(); vai('hoje'); aviso('Dia normal de volta.'); },
  sincJa: () => (navigator.onLine ? sincroniza() : aviso('Sem internet. Sincroniza sozinho quando voltar.')),
  sincCopia: () => copia(lerSinc().cod, 'Código copiado.'),
  sincCria() { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = []; while (c.length < 16) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 248) c.push(L[b % 31]); } poeSinc({ cod: limpaCod(c.join('')), hora: 0 }); tAjustes(); sincroniza('criar'); },
  sincUsa() { const c = limpaCod($('#cod').value); if (c.length !== 19) return aviso('O código tem 16 letras e números. Confere no outro aparelho.'); poeSinc({ cod: c, hora: 0 }); tAjustes(); sincroniza('usar'); },
  sincSai() { if (!confirm('Tirar o código deste aparelho? Teu progresso continua aqui.')) return; poeSinc({ cod: '', hora: 0 }); sincMsg = ''; tAjustes(); }
};
