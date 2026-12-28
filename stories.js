/* Our Little Island: the villagers' stories (Dec 28 2026). Words only: game.js (search "village stories") plays them.
   Every line sits here once in English and once in Italian, so a new line needs nothing in i18n-it.js.
   Loaded after i18n-it.js and before i18n.js, because the Italian is handed to the translator at the bottom.
   Never write names of players in here, and in Italian avoid words that need to know if a player is a man or a woman.

   SCENES  { id, v: who tells it, h: hearts needed (the better friend of you two), t: [title], f: what the villager then remembers in chats, L: lines }
           chapters of a longer story also have arc, n (from 1), w (days after the chapter before), and may have at: [x, y] in the village and with: [who else is there]
   LINES   [who, English, Italiano, { em: 'happy', to: 'june', if: ['tj1', 0], out: 1, fx: 'petals' }]   who '' = told, not said
           { q: [[English, Italiano], ...], a: [[lines], [lines]] } = you answer. The first answer on the island is kept, and "if" can look back at it.
   TALKS   { a, b, arc, min, max, L } = what two villagers say when they meet, while that story is between those chapters
   SAY     [who, arc, min, max, English, Italiano] = something a villager may say when you come up to them */
(function (G) {
  'use strict';
  const ARCS = {
    tj: { t: ['Theo and June', 'Theo e June'], who: ['theo', 'june'] },
    ra: { t: ['Rowan and Agnes', 'Rowan e Agnes'], who: ['rowan', 'agnes'] },
    bs: { t: ['Bram and Silas', 'Bram e Silas'], who: ['bram', 'silas'] },
    na: { t: ['Ned and Ada', 'Ned e Ada'], who: ['ned', 'ada'] },
    hs: { t: ['The quiet at the Lark', 'Silenzio al Lark'], who: ['hal', 'mabel', 'winnie'] },
  };
  const SCENES = [
    // ------------------------------------------------ Theo and June: a slow one
    { id: 'tj1', arc: 'tj', n: 1, v: 'theo', h: 1, t: ['The lavender loaf', 'Il pane alla lavanda'], f: 'You told the couple, in confidence, that you bake a lavender loaf every Wednesday only because June buys it. You are very fond of June and have not told her.', L: [
      ['theo', 'Can I ask you two something? Not about bread. Well. A bit about bread.', 'Posso chiedervi una cosa? Non sul pane. Be\', un po\' sul pane.'],
      ['theo', 'Every Wednesday I bake a lavender loaf. It never sells. It tastes like a drawer.', 'Ogni mercoledì faccio un pane alla lavanda. Non si vende mai. Sa di cassetto.', { em: 'hmm' }],
      ['theo', 'June buys it. Every week. She says it is lovely, and then she stays and talks for ten minutes.', 'June lo compra. Ogni settimana. Dice che è buonissimo, e poi resta a parlare dieci minuti.', { em: 'happy' }],
      ['theo', 'So I keep baking it. For the ten minutes.', 'Così continuo a farlo. Per quei dieci minuti.'],
      { q: [['You should tell her', 'Dovresti dirglielo'], ['Maybe improve the loaf first', 'Magari prima migliora il pane']], a: [
        [['theo', 'Tell her. Right. Out loud. With my actual mouth. I might need a run-up.', 'Dirglielo. Giusto. Ad alta voce. Con la mia bocca. Mi serve la rincorsa.', { em: 'wow' }]],
        [['theo', 'Honey. It wants honey. You are right, a man should not say big things over a bad loaf.', 'Miele. Ci vuole il miele. Avete ragione, non si dicono cose importanti davanti a un pane cattivo.', { em: 'laugh' }]]] },
      ['theo', 'Not a word to Hal. If Hal knows, the ducks know.', 'Non una parola a Hal. Se lo sa Hal, lo sanno anche le anatre.'] ] },
    { id: 'tj2', arc: 'tj', n: 2, w: 2, v: 'june', h: 1, t: ['Something in the paper bag', 'Qualcosa nel sacchetto'], f: 'You told the couple that somebody draws a tiny flower on your bread bag every Wednesday. You have kept all of them. You think it may be Theo, and you hope so.', L: [
      ['june', 'Look at this. It is a bread bag. I know. Look at the corner.', 'Guardate qui. È un sacchetto del pane. Lo so. Guardate l\'angolo.'],
      ['', 'In the corner, in pencil, is a very small and very careful violet.', 'Nell\'angolo, a matita, c\'è una violetta piccolissima, disegnata con molta cura.'],
      ['june', 'There is one every Wednesday. Last week it was a daisy. The week before, I think, a cabbage. He was trying for a rose.', 'Ce n\'è uno ogni mercoledì. La settimana scorsa una margherita. Quella prima, credo, un cavolo. Voleva essere una rosa.', { em: 'laugh' }],
      ['june', 'I have kept them all. They are pressed in the big flower book, between the ferns.', 'Li ho tenuti tutti. Sono nel librone dei fiori, in mezzo alle felci.'],
      ['june', 'Do you know what a violet means? It means "I am thinking of you, but I shan\'t make a fuss."', 'Sapete cosa significa una violetta? "Ti penso, ma senza fare storie."', { em: 'heart' }],
      { q: [['Leave him a flower back', 'Lasciagli un fiore anche tu'], ['Do you even like that loaf?', 'Ma quel pane ti piace?']], a: [
        [['june', 'On the counter, when he is not looking. Oh, that is good. That is very good.', 'Sul bancone, quando non guarda. Oh, che bella idea. Bellissima.', { em: 'happy' }]],
        [['june', 'It is dreadful. I feed it to the ducks. Please never tell him.', 'È terribile. Lo do alle anatre. Vi prego, non diteglielo mai.', { em: 'laugh' }]]] } ] },
    { id: 'tj3', arc: 'tj', n: 3, w: 2, v: 'june', h: 2, t: ['Only a neighbour', 'Solo una vicina'], f: 'You overheard Theo tell Hal that you were "only a neighbour". It hurt. You have stopped buying the lavender loaf and you are avoiding him.', L: [
      ['june', 'I am quite all right. I have something in my eye. Pollen. Both eyes.', 'Sto benissimo. Ho qualcosa nell\'occhio. Polline. In tutti e due.'],
      ['june', 'I went by the inn last night. The window was open. Hal asked Theo if there was anything between us.', 'Ieri sera sono passata dalla locanda. La finestra era aperta. Hal ha chiesto a Theo se tra noi c\'era qualcosa.'],
      ['june', 'And Theo said, "June? No. June is only a neighbour."', 'E Theo ha detto: "June? No. June è solo una vicina."', { em: 'hmm' }],
      ['june', 'So that is that. I have forty bread bags and I am only a neighbour.', 'Quindi è così. Ho quaranta sacchetti del pane e sono solo una vicina.'],
      { q: [['Ask him what he meant', 'Chiedigli cosa intendeva'], ['He was hiding it from Hal', 'Lo stava nascondendo a Hal']], a: [
        [['june', 'I couldn\'t. What if he meant it?', 'Non ce la faccio. E se lo pensava davvero?']],
        [['june', 'Do you think so? He did say it rather loudly. Nobody says the truth that loudly.', 'Dite? In effetti l\'ha detto un po\' troppo forte. Nessuno dice la verità così forte.', { em: 'wow' }]]] },
      ['june', 'I think I will just do my buckets for a while. Flowers don\'t say things to Hal.', 'Credo che per un po\' penserò ai miei secchi. I fiori non raccontano niente a Hal.'] ] },
    { id: 'tj4', arc: 'tj', n: 4, w: 2, v: 'theo', h: 2, at: [24, 44], with: ['june'], t: ['Forty paper bags', 'Quaranta sacchetti'], f: 'By the pond you finally told June how you feel, with the couple there for courage. She feels the same. You are walking out together now.', L: [
      ['theo', 'She has not been in for a week. I have baked four lavender loaves. The ducks won\'t come near me.', 'Non viene da una settimana. Ho fatto quattro pani alla lavanda. Le anatre mi evitano.', { em: 'hmm' }],
      ['theo', 'I panicked, that is all. Hal asked in front of everybody and I said the first stupid thing in my head.', 'Mi sono spaventato, tutto qui. Hal me l\'ha chiesto davanti a tutti e ho detto la prima stupidaggine.'],
      ['june', 'Is that true?', 'È vero?', { to: 'theo', in: 1 }],
      ['theo', 'June! How long have you been standing there?', 'June! Da quanto sei lì?', { to: 'june', em: 'wow' }],
      ['june', 'Since "ducks".', 'Da "anatre".', { to: 'theo' }],
      ['theo', 'Then here it is. You are not only a neighbour. You are the best ten minutes of my week. I would like more minutes.', 'Allora ecco. Non sei solo una vicina. Sei i dieci minuti più belli della mia settimana. Ne vorrei di più.', { to: 'june' }],
      ['june', 'The loaf is terrible, Theo.', 'Quel pane è terribile, Theo.', { to: 'theo', em: 'laugh' }],
      ['theo', 'I know. I know it is.', 'Lo so. Lo so benissimo.', { to: 'june', em: 'laugh' }],
      ['june', 'I kept every single bag. Even the cabbage.', 'Ho tenuto tutti i sacchetti. Anche il cavolo.', { to: 'theo', em: 'heart', fx: 'hearts' }],
      ['theo', 'That was a rose!', 'Era una rosa!', { to: 'june', em: 'heart' }],
      ['', 'They walk off round the pond, arguing happily about roses.', 'Se ne vanno intorno al laghetto, discutendo felici di rose.', { away: 1 }] ] },
    { id: 'tj5', arc: 'tj', n: 5, w: 4, v: 'june', h: 3, at: [46, 31], with: ['theo'], t: ['Careful with your teeth', 'Attenzione ai denti'], f: 'Theo asked you to marry him by baking a ring into a bun. You nearly swallowed it. You said yes. The wedding will be on the square, under the rose arch.', L: [
      ['june', 'You have to hear this. Theo, you tell it. No, I will tell it, you make yourself sound clever.', 'Dovete sentire questa. Theo, raccontala tu. No, la racconto io, tu fai la figura del furbo.', { to: 'theo', em: 'laugh' }],
      ['theo', 'It was a very good plan.', 'Era un ottimo piano.', { to: 'june' }],
      ['june', 'He baked a ring. Into a bun. He gave me the bun and then a customer came in, and he went to serve her.', 'Ha messo un anello. In una focaccina. Me l\'ha data, poi è entrata una cliente e lui è andato a servirla.'],
      ['theo', 'She wanted two cobs and a tin loaf. It takes a minute.', 'Voleva due pagnotte e un pane in cassetta. Ci vuole un minuto.', { em: 'hmm' }],
      ['june', 'I eat quickly.', 'Io mangio in fretta.'],
      ['theo', 'I have never vaulted a counter before.', 'Non avevo mai saltato un bancone.', { em: 'wow' }],
      ['june', 'So he is on the floor in a cloud of flour, shouting "Don\'t chew!", and that is how I was proposed to.', 'E così lui era per terra in una nuvola di farina, che gridava "Non masticare!". Ecco la mia proposta di matrimonio.', { to: 'theo', em: 'laugh' }],
      { q: [['And you said?', 'E tu cos\'hai detto?'], ['Congratulations, both of you!', 'Congratulazioni a tutti e due!']], a: [
        [['june', 'I said yes. Then I said ow. Then I said yes again.', 'Ho detto sì. Poi ho detto ahi. Poi ho detto di nuovo sì.', { em: 'heart', fx: 'hearts' }]],
        [['theo', 'Thank you. You told me to say it, or to fix the loaf. I did neither, and then both.', 'Grazie. Mi avevate detto di dirglielo, o di migliorare il pane. Non ho fatto nessuna delle due, e poi tutte e due.', { em: 'happy', fx: 'hearts' }]]] },
      ['june', 'It will be on the square, under a rose arch. Say you will both come.', 'Sarà in piazza, sotto un arco di rose. Dite che verrete.'] ] },
    { id: 'tj6', arc: 'tj', n: 6, w: 3, v: 'theo', h: 3, at: [63, 29], big: 1, with: ['june', 'winnie', 'mabel', 'hal', 'bram', 'rowan', 'agnes', 'ned', 'ada', 'silas'], t: ['Under the rose arch', 'Sotto l\'arco di rose'], f: 'You and June got married on the square under the rose arch, with the whole village and the couple there. June has moved into Theo\'s cottage.', all: 'Theo and June got married on the square under the rose arch. June now lives in Theo\'s cottage, and still runs the florist.', L: [
      ['winnie', 'If everybody could stop crying for one moment, I should like to begin. That includes me.', 'Se tutti potessero smettere di piangere un attimo, vorrei cominciare. Compresa me.'],
      ['winnie', 'We are here because of a very bad loaf of bread.', 'Siamo qui per merito di un pane molto cattivo.', { em: 'happy' }],
      ['hal', 'Hear, hear!', 'Ben detto!', { em: 'laugh' }],
      ['theo', 'June. I get up at four, I am always covered in flour, and I cannot draw a rose. I will love you every day anyway.', 'June. Mi alzo alle quattro, sono sempre pieno di farina e non so disegnare una rosa. Ti amerò ogni giorno lo stesso.', { to: 'june' }],
      ['june', 'Theo. I leave petals in the bath and water in every cup in the house. I will love you back, and I will eat the loaf.', 'Theo. Lascio petali nella vasca e acqua in tutte le tazze di casa. Ti amerò anch\'io, e mangerò quel pane.', { to: 'theo' }],
      ['winnie', 'Then you are married, and I am going to need that handkerchief back, Mabel.', 'Allora siete sposati, e mi servirà di nuovo quel fazzoletto, Mabel.', { em: 'heart', fx: 'petals' }],
      ['mabel', 'Best thing this square has seen in forty years.', 'La cosa più bella che questa piazza abbia visto in quarant\'anni.', { em: 'happy' }],
      ['bram', 'Something in my eye. Sea spray.', 'Ho qualcosa nell\'occhio. Spruzzi di mare.', { em: 'hmm' }],
      ['june', 'You two were there for all of it. Thank you for not telling Hal.', 'Voi due c\'eravate sempre. Grazie per non averlo detto a Hal.', { em: 'heart' }],
      ['hal', 'Telling Hal what?', 'Detto cosa a Hal?', { em: 'wow' }],
      ['', 'The band plays, the ducks get cake, and somebody has baked a lavender loaf. It is actually quite good.', 'La banda suona, le anatre hanno la torta, e qualcuno ha fatto un pane alla lavanda. È perfino buono.', { fx: 'party' }] ] },

    // ------------------------------------------------ Rowan and Agnes: a falling out
    { id: 'ra1', arc: 'ra', n: 1, v: 'agnes', h: 1, at: [46, 29], with: ['rowan'], t: ['One bench, two experts', 'Una panchina, due esperti'], f: 'Mabel asked you and Rowan to make a new bench for the square together: iron from you, oak from him. You are already arguing about it.', L: [
      ['agnes', 'Settle something. Mabel wants a new bench for the square. Iron arms, oak seat.', 'Decidete voi. Mabel vuole una panchina nuova per la piazza. Braccioli di ferro, seduta di quercia.'],
      ['rowan', 'Oak seat, with iron arms.', 'Seduta di quercia, con braccioli di ferro.', { to: 'agnes' }],
      ['agnes', 'That is what I said.', 'È quello che ho detto.', { to: 'rowan', em: 'hmm' }],
      ['rowan', 'You said it as if the arms were the important bit.', 'L\'hai detto come se la parte importante fossero i braccioli.', { to: 'agnes' }],
      { q: [['The seat matters most', 'Conta di più la seduta'], ['The arms matter most', 'Contano di più i braccioli']], a: [
        [['rowan', 'Thank you. You sit on it. That is the whole idea of a bench.', 'Grazie. Ci si siede sopra. È tutta lì l\'idea della panchina.', { em: 'happy' }], ['agnes', 'You sit on a log, too. Nobody asks for a log.', 'Ci si siede anche su un tronco. Nessuno chiede un tronco.', { to: 'rowan' }]],
        [['agnes', 'Ha! Without me it is a plank.', 'Ah! Senza di me è un\'asse.', { em: 'laugh' }], ['rowan', 'A very well made plank.', 'Un\'asse fatta molto bene.', { to: 'agnes' }]]] },
      ['agnes', 'Two weeks. I will have my half done in one.', 'Due settimane. Io la mia metà la finisco in una.', { to: 'rowan' }],
      ['rowan', 'Then you can spend the other one measuring it properly.', 'Allora usa l\'altra per misurarla come si deve.', { to: 'agnes', em: 'laugh' }] ] },
    { id: 'ra2', arc: 'ra', n: 2, w: 2, v: 'rowan', h: 1, t: ['Four fingers out', 'Quattro dita di troppo'], f: 'The bench does not fit together: the iron arms are four fingers too wide. You and Agnes shouted at each other on the square and are not speaking. You miss her hammering more than you expected.', L: [
      ['rowan', 'You will have heard. The whole village heard.', 'L\'avrete saputo. L\'ha sentito tutto il villaggio.'],
      ['rowan', 'The arms don\'t fit. Four fingers too wide. She says I gave her the wrong measure. I say she can\'t read a ruler.', 'I braccioli non entrano. Quattro dita di troppo. Lei dice che le ho dato la misura sbagliata. Io dico che non sa leggere un righello.', { em: 'hmm' }],
      ['rowan', 'And then I said that at least wood has feelings.', 'E poi ho detto che almeno il legno ha dei sentimenti.'],
      ['', 'He turns the pencil over and over in his fingers.', 'Si rigira la matita tra le dita.'],
      ['rowan', 'I didn\'t mean it. But she has shut the forge door, and she has never shut it before. Not even in the snow.', 'Non lo pensavo. Ma ha chiuso la porta della fucina, e non l\'aveva mai chiusa. Neanche con la neve.'],
      ['rowan', 'It is very quiet with nobody hammering. I thought I would like it.', 'C\'è molto silenzio senza nessuno che martella. Credevo che mi sarebbe piaciuto.'] ] },
    { id: 'ra3', arc: 'ra', n: 3, w: 2, v: 'rowan', h: 2, t: ['Measure twice', 'Misurare due volte'], f: 'You found out the mistake was yours: you measured the bench with your father\'s old ruler, which is worn short at one end. You are working up the courage to tell Agnes.', L: [
      ['rowan', 'It was me.', 'Sono stato io.'],
      ['rowan', 'I used my father\'s ruler. I always do. It is a hundred years old, and the first bit has worn clean away. Everything I measure with it comes out four fingers wrong.', 'Ho usato il righello di mio padre. Lo uso sempre. Ha cent\'anni, e il primo pezzo si è consumato. Tutto quello che misuro viene sbagliato di quattro dita.'],
      ['rowan', 'My door frames. My shelves. My own bed. I have been ducking and shuffling round my own house for years, and I thought it was me.', 'Gli stipiti. Gli scaffali. Il mio letto. Giro per casa mia a testa bassa da anni, e credevo di essere io.', { em: 'wow' }],
      ['rowan', 'She was right. She was exactly right, to the hair. She always is.', 'Aveva ragione lei. Precisa al capello. Come sempre.'],
      { q: [['Go and knock on the forge', 'Vai a bussare alla fucina'], ['Send her the ruler', 'Mandale il righello']], a: [
        [['rowan', 'Knock. Yes. And if she throws a horseshoe, I will at least know she is in.', 'Bussare. Sì. E se mi tira un ferro di cavallo, almeno saprò che è in casa.', { em: 'laugh' }]],
        [['rowan', 'With no note. She will hold it up to hers, and she will know. She will probably laugh at me. I hope she does.', 'Senza biglietto. Lo metterà accanto al suo e capirà. Probabilmente riderà di me. Lo spero.', { em: 'happy' }]]] } ] },
    { id: 'ra4', arc: 'ra', n: 4, w: 2, v: 'agnes', h: 2, at: [45, 29], with: ['rowan'], t: ['Whose bit is whose', 'Di chi è cosa'], f: 'You and Rowan have made up. The bench stands on the square, with his worn-out ruler set into the back. You are better friends than before, though you will not admit it.', all: 'Rowan and Agnes made up after their quarrel, and the bench they built together now stands on the square.', L: [
      ['agnes', 'He came round.', 'È venuto da me.', { if: ['ra3', 0] }],
      ['agnes', 'A ruler turned up on my step. No note.', 'Ho trovato un righello sulla soglia. Senza biglietto.', { if: ['ra3', 1] }],
      ['rowan', 'I said I was sorry.', 'Ho chiesto scusa.', { to: 'agnes' }],
      ['agnes', 'You said the ruler was sorry.', 'Hai detto che il righello chiedeva scusa.', { to: 'rowan', em: 'laugh' }],
      ['rowan', 'And then I said I was. And that I had missed the noise.', 'E poi l\'ho detto anch\'io. E che mi era mancato il rumore.', { to: 'agnes' }],
      ['agnes', 'Well. I missed the whistling. If you tell anybody, I will deny it with a hammer.', 'Be\'. A me è mancato il fischiettio. Se lo dite in giro, negherò con il martello.', { em: 'hmm' }],
      ['agnes', 'Anyway. There it is. Go on, sit on it.', 'Comunque. Eccola. Dai, sedetevi.', { fx: 'hammer' }],
      ['', 'The bench is oak and iron, and it fits to the hair. An old worn ruler is set into the back of it.', 'La panchina è di quercia e ferro, e combacia al capello. Nello schienale c\'è un vecchio righello consumato.'],
      ['rowan', 'So nobody ever uses it again.', 'Così nessuno lo userà più.', { em: 'laugh' }],
      ['agnes', 'So nobody forgets who was right.', 'Così nessuno dimenticherà chi aveva ragione.', { to: 'rowan', em: 'happy', fx: 'hearts' }] ] },

    // ------------------------------------------------ Bram and Silas: forty years and a pasty
    { id: 'bs1', arc: 'bs', n: 1, v: 'silas', h: 1, t: ['The pasty', 'Il pasticcio'], f: 'You told the couple about the rowing race forty years ago, when Bram never turned up and you waited on the quay until dark with two pasties. You still do not know why.', L: [
      ['silas', 'You will have heard Bram owes me a pasty. Everybody laughs. I laugh too.', 'Avrete sentito che Bram mi deve un pasticcio. Ridono tutti. Rido anch\'io.'],
      ['silas', 'We were twenty. We were going to race, him and me, from the quay round the point and back. Loser buys.', 'Avevamo vent\'anni. Dovevamo fare una gara, io e lui, dal molo fino alla punta e ritorno. Chi perde paga.'],
      ['silas', 'We had talked about it all winter. I painted my boat. I bought two pasties, in case I lost.', 'Ne avevamo parlato tutto l\'inverno. Avevo dipinto la barca. Avevo comprato due pasticci, nel caso avessi perso.'],
      ['silas', 'He never came. I sat on that quay until the lamps were lit.', 'Non è mai arrivato. Sono rimasto su quel molo finché non hanno acceso i lampioni.', { em: 'hmm' }],
      { q: [['Did you ever ask him why?', 'Gli hai mai chiesto perché?'], ['What happened to the pasties?', 'E i pasticci?']], a: [
        [['silas', 'He said his boat had a leak. I looked at the boat. It hadn\'t.', 'Ha detto che la barca perdeva. L\'ho guardata, la barca. Non perdeva.']],
        [['silas', 'I ate mine. The gulls had his. I remember thinking that was fair, and then thinking it wasn\'t.', 'Il mio l\'ho mangiato. Il suo l\'hanno preso i gabbiani. Ricordo di aver pensato che era giusto, e poi che non lo era.']]] },
      ['silas', 'It is only a pasty. You would think forty years would be enough to forget a pasty.', 'È solo un pasticcio. Quarant\'anni dovrebbero bastare per dimenticare un pasticcio.'] ] },
    { id: 'bs2', arc: 'bs', n: 2, w: 2, v: 'bram', h: 2, t: ['The boat never leaked', 'La barca non perdeva'], f: 'You told the couple the truth about the race: that was the morning you asked Edie to marry you, and you forgot everything else in the world. You were too ashamed to tell Silas, and it got harder every year.', L: [
      ['bram', 'Silas has been telling you about the race, has he.', 'Silas vi ha raccontato della gara, eh.'],
      ['bram', 'The boat never leaked.', 'La barca non perdeva.'],
      ['bram', 'I set off that morning to meet him. Passed Edie on the lane, hanging out sheets. And I thought, if I don\'t ask her now I never will.', 'Quella mattina ero partito per raggiungerlo. Ho incontrato Edie sul sentiero, che stendeva le lenzuola. E ho pensato: se non glielo chiedo ora, non lo faccio più.'],
      ['bram', 'So I asked her. And she said yes. And I forgot there was such a thing as a boat.', 'Allora gliel\'ho chiesto. E ha detto sì. E ho dimenticato che esistessero le barche.', { em: 'heart' }],
      ['bram', 'I remembered him at midnight. My oldest friend. I was the happiest man in the bay, and I felt like a dog.', 'Mi sono ricordato di lui a mezzanotte. Il mio amico più vecchio. Ero l\'uomo più felice della baia e mi sentivo un cane.', { em: 'hmm' }],
      ['bram', 'So I said "leak". And then it was a week, and then it was a year. A lie sets like tar.', 'Così ho detto "perdeva". E poi è passata una settimana, e poi un anno. Una bugia si indurisce come il catrame.'],
      { q: [['Tell him. It\'s a lovely reason', 'Diglielo. È un motivo bellissimo'], ['He would want to know', 'Lui vorrebbe saperlo']], a: [
        [['bram', 'It is, isn\'t it. Best reason anybody ever had. Never thought of it that way round.', 'Lo è, vero? Il motivo più bello del mondo. Non l\'avevo mai vista così.']],
        [['bram', 'Aye. He would. He writes down every boat in that logbook. He\'ll have a blank page for me.', 'Già. Vorrebbe. Scrive ogni barca su quel registro. Per me avrà una pagina vuota.']]] } ] },
    { id: 'bs3', arc: 'bs', n: 3, w: 2, v: 'silas', h: 2, t: ['Forty years of leaks', 'Quarant\'anni di bugie'], f: 'Bram told you why he missed the race. You are not cross about the race. You are hurt that he did not trust you with his happiest day, and you are keeping to your lighthouse for a bit.', L: [
      ['silas', 'He told me.', 'Me l\'ha detto.'],
      ['silas', 'I am not angry about the race. You must not think that. It was a good reason. It was the best one.', 'Non è per la gara. Non dovete pensarlo. Era un buon motivo. Il migliore.'],
      ['silas', 'But I stood up at that wedding. I held the ring. And I never knew that I had been there at the start of it, sitting on a quay with two pasties.', 'Ma a quel matrimonio c\'ero. Ho tenuto l\'anello. E non ho mai saputo di esserci stato fin dall\'inizio, seduto su un molo con due pasticci.', { em: 'hmm' }],
      ['silas', 'He could have told me. I would have been so glad for him. I have been robbed of forty years of teasing him about it.', 'Poteva dirmelo. Sarei stato così felice per lui. Mi ha tolto quarant\'anni di prese in giro.'],
      { q: [['There is still time to tease him', 'Sei ancora in tempo per prenderlo in giro'], ['Take all the time you need', 'Prenditi il tempo che ti serve']], a: [
        [['silas', 'Ha. There is, isn\'t there. I could start on Sunday and not repeat myself until spring.', 'Ah. È vero. Potrei cominciare domenica e non ripetermi fino a primavera.', { em: 'laugh' }]],
        [['silas', 'Thank you. I shall polish the lamp for a few days. It is very hard to stay cross with a clean lamp.', 'Grazie. Luciderò la lampada per qualche giorno. È difficile restare arrabbiati davanti a una lampada pulita.']]] } ] },
    { id: 'bs4', arc: 'bs', n: 4, w: 2, v: 'bram', h: 3, at: [79, 42], with: ['silas'], t: ['Round the point', 'Fino alla punta'], f: 'You bought Silas his pasty at last and rowed the race forty years late. Nobody won. You both got tired and drifted home laughing.', all: 'Bram finally bought Silas the pasty he owed him, and the two old friends rowed their race forty years late.', L: [
      ['bram', 'One pasty. Beef and onion. Forty years late.', 'Un pasticcio. Manzo e cipolla. Con quarant\'anni di ritardo.', { to: 'silas' }],
      ['silas', 'It will be cold.', 'Sarà freddo.', { to: 'bram' }],
      ['bram', 'It\'s from this morning, you daft lighthouse.', 'È di stamattina, faro che non sei altro.', { to: 'silas', em: 'laugh' }],
      ['', 'Silas breaks it carefully in two and gives Bram the bigger half.', 'Silas lo spezza con cura e dà a Bram la metà più grande.'],
      ['silas', 'We rowed it, you know. At dawn. Round the point.', 'L\'abbiamo fatta, sapete. All\'alba. Fino alla punta.', { em: 'happy' }],
      ['bram', 'Got halfway. Had to stop. His back.', 'Siamo arrivati a metà. Ci siamo dovuti fermare. La sua schiena.'],
      ['silas', 'His knees.', 'Le sue ginocchia.', { to: 'bram', em: 'laugh' }],
      ['bram', 'So we drifted. He told me everything I had coming. Took two hours. Edie would have been in stitches.', 'Così ci siamo lasciati portare. Mi ha detto tutto quello che mi meritavo. Due ore. Edie si sarebbe piegata in due dal ridere.'],
      ['silas', 'I have put it in the logbook. "Two boats, no winner, fair weather."', 'L\'ho scritto nel registro. "Due barche, nessun vincitore, tempo buono."', { fx: 'hearts' }],
      ['bram', 'Same time next year?', 'Stessa ora l\'anno prossimo?', { to: 'silas' }],
      ['silas', 'I shall bring the pasties.', 'I pasticci li porto io.', { to: 'bram', em: 'happy' }] ] },

    // ------------------------------------------------ Ned and Ada: what goes on in the barn
    { id: 'na1', arc: 'na', n: 1, v: 'ada', h: 1, t: ['Up to something', 'Trama qualcosa'], f: 'You told the couple that Ned disappears into the barn every evening and comes out red in the face. You think he has forgotten that it is nearly twenty-one years since your wedding, and you are a bit sad about it.', L: [
      ['ada', 'Is your farm quiet of an evening? Mine isn\'t. My husband is up to something in the barn.', 'La vostra fattoria è tranquilla la sera? La mia no. Mio marito trama qualcosa nel fienile.'],
      ['ada', 'In he goes after supper. Bump, bump, bump. An hour later out he comes, red as a radish, and says he was "seeing to the hens".', 'Ci va dopo cena. Tum, tum, tum. Un\'ora dopo esce, rosso come un ravanello, e dice che "guardava le galline".', { em: 'hmm' }],
      ['ada', 'Nobody sees to a hen for an hour.', 'Nessuno guarda una gallina per un\'ora.', { em: 'laugh' }],
      ['ada', 'It is nearly our day, you know. Twenty-one years. I don\'t think he has remembered. He never says, and I never say that he never says.', 'Tra poco è il nostro giorno, sapete. Ventun anni. Non credo che se lo ricordi. Lui non dice niente, e io non dico che non dice niente.'],
      { q: [['We could ask him', 'Potremmo chiederglielo'], ['Say it to him, Ada', 'Diglielo tu, Ada']], a: [
        [['ada', 'Would you? He talks to you. He likes how you stand your carrots.', 'Davvero? Con voi parla. Gli piacciono le vostre file di carote.', { em: 'happy' }]],
        [['ada', 'I know. I tell everybody else to. It is different when it is your own kitchen.', 'Lo so. Lo dico sempre agli altri. È diverso quando è la tua cucina.']]] } ] },
    { id: 'na2', arc: 'na', n: 2, w: 2, v: 'ned', h: 2, t: ['Seeing to the hens', 'Guardare le galline'], f: 'You admitted to the couple that you are secretly learning to dance in the barn, with a hen for a partner, to surprise Ada on your anniversary. At your wedding you were too shy to dance.', L: [
      ['ned', 'Ada sent you.', 'Vi manda Ada.'],
      ['ned', 'Shut the gate. Come here. Closer. I\'m learning to dance.', 'Chiudete il cancello. Venite qui. Più vicino. Sto imparando a ballare.'],
      ['ned', 'At our wedding I wouldn\'t. Too many people looking. She said it didn\'t matter, and danced with her uncle.', 'Al nostro matrimonio non ho voluto. Troppa gente che guardava. Lei ha detto che non importava, e ha ballato con lo zio.', { em: 'hmm' }],
      ['ned', 'Twenty-one years I\'ve thought about that uncle.', 'Sono ventun anni che penso a quello zio.'],
      ['ned', 'So I got a book. And I practise with Duchess. She\'s the big white one. Light on her feet, for a hen.', 'Così ho preso un libro. E mi esercito con Duchessa. È quella grossa e bianca. Leggera, per essere una gallina.', { em: 'happy' }],
      { q: [['Can we see?', 'Ci fai vedere?'], ['Your secret is safe', 'Il segreto è al sicuro']], a: [
        [['', 'Ned looks round twice, holds out his arms to nobody at all, and turns a slow, careful circle in the mud. It is rather beautiful.', 'Ned si guarda intorno due volte, tende le braccia verso nessuno e fa un giro lento e attento nel fango. È quasi commovente.', { spin: 1 }], ['ned', 'Don\'t clap. The hens clap.', 'Non applaudite. Ci pensano le galline.', { em: 'laugh' }]],
        [['ned', 'Good. Duchess has already told the others.', 'Bene. Duchessa l\'ha già detto alle altre.', { em: 'laugh' }]]] } ] },
    { id: 'na3', arc: 'na', n: 3, w: 3, v: 'ada', h: 2, at: [46, 61], with: ['ned'], t: ['Twenty-one years', 'Ventun anni'], f: 'On your anniversary Ned danced with you in the lane in front of everybody. You cried and laughed at once. He trod on you twice.', all: 'On their anniversary shy Ned danced with Ada in the lane in front of everyone, after practising in secret with a hen.', L: [
      ['ada', 'He told me to come out and look at a drain.', 'Mi ha detto di uscire a vedere uno scolo.'],
      ['ned', 'There\'s no drain.', 'Non c\'è nessuno scolo.', { to: 'ada' }],
      ['ada', 'Ned Hollis, why are you wearing a clean shirt?', 'Ned Hollis, perché hai una camicia pulita?', { to: 'ned', em: 'wow' }],
      ['ned', 'Twenty-one years ago today I should have asked you something. I was too much of a turnip.', 'Ventun anni fa oggi dovevo chiederti una cosa. Ero troppo una rapa.', { to: 'ada' }],
      ['ned', 'Ada. Would you dance with me?', 'Ada. Vuoi ballare con me?', { to: 'ada' }],
      ['', 'There is no music, so Ned hums. It is the tune the hens like.', 'Non c\'è musica, così Ned canticchia. È quella che piace alle galline.', { fx: 'dance' }],
      ['ada', 'You have been practising.', 'Ti sei esercitato.', { to: 'ned', em: 'heart' }],
      ['ned', 'With Duchess.', 'Con Duchessa.', { to: 'ada' }],
      ['ada', 'I have never been so jealous of a hen in all my life.', 'Non sono mai stata così gelosa di una gallina in vita mia.', { to: 'ned', em: 'laugh', fx: 'hearts' }],
      ['ada', 'Well, don\'t just stand there, you two. It is a wide enough lane.', 'Be\', non state lì a guardare, voi due. Il sentiero è largo.', { em: 'happy', fx: 'dance' }] ] },

    // ------------------------------------------------ Hal, Mabel and Winnie: the song
    { id: 'hs1', arc: 'hs', n: 1, v: 'winnie', h: 1, t: ['Something missing', 'Manca qualcosa'], f: 'You noticed Hal has stopped singing. The whole village used to complain about it, and now nobody can sleep. You suspect somebody said something unkind.', L: [
      ['winnie', 'Listen a moment, dears. What do you hear?', 'Ascoltate un momento, cari. Cosa sentite?'],
      ['', 'Gulls. The fountain. Somebody\'s washing, flapping.', 'I gabbiani. La fontana. Del bucato che sventola.'],
      ['winnie', 'Exactly. Hal has not sung for a week.', 'Appunto. Hal non canta da una settimana.', { em: 'hmm' }],
      ['winnie', 'I have written to him about that singing. Twice. On the good paper. It is like a cow in a well.', 'Gli ho scritto due lettere su quel canto. Due. Sulla carta buona. Sembra una mucca in un pozzo.', { em: 'laugh' }],
      ['winnie', 'And now I lie in bed at ten o\'clock and I cannot sleep, because it isn\'t there.', 'E adesso alle dieci sono a letto e non dormo, perché non c\'è.'],
      ['winnie', 'Somebody has said something. You might have a word with him. He is fond of you both.', 'Qualcuno gli ha detto qualcosa. Potreste parlargli voi. Vi vuole bene.'] ] },
    { id: 'hs2', arc: 'hs', n: 2, w: 1, v: 'hal', h: 1, t: ['A cow in a well', 'Una mucca in un pozzo'], f: 'You stopped singing because you overheard Mabel say your voice was the only thing wrong with Larkhaven. You used to sing to your late mother while she shut up the inn, which is why you do it at closing time.', L: [
      ['hal', 'Singing? No, no. Bit of a throat. Pie?', 'Cantare? No, no. Un po\' di gola. Una fetta di torta?'],
      ['', 'He polishes the same glass for quite a long time.', 'Lucida lo stesso bicchiere per un bel po\'.'],
      ['hal', 'I heard Mabel. In the shop. She said Larkhaven would be perfect if somebody put a cork in Hal.', 'Ho sentito Mabel. In negozio. Ha detto che Larkhaven sarebbe perfetta se qualcuno mettesse un tappo a Hal.', { em: 'hmm' }],
      ['hal', 'And everybody laughed. And I thought, oh. They mean it.', 'E hanno riso tutti. E ho pensato: oh. Dicono sul serio.'],
      ['hal', 'It was my mum\'s song, you see. She sang it when she locked up. I do it so the inn knows it is bedtime.', 'Era la canzone di mia madre, sapete. La cantava quando chiudeva. Io la canto perché la locanda sappia che è ora di dormire.'],
      { q: [['The inn misses it, Hal', 'Alla locanda manca, Hal'], ['Does Mabel know that?', 'Mabel lo sa?']], a: [
        [['hal', 'It does creak more. I thought that was me.', 'In effetti scricchiola di più. Credevo di essere io.']],
        [['hal', 'Nobody knows that. You know that. Don\'t go telling people, they will want to be nice to me.', 'Non lo sa nessuno. Lo sapete voi. Non ditelo in giro, poi vorranno essere gentili.']]] } ] },
    { id: 'hs3', arc: 'hs', n: 3, w: 2, v: 'mabel', h: 2, t: ['My big mouth', 'La mia boccaccia'], f: 'You found out your joke about putting a cork in Hal made him stop singing. You are ashamed, and you are planning a way to put it right with Winnie and the others.', L: [
      ['mabel', 'I have done something stupid, and I am going to tell you quickly so I don\'t have to hear it.', 'Ho fatto una stupidaggine, e ve la dico in fretta così non devo sentirla.'],
      ['mabel', 'I made a joke. About Hal. A cork came into it.', 'Ho fatto una battuta. Su Hal. C\'entrava un tappo.', { em: 'hmm' }],
      ['mabel', 'Forty years behind a counter, you learn to be funny. Nobody tells you when you have stopped being kind.', 'In quarant\'anni dietro un bancone impari a far ridere. Nessuno ti dice quando hai smesso di essere gentile.'],
      ['mabel', 'When my Arthur died, Hal sang under my window every night for a month. Badly. I never told him that I waited for it.', 'Quando è morto il mio Arthur, Hal ha cantato sotto la mia finestra ogni sera per un mese. Male. Non gli ho mai detto che lo aspettavo.', { em: 'heart' }],
      { q: [['Tell him exactly that', 'Digli proprio questo'], ['Sing it back to him', 'Cantategliela voi']], a: [
        [['mabel', 'In words. To his face. Oh, I would rather do the stocktake. Yes. All right.', 'A parole. In faccia. Oh, preferirei fare l\'inventario. Sì. Va bene.']],
        [['mabel', 'All of us. Outside the Lark, at closing time. You clever things. Winnie can hold a tune, and Bram can hold the lantern.', 'Tutti insieme. Davanti al Lark, all\'ora di chiusura. Che bella testa avete. Winnie è intonata, e Bram può tenere la lanterna.', { em: 'happy' }]]] } ] },
    { id: 'hs4', arc: 'hs', n: 4, w: 2, v: 'hal', h: 2, at: [59, 22], with: ['mabel', 'winnie', 'bram', 'agnes'], t: ['Bedtime song', 'La canzone della buonanotte'], f: 'Mabel and half the village came to the inn and sang your mother\'s song to you, very badly, and Mabel said sorry. You sing every night again, louder than ever.', all: 'Half the village sang Hal\'s own closing-time song to him outside the inn, because he had stopped singing. He sings every night again.', L: [
      ['hal', 'What is all this? We are not open. Are we open?', 'Cos\'è tutta questa gente? È chiuso. È aperto?', { em: 'wow' }],
      ['mabel', 'Be quiet, Hal. No. That is the wrong thing to say. That is exactly the wrong thing to say.', 'Zitto, Hal. No. È la cosa sbagliata da dire. Proprio quella sbagliata.', { to: 'hal' }],
      ['mabel', 'I was unkind, and I am sorry. I used to wait for that song. When Arthur died it was how I knew the day was over and I had got through it.', 'Sono stata cattiva e ti chiedo scusa. Io quella canzone la aspettavo. Quando è morto Arthur, era così che capivo che la giornata era finita e ce l\'avevo fatta.', { to: 'hal' }],
      ['winnie', 'We have been rehearsing. In the post office. The parcels have suffered.', 'Abbiamo provato. All\'ufficio postale. I pacchi hanno sofferto.', { em: 'note' }],
      ['', 'They sing it. Bram is late, Agnes is flat, and Mabel cries through the second verse. It is the worst singing in the bay.', 'La cantano. Bram è in ritardo, Agnes stona e Mabel piange per tutta la seconda strofa. È il canto peggiore della baia.', { fx: 'song' }],
      ['hal', 'That was terrible.', 'È stato terribile.', { em: 'heart' }],
      ['hal', 'That was the most terrible thing I ever heard. Again. From the top. I will show you how it goes.', 'È la cosa più terribile che abbia mai sentito. Ancora. Dall\'inizio. Vi faccio vedere io come si fa.', { em: 'laugh', fx: 'song' }],
      ['', 'And somewhere up on the lane, a window opens, so that somebody can hear it better.', 'E da qualche parte, lungo il sentiero, si apre una finestra, perché qualcuno possa sentirla meglio.', { fx: 'hearts' }] ] },

    // ------------------------------------------------ one villager at a time: at 2 hearts, then at 4
    { id: 'mabel2', v: 'mabel', h: 2, t: ['The other ledger', 'L\'altro registro'], f: 'You showed the couple the second ledger where you write down what people cannot pay, and then never ask for it.', L: [
      ['mabel', 'You have seen my ledger. The green one. Everything that comes in, everything that goes out.', 'Il mio registro l\'avete visto. Quello verde. Tutto quello che entra, tutto quello che esce.'],
      ['', 'She looks at the door, then takes out a little red one.', 'Guarda la porta, poi tira fuori un quadernetto rosso.'],
      ['mabel', 'This is the other one. A bad harvest, a new baby, a boat that didn\'t come back full. "Pay me when you can."', 'Questo è l\'altro. Un raccolto andato male, un bambino appena nato, una barca tornata mezza vuota. "Mi paghi quando puoi."'],
      ['mabel', 'I write it all down very strictly. Then at New Year I tear out the pages and light the stove with them.', 'Scrivo tutto con molta precisione. Poi a Capodanno strappo le pagine e ci accendo la stufa.', { em: 'happy' }],
      { q: [['Does anybody know?', 'Lo sa qualcuno?'], ['You are a softie, Mabel', 'Hai il cuore tenero, Mabel']], a: [
        [['mabel', 'Arthur knew. He bought me the matches.', 'Arthur lo sapeva. Mi comprava i fiammiferi.', { em: 'heart' }]],
        [['mabel', 'I am a hard-headed businesswoman, and that will be four coins for the string.', 'Sono una commerciante dura e pura, e quello spago fa quattro monete.', { em: 'laugh' }]]] } ] },
    { id: 'mabel4', v: 'mabel', h: 4, t: ['The hat under the counter', 'Il cappello sotto il bancone'], f: 'You gave the couple a look at Arthur\'s hat, which still lives under the counter, and told them the shop was his idea. You have decided to teach somebody the shop one day rather than let it close.', L: [
      ['mabel', 'Reach under there for me. Left of the string. Mind the brim.', 'Prendetemi una cosa lì sotto. A sinistra dello spago. Attenti alla falda.'],
      ['', 'It is a man\'s straw hat, brushed clean, with a pencil still tucked in the band.', 'È un cappello di paglia da uomo, ben spazzolato, con una matita ancora infilata nel nastro.'],
      ['mabel', 'Arthur\'s. The shop was his idea, you know. I wanted to travel. He said, "Mabel, let us have a shop, and the world will come to you."', 'Era di Arthur. Il negozio è stata un\'idea sua, sapete. Io volevo viaggiare. Mi disse: "Mabel, apriamo un negozio, e il mondo verrà da te."'],
      ['mabel', 'I thought, what a line. And then one day two people got off a boat with a whole island in their eyes.', 'Pensai: che bella frase. E poi un giorno due persone sono scese da una barca con un\'isola intera negli occhi.', { em: 'heart' }],
      ['mabel', 'So he was right. It took a while, but he was right. Put him back, dears. He likes to hear the till.', 'Quindi aveva ragione. C\'è voluto un po\', ma aveva ragione. Rimettetelo a posto, cari. Gli piace sentire la cassa.', { em: 'happy' }] ] },
    { id: 'bram2', v: 'bram', h: 2, t: ['Two cups', 'Due tazze'], f: 'You told the couple you still take two cups of tea on the first ferry, one for Edie, who always said yours was too strong.', L: [
      ['bram', 'You\'ll have noticed the flask. Everybody notices the flask. Nobody asks about the cups.', 'Avrete notato il thermos. Lo notano tutti. Delle tazze non chiede nessuno.'],
      ['', 'There are two tin cups by the wheel. One is dented. One is polished like a coin.', 'Accanto al timone ci sono due tazze di latta. Una è ammaccata. L\'altra brilla come una moneta.'],
      ['bram', 'First crossing of the day, I pour two. Always did. She\'d come down in her coat and complain it was too strong.', 'Alla prima traversata ne verso due. Da sempre. Lei scendeva in cappotto e si lamentava che era troppo forte.'],
      ['bram', 'I tip hers over the side, now. The herring round that jetty are wide awake, I can tell you.', 'Adesso la sua la verso in mare. Le aringhe di quel molo sono belle sveglie, ve lo dico io.', { em: 'laugh' }],
      { q: [['We could have a cup with you', 'Potremmo berne una con te'], ['She sounds wonderful', 'Doveva essere meravigliosa']], a: [
        [['bram', 'You\'d hate it. It\'s dreadful tea. Come at seven.', 'Non vi piacerà. È un tè terribile. Venite alle sette.', { em: 'happy' }]],
        [['bram', 'She was a menace. Best thing that ever happened to me. Both, at once, every day.', 'Era un flagello. La cosa più bella che mi sia capitata. Tutte e due insieme, ogni giorno.', { em: 'heart' }]]] } ] },
    { id: 'bram4', v: 'bram', h: 4, t: ['A name on the bow', 'Un nome sulla prua'], f: 'You told the couple that the ferry has a name under the paint, Edie, and that you painted over it when she died. You have decided to paint the name back.', L: [
      ['bram', 'Ever wonder why she\'s got no name? The ferry. Every boat\'s got a name.', 'Vi siete mai chiesti perché non ha un nome? Il traghetto. Ogni barca ha un nome.'],
      ['bram', 'She had one. I painted over it. Couldn\'t have people saying it all day. "Is the Edie in? Has the Edie gone?"', 'Ce l\'aveva. L\'ho coperto con la vernice. Non sopportavo di sentirlo tutto il giorno. "È arrivata la Edie? È partita la Edie?"', { em: 'hmm' }],
      ['bram', 'Then you two started coming across. Laughing at nothing. Falling asleep on each other. And I thought, she\'d have hated missing this.', 'Poi avete cominciato a salire voi due. A ridere per niente. Ad addormentarvi uno sull\'altra. E ho pensato: le sarebbe dispiaciuto perderselo.'],
      ['bram', 'So I\'ve bought a small tin of white paint.', 'Così ho comprato un barattolino di vernice bianca.', { em: 'heart' }],
      ['bram', 'My hand shakes a bit these days. Might come out crooked. She\'d say that was about right.', 'Mi trema un po\' la mano, ormai. Magari verrà storto. Lei direbbe che va bene così.', { em: 'laugh' }] ] },
    { id: 'theo2', v: 'theo', h: 2, t: ['A bad year for bread', 'Un anno nero per il pane'], f: 'You told the couple that you once ran a smart bakery in the city, hated it, and came to Larkhaven with one bag of flour.', L: [
      ['theo', 'I had a shop in the city once. Did you know that? Marble counter. My name in gold. A queue.', 'Una volta avevo un negozio in città. Lo sapevate? Bancone di marmo. Il mio nome in oro. La fila.'],
      ['theo', 'I made nine hundred little cakes a day, and I did not know the name of a single person who ate one.', 'Facevo novecento pasticcini al giorno, e non sapevo il nome di nessuno di quelli che li mangiavano.', { em: 'hmm' }],
      ['theo', 'One morning I burned the lot. I just stood and watched them burn. Then I put one bag of flour on my shoulder and caught the first boat that was leaving.', 'Una mattina li ho bruciati tutti. Sono rimasto lì a guardarli bruciare. Poi mi sono messo un sacco di farina in spalla e ho preso la prima barca che partiva.'],
      ['theo', 'Bram said, "Where to?" I said, "Where do they need bread?"', 'Bram mi ha chiesto: "Dove?" E io: "Dove manca il pane?"'],
      { q: [['Do you ever miss it?', 'Ti manca mai?'], ['We are glad you came', 'Siamo felici che tu sia qui']], a: [
        [['theo', 'The marble. It was very good marble. The rest, never.', 'Il marmo. Era un marmo bellissimo. Il resto, mai.', { em: 'laugh' }]],
        [['theo', 'So am I. I sell sixty loaves a day now, and I know who is having each one with soup.', 'Anch\'io. Adesso vendo sessanta pani al giorno, e so chi li mangia con la zuppa.', { em: 'happy' }]]] } ] },
    { id: 'theo4', v: 'theo', h: 4, t: ['Grandmother\'s last page', 'L\'ultima pagina della nonna'], f: 'You found that the last page of your grandmother\'s recipe book is not a recipe but a note to you. It says to stop baking alone. You are thinking of taking on an apprentice.', L: [
      ['theo', 'You know my grandmother\'s recipe book. I have cooked every page. I thought I had.', 'Il ricettario di mia nonna lo conoscete. Ho cucinato tutte le pagine. Credevo.'],
      ['theo', 'The last two were stuck together with jam. Forty-year-old jam. I steamed them apart last night.', 'Le ultime due erano incollate con la marmellata. Marmellata di quarant\'anni. Ieri sera le ho staccate col vapore.', { em: 'wow' }],
      ['', 'It is not a recipe. It says: "Theo. If you have got this far, you are doing it all by yourself again. Stop it. Bread is for company."', 'Non è una ricetta. Dice: "Theo. Se sei arrivato fin qui, stai facendo di nuovo tutto da solo. Smettila. Il pane è fatto per la compagnia."'],
      ['theo', 'I was four years old when she wrote that. Four. How did she know?', 'Avevo quattro anni quando l\'ha scritto. Quattro. Come faceva a saperlo?', { em: 'heart' }],
      ['theo', 'So. Come at five one morning, the pair of you. I will teach you the plait. You will be terrible. It will be wonderful.', 'Allora. Venite una mattina alle cinque, tutti e due. Vi insegno la treccia. Sarà un disastro. Sarà bellissimo.', { em: 'laugh' }] ] },
    { id: 'june2', v: 'june', h: 2, t: ['The ticket', 'Il biglietto'], f: 'You showed the couple the ferry ticket you bought at nineteen to leave Larkhaven for good. You never used it. You stayed for one more spring, and then another.', L: [
      ['june', 'I keep something in the till. Not money. Look.', 'Tengo una cosa nella cassa. Non soldi. Guardate.'],
      ['', 'It is an old ferry ticket, one way, never stamped.', 'È un vecchio biglietto del traghetto, sola andata, mai timbrato.'],
      ['june', 'I was nineteen. I was going to be somebody, a long way off. I had my case packed.', 'Avevo diciannove anni. Sarei diventata qualcuno, molto lontano. Avevo la valigia pronta.'],
      ['june', 'And that morning the first snowdrops were up. So I thought, I will just stay and see the snowdrops.', 'E quella mattina erano spuntati i primi bucaneve. Così ho pensato: resto giusto a vedere i bucaneve.'],
      ['june', 'Then it was daffodils. Then bluebells. You see the trouble. There is always something about to come up.', 'Poi sono arrivati i narcisi. Poi le campanule. Capite il problema. C\'è sempre qualcosa che sta per spuntare.', { em: 'laugh' }],
      { q: [['Would you still go?', 'Partiresti ancora?'], ['Is it a sad ticket?', 'È un biglietto triste?']], a: [
        [['june', 'For a fortnight, perhaps. In November. Nothing much happens in November.', 'Magari per due settimane. A novembre. A novembre non succede granché.', { em: 'happy' }]],
        [['june', 'I used to think so. Now I think it is a ticket that says I stayed on purpose.', 'Una volta lo pensavo. Adesso penso che dica che sono rimasta perché l\'ho voluto.', { em: 'heart' }]]] } ] },
    { id: 'june4', v: 'june', h: 4, t: ['The field nobody asked for', 'Il prato che nessuno ha chiesto'], f: 'You told the couple that you have been secretly throwing wild flower seed along every path in the bay for years, and that you did it on their island before they came, so it would not look lonely.', L: [
      ['june', 'I have a confession, and I am not sorry about it.', 'Devo confessarvi una cosa, e non sono pentita.'],
      ['june', 'You know the wild flowers on your island? They are not very wild. I threw them there.', 'Avete presente i fiori selvatici sulla vostra isola? Non sono molto selvatici. Li ho seminati io.', { em: 'wow' }],
      ['june', 'I do it everywhere. I keep a pocket of seed, and when nobody is looking I just go like this.', 'Lo faccio ovunque. Ho sempre una tasca di semi, e quando nessuno guarda faccio così.', { fx: 'petals' }],
      ['june', 'Your island was empty for a while, before you. It looked so lonely from the boat. I thought, whoever comes next should be met by somebody.', 'La vostra isola è rimasta vuota per un po\', prima di voi. Dalla barca sembrava così sola. Ho pensato: chi arriverà deve trovare qualcuno ad aspettarlo.'],
      ['june', 'So I sent the poppies. And then it was you. I think they chose rather well.', 'Così ho mandato i papaveri. E poi siete arrivati voi. Direi che hanno scelto bene.', { em: 'heart' }] ] },
    { id: 'hal2', v: 'hal', h: 2, t: ['The menu', 'Il menu'], f: 'You admitted to the couple that you never learned to read, and that you learn the menu by heart each morning. They were kind about it. You are thinking of asking Winnie for help.', L: [
      ['hal', 'Read us that, would you? I have left my glasses.', 'Me lo leggete? Ho lasciato gli occhiali.'],
      ['', 'It is a note from Mabel about cheese. Hal does not own any glasses.', 'È un biglietto di Mabel sul formaggio. Hal non ha mai avuto occhiali.'],
      ['hal', 'Ah. Well. You have got me there.', 'Ah. Be\'. Mi avete scoperto.', { em: 'hmm' }],
      ['hal', 'I never learned. There was always a barrel wanted moving. I get Bram to say the menu once in the morning, and then I have it all day.', 'Non ho mai imparato. C\'era sempre una botte da spostare. La mattina mi faccio dire il menu da Bram, una volta, e poi ce l\'ho in testa tutto il giorno.'],
      ['hal', 'Quiz night, I do the sums and somebody else reads. Thirty years. You would be amazed what people don\'t notice if you are loud.', 'Alla serata quiz io faccio i conti e qualcun altro legge. Trent\'anni. Non immaginate cosa sfugge alla gente, se fai abbastanza rumore.'],
      { q: [['It is not too late to learn', 'Non è troppo tardi per imparare'], ['It changes nothing, Hal', 'Non cambia niente, Hal']], a: [
        [['hal', 'You think? Winnie has got the patience. And the biscuits. Hm.', 'Dite? Winnie ha la pazienza. E i biscotti. Mmh.', { em: 'happy' }]],
        [['hal', 'You are good people. Have a pie. Have two. I can count, at least!', 'Siete brave persone. Prendete una torta. Prendetene due. Almeno contare so contare!', { em: 'laugh' }]]] } ] },
    { id: 'hal4', v: 'hal', h: 4, t: ['The first letter', 'La prima lettera'], f: 'Winnie has been teaching you to read in secret, and you read your first letter aloud to the couple. It was one your mother wrote you years ago. You had kept it unread because you were too proud to ask.', L: [
      ['hal', 'Sit down. Both of you. I am going to do something, and nobody is to help me.', 'Sedetevi. Tutti e due. Sto per fare una cosa, e nessuno deve aiutarmi.'],
      ['hal', 'Winnie has had me at the post office every Tuesday. We told people it was about a parcel.', 'Winnie mi ha fatto lezione ogni martedì all\'ufficio postale. Dicevamo che era per un pacco.', { em: 'laugh' }],
      ['', 'He unfolds a very old letter and puts one big finger under the first word.', 'Apre una lettera molto vecchia e mette un ditone sotto la prima parola.'],
      ['hal', '"My... dear... boy. The inn... is yours. Do not... let it... be quiet."', '"Mio... caro... ragazzo. La locanda... è tua. Non... farla... stare zitta."'],
      ['hal', 'It is from my mum. I have had it twenty years. I never told a soul I couldn\'t read it.', 'È di mia madre. Ce l\'ho da vent\'anni. Non ho mai detto a nessuno che non sapevo leggerla.', { em: 'heart' }],
      ['hal', 'Do not let it be quiet! Ha! I had been doing it right the whole time!', 'Non farla stare zitta! Ah! L\'ho sempre fatto giusto!', { em: 'laugh', fx: 'hearts' }] ] },
    { id: 'winnie2', v: 'winnie', h: 2, t: ['Return to sender', 'Rispedire al mittente'], f: 'You showed the couple the one letter you could never deliver in fifty years. It says only "To the girl in the yellow coat". You have never opened it.', L: [
      ['winnie', 'Fifty years, and I have lost only one letter. I did not lose it. I simply could not deliver it.', 'Cinquant\'anni, e ho perso solo una lettera. Anzi, non l\'ho persa. Non ho potuto consegnarla.'],
      ['', 'The envelope has gone the colour of tea. It says: "To the girl in the yellow coat."', 'La busta ha preso il colore del tè. C\'è scritto: "Alla ragazza con il cappotto giallo."'],
      ['winnie', 'No name. No street. It was in the box one morning in April. Naturally I have never opened it.', 'Nessun nome. Nessuna via. Era nella cassetta, una mattina d\'aprile. Naturalmente non l\'ho mai aperta.'],
      ['winnie', 'I looked at every coat in the village for a year.', 'Per un anno ho guardato tutti i cappotti del villaggio.', { em: 'hmm' }],
      { q: [['What colour was your coat?', 'Di che colore era il tuo cappotto?'], ['Somebody must know', 'Qualcuno lo saprà']], a: [
        [['winnie', 'Mine? Oh, I had a dreadful old thing. Mustard, my mother called it. Mustard is not... Good heavens.', 'Il mio? Oh, avevo un vecchio coso orribile. Senape, diceva mia madre. Il senape non è... Santo cielo.', { em: 'wow' }]],
        [['winnie', 'One would think so. It is a small village. And the only person who saw everybody\'s coat was me.', 'Verrebbe da pensarlo. Il villaggio è piccolo. E l\'unica che vedeva i cappotti di tutti ero io.', { em: 'hmm' }]]] } ] },
    { id: 'winnie4', v: 'winnie', h: 4, t: ['The girl in the yellow coat', 'La ragazza con il cappotto giallo'], f: 'You finally understood that the undelivered letter was for you, because you wore a mustard yellow coat. You opened it with the couple there. It was from a shy sailor who asked you to dance at the harvest fair fifty years ago. You laughed and cried, and you are at peace with it.', L: [
      ['winnie', 'I found a photograph. Me, at twenty-one, outside this very post office.', 'Ho trovato una fotografia. Io a ventun anni, davanti a questo ufficio postale.'],
      ['winnie', 'It is only grey, of course. But I remembered the coat. I had always called it mustard.', 'È in bianco e nero, certo. Ma mi sono ricordata del cappotto. L\'ho sempre chiamato senape.', { em: 'wow' }],
      ['winnie', 'It was yellow, dears. It was the yellowest coat in the whole bay.', 'Era giallo, cari. Era il cappotto più giallo di tutta la baia.', { em: 'laugh' }],
      ['winnie', 'I should like you to stay while I open it. I find I don\'t want to be by myself.', 'Vorrei che restaste mentre la apro. Mi accorgo che non voglio essere sola.'],
      ['', '"Miss. I sail on Friday and I have not the courage to say this at the counter. Would you dance with me at the harvest fair? I will be the one who can\'t."', '"Signorina. Venerdì mi imbarco, e non ho il coraggio di dirvelo allo sportello. Ballereste con me alla festa del raccolto? Sarò quello che non sa ballare."'],
      ['winnie', 'He bought one stamp a day for three weeks. I thought he had a great many relations.', 'Ha comprato un francobollo al giorno per tre settimane. Credevo che avesse molti parenti.', { em: 'heart' }],
      ['winnie', 'I had a lovely life. I did not miss it for the want of one dance. But oh, I am glad to have been asked.', 'Ho avuto una bella vita. Non l\'ho persa per un ballo. Ma quanto sono felice che qualcuno me l\'abbia chiesto.', { em: 'happy' }],
      ['winnie', 'Now. You two write to each other, and you put your names on it.', 'E adesso. Voi due scrivetevi, e metteteci il nome.', { em: 'laugh' }] ] },
    { id: 'ned2', v: 'ned', h: 2, t: ['Names for hens', 'Nomi da gallina'], f: 'You explained to the couple that your hens are named after people you admire, and that the two newest are named after them.', L: [
      ['ned', 'That\'s Duchess. That\'s Mrs Pepper, my old teacher. That\'s Admiral. That one\'s Ada\'s mother. Don\'t tell Ada\'s mother.', 'Quella è Duchessa. Quella è la signora Pepper, la mia maestra. Quella è Ammiraglio. Quella è la madre di Ada. Non ditelo alla madre di Ada.'],
      ['ned', 'I name them for folk I think well of. Can\'t say it to people. Can say it to a hen.', 'Le chiamo come la gente che stimo. Alle persone non so dirlo. A una gallina sì.'],
      ['', 'He nods at two speckled hens, sitting very close together on the fence.', 'Indica due galline maculate, sedute vicine vicine sulla staccionata.'],
      ['ned', 'Those two came in the spring. Always bickering over the same worm. Never more than a yard apart.', 'Quelle due sono arrivate in primavera. Sempre a litigare per lo stesso verme. Mai a più di un metro l\'una dall\'altra.'],
      { q: [['What are they called?', 'Come si chiamano?'], ['They look happy', 'Sembrano felici']], a: [
        [['ned', 'You know what they\'re called.', 'Lo sapete come si chiamano.', { em: 'happy' }]],
        [['ned', 'Aye. They are. I named them after you, so they\'d better be.', 'Già. Lo sono. Le ho chiamate come voi, quindi è meglio per loro.', { em: 'laugh' }]]] } ] },
    { id: 'ned4', v: 'ned', h: 4, t: ['The bad winter', 'L\'inverno cattivo'], f: 'You told the couple about the winter you nearly sold the farm, and how you found the village had quietly fed your animals while you were ill. You never found out who began it. You leave eggs on doorsteps ever since.', L: [
      ['ned', 'Nearly wasn\'t a farm here. Eleven years back. I had the paper in my hand.', 'Qui per poco non c\'era più una fattoria. Undici anni fa. Avevo già il foglio in mano.'],
      ['ned', 'I was ill from Christmas to March. Ada did the lot. Then she went down with it too.', 'Sono stato malato da Natale a marzo. Ada faceva tutto. Poi si è ammalata anche lei.', { em: 'hmm' }],
      ['ned', 'I got up one morning, first time in weeks, to go and see what had died.', 'Una mattina mi sono alzato, la prima volta dopo settimane, per vedere cos\'era morto.'],
      ['ned', 'Nothing had died. They were all fed. Clean straw. Somebody had even done Admiral\'s bad foot.', 'Non era morto niente. Avevano mangiato tutti. Paglia pulita. Qualcuno aveva perfino curato la zampa di Ammiraglio.', { em: 'wow' }],
      ['ned', 'Nobody ever said a word. I asked. They all looked at the sky.', 'Nessuno ha mai detto niente. Ho chiesto. Guardavano tutti il cielo.'],
      ['ned', 'So I burned the paper. And that\'s why there\'s eggs on people\'s steps some mornings. That\'s not a hen doing that.', 'Così ho bruciato il foglio. Ed è per questo che certe mattine ci sono uova sulle soglie. Non sono le galline.', { em: 'heart' }] ] },
    { id: 'ada2', v: 'ada', h: 2, t: ['Everything past the hills', 'Oltre le colline'], f: 'You showed the couple the maps you draw at night of places you have never been. You have never been past the Fell Hills. Ned does not know how much you would like to go.', L: [
      ['ada', 'You have been about a bit, you two. Tell me if this is right.', 'Voi due avete girato un po\'. Ditemi se è giusto.'],
      ['', 'She unrolls a map, inked by hand: mountains, rivers, a city with a hundred tiny windows.', 'Srotola una mappa disegnata a mano: montagne, fiumi, una città con cento finestrelle.'],
      ['ada', 'I draw them of a night, when the accounts are done. I get the names out of old newspapers.', 'Le disegno la sera, quando ho finito i conti. I nomi li prendo dai vecchi giornali.'],
      ['ada', 'I have never been past the Fell Hills. You can\'t leave cows. Cows don\'t do Tuesdays off.', 'Non sono mai andata oltre i Colli Alti. Le mucche non si possono lasciare. Le mucche non fanno il martedì libero.', { em: 'laugh' }],
      { q: [['We could mind the cows', 'Potremmo badare noi alle mucche'], ['Have you told Ned?', 'L\'hai detto a Ned?']], a: [
        [['ada', 'Would you? No. Really? Don\'t say that unless you mean it, I will have my boots on.', 'Davvero? No. Sul serio? Non ditelo se non lo pensate, ho già gli stivali ai piedi.', { em: 'wow' }]],
        [['ada', 'He would say "go", and then he would stand at the gate the whole time I was away.', 'Mi direbbe "vai", e poi starebbe al cancello finché non torno.', { em: 'heart' }]]] } ] },
    { id: 'ada4', v: 'ada', h: 4, t: ['From the top', 'Dalla cima'], f: 'Ned found your maps and packed you a lunch. You walked to the top of the Fell Hills and saw the other side for the first time. You drew it, and you came home because you wanted to.', L: [
      ['ada', 'I went.', 'Ci sono andata.', { em: 'happy' }],
      ['ada', 'Ned found the maps. He never said a word. He just put my boots by the door with a sandwich in each one.', 'Ned ha trovato le mappe. Non ha detto niente. Ha solo messo i miei stivali vicino alla porta, con un panino in ognuno.', { em: 'laugh' }],
      ['ada', 'I walked right up to the top of the Fell Hills and I looked over.', 'Sono salita fino in cima ai Colli Alti e ho guardato dall\'altra parte.'],
      ['', 'She unrolls a new map. It is the first one with grass stains on it.', 'Srotola una mappa nuova. È la prima con le macchie d\'erba.'],
      ['ada', 'It goes on for ever. I had drawn it far too small. There is a whole valley I had put a river through, and it is all sheep.', 'Non finisce mai. L\'avevo disegnato troppo piccolo. C\'è una valle intera dove avevo messo un fiume, e sono tutte pecore.', { em: 'wow' }],
      ['ada', 'I sat up there till the light went. And do you know what I could see, last of all? Our kitchen window. He had put the lamp in it.', 'Sono rimasta lassù finché c\'è stata luce. E sapete cosa vedevo, alla fine? La finestra della nostra cucina. Ci aveva messo la lampada.', { em: 'heart' }],
      ['ada', 'I am going again in spring. And I am coming back again, too. I like that I get to do both.', 'In primavera ci torno. E poi torno a casa di nuovo. Mi piace poter fare tutte e due le cose.', { em: 'happy' }] ] },
    { id: 'rowan2', v: 'rowan', h: 2, t: ['The owl', 'Il gufo'], f: 'You told the couple you carve wooden animals and leave them, unsigned, where children will find them. Nobody else knows it is you.', L: [
      ['rowan', 'Did you ever find a little wooden mouse on the harbour wall? No? Good. Then somebody else did.', 'Avete mai trovato un topolino di legno sul muretto del porto? No? Bene. Allora l\'ha trovato qualcun altro.'],
      ['rowan', 'I make them from the bits too small to use. A mouse. A wren. I leave them about for the children.', 'Li faccio con i pezzi troppo piccoli. Un topo. Uno scricciolo. Li lascio in giro per i bambini.'],
      ['rowan', 'There is a whole story now. They say a very small carpenter lives in the wall. I heard a girl tell her brother he only comes out for cheese.', 'Ormai c\'è tutta una storia. Dicono che nel muro vive un falegname minuscolo. Ho sentito una bambina dire al fratello che esce solo per il formaggio.', { em: 'laugh' }],
      ['rowan', 'So now I have to leave crumbs as well.', 'Così adesso devo lasciare anche le briciole.', { em: 'happy' }],
      { q: [['And the owl on your shelf?', 'E il gufo sullo scaffale?'], ['We won\'t tell a soul', 'Non lo diremo a nessuno']], a: [
        [['rowan', 'The owl took a whole winter. I can\'t seem to give the owl away. I think I am waiting for the right wall.', 'Il gufo mi ha preso un inverno intero. Non riesco a regalarlo. Credo di aspettare il muro giusto.']],
        [['rowan', 'Thank you. It would only be a carpenter, then. It is much better when it is a very small one.', 'Grazie. Altrimenti sarebbe solo un falegname. È molto meglio se è uno minuscolo.', { em: 'happy' }]]] } ] },
    { id: 'rowan4', v: 'rowan', h: 4, t: ['Something of my own', 'Qualcosa di mio'], f: 'You told the couple you always copied your father\'s designs and were afraid to draw your own. You have now made your first piece from your own drawing: a small table for two, and it has a wobble. You love it.', L: [
      ['rowan', 'Everything in this village that I built, my father drew. I have his book. I just do what it says.', 'Tutto quello che ho costruito in questo villaggio l\'ha disegnato mio padre. Ho il suo quaderno. Io eseguo e basta.'],
      ['rowan', 'He has been gone nine years, and I am on the last page. I have been going slower and slower.', 'È morto da nove anni, e sono all\'ultima pagina. Vado sempre più piano.', { em: 'hmm' }],
      ['', 'He takes a cloth off something in the corner. It is a small round table, for exactly two.', 'Toglie un telo da qualcosa nell\'angolo. È un tavolino rotondo, per due persone esatte.'],
      ['rowan', 'This is not in the book.', 'Questo nel quaderno non c\'è.', { em: 'wow' }],
      ['rowan', 'I watched you two one evening, sharing a plate on a crate. And I drew it that night. I didn\'t even use the ruler.', 'Una sera vi ho visti dividere un piatto su una cassa. E quella notte l\'ho disegnato. Senza neanche il righello.'],
      ['rowan', 'It wobbles. He would have made me do it again.', 'Traballa. Lui me l\'avrebbe fatto rifare.', { em: 'laugh' }],
      ['rowan', 'I am going to leave the wobble. That is how I will know which one was mine.', 'Lo lascio così. È da lì che riconoscerò il mio.', { em: 'heart' }] ] },
    { id: 'agnes2', v: 'agnes', h: 2, t: ['Too loud', 'Troppo rumore'], f: 'You told the couple that the smith who trained you said the forge was no place for you, and that you hammered loudly for years so nobody could tell you to stop. You are funny about it, but it still stings.', L: [
      ['agnes', 'Ask me why I hammer so loud. Everybody wants to know. Nobody asks.', 'Chiedetemi perché martello così forte. Lo vogliono sapere tutti. Nessuno lo chiede.'],
      ['agnes', 'When I was twelve I asked the old smith to teach me. He said it was no work for a girl. I said, what? He said it again. I said, sorry, can\'t hear you.', 'A dodici anni ho chiesto al vecchio fabbro di insegnarmi. Ha detto che non era un lavoro da ragazze. Io ho detto: come? Lui l\'ha ripetuto. E io: scusi, non sento.', { em: 'laugh' }],
      ['agnes', 'And I picked up a hammer so that I really couldn\'t.', 'E ho preso un martello, così non sentivo davvero.'],
      ['agnes', 'Three years, he kept saying it. Three years, I kept not hearing. Then he gave me the keys and went to live with his sister.', 'Per tre anni ha continuato a dirlo. Per tre anni ho continuato a non sentire. Poi mi ha dato le chiavi ed è andato a stare da sua sorella.', { em: 'happy' }],
      { q: [['Did he ever say well done?', 'Ti ha mai detto brava?'], ['We like the noise', 'A noi il rumore piace']], a: [
        [['agnes', 'He sent back a hinge I had made, once. With a note. "Nothing wrong with this." I have it framed.', 'Una volta mi ha rispedito un cardine fatto da me. Con un biglietto. "Questo non ha niente che non va." L\'ho incorniciato.', { em: 'heart' }]],
        [['agnes', 'Course you do. You have got taste. Now shift, that is hot.', 'Certo che vi piace. Avete buon gusto. Adesso spostatevi, che scotta.', { em: 'laugh' }]]] } ] },
    { id: 'agnes4', v: 'agnes', h: 4, t: ['The iron rose', 'La rosa di ferro'], f: 'You told the couple who the iron rose was for: your mother, who left for the city when you were small. You made it for her birthday and never sent it. You have now written to her.', L: [
      ['agnes', 'You keep looking at the rose. You are allowed to ask.', 'Continuate a guardare la rosa. Potete chiedere.'],
      ['', 'It hangs on the forge wall: one iron rose, every petal beaten as thin as paper.', 'È appesa al muro della fucina: una rosa di ferro, ogni petalo battuto sottile come carta.'],
      ['agnes', 'I tell people it was never collected. It was never sent. It is for my mum.', 'Dico a tutti che non è mai stata ritirata. Non è mai stata spedita. È per mia madre.'],
      ['agnes', 'She went off to the city when I was six. She writes at Christmas. I always write back "All fine here."', 'Se n\'è andata in città quando avevo sei anni. A Natale scrive. Io rispondo sempre "Qui tutto bene."', { em: 'hmm' }],
      ['agnes', 'It took me a month to make that. And then I thought, what if she says "Oh, how nice"? Just that. I couldn\'t have stood it.', 'Ci ho messo un mese a farla. E poi ho pensato: e se dice "Oh, che carina"? Solo questo. Non l\'avrei sopportato.'],
      { q: [['Send it anyway', 'Mandala lo stesso'], ['Write her a real letter first', 'Prima scrivile una vera lettera']], a: [
        [['agnes', 'Maybe. Maybe she says "Oh, how nice", and I live. I have been hit by worse things. I have been hit by an anvil.', 'Forse. Forse dice "Oh, che carina" e io sopravvivo. Ho preso colpi peggiori. Ho preso un\'incudine.', { em: 'laugh' }]],
        [['agnes', 'A real one. With "actually, it was not all fine". Hm. That is harder than iron.', 'Una vera. Con scritto "in realtà non andava tutto bene". Mmh. È più dura del ferro.']]] },
      ['agnes', 'Winnie gave me the stamp for nothing. She never said why. I think she guessed.', 'Winnie mi ha regalato il francobollo. Non ha detto perché. Credo che abbia capito.', { em: 'heart' }] ] },
    { id: 'silas2', v: 'silas', h: 2, t: ['The logbook', 'Il registro'], f: 'You showed the couple the lighthouse logbook. Since they moved in you have written a line every night about the light in their cottage window.', L: [
      ['silas', 'Every keeper keeps a log. Ships, weather, birds. It is supposed to be very dull.', 'Ogni guardiano tiene un registro. Navi, tempo, uccelli. Dovrebbe essere molto noioso.'],
      ['', 'He turns the pages. "Wind west. Two trawlers. One seal, asleep."', 'Sfoglia le pagine. "Vento da ovest. Due pescherecci. Una foca, addormentata."'],
      ['silas', 'And here. This is the day you came.', 'Ed ecco. Questo è il giorno in cui siete arrivati.'],
      ['', '"Light in the island cottage. First in a long while." And under it, every night since, a small neat tick.', '"Luce nella casetta dell\'isola. La prima dopo tanto tempo." E sotto, ogni notte da allora, un piccolo segno ordinato.', { em: 'heart' }],
      { q: [['You check on us?', 'Ci tieni d\'occhio?'], ['What if we are away?', 'E se non ci siamo?']], a: [
        [['silas', 'I check on everything that is lit. You happen to be my favourite thing that is lit.', 'Tengo d\'occhio tutto ciò che è acceso. E voi siete la mia luce preferita.', { em: 'happy' }]],
        [['silas', 'Then I write "Out, I expect", and I leave the lamp on a little longer, in case you are on the water.', 'Allora scrivo "Fuori, immagino", e lascio accesa la lampada un po\' di più, nel caso siate in mare.', { em: 'heart' }]]] } ] },
    { id: 'silas4', v: 'silas', h: 4, t: ['A letter about the lamp', 'Una lettera sulla lampada'], f: 'You were offered a machine to run the lighthouse lamp and a cottage inland. You wrote back "No, thank you", because you realised you are not lonely there any more.', L: [
      ['silas', 'They have written to me. The lighthouse people. There is a machine now that can do the lamp.', 'Mi hanno scritto. Quelli dei fari. Adesso c\'è una macchina che può occuparsi della lampada.'],
      ['silas', 'They have offered me a cottage inland. Very kind. No stairs. No gulls. "A well-earned rest."', 'Mi offrono una casetta nell\'entroterra. Molto gentili. Niente scale. Niente gabbiani. "Un meritato riposo."', { em: 'hmm' }],
      ['silas', 'A few years ago I would have gone. I used to think that a lighthouse was a very tall way of being alone.', 'Qualche anno fa ci sarei andato. Pensavo che un faro fosse un modo molto alto di stare da soli.'],
      { q: [['And now?', 'E adesso?'], ['Please stay', 'Ti prego, resta']], a: [
        [['silas', 'Now Bram waves. Hal saves me the corner seat. And there is a window across the water I like to see go out last thing.', 'Adesso Bram mi saluta. Hal mi tiene il posto d\'angolo. E c\'è una finestra, di là dall\'acqua, che mi piace veder spegnere per ultima.', { em: 'happy' }]],
        [['silas', 'You know, nobody has ever said that to me. I had not realised I was waiting for it.', 'Sapete, non me l\'aveva mai detto nessuno. Non mi ero accorto che lo aspettavo.', { em: 'heart' }]]] },
      ['silas', 'I wrote back this morning. "No, thank you. A machine would not know which of the lights are friends."', 'Ho risposto stamattina. "No, grazie. Una macchina non saprebbe quali luci sono amiche."', { em: 'heart' }] ] },
  ];

  // ------------------------------------------------ overheard on the square, by the pond and on the quay
  const TALKS = [
    { a: 'theo', b: 'june', arc: 'tj', min: 0, max: 2, L: [['june', 'Is it Wednesday already?', 'È già mercoledì?'], ['theo', 'It is! I mean, is it? It is.', 'Sì! Cioè, è mercoledì? Sì.'], ['june', 'One lavender loaf, then, please.', 'Allora un pane alla lavanda, per favore.'], ['theo', 'I saved you the least purple one.', 'Ti ho tenuto il meno viola.']] },
    { a: 'theo', b: 'june', arc: 'tj', min: 0, max: 2, L: [['theo', 'What are those blue ones called?', 'Come si chiamano quelli blu?'], ['june', 'Forget-me-nots.', 'Nontiscordardimé.'], ['theo', 'Right. I\'ll try to remember that.', 'Giusto. Cercherò di ricordarmelo.'], ['june', 'That\'s rather the idea.', 'L\'idea sarebbe quella.']] },
    { a: 'theo', b: 'hal', arc: 'tj', min: 3, max: 3, L: [['hal', 'June has walked past your shop. Twice. Without looking.', 'June è passata davanti al tuo negozio. Due volte. Senza guardare.'], ['theo', 'I know. I counted.', 'Lo so. Le ho contate.'], ['hal', 'What did you do?', 'Cos\'hai combinato?'], ['theo', 'I talked to you, Hal. That\'s what I did.', 'Ho parlato con te, Hal. Ecco cosa.']] },
    { a: 'june', b: 'winnie', arc: 'tj', min: 3, max: 3, L: [['winnie', 'You look pale, June dear.', 'Sei pallida, June cara.'], ['june', 'I\'ve gone off bread.', 'Non mi va più il pane.'], ['winnie', 'Bread, or the baker?', 'Il pane, o il fornaio?'], ['june', 'Winnie.', 'Winnie.']] },
    { a: 'theo', b: 'june', arc: 'tj', min: 4, max: 4, heart: 1, L: [['theo', 'I drew you a tulip.', 'Ti ho disegnato un tulipano.'], ['june', 'It\'s a lovely boot.', 'È un bellissimo stivale.'], ['theo', 'It\'s a tulip.', 'È un tulipano.'], ['june', 'I\'ll press it with the others.', 'Lo metto con gli altri.']] },
    { a: 'mabel', b: 'winnie', arc: 'tj', min: 4, max: 4, L: [['mabel', 'They were holding hands. By the pond.', 'Si tenevano per mano. Al laghetto.'], ['winnie', 'I saw nothing, and I was very pleased about it.', 'Io non ho visto niente, e ne sono stata molto contenta.'], ['mabel', 'I\'ve ordered in white ribbon.', 'Ho ordinato del nastro bianco.'], ['winnie', 'Mabel! Order plenty.', 'Mabel! Ordinane tanto.']] },
    { a: 'theo', b: 'june', arc: 'tj', min: 5, max: 5, heart: 1, L: [['june', 'Peonies, or roses?', 'Peonie o rose?'], ['theo', 'Which one is the round one?', 'Quale delle due è quella rotonda?'], ['june', 'Theo. We have been through this.', 'Theo. Ne abbiamo già parlato.'], ['theo', 'You choose. I\'ll do four tiers.', 'Scegli tu. Io faccio quattro piani.']] },
    { a: 'theo', b: 'june', arc: 'tj', min: 6, heart: 1, L: [['june', 'There\'s flour in my hat.', 'C\'è farina nel mio cappello.'], ['theo', 'There are petals in my dough.', 'Ci sono petali nel mio impasto.'], ['june', 'Is it nice?', 'È buono?'], ['theo', 'It\'s the best thing I\'ve ever made.', 'È la cosa più buona che abbia mai fatto.']] },
    { a: 'theo', b: 'june', arc: 'tj', min: 6, heart: 1, L: [['theo', 'You were asleep when I got up.', 'Dormivi quando mi sono alzato.'], ['june', 'It was four in the morning.', 'Erano le quattro del mattino.'], ['theo', 'You said good morning anyway.', 'Mi hai detto buongiorno lo stesso.'], ['june', 'I say it to everybody.', 'Lo dico a tutti.']] },

    { a: 'rowan', b: 'agnes', arc: 'ra', min: 0, max: 1, L: [['agnes', 'You\'re whistling again.', 'Stai fischiettando di nuovo.'], ['rowan', 'You\'re hammering again.', 'Stai martellando di nuovo.'], ['agnes', 'Mine\'s work.', 'Il mio è lavoro.'], ['rowan', 'Mine\'s to cover yours up.', 'Il mio serve a coprire il tuo.']] },
    { a: 'rowan', b: 'theo', arc: 'ra', min: 2, max: 3, L: [['theo', 'You could just say sorry.', 'Potresti semplicemente chiedere scusa.'], ['rowan', 'I could.', 'Potrei.'], ['theo', 'She\'s only over there.', 'È proprio laggiù.'], ['rowan', 'It\'s a very long way, over there.', 'È molto lontano, laggiù.']] },
    { a: 'agnes', b: 'hal', arc: 'ra', min: 2, max: 3, L: [['hal', 'Quiet over at yours.', 'C\'è silenzio, da te.'], ['agnes', 'I\'m doing quiet jobs.', 'Faccio lavori silenziosi.'], ['hal', 'What\'s a quiet job, for a smith?', 'E quale sarebbe, per un fabbro?'], ['agnes', 'Sulking.', 'Tenere il muso.']] },
    { a: 'rowan', b: 'agnes', arc: 'ra', min: 4, L: [['rowan', 'Somebody sat on our bench all morning.', 'Qualcuno è rimasto sulla nostra panchina tutta la mattina.'], ['agnes', 'Did they lean on the arms?', 'Si è appoggiato ai braccioli?'], ['rowan', 'They sat on the seat.', 'Era seduto sulla seduta.'], ['agnes', 'But did they lean?', 'Ma si è appoggiato?']] },
    { a: 'rowan', b: 'agnes', arc: 'ra', min: 4, L: [['agnes', 'I made you a ruler. Iron. It won\'t wear.', 'Ti ho fatto un righello. Di ferro. Non si consuma.'], ['rowan', 'It\'s very heavy.', 'È molto pesante.'], ['agnes', 'So is being wrong.', 'Anche avere torto.'], ['rowan', 'I love it.', 'Lo adoro.']] },

    { a: 'bram', b: 'silas', arc: 'bs', min: 0, max: 2, L: [['silas', 'You owe me a pasty.', 'Mi devi un pasticcio.'], ['bram', 'So you keep saying.', 'Continui a dirlo.'], ['silas', 'Forty years, I\'ve been saying it.', 'Lo dico da quarant\'anni.'], ['bram', 'Aye. Well. Nice day.', 'Già. Be\'. Bella giornata.']] },
    { a: 'bram', b: 'hal', arc: 'bs', min: 3, max: 3, L: [['hal', 'Silas not in tonight?', 'Stasera Silas non viene?'], ['bram', 'No.', 'No.'], ['hal', 'Shall I keep his seat?', 'Gli tengo il posto?'], ['bram', 'Keep it. Always keep it.', 'Tienilo. Tienilo sempre.']] },
    { a: 'mabel', b: 'silas', arc: 'bs', min: 3, max: 3, L: [['mabel', 'Four tins of lamp polish, Silas?', 'Quattro barattoli di lucido, Silas?'], ['silas', 'It\'s a big lamp.', 'È una lampada grande.'], ['mabel', 'It\'s Bram you want to talk to, not the lamp.', 'È con Bram che devi parlare, non con la lampada.'], ['silas', 'The lamp doesn\'t answer back.', 'La lampada non risponde.']] },
    { a: 'bram', b: 'silas', arc: 'bs', min: 4, L: [['silas', 'Tell me again how you forgot.', 'Raccontami di nuovo come te ne sei dimenticato.'], ['bram', 'She was hanging out sheets.', 'Stendeva le lenzuola.'], ['silas', 'And you forgot a whole boat.', 'E hai dimenticato una barca intera.'], ['bram', 'You\'d have forgotten the sea.', 'Tu avresti dimenticato il mare.']] },
    { a: 'bram', b: 'silas', arc: 'bs', min: 4, L: [['bram', 'You\'ve brought two pasties.', 'Hai portato due pasticci.'], ['silas', 'In case I lose.', 'Nel caso perda.'], ['bram', 'We\'re only sitting.', 'Stiamo solo seduti.'], ['silas', 'You never know with you.', 'Con te non si sa mai.']] },

    { a: 'ned', b: 'ada', arc: 'na', min: 0, max: 2, L: [['ada', 'Hens all right last night?', 'Tutto bene le galline, ieri sera?'], ['ned', 'Grand.', 'Benissimo.'], ['ada', 'Only I heard counting.', 'È che ho sentito contare.'], ['ned', 'I was counting hens.', 'Contavo le galline.']] },
    { a: 'ada', b: 'mabel', arc: 'na', min: 1, max: 2, L: [['ada', 'Did Ned buy anything odd this week?', 'Ned ha comprato qualcosa di strano, questa settimana?'], ['mabel', 'I couldn\'t possibly say.', 'Non potrei mai dirlo.'], ['ada', 'Mabel.', 'Mabel.'], ['mabel', 'A comb. And that\'s all you\'re getting.', 'Un pettine. E non dirò altro.']] },
    { a: 'ned', b: 'ada', arc: 'na', min: 3, heart: 1, L: [['ned', 'One, two, three. One, two...', 'Un, due, tre. Un, due...'], ['ada', 'Ned, we\'re only walking.', 'Ned, stiamo solo camminando.'], ['ned', 'Can\'t stop now. It\'s in the legs.', 'Non riesco a smettere. È nelle gambe.'], ['ada', 'Don\'t you dare stop.', 'Guai a te se smetti.']] },

    { a: 'hal', b: 'winnie', arc: 'hs', min: 0, max: 0, L: [['hal', 'La la LAAA!', 'La la LAAA!'], ['winnie', 'Hal. It is ten past nine.', 'Hal. Sono le nove e dieci.'], ['hal', 'Any requests?', 'Qualche richiesta?'], ['winnie', 'Yes. Whisper it.', 'Sì. Sussurrala.']] },
    { a: 'winnie', b: 'agnes', arc: 'hs', min: 1, max: 3, L: [['agnes', 'Did you sleep?', 'Hai dormito?'], ['winnie', 'Not a wink. Too quiet.', 'Neanche un po\'. Troppo silenzio.'], ['agnes', 'I never thought I\'d miss it.', 'Non credevo che mi sarebbe mancato.'], ['winnie', 'Nobody tell him that. No, wait. Somebody tell him that.', 'Nessuno glielo dica. No, aspetta. Qualcuno glielo dica.']] },
    { a: 'hal', b: 'mabel', arc: 'hs', min: 4, L: [['mabel', 'You were flat last night.', 'Ieri sera eri stonato.'], ['hal', 'I\'m always flat.', 'Sono sempre stonato.'], ['mabel', 'I know. I had the window open.', 'Lo so. Avevo la finestra aperta.'], ['hal', 'I saw. I sang to it.', 'Ho visto. Ho cantato per quella.']] },
    { a: 'hal', b: 'winnie', arc: 'hs', min: 4, L: [['winnie', 'The choir meets on Tuesday.', 'Il coro si riunisce martedì.'], ['hal', 'We\'re a choir now?', 'Adesso siamo un coro?'], ['winnie', 'I have made a poster.', 'Ho fatto un cartello.'], ['hal', 'I read it! "NO SHOUTING, HAL."', 'L\'ho letto! "NON URLARE, HAL."']] },

    // at any time
    { a: 'ned', b: 'rowan', L: [['ned', 'Gate\'s sticking.', 'Il cancello si blocca.'], ['rowan', 'It\'s the damp. Oak swells.', 'È l\'umidità. La quercia si gonfia.'], ['ned', 'So do I, in the damp.', 'Anch\'io, con l\'umidità.'], ['rowan', 'I can\'t plane you, Ned.', 'Te non posso piallarti, Ned.']] },
    { a: 'agnes', b: 'silas', L: [['silas', 'I need a new hook for the kettle.', 'Mi serve un gancio nuovo per il bollitore.'], ['agnes', 'What happened to the old one?', 'E quello vecchio?'], ['silas', 'A gull.', 'Un gabbiano.'], ['agnes', 'I\'ll make it gull-proof.', 'Te lo faccio a prova di gabbiano.']] },
    { a: 'mabel', b: 'theo', L: [['mabel', 'Your buns are smaller this week.', 'I tuoi panini sono più piccoli, questa settimana.'], ['theo', 'They\'re the same size, Mabel.', 'Sono uguali, Mabel.'], ['mabel', 'Then I\'m hungrier.', 'Allora ho più fame.'], ['theo', 'Have one. Tell me again.', 'Prendine uno. Poi ridimmelo.']] },
    { a: 'june', b: 'rowan', L: [['june', 'I need a trellis.', 'Mi serve un graticcio.'], ['rowan', 'How tall?', 'Quanto alto?'], ['june', 'As tall as a sweet pea is brave.', 'Quanto è coraggioso un pisello odoroso.'], ['rowan', 'Six foot, then.', 'Due metri, allora.']] },
    { a: 'bram', b: 'winnie', L: [['winnie', 'Anything for the post, Bram?', 'Qualcosa da spedire, Bram?'], ['bram', 'A crab got in the bag again.', 'È entrato di nuovo un granchio nel sacco.'], ['winnie', 'Was it stamped?', 'Era affrancato?'], ['bram', 'Only on.', 'Solo di cattivo umore.']] },
    { a: 'ada', b: 'agnes', L: [['ada', 'Can you mend a milk churn?', 'Sai riparare un bidone del latte?'], ['agnes', 'Who kicked it?', 'Chi gli ha dato un calcio?'], ['ada', 'The cow.', 'La mucca.'], ['agnes', 'Good leg on her.', 'Che gamba.']] },
    { a: 'hal', b: 'silas', L: [['silas', 'There was a whale, Hal.', 'C\'era una balena, Hal.'], ['hal', 'How big, this time?', 'Quanto grande, stavolta?'], ['silas', 'It looked at me.', 'Mi ha guardato.'], ['hal', 'Everybody looks at you, Silas. It\'s the hat.', 'Ti guardano tutti, Silas. È il cappello.']] },
  ];

  const SAY = [
    ['theo', 'tj', 1, 2, 'Is it Wednesday tomorrow? No reason. No reason at all.', 'Domani è mercoledì? Così, per sapere. Per nessun motivo.'],
    ['june', 'tj', 2, 2, 'I got a snail on my bread bag this week. I think it was meant to be a rose.', 'Questa settimana sul sacchetto c\'era una lumaca. Credo che volesse essere una rosa.'],
    ['theo', 'tj', 3, 3, 'Sorry. I am a bit burnt today. The bread, I mean. And me.', 'Scusate. Oggi sono un po\' bruciato. Il pane, intendo. E anch\'io.'],
    ['june', 'tj', 3, 3, 'The roses are all thorns this week. It happens.', 'Questa settimana le rose sono tutte spine. Capita.'],
    ['theo', 'tj', 4, 5, 'June says good morning now before I have even opened the shutters!', 'Adesso June mi dice buongiorno prima ancora che apra le persiane!'],
    ['june', 'tj', 4, 5, 'He walked me home. We went the long way. There isn\'t a long way.', 'Mi ha accompagnata a casa. Abbiamo fatto la strada lunga. Non esiste una strada lunga.'],
    ['theo', 'tj', 6, 99, 'My wife says... My wife! I still say it to the oven.', 'Mia moglie dice... Mia moglie! Lo ripeto ancora al forno.'],
    ['june', 'tj', 6, 99, 'I live in a house that smells of toast. I can\'t recommend it enough.', 'Vivo in una casa che profuma di pane tostato. Ve lo consiglio di cuore.'],
    ['rowan', 'ra', 2, 3, 'If you see Agnes, tell her... No. Don\'t tell her anything.', 'Se vedete Agnes, ditele... No. Non ditele niente.'],
    ['agnes', 'ra', 2, 3, 'I am not cross. This is just my face, and a hammer.', 'Non sono arrabbiata. È solo la mia faccia, con un martello.'],
    ['rowan', 'ra', 4, 99, 'Have you tried the bench? Tell Agnes the arms are very good. I can\'t.', 'Avete provato la panchina? Dite ad Agnes che i braccioli sono ottimi. Io non posso.'],
    ['agnes', 'ra', 4, 99, 'He whistled my hammer song. In tune. I am keeping him.', 'Ha fischiettato il ritmo del mio martello. Senza stonare. Me lo tengo.'],
    ['bram', 'bs', 3, 3, 'Light\'s on late at the lighthouse. He\'s still up. Aye. So am I.', 'Al faro la luce è accesa fino a tardi. È ancora sveglio. Già. Anch\'io.'],
    ['silas', 'bs', 4, 99, 'Bram bought me a pasty. You may read about it in the logbook.', 'Bram mi ha offerto un pasticcio. Lo trovate scritto nel registro.'],
    ['ned', 'na', 2, 2, 'One, two, three... Oh. Didn\'t see you there.', 'Un, due, tre... Oh. Non vi avevo visti.'],
    ['ada', 'na', 3, 99, 'We dance in the kitchen now. The cat has moved out.', 'Adesso balliamo in cucina. Il gatto se n\'è andato.'],
    ['hal', 'hs', 1, 3, 'Come in, come in. Bit quiet tonight. Nice and quiet.', 'Entrate, entrate. C\'è un po\' di silenzio stasera. Un bel silenzio.'],
    ['mabel', 'hs', 3, 3, 'I am thinking before I speak today. It is taking ages.', 'Oggi penso prima di parlare. Ci metto un\'eternità.'],
    ['hal', 'hs', 4, 99, 'Closing time at ten. Bring your ears. Or don\'t!', 'Si chiude alle dieci. Portate le orecchie. O magari no!'],
  ];

  // what the windows around the stories say
  const WORDS = {
    'Village stories': 'Storie del villaggio', 'Read our village stories': 'Leggi le storie del villaggio', 'Read again': 'Rileggi', 'Their own stories': 'Le loro storie', 'Close the story': 'Chiudi la storia', 'What do you say?': 'Cosa rispondete?',
    'The people of Larkhaven have lives of their own. When someone shows a heart over their head, they have something to tell you.': 'La gente di Larkhaven ha la sua vita. Quando qualcuno ha un cuore sopra la testa, ha qualcosa da raccontarvi.',
    'Nothing yet. Make friends in Larkhaven and they will start to tell you things.': 'Ancora niente. Fatevi degli amici a Larkhaven e cominceranno a raccontarvi le loro cose.',
    'The end. For now.': 'Fine. Per ora.', 'Next: give it a day or two.': 'Il seguito: tra un giorno o due.', 'They have told you enough for one day. Come back tomorrow.': 'Per oggi vi hanno raccontato abbastanza. Tornate domani.',
    '{0} has something to tell you. Look for the heart in Larkhaven.': '{0} ha qualcosa da raccontarvi. Cercate il cuore a Larkhaven.', 'Next: get to {0} hearts with {1}.': 'Il seguito: arrivate a {0} cuori con {1}.', 'Next: get to know {0} better.': 'Il seguito: conoscete meglio {0}.',
    'Chapter {0} of {1}': 'Capitolo {0} di {1}', '{0} has something to tell you': '{0} ha qualcosa da raccontarvi',
    'heard a story in the village': 'ha ascoltato una storia al villaggio', 'Kept in Menu, People, Village stories': 'La ritrovate in Menu, Persone, Storie del villaggio',
    'The bench Rowan and Agnes made. An old ruler is set into the back.': 'La panchina fatta da Rowan e Agnes. Nello schienale c\'è un vecchio righello.',
  };

  G.ISL_STORY = { ARCS, SCENES, TALKS, SAY };
  const IT = G.ISL_IT && G.ISL_IT.text; if (!IT) return;
  const add = (en, it) => { if (!(en in IT)) IT[en] = it; };
  const lines = L => { for (const l of L) if (l.q) { l.q.forEach(q => add(q[0], q[1])); l.a.forEach(lines); } else add(l[1], l[2]); };
  for (const k in ARCS) add(...ARCS[k].t); for (const s of SCENES) { add(...s.t); lines(s.L); } for (const t of TALKS) lines(t.L); for (const s of SAY) add(s[4], s[5]); for (const k in WORDS) add(k, WORDS[k]);
})(typeof self !== 'undefined' ? self : this);
