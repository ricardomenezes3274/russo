# App de russo do Dário

Só arquivos parados: não precisa compilar nada.

- `aulas.js`: conteúdo. Atualizar é acrescentar aulas no fim. **Nunca mude nem apague um `id`**: ele liga o progresso.
- `app.js`: telas, cards (FSRS 5) e memória.
- `palavras-russo.txt`: 328 linhas `russo | português`, com temas em `#`. Ainda não está ligado ao app: é para a Peneira.
- `sw.js`: uso sem internet. Troque `russo-v1` por `russo-v2` a cada atualização e liste arquivos novos.
- O progresso fica no `localStorage`, chave `russo-dario`.
- Cada item vira 2 cards: `id:f` (ver em português e falar) e `id:o` (ouvir e entender).
