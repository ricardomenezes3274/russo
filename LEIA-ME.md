# App de russo do Dário

Só arquivos parados: não precisa compilar nada.

- `aulas.js`: conteúdo. Atualizar é acrescentar aulas no fim. **Nunca mude nem apague um `id`**: ele liga o progresso.
- `aulas-novas-russo.md` e `papo-do-dia.md`: os textos das aulas novas e dos papos. `gera-aulas.ps1` lê os dois, confere os totais e gera `novas.js` e `papos.js`. Nunca edite os `.js` gerados.
- `nova.js`: a aula nova, com 7 passos, e a fila de cards das aulas (12 itens novos por dia). `S.partes` diz que a parte foi feita, `S.nova` que foi feita na versão nova, `S.ent` o dia em que cada item virou card.
- `papo.js`: o Papo do dia, no fim de cada parte nova. As frases dele são um card só (`:f`). As palavras de "Só reconhecer" não viram card novo.
- `trilha.js`: a Trilha, com as 36 paradas. Bloco novo com aula: basta a aula existir em `AULAS` com o id certo (`b4a1`...).
- `abertura.mp4`: vídeo da abertura, sem som. `abertura.jpg` é o pôster e a reserva. O `sw.js` responde pedidos `Range` com 206, senão o vídeo não toca no iPhone.
- O ponto onde a aula parou (`russo-dario-meio`) e as gravações das provas de bloco (IndexedDB `russo-dario-audio`) ficam só no aparelho.
- `app.js`: telas, cards (FSRS 5) e memória.
- `palavras-russo.txt`: 328 linhas `russo | português`, com temas em `#`. É a lista da Peneira. O app lê a cópia em `palavras.js`: mudou uma, muda a outra.
- `sw.js`: uso sem internet. Aumente o número em `V` (`russo-v2`, `russo-v3`...) a cada atualização e liste arquivos novos.
- O progresso fica no `localStorage`, chave `russo-dario`.
- Cada item vira 2 cards: `id:f` (ver em português e falar) e `id:o` (ouvir e entender).
- `peneira.js`: a Peneira. O id de cada palavra é `p-` mais o texto em russo sem acento, então a ordem da lista pode mudar. Corrigir a **grafia** de uma palavra muda o id dela.
- `sinc.js`: sincronização. `junta(a, b)` soma dois progressos: em cada card vale a revisão mais recente, o resto é união. Sem endereço em `NUVEM.url`, a parte de sincronizar não aparece.

Regras para sempre:

1. Nenhuma atualização apaga progresso.
2. Nenhuma função sai sem perguntar ao dono.
3. Toda atualização troca a versão no `sw.js`.
