// Mesmo conteúdo do palavras-russo.txt, pronto para o app. Mudou lá, copia aqui.
// O id de cada palavra sai do próprio texto em russo, então a ordem pode mudar à vontade.
const PALAVRAS = `# Conversa
приве́т | oi
здра́вствуйте | olá (formal)
до́брое у́тро | bom dia
до́брый день | boa tarde
до́брый ве́чер | boa noite (chegando)
споко́йной но́чи | boa noite (indo dormir)
пока́ | tchau
до свида́ния | até logo
спаси́бо | obrigado
пожа́луйста | por favor, de nada
извини́те | desculpa, com licença
да | sim
нет | não
мо́жет быть | talvez
коне́чно | claro
хорошо́ | bem, tá bom
пло́хо | mal
норма́льно | normal, tranquilo
пра́вда | verdade
я не зна́ю | não sei
я не понима́ю | não entendo
я понима́ю | entendo
как дела́? | tudo bem?
как тебя́ зову́т? | qual teu nome?
о́чень прия́тно | prazer
# Pessoas
я | eu
ты | tu
он | ele
она́ | ela
мы | nós
вы | vocês, senhor
они́ | eles
челове́к | pessoa
мужчи́на | homem
же́нщина | mulher
ма́льчик | menino
де́вочка | menina
де́вушка | moça, namorada
друг | amigo
подру́га | amiga
семья́ | família
ма́ма | mãe
па́па | pai
брат | irmão
сестра́ | irmã
сын | filho
дочь | filha
ба́бушка | avó
де́душка | avô
муж | marido
жена́ | esposa
ребёнок | criança
студе́нт | estudante (homem)
учи́тель | professor
врач | médico
инжене́р | engenheiro
# Meu e teu
мой | meu
моя́ | minha
твой | teu
твоя́ | tua
наш | nosso
его́ | dele
её | dela
э́то | isto, este é
# Perguntas
кто? | quem?
что? | o quê?
где? | onde?
куда́? | pra onde?
отку́да? | de onde?
когда́? | quando?
почему́? | por quê?
как? | como?
ско́лько? | quanto?
како́й? | qual? (masculino)
чей? | de quem?
# Casa e coisas
дом | casa
кварти́ра | apartamento
ко́мната | quarto, cômodo
ку́хня | cozinha
дверь | porta
окно́ | janela
стол | mesa
стул | cadeira
крова́ть | cama
ла́мпа | lâmpada
телефо́н | telefone
компью́тер | computador
телеви́зор | televisão
кни́га | livro
ру́чка | caneta
су́мка | bolsa
ключ | chave
де́ньги | dinheiro
часы́ | relógio
оде́жда | roupa
руба́шка | camisa
ша́пка | gorro
# Comida
еда́ | comida
вода́ | água
хлеб | pão
молоко́ | leite
сыр | queijo
мя́со | carne
ры́ба | peixe
ку́рица | frango
рис | arroz
суп | sopa
сала́т | salada
карто́шка | batata
о́вощи | legumes
фру́кты | frutas
я́блоко | maçã
апельси́н | laranja
соль | sal
са́хар | açúcar
шокола́д | chocolate
моро́женое | sorvete
торт | bolo
чай | chá
ко́фе | café
сок | suco
пи́во | cerveja
вино́ | vinho
во́дка | vodka
за́втрак | café da manhã
обе́д | almoço
у́жин | jantar
вку́сно | gostoso
# Cidade e transporte
го́род | cidade
у́лица | rua
магази́н | loja, mercado
рестора́н | restaurante
кафе́ | lanchonete, café
апте́ка | farmácia
больни́ца | hospital
шко́ла | escola
университе́т | universidade
рабо́та | trabalho
парк | parque
музе́й | museu
теа́тр | teatro
кино́ | cinema
гости́ница | hotel
банк | banco
вокза́л | estação de trem
аэропо́рт | aeroporto
метро́ | metrô
маши́на | carro
авто́бус | ônibus
по́езд | trem
самолёт | avião
такси́ | táxi
биле́т | passagem, ingresso
стадио́н | estádio
спортза́л | academia
пляж | praia
мо́ре | mar
река́ | rio
спра́ва | à direita
сле́ва | à esquerda
пря́мо | reto
здесь | aqui
там | lá
далеко́ | longe
бли́зко | perto
# Países
страна́ | país
Брази́лия | Brasil
Росси́я | Rússia
Аме́рика | Estados Unidos
Москва́ | Moscou
брази́лец | brasileiro
ру́сский | russo
англи́йский | inglês
# Tempo
сего́дня | hoje
вчера́ | ontem
за́втра | amanhã
сейча́с | agora
пото́м | depois
ра́но | cedo
по́здно | tarde
всегда́ | sempre
никогда́ | nunca
иногда́ | às vezes
ча́сто | com frequência
у́тро | manhã
день | dia
ве́чер | fim do dia
ночь | noite, madrugada
неде́ля | semana
ме́сяц | mês
год | ano
час | hora
мину́та | minuto
вре́мя | tempo
понеде́льник | segunda-feira
вто́рник | terça-feira
среда́ | quarta-feira
четве́рг | quinta-feira
пя́тница | sexta-feira
суббо́та | sábado
воскресе́нье | domingo
# Números
оди́н | um
два | dois
три | três
четы́ре | quatro
пять | cinco
шесть | seis
семь | sete
во́семь | oito
де́вять | nove
де́сять | dez
два́дцать | vinte
сто | cem
ты́сяча | mil
# Verbos
быть | ser, estar
жить | morar, viver
рабо́тать | trabalhar
учи́ться | estudar (numa escola)
изуча́ть | estudar (uma matéria)
говори́ть | falar
понима́ть | entender
знать | saber
ду́мать | pensar
хоте́ть | querer
мочь | poder
люби́ть | amar, gostar
нра́виться | agradar
де́лать | fazer
чита́ть | ler
писа́ть | escrever
смотре́ть | assistir, olhar
ви́деть | ver
слу́шать | ouvir
есть | comer
пить | beber
спать | dormir
идти́ | ir a pé
е́хать | ir de carro
игра́ть | jogar, tocar
покупа́ть | comprar
дава́ть | dar
спра́шивать | perguntar
отвеча́ть | responder
помога́ть | ajudar
ждать | esperar
открыва́ть | abrir
гото́вить | cozinhar, preparar
гуля́ть | passear
отдыха́ть | descansar
# Como é
большо́й | grande
ма́ленький | pequeno
но́вый | novo
ста́рый | velho
хоро́ший | bom
плохо́й | ruim
краси́вый | bonito
интере́сный | interessante
тру́дный | difícil
лёгкий | fácil, leve
дорого́й | caro, querido
дешёвый | barato
молодо́й | jovem
си́льный | forte
бы́стрый | rápido
ме́дленный | lento
горя́чий | quente
холо́дный | frio
кра́сный | vermelho
бе́лый | branco
чёрный | preto
си́ний | azul
зелёный | verde
жёлтый | amarelo
# Palavrinhas
и | e
и́ли | ou
но | mas
а | e, já
то́же | também
о́чень | muito (bonito, bom)
мно́го | muito (quantidade)
ма́ло | pouco
то́лько | só
ещё | ainda, mais
уже́ | já
с | com
без | sem
в | em, dentro
на | em, em cima
из | de (origem)
у меня́ есть | eu tenho
у меня́ нет | eu não tenho
мо́жно | pode
нельзя́ | não pode
на́до | precisa
# Gostos
му́зыка | música
фильм | filme
футбо́л | futebol
спорт | esporte
кома́нда | time
игра́ | jogo
мяч | bola
гита́ра | violão
пе́сня | música (canção)
поли́тика | política
президе́нт | presidente
соба́ка | cachorro
ко́шка | gato
медве́дь | urso
пого́да | tempo (clima)
со́лнце | sol
дождь | chuva
снег | neve
хо́лодно | tá frio
жа́рко | tá calor
# Frases prontas
меня́ зову́т Да́рио | me chamo Dário
я из Брази́лии | sou do Brasil
я живу́ в Аме́рике | moro nos Estados Unidos
я учу́сь на инжене́ра | estudo pra ser engenheiro
я говорю́ по-ру́сски | eu falo russo
я немно́го говорю́ по-ру́сски | falo um pouco de russo
я люблю́ футбо́л | eu amo futebol
я не хочу́ | não quero
я хочу́ есть | tô com fome
я хочу́ пить | tô com sede
ско́лько э́то сто́ит? | quanto custa isso?
где туале́т? | onde é o banheiro?
кото́рый час? | que horas são?
говори́те ме́дленно, пожа́луйста | fala devagar, por favor`;
