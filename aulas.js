// Conteúdo do curso. Para atualizar, só acrescente aulas no fim: nunca mude um id que já existe.
// [x] marca o final que muda. ́ marca a sílaba forte.
const f = (id, ru, fala, pt, nota) => ({ id, ru, fala, pt, nota });
const EU = { n: 'Eu', ru: 'я', g: 0 }, MAE = { n: 'Minha mãe', ru: 'ма́ма', g: 1 };

const BLOCOS = [{ id: 'b1', nome: 'Ontem', sub: 'o que fiz, onde tava, pra onde fui' }];
const PROXIMOS = ['Tem e não tem', 'Gente', 'Ir', 'Fazia ou fiz', 'Amanhã'];

const AULAS = [
{
  id: 'b1a1', bloco: 'b1', titulo: 'O que eu fiz ontem', cor: '#E9B23C', arte: 'bola',
  cena: 'Alguém pergunta do teu fim de semana e tu quer contar.',
  p1: {
    fim: 'Contar 4 coisas que tu fez ontem',
    sacada: { t: 'A sacada do passado', x: 'Tira o <b>ть</b> do fim do verbo e bota <b>л</b>. Pronto, virou ontem. Se for mulher, bota <b>ла</b>.',
      pares: [['игра́-ть', 'игра́[л]', 'игра́[ла]'], ['смотре́-ть', 'смотре́[л]', 'смотре́[ла]'], ['чита́-ть', 'чита́[л]', 'чита́[ла]']], cab: ['verbo', 'ele, eu', 'ela'] },
    frases: [
      f('igral', 'Вчера́ я игра́[л] в футбо́л', 'ftchirá ia igrál f futból', 'Ontem eu joguei futebol', 'O <b>в</b> antes de ф quase vira um F: "f futból".'),
      f('smotrel', 'Я смотре́[л] фильм', 'ia smatriél film', 'Eu vi um filme', 'Letra <b>о</b> sem força vira A. Por isso "sma", e não "smo".'),
      f('chital', 'Я чита́[л] кни́гу', 'ia tchitál knígu', 'Eu li um livro', 'Fala o K e o N grudados, sem botar um "i" no meio.'),
      f('mamachit', 'Ма́ма чита́[ла] кни́гу', 'máma tchitála knígu', 'Minha mãe leu um livro', 'É a mesma frase. Só ganhou um А, porque é mulher.'),
      f('el', 'Я е[л] хлеб', 'ia iél hliép', 'Eu comi pão', 'O <b>х</b> é o R de "rato". E o <b>б</b> no fim da palavra soa P. Esse verbo é irregular: decora <b>ел</b>.')
    ]
  },
  p2: {
    fim: 'Falar de ti e de outra pessoa',
    frases: [
      f('rabotal', 'Я рабо́та[л]', 'ia rabótal', 'Eu trabalhei', 'De работать. Parece "robô", e vem da mesma raiz.'),
      f('slushal', 'Я слу́ша[л] му́зыку', 'ia slúchal múzyku', 'Eu ouvi música', 'O <b>ы</b> é um "i" falado com a língua puxada pra trás.'),
      f('pil', 'Я пи[л] ко́фе', 'ia pil kófie', 'Eu tomei café', 'Com mulher a força pula pro fim: пила́.'),
      f('vecherom', 'Вчера́ ве́чером', 'ftchirá viétchiram', 'Ontem à noite', 'Вечер é noite no sentido de "depois do trabalho".')
    ],
    troca: { pre: 'Вчера́', prept: 'Ontem', quem: [EU, MAE], tit: 'O que fez', op: [
      ['jogar futebol', ['игра́[л] в футбо́л', 'игра́[ла] в футбо́л'], ['eu joguei futebol', 'minha mãe jogou futebol']],
      ['ver um filme', ['смотре́[л] фильм', 'смотре́[ла] фильм'], ['eu vi um filme', 'minha mãe viu um filme']],
      ['trabalhar', ['рабо́та[л]', 'рабо́та[ла]'], ['eu trabalhei', 'minha mãe trabalhou']],
      ['ouvir música', ['слу́ша[л] му́зыку', 'слу́ша[ла] му́зыку'], ['eu ouvi música', 'minha mãe ouviu música']]] },
    finais: [
      ['Ма́ма ___ фильм.', ['смотре́ла', 'смотре́л'], 'Mãe é mulher, então termina em ла.'],
      ['Вчера́ я ___ кни́гу.', ['чита́л', 'чита́ть'], 'Passado perde o ть e ganha л.'],
      ['Ма́ма ___ му́зыку.', ['слу́шала', 'слу́шал'], 'Mulher: ла.']],
    dialogo: [['Лена', 'Вчера́ я смотре́ла фильм. А ты?', 'Ontem eu vi um filme. E tu?'], ['eu', 'Я игра́л в футбо́л.', 'Eu joguei futebol.'], ['Лена', 'А ма́ма?', 'E tua mãe?'], ['eu', 'Ма́ма рабо́тала.', 'Minha mãe trabalhou.']]
  },
  sons: [['иг', 'ра', 'ла', 1, 'jogou (ela)'], ['смо', 'трел', 1, 'vi, assisti'], ['вче', 'ра', 1, 'ontem'], ['ра', 'бо', 'тал', 1, 'trabalhei'], ['му', 'зы', 'ку', 0, 'música'], ['слу', 'шал', 0, 'ouvi']]
},
{
  id: 'b1a2', bloco: 'b1', titulo: 'Onde eu tava', cor: '#8FC3CF', arte: 'casa',
  cena: 'Tua mãe liga e pergunta onde tu tava.',
  p1: {
    fim: 'Responder onde tu tava',
    sacada: { t: 'Onde? Final Е', x: 'Pra dizer <b>onde</b>, a palavra ganha um <b>е</b> no fim. Lugar terminado em ия troca por <b>ии</b>.',
      pares: [['рестора́н', 'в рестора́н[е]', 'no restaurante'], ['маши́на', 'в маши́н[е]', 'no carro'], ['Брази́лия', 'в Брази́ли[и]', 'no Brasil']], cab: ['nome', 'onde?', 'em português'] },
    frases: [
      f('doma', 'Я бы[л] до́ма', 'ia byl dóma', 'Eu tava em casa', 'Tu não precisa de в aqui. До́ма sozinho já quer dizer "em casa".'),
      f('restorane', 'Я был в рестора́н[е]', 'ia byl v ristaránie', 'Eu tava no restaurante', 'No teste tu escreveu "в ресторан". Faltava só esse е.'),
      f('univer', 'Я был в университе́т[е]', 'ia byl v univirsitiétie', 'Eu tava na universidade', 'Palavra grande, força só no "tié".'),
      f('gdebyl', 'Где ты бы[л]?', 'gdié ty byl?', 'Onde tu tava?', 'Pra mulher: Где ты была́? A força vai pro fim.'),
      f('vbrazilii', 'Мы бы́[ли] в Брази́ли[и]', 'my býli v brazílii', 'A gente tava no Brasil', 'Mais de uma pessoa: o passado termina em <b>ли</b>.')
    ]
  },
  p2: {
    fim: 'Dizer onde qualquer pessoa tava',
    frases: [
      f('mashine', 'в маши́н[е]', 'v machínie', 'no carro', 'O а de маши́на saiu e deu lugar ao е.'),
      f('sportzale', 'в спортза́л[е]', 'f spartzálie', 'na academia', 'É "salão de esporte": спорт + зал.'),
      f('rabote', 'на рабо́т[е]', 'na rabótie', 'no trabalho', 'Trabalho usa <b>на</b>, e não в. Esse tu decora junto.'),
      f('plyazhe', 'на пля́ж[е]', 'na pliájie', 'na praia', 'Praia também é на: tu tá em cima da areia.')
    ],
    troca: { quem: [EU, MAE], v: ['был', 'была́'], vpt: ['Eu tava', 'Minha mãe tava'], tit: 'Onde', op: [
      ['em casa', ['до́ма', 'до́ма'], ['em casa', 'em casa']],
      ['no restaurante', ['в рестора́н[е]', 'в рестора́н[е]'], ['no restaurante', 'no restaurante']],
      ['na praia', ['на пля́ж[е]', 'на пля́ж[е]'], ['na praia', 'na praia']],
      ['no trabalho', ['на рабо́т[е]', 'на рабо́т[е]'], ['no trabalho', 'no trabalho']]] },
    finais: [
      ['Я был в ___.', ['рестора́не', 'рестора́н'], 'Onde? Então final е.'],
      ['Ма́ма ___ до́ма.', ['была́', 'был'], 'Mulher: была́.'],
      ['Мы бы́ли в ___.', ['Брази́лии', 'Брази́лия'], 'Nome em ия vira ии. Tu já acerta isso em "из Бразилии".']],
    dialogo: [['Лена', 'Где ты был вчера́?', 'Onde tu tava ontem?'], ['eu', 'Я был на пля́же.', 'Eu tava na praia.'], ['Лена', 'А ма́ма?', 'E tua mãe?'], ['eu', 'Ма́ма была́ на рабо́те.', 'Minha mãe tava no trabalho.']]
  },
  sons: [['до', 'ма', 0, 'em casa'], ['бы', 'ла', 1, 'tava (ela)'], ['рес', 'то', 'ра', 'не', 2, 'no restaurante'], ['ма', 'ши', 'не', 1, 'no carro'], ['ра', 'бо', 'те', 1, 'no trabalho'], ['бы', 'ли', 0, 'estavam']]
},
{
  id: 'b1a3', bloco: 'b1', titulo: 'Pra onde eu fui', cor: '#D98E4A', arte: 'carro',
  cena: 'Tu foi pra Guarajuba e quer contar.',
  p1: {
    fim: 'Dizer pra onde tu foi, a pé ou de carro',
    sacada: { t: 'Pra onde? É outro final', x: '<b>Onde</b> e <b>pra onde</b> são finais diferentes. Pra onde: palavra em <b>а</b> vira <b>у</b>. Palavra masculina não muda nada.',
      pares: [['парк', 'в па́рк[е]', 'в парк'], ['рабо́та', 'на рабо́т[е]', 'на рабо́т[у]'], ['Гуаражу́ба', 'в Гуаражу́б[е]', 'в Гуаражу́б[у]']], cab: ['nome', 'onde?', 'pra onde?'] },
    frases: [
      f('hodil', 'Я ходи́[л] в спортза́л', 'ia hadíl f spartzál', 'Eu fui à academia (a pé)', 'Ходи́л é ir e voltar <b>a pé</b>.'),
      f('ezdil', 'Я е́зди[л] в Гуаражу́б[у]', 'ia iézdil v guarajúbu', 'Eu fui pra Guarajuba (de carro)', 'Е́здил é ir e voltar <b>de carro, ônibus ou trem</b>.'),
      f('kuda', 'Куда́ ты ходи́л?', 'kudá ty hadíl?', 'Pra onde tu foi?', 'Где é onde. <b>Куда́</b> é pra onde.'),
      f('naplyazh', 'Мы е́здили на пляж', 'my iézdili na pliách', 'A gente foi pra praia', 'Compara: на пля́же (tava lá) e на пляж (foi pra lá).')
    ]
  },
  p2: {
    fim: 'Não confundir mais "onde" com "pra onde"',
    frases: [
      f('domoy', 'домо́й', 'damói', 'pra casa', 'До́ма é em casa. <b>Домо́й</b> é pra casa.'),
      f('magazin', 'в магази́н', 'v magazín', 'pra loja, pro mercado', 'Lembra "magazine", tipo loja.'),
      f('narabotu', 'на рабо́т[у]', 'na rabótu', 'pro trabalho', 'O а virou у, porque é pra onde.'),
      f('namashine', 'на маши́н[е]', 'na machínie', 'de carro', 'Na tua frase: Я е́здил на маши́не.')
    ],
    troca: { quem: [EU, MAE], v: ['е́здил', 'е́здила'], vpt: ['Eu fui', 'Minha mãe foi'], tit: 'Pra onde', op: [
      ['pra Guarajuba', ['в Гуаражу́б[у]', 'в Гуаражу́б[у]'], ['pra Guarajuba', 'pra Guarajuba']],
      ['pra praia', ['на пляж', 'на пляж'], ['pra praia', 'pra praia']],
      ['pro trabalho', ['на рабо́т[у]', 'на рабо́т[у]'], ['pro trabalho', 'pro trabalho']],
      ['pra casa', ['домо́й', 'домо́й'], ['pra casa', 'pra casa']]] },
    finais: [
      ['Я е́здил в ___.', ['Гуаражу́бу', 'Гуаражу́бе'], 'Fui pra lá: pra onde, então у.'],
      ['Я был на ___.', ['пля́же', 'пляж'], 'Tava lá: onde, então е.'],
      ['Ма́ма ходи́ла на ___.', ['рабо́ту', 'рабо́те'], 'Foi pra lá: у.']],
    dialogo: [['Лена', 'Куда́ ты е́здил вчера́?', 'Pra onde tu foi ontem?'], ['eu', 'Я е́здил в Гуаражу́бу.', 'Eu fui pra Guarajuba.'], ['Лена', 'На маши́не?', 'De carro?'], ['eu', 'На маши́не. Я был на пля́же.', 'De carro. Eu tava na praia.']]
  },
  sons: [['хо', 'дил', 1, 'fui (a pé)'], ['ез', 'дил', 0, 'fui (de carro)'], ['ку', 'да', 1, 'pra onde'], ['до', 'мой', 1, 'pra casa'], ['до', 'ма', 0, 'em casa'], ['ма', 'га', 'зин', 2, 'loja']]
},
{
  id: 'b1a4', bloco: 'b1', titulo: 'O que eu comi e vi', cor: '#F3C9A0', arte: 'prato',
  cena: 'Contando do almoço na casa da família.',
  p1: {
    fim: 'Dizer o que tu comeu, bebeu e viu',
    sacada: { t: 'O quê? O а vira у', x: 'A coisa que recebe a ação: palavra em <b>а</b> vira <b>у</b>. Coisa masculina fica igual. É o mesmo final do "pra onde".',
      pares: [['па́ста', 'я ел па́ст[у]', 'comi macarrão'], ['вода́', 'я пил во́д[у]', 'bebi água'], ['хлеб', 'я ел хлеб', 'comi pão']], cab: ['nome', 'o quê?', 'em português'] },
    frases: [
      f('pastu', 'Я ел па́ст[у]', 'ia iél pástu', 'Eu comi macarrão', 'Па́ста virou па́сту.'),
      f('vodu', 'Я пил во́д[у]', 'ia pil vódu', 'Eu bebi água', 'Cuidado com a força: вода́, mas <b>во́</b>ду.'),
      f('mamu', 'Я ви́де[л] ма́м[у]', 'ia vídil mámu', 'Eu vi minha mãe', 'Смотре́л é assistir. <b>Ви́дел</b> é ver, enxergar.'),
      f('lyublyu', 'Я люблю́ му́зык[у]', 'ia liubliú múzyku', 'Eu amo música', 'Люблю́ serve pra comida, pessoa e coisa.'),
      f('chtoel', 'Что ты ел?', 'chto ty iél?', 'O que tu comeu?', 'Что se escreve com ч, mas se fala "chto".')
    ]
  },
  p2: {
    fim: 'Falar de comida e de gente',
    frases: [
      f('rybu', 'ры́б[у]', 'rýbu', 'peixe (que eu comi)', 'Ры́ба no nome, ры́бу quando tu come.'),
      f('kuritsu', 'ку́риц[у]', 'kúritsu', 'frango (que eu comi)', 'O ц é "ts".'),
      f('ris', 'рис', 'ris', 'arroz', 'Coisa masculina: não muda.'),
      f('brata', 'Я ви́дел бра́т[а]', 'ia vídil bráta', 'Eu vi meu irmão', 'Homem é exceção: ganha <b>а</b>. Брат vira бра́та.')
    ],
    troca: { quem: [EU, MAE], v: ['ел', 'е́ла'], vpt: ['Eu comi', 'Minha mãe comeu'], tit: 'O quê', op: [
      ['macarrão', ['па́ст[у]', 'па́ст[у]'], ['macarrão', 'macarrão']],
      ['peixe', ['ры́б[у]', 'ры́б[у]'], ['peixe', 'peixe']],
      ['frango', ['ку́риц[у]', 'ку́риц[у]'], ['frango', 'frango']],
      ['arroz', ['рис', 'рис'], ['arroz', 'arroz']]] },
    finais: [
      ['Я ел ___.', ['ры́бу', 'ры́ба'], 'O que eu comi: а vira у.'],
      ['Я ви́дел ___.', ['бра́та', 'брат'], 'Homem ganha а.'],
      ['Ма́ма ___ во́ду.', ['пила́', 'пил'], 'Mulher: пила́, com força no fim.']],
    dialogo: [['Лена', 'Что ты ел вчера́?', 'O que tu comeu ontem?'], ['eu', 'Я ел ры́бу и рис.', 'Comi peixe e arroz.'], ['Лена', 'А ма́ма?', 'E tua mãe?'], ['eu', 'Ма́ма е́ла па́сту.', 'Minha mãe comeu macarrão.']]
  },
  sons: [['во', 'ду', 0, 'água (que eu bebi)'], ['пас', 'ту', 0, 'macarrão'], ['лю', 'блю', 1, 'eu amo'], ['ви', 'дел', 0, 'vi'], ['ку', 'ри', 'цу', 0, 'frango'], ['пи', 'ла', 1, 'bebeu (ela)']]
},
{
  id: 'b1a5', bloco: 'b1', titulo: 'Muito e não tem', cor: '#A9BF7A', arte: 'relogio',
  cena: 'Te chamam pra sair e tu tá sem tempo e sem dinheiro.',
  p1: {
    fim: 'Dizer o que tu tem, não tem e tem muito',
    sacada: { t: 'Não tem e muito: mesmo final', x: 'Depois de <b>нет</b> (não tem) e <b>мно́го</b> (muito): masculino ganha <b>а</b>, palavra em а troca por <b>ы</b>.',
      pares: [['хлеб', 'мно́го хле́б[а]', 'muito pão'], ['маши́на', 'нет маши́н[ы]', 'não tem carro'], ['вре́мя', 'нет вре́м[ени]', 'não tem tempo']], cab: ['nome', 'com нет, мно́го', 'em português'] },
    frases: [
      f('estmashina', 'У меня́ есть маши́на', 'u miniá iést machína', 'Eu tenho carro', 'Ao pé da letra: "em mim existe carro".'),
      f('netmashiny', 'У меня́ нет маши́н[ы]', 'u miniá niét machíny', 'Eu não tenho carro', 'Com нет o final muda: маши́на vira маши́ны.'),
      f('netvremeni', 'У меня́ нет вре́м[ени]', 'u miniá niét vriémini', 'Eu não tenho tempo', 'Essa caiu no teu teste. Вре́мя é irregular, decora a frase inteira.'),
      f('mnogohleba', 'Я ел мно́го хле́б[а]', 'ia iél mnóga hliéba', 'Eu comi muito pão', 'Também do teu teste: faltava o а.'),
      f('utebya', 'У тебя́ есть вре́мя?', 'u tibiá iést vriémia?', 'Tu tem tempo?', 'Меня́ é comigo, <b>тебя́</b> é contigo.')
    ]
  },
  p2: {
    fim: 'Dar uma desculpa em russo',
    frases: [
      f('deneg', 'нет де́нег', 'niét diénik', 'não tem dinheiro', 'De де́ньги. Decora assim, vai usar muito.'),
      f('mnograboty', 'мно́го рабо́т[ы]', 'mnóga rabóty', 'muito trabalho', 'Рабо́та vira рабо́ты.'),
      f('malovremeni', 'ма́ло вре́мени', 'mála vriémini', 'pouco tempo', 'Ма́ло é pouco, e pede o mesmo final.'),
      f('internet', 'нет интерне́т[а]', 'niét internéta', 'não tem internet', 'Masculino ganha а.')
    ],
    troca: { quem: [{ n: 'Tenho', ru: 'У меня́ есть', g: 0 }, { n: 'Não tenho', ru: 'У меня́ нет', g: 1 }], tit: 'O quê', op: [
      ['carro', ['маши́н[а]', 'маши́н[ы]'], ['Eu tenho carro', 'Eu não tenho carro']],
      ['tempo', ['вре́м[я]', 'вре́м[ени]'], ['Eu tenho tempo', 'Eu não tenho tempo']],
      ['dinheiro', ['де́ньги', 'де́нег'], ['Eu tenho dinheiro', 'Eu não tenho dinheiro']],
      ['internet', ['интерне́т', 'интерне́т[а]'], ['Eu tenho internet', 'Eu não tenho internet']]] },
    finais: [
      ['У меня́ нет ___.', ['вре́мени', 'вре́мя'], 'Depois de нет: вре́мени.'],
      ['Я ел мно́го ___.', ['хле́ба', 'хлеб'], 'Depois de мно́го, masculino ganha а.'],
      ['У меня́ нет ___.', ['маши́ны', 'маши́на'], 'Depois de нет, а vira ы.']],
    dialogo: [['Лена', 'У тебя́ есть вре́мя?', 'Tu tem tempo?'], ['eu', 'Нет. У меня́ мно́го рабо́ты.', 'Não. Tenho muito trabalho.'], ['Лена', 'А де́ньги есть?', 'E dinheiro, tem?'], ['eu', 'Де́нег нет.', 'Dinheiro não tem.']]
  },
  sons: [['вре', 'ме', 'ни', 0, 'tempo (não tem)'], ['хле', 'ба', 0, 'pão (muito)'], ['де', 'нег', 0, 'dinheiro (não tem)'], ['ме', 'ня', 1, 'comigo'], ['мно', 'го', 0, 'muito'], ['ин', 'тер', 'нет', 2, 'internet']]
},
{
  id: 'b1r', bloco: 'b1', titulo: 'Tua história de ontem', cor: '#E9B23C', arte: 'estrela', revisao: true,
  cena: 'A mesma história do teu teste, agora do jeito certo.',
  p1: {
    fim: 'Contar um dia inteiro teu, sem ajuda',
    antes: 'Я в ресторан, ест много хлеб и паста, мама машина, иду в Гуаражуба вижу мой дом, и играт в ПС5',
    frases: [],
    historia: [
      ['Вчера́ я был в рестора́не.', 'Ontem eu tava num restaurante.'],
      ['Я ел па́сту и мно́го хле́ба.', 'Comi macarrão e muito pão.'],
      ['Пото́м я е́здил в Гуаражу́бу на маши́не.', 'Depois fui pra Guarajuba de carro.'],
      ['Ве́чером я был до́ма и игра́л в видеои́гры.', 'À noite eu tava em casa e joguei videogame.']],
    finais: [
      ['Вчера́ я был в ___.', ['рестора́не', 'рестора́н'], 'Onde? е.'],
      ['Я ел мно́го ___.', ['хле́ба', 'хлеб'], 'Depois de мно́го: а.'],
      ['Я е́здил в ___.', ['Гуаражу́бу', 'Гуаражу́бе'], 'Pra onde? у.'],
      ['Я ел ___.', ['па́сту', 'па́ста'], 'O quê? у.'],
      ['У меня́ нет ___.', ['вре́мени', 'вре́мя'], 'Depois de нет: вре́мени.'],
      ['Ма́ма ___ до́ма.', ['была́', 'был'], 'Mulher: была́.']]
  },
  sons: [['рес', 'то', 'ра', 'не', 2, 'no restaurante'], ['по', 'том', 1, 'depois'], ['ве', 'че', 'ром', 0, 'à noite'], ['во', 'ду', 0, 'água (que eu bebi)'], ['до', 'мой', 1, 'pra casa'], ['вре', 'ме', 'ни', 0, 'tempo (não tem)']]
}];

// O que tu já sabia: entra direto na revisão, só pra não enferrujar.
const JASEI = [
  f('k1', 'Меня́ зову́т Да́рио', 'miniá zavút Dário', 'Me chamo Dário'), f('k2', 'Как дела́?', 'kak dilá?', 'Tudo bem?'),
  f('k3', 'моя́ маши́на', 'maiá machína', 'meu carro', 'Carro é feminino em russo: моя́, e não мой.'), f('k4', 'Я из Брази́лии', 'ia iz brazílii', 'Sou do Brasil'),
  f('k5', 'Я говорю́ по-ру́сски', 'ia gavariú pa-rúski', 'Eu falo russo'), f('k6', 'Я не хочу́', 'ia ni hatchú', 'Não quero'),
  f('k7', 'рестора́н', 'ristarán', 'restaurante'), f('k8', 'мой дом', 'mói dom', 'minha casa'),
  f('k9', 'Где метро́?', 'gdié mitró?', 'Onde fica o metrô?'), f('k10', 'чай', 'tchái', 'chá'),
  f('k11', 'хлеб', 'hliép', 'pão'), f('k12', 'мно́го', 'mnóga', 'muito'), f('k13', 'Приве́т!', 'priviét!', 'Oi!'),
  f('k14', 'Спаси́бо', 'spassíba', 'Obrigado'), f('k15', 'Я учу́сь на инжене́ра', 'ia utchús na injiniéra', 'Estudo pra ser engenheiro', 'A frase que faltou no teu teste.'),
  f('k16', 'Я живу́ в Аме́рике', 'ia jyvú v amiérikie', 'Moro nos Estados Unidos')
];

const MAPA = [
  ['O que é?', 'рестора́н', 'маши́на', null], ['Onde?', 'в рестора́н[е]', 'в маши́н[е]', 'b1a2'],
  ['Pra onde?', 'в рестора́н', 'в маши́н[у]', 'b1a3'], ['Vejo o quê?', 'рестора́н', 'маши́н[у]', 'b1a4'],
  ['Não tem, muito', 'рестора́н[а]', 'маши́н[ы]', 'b1a5'], ['Pra quem?', 'рестора́н[у]', 'маши́н[е]', 'b3a1'], ['Com quem?', 'рестора́н[ом]', 'маши́н[ой]', 'b3a3']];

const FILMES = [
  { id: 'v1', ru: 'Ви́нни-Пух', pt: 'Parte 1 · uns 10 min', url: 'https://www.youtube.com/watch?v=5GE1DmY-qdI',
    resumo: 'O Ursinho Pooh soviético, de 1969. Ele quer mel e sobe com um balão pra enganar as abelhas.',
    pal: [f('v1a', 'мёд', 'miót', 'mel'), f('v1b', 'пчела́', 'ptchilá', 'abelha'), f('v1c', 'ша́рик', 'chárik', 'balão'), f('v1d', 'ту́чка', 'tútchka', 'nuvenzinha')],
    q: [['O que ele quer pegar?', ['Mel', 'Peixe', 'Um presente']], ['Com o que ele sobe?', ['Com um balão', 'Com uma escada', 'Com um pássaro']], ['O que ele finge ser?', ['Uma nuvem', 'Uma abelha', 'Uma árvore']]] },
  { id: 'v2', ru: 'Ви́нни-Пух', pt: 'Parte 2 · a visita', url: 'https://www.youtube.com/watch?v=5GE1DmY-qdI',
    resumo: 'Ele vai visitar o Coelho, come demais e se complica pra sair.',
    pal: [f('v2a', 'го́сти', 'gósti', 'visitas'), f('v2b', 'кро́лик', 'królik', 'coelho'), f('v2c', 'дверь', 'dviér', 'porta'), f('v2d', 'друг', 'druk', 'amigo')],
    q: [['Quem ele visita?', ['O Coelho', 'A Coruja', 'O Burro']], ['O que acontece na saída?', ['Ele fica preso', 'Ele dorme', 'Ele se perde']], ['Por quê?', ['Comeu demais', 'Perdeu a chave', 'Tava chovendo']]] },
  { id: 'v3', ru: 'Ви́нни-Пух', pt: 'Parte 3 · o aniversário', url: 'https://www.youtube.com/watch?v=5GE1DmY-qdI',
    resumo: 'É aniversário do Burro, e ele tá triste porque perdeu o rabo.',
    pal: [f('v3a', 'о́слик', 'óslik', 'burrinho'), f('v3b', 'хвост', 'hvost', 'rabo'), f('v3c', 'пода́рок', 'padárak', 'presente'), f('v3d', 'день рожде́ния', 'diên rajdiénia', 'aniversário')],
    q: [['Quem faz aniversário?', ['O Burro', 'O Coelho', 'O Pooh']], ['O que ele perdeu?', ['O rabo', 'O mel', 'A casa']], ['O que os amigos levam?', ['Presentes', 'Comida só', 'Nada']]] }
];
