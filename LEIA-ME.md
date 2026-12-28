# App de russo do Dário

Só arquivos parados: não precisa compilar nada.

- `aulas.js`: conteúdo. Atualizar é acrescentar aulas no fim. **Nunca mude nem apague um `id`**: ele liga o progresso.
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
