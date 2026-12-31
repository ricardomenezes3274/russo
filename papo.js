'use strict';
/* ---------- papo do dia: último passo de cada parte nova ----------
   Os textos vêm de papos.js, gerado do papo-do-dia.md.
   S.papo[parte] = dia em que fez o papo */
const passosPapo = (k) => [{ t: 'nCola' }, ...PAPOS[k].fr.map((x, n) => ({ t: 'nPapo', n })), ...PAPOS[k].fr.map((x, n) => ({ t: 'nEx', f: 'papo', n })), { t: 'nPerg' }];
const papoSolto = (k) => !!(PAPOS[k] && S.partes[k] && !S.papo[k]); // parte feita antes de existir papo

Object.assign(TELA_NOVA, {
  nCola() {
    const x = PAPOS[sess.k];
    tela(`<div class="pad cresce">${nCab('Papo do dia', esc(x.tit))}<div style="background:var(--v);color:var(--cl);padding:24px 22px;margin-top:20px"><small>Palavra-cola</small><div style="font-size:40px;font-weight:700;line-height:1.15;margin-top:4px">${ru(x.cola[0])}</div><p style="font-size:20px;margin-top:8px">${esc(x.cola[1])}</p></div><div style="display:flex;gap:12px;margin-top:20px">${btSom(x.cola[0])}${btLento(x.cola[0])}</div><p style="margin-top:20px">Agora vêm 5 frases do jeito que se fala. Ouve e repete em voz alta.</p>${cta('Bora')}</div>`); auto(x.cola[0]);
  },
  nPapo({ n }) {
    const f = PAPOS[sess.k].fr[n];
    tela(`<div class="pad cresce">${nCab('Papo do dia', `Frase ${n + 1} de 5`)}<p style="font-size:${f[0].length > 34 ? 29 : 34}px;line-height:1.2;font-weight:700;margin-top:22px">${ru(f[0])}</p><p style="font-size:19px;margin-top:10px">${esc(f[1])}</p><div style="display:flex;gap:12px;margin-top:22px">${btSom(f[0])}${btLento(f[0])}</div>${cta('Já falei em voz alta')}</div>`); auto(f[0]);
  },
  nPerg() {
    const e = sess.est, q = PAPOS[sess.k].perg;
    tela(`<div class="pad cresce">${nCab('Papo do dia', 'Agora responde tu')}<div class="bal" style="margin-top:22px;max-width:100%"><b style="font-size:26px;line-height:1.25">${ru(q[0])}</b><small style="font-size:16px">${esc(q[1])}</small></div><div style="display:flex;gap:12px;margin-top:16px">${btSom(q[0])}${btLento(q[0])}</div><p style="margin-top:18px">Responde com a tua verdade, em russo, em voz alta.</p>
<div class="pilha" style="margin-top:14px"><button class="op ${e.g ? 'on' : ''}" data-a="grava">${e.g ? 'Gravando... toca pra parar' : e.url ? 'Gravar de novo' : 'Gravar minha resposta'}</button>${e.url ? '<button class="op" data-a="nMinha">Ouvir minha resposta</button>' : ''}</div>${cta('Já respondi', 'nFalaFim')}</div>`);
    $('.tela').style.animation = e.mexeu ? 'none' : ''; if (!e.mexeu) auto(q[0]);
  }
});
