// Ur, a Hold városa: az első úti cél Babilonból. Témakör: család, otthon, régi idők (múlt idő), iskola, múzeum, játék.
// Szavak [angol, magyar, példamondat, fordítás, szint], beszélgetések (a CONVOS formájában), a városi küldetés lépései,
// a hajóút hallás utáni kérdései és Ur királyi játékának kérdései.

export const UR_WORDS = {
  grandmother: ['grandmother', 'nagymama', 'My grandmother still bakes bread every morning.', 'A nagymamám még mindig minden reggel kenyeret süt.', 'a2'],
  grandfather: ['grandfather', 'nagyapa', 'Her grandfather used to be a fisherman.', 'A nagyapja régen halász volt.', 'a2'],
  grandson: ['grandson', 'unoka (fiú)', 'Her grandson goes to the school near the temple.', 'Az unokája a templom melletti iskolába jár.', 'b1'],
  aunt: ['aunt', 'nagynéni', 'My aunt lives in a house with a big courtyard.', 'A nagynéném egy nagy udvaros házban lakik.', 'a2'],
  cousin: ['cousin', 'unokatestvér', 'We played board games with my cousins.', 'Társasjátékoztunk az unokatestvéreimmel.', 'b1'],
  ancestor: ['ancestor', 'ős, felmenő', 'Their ancestors built this house long ago.', 'Az őseik építették ezt a házat régen.', 'b2'],
  cradle: ['cradle', 'bölcső', 'The baby was sleeping in a wooden cradle.', 'A baba egy fa bölcsőben aludt.', 'b2'],
  loom: ['loom', 'szövőszék', 'She wove a blanket on her loom.', 'Takarót szőtt a szövőszékén.', 'b2'],
  hearth: ['hearth', 'tűzhely, tűzhelyhely', 'The family sat around the hearth in the evening.', 'A család este a tűzhely körül ült.', 'b2'],
  courtyard: ['courtyard', 'belső udvar', 'All the rooms open onto the courtyard.', 'Minden szoba a belső udvarra nyílik.', 'b1'],
  doorway: ['doorway', 'ajtónyílás, kapualj', 'An old woman was sitting in the doorway.', 'Egy idős asszony ült a kapualjban.', 'b1'],
  inn: ['inn', 'fogadó', 'We stayed at a small inn near the river.', 'Egy kis fogadóban szálltunk meg a folyó közelében.', 'b1'],
  innkeeper: ['innkeeper', 'fogadós', 'The innkeeper showed us to our room.', 'A fogadós megmutatta a szobánkat.', 'b2'],
  mat: ['sleeping mat', 'gyékény, alvószőnyeg', 'Guests slept on reed mats on the roof.', 'A vendégek nádgyékényen aludtak a tetőn.', 'b1'],
  key: ['key', 'kulcs', 'Don\'t lose the key to your room!', 'Ne veszítsd el a szobád kulcsát!', 'a1'],
  school: ['school', 'iskola', 'The school was next to the temple.', 'Az iskola a templom mellett volt.', 'a1'],
  pupil: ['pupil', 'tanuló, diák', 'The pupils copied the teacher\'s sentences.', 'A tanulók lemásolták a tanító mondatait.', 'b1'],
  schoolmaster: ['schoolmaster', 'tanító, iskolamester', 'The schoolmaster checked every tablet.', 'A tanító minden táblát átnézett.', 'b2'],
  stylus: ['stylus', 'íróvessző', 'He wrote on the wet clay with a reed stylus.', 'Nádból készült íróvesszővel írt a nedves agyagra.', 'b2'],
  lesson: ['lesson', 'tanóra, lecke', 'The lesson started at sunrise.', 'A tanóra napkeltekor kezdődött.', 'a2'],
  homework: ['homework', 'házi feladat', 'He forgot his homework at home again.', 'Megint otthon felejtette a házi feladatát.', 'a2'],
  museum: ['museum', 'múzeum', 'The princess opened a small museum next to the temple.', 'A hercegnő egy kis múzeumot nyitott a templom mellett.', 'a2'],
  curator: ['curator', 'múzeumi gondnok, kurátor', 'The curator wrote a label for every object.', 'A kurátor minden tárgyhoz címkét írt.', 'b2'],
  label: ['label', 'címke, felirat', 'Read the label before you touch anything!', 'Olvasd el a feliratot, mielőtt bármihez hozzányúlsz!', 'b1'],
  statue: ['statue', 'szobor', 'An old statue of a king stood in the corner.', 'Egy régi királyszobor állt a sarokban.', 'a2'],
  helmet: ['helmet', 'sisak', 'The golden helmet belonged to a king.', 'Az aranysisak egy királyé volt.', 'b1'],
  exhibit: ['exhibit', 'kiállítási tárgy', 'This exhibit is more than a thousand years old.', 'Ez a kiállítási tárgy több mint ezeréves.', 'b2'],
  boardgame: ['board game', 'társasjáték', 'The Royal Game of Ur is one of the oldest board games.', 'Ur királyi játéka az egyik legrégebbi társasjáték.', 'a2'],
  dice: ['dice', 'dobókocka', 'Throw the dice and move your piece.', 'Dobj a kockával, és lépj a bábuddal.', 'a2'],
  rosette: ['rosette', 'rozetta, virágminta', 'If you land on a rosette, you can throw again.', 'Ha rozettára lépsz, újra dobhatsz.', 'b2'],
  moon: ['moon', 'hold', 'The moon god Nanna protected the city of Ur.', 'Nanna, a holdisten védte Ur városát.', 'a1'],
  priestess: ['priestess', 'papnő', 'The high priestess lived next to the temple.', 'A főpapnő a templom mellett lakott.', 'b2'],
  offering: ['offering', 'áldozati ajándék', 'People brought offerings of bread and dates.', 'Az emberek kenyeret és datolyát hoztak áldozati ajándékul.', 'b2'],
  ruin: ['ruin', 'rom', 'Many of the old houses are ruins now.', 'A régi házak közül sok ma már rom.', 'b1'],
  quay: ['quay', 'rakpart', 'The big ship stopped at the quay.', 'A nagy hajó a rakparton állt meg.', 'b2'],
  grove: ['grove', 'liget', 'We rested in a grove of date palms.', 'Egy datolyapálma-ligetben pihentünk meg.', 'b2'],
};

// a hajóskapitányok: Babilonban és Urban (az utazás menüje)
export const CAPTAINS = {
  captain: { name: 'Tabni-Ea, a hajóskapitány', hello: ['My big ship sails down the river to the sea. Where would you like to go?', 'A nagy hajóm a folyón lefelé, a tengerig hajózik. Hová szeretnél menni?'] },
  urcaptain: { name: 'Ziusudra, a hajóskapitány', hello: ['Welcome to Ur, the city of the Moon! When you are ready, I can take you back.', 'Üdv Urban, a Hold városában! Ha készen állsz, visszaviszlek.'] },
};

// úti célok a kapitány térképén (csak Ur nyitott; a többi később jön)
export const DESTS = [
  { id: 'ur', name: 'Ur', sub: 'a Hold városa · család, otthon, régi idők', icon: '🌙', x: .70, y: .74, tier: 1 },
  { id: 'dilmun', name: 'Dilmun', sub: 'gyöngyhalászok szigete · kereskedés', icon: '🦪', x: .88, y: .93, soon: true },
  { id: 'memphis', name: 'Egyiptom', sub: 'Memphisz · orvosnál, egészség', icon: '𓂀', x: .08, y: .86, soon: true },
  { id: 'sardis', name: 'Szardisz', sub: 'az első érmék · pénz, bank', icon: '🪙', x: .10, y: .12, soon: true },
  { id: 'tyre', name: 'Türosz', sub: 'bíborfestők · mesterségek, munka', icon: '🟣', x: .14, y: .42, soon: true },
  { id: 'susa', name: 'Szúsza', sub: 'a Királyi út · útbaigazítás, szállás', icon: '🛣', x: .84, y: .52, soon: true },
  { id: 'nineveh', name: 'Ninive romjai', sub: 'régészkedés · múlt idő, szenvedő szerkezet', icon: '🏺', x: .55, y: .10, soon: true },
];

// a hajóút közben: a kapitány mesél, a végén egy hallás utáni kérdés [angol, magyar] ... [angol, magyar, [válaszok], helyes]
export const VOYAGE = {
  ur: [
    ['We are sailing south now. The river is slow and wide here.', 'Most délnek hajózunk. A folyó itt lassú és széles.'],
    ['Look at the water buffaloes in the reeds! Farmers use them in the fields.', 'Nézd a vízibivalyokat a nádasban! A földművesek a földeken dolgoztatják őket.'],
    ['In Ur, the people pray to Nanna, the god of the moon. You will see his great ziggurat from far away.', 'Urban Nannához, a holdistenhez imádkoznak. Az ő nagy zikkuratját már messziről látni fogod.',
      ['Ur népe a napistenhez imádkozik.', 'Ur istene Nanna, a holdisten, és a zikkuratja messziről látszik.', 'A zikkuratot csak közelről lehet látni.'], 1],
  ],
  bab: [
    ['Now we sail north, against the current. It takes a little longer.', 'Most észak felé hajózunk, árral szemben. Ez kicsit tovább tart.'],
    ['Did you enjoy Ur? I was born there, you know. My grandmother still lives near the quay.', 'Tetszett Ur? Tudod, ott születtem. A nagymamám még mindig a rakpart közelében lakik.'],
    ['Soon you will see the walls of Babylon and the top of the great tower.', 'Hamarosan meglátod Babilon falait és a nagy torony csúcsát.',
      ['A kapitány Babilonban született.', 'A kapitány nagymamája Urban lakik, a rakpart közelében.', 'A kapitány most járt először Urban.'], 1],
  ],
};
// a hajóút ára: egy angol szó (mint a révésznél), a babiloni kapitány kérdezi
export const FARE_UR = ['quay', 'inn', 'key', 'moon', 'museum', 'school', 'grandmother', 'dice'];

// a városi küldetés: "Ur emlékei"; minden lépés egy szereplőnél zárul (beszélgetés vagy a játék megnyerése)
export const UR_QUEST = [
  { npc: 'urcaptain', hu: 'Beszélj Ziusudra kapitánnyal a rakparton', sub: 'érkezés Urba' },
  { npc: 'innkeeper', hu: 'Foglalj szobát a Hold fogadójában', sub: 'a rakparttól keletre, az utca északi oldalán' },
  { npc: 'grandma', hu: 'Látogasd meg Ninsubur nagymamát', sub: 'a kapualjában ül, az utca déli oldalán' },
  { npc: 'teacher', hu: 'Vidd el az unokája táblaját az iskolába', sub: 'az iskola a szent körzet előtt, délen' },
  { npc: 'ennigaldi', hu: 'Segíts Ennigaldinak a múzeumban', sub: 'a szent körzetben, a kaputól délre' },
  { npc: 'gamer', hu: 'Győzd le Lu-Nannát Ur királyi játékában', sub: 'a fogadó udvarán' },
  { npc: 'moonpriest', hu: 'Mássz fel a zikkuratra a holdpaphoz', sub: 'a Hold temploma a legfelső teraszon' },
];

const R = (t, ok, re, why, lv) => lv ? [t, ok, re, why, lv] : why ? [t, ok, re, why] : [t, ok, re];
export const UR_CONVOS = {
  urcaptain: [
    { title: 'Érkezés Urba', steps: [
      { say: 'Here we are! This is Ur. Have you ever been here before?', hu: 'Megérkeztünk! Ez Ur. Jártál már itt korábban?', replies: [
        R("No, I haven't. It's my first time here.", 1, 'Then you will love it. The city is very old.'),
        R("No, I didn't went here.", 0, 'Hmm? You mean you have never been here?', 'Tapasztalatra a befejezett jelen kell: I have never been here / No, I haven\'t.'),
        R('Yes, I am here now.', 0, 'Of course you are here now! I asked about before.', 'Azt kérdezte, jártál-e itt KORÁBBAN, nem azt, hogy most itt vagy.')] },
      { say: 'Where are you going to stay tonight?', hu: 'Hol fogsz ma éjjel megszállni?', replies: [
        R("I'm going to look for an inn near the quay.", 1, 'Good idea. The Moon Inn is just up the street.'),
        R('I stayed at an inn yesterday.', 0, 'Yesterday? I asked about tonight!', 'A jövőről kérdezett (tonight): I\'m going to stay / I\'ll stay.'),
        R('I am staying tonight yesterday.', 0, 'Ha! Tonight or yesterday?', 'A tonight és a yesterday ellentmond egymásnak. Jövő: I\'m going to stay at...')] },
    ], bye: ['The Moon Inn is the house with the blue door. Enjoy Ur!', 'A Hold fogadója a kék ajtós ház. Érezd jól magad Urban!'] },
  ],
  innkeeper: [
    { title: 'Szobafoglalás', steps: [
      { say: 'Welcome to the Moon Inn! How can I help you?', hu: 'Üdv a Hold fogadójában! Miben segíthetek?', replies: [
        R("I'd like a room for two nights, please.", 1, 'Of course. A room on the roof or near the courtyard?'),
        R('Give me room. Two night.', 0, 'Hmm, a little polite word would be nice, my friend.', 'Kérésnél udvariasabb: I\'d like a room, please. És a night többes száma nights.', 'nyers'),
        R('I would like to be a room.', 0, 'Be a room? Ha! You want to STAY in a room.', 'Nem szoba akarsz lenni: I\'d like a room / I\'d like to stay.')] },
      { say: 'The roof is cooler at night, but the courtyard is quieter. Which do you prefer?', hu: 'A tetőn éjjel hűvösebb, de az udvar felé csendesebb. Melyiket szeretnéd inkább?', replies: [
        R("I prefer the roof. I like sleeping under the stars.", 1, 'A good choice. Here is your key. Breakfast is at sunrise.'),
        R('I prefer more quieter.', 0, 'Quieter, you mean? Then the courtyard room.', 'A quiet fokozása quieter, a more nem kell mellé.'),
        R('Yes, I prefer.', 0, 'Yes... but which one?', 'Választást kért: I prefer the roof / the courtyard.')] },
    ] },
    { title: 'Reggeli a fogadóban', steps: [
      { say: 'Good morning! Did you sleep well?', hu: 'Jó reggelt! Jól aludtál?', replies: [
        R('Yes, thank you. It was very quiet.', 1, 'I am glad. Would you like some bread and dates?'),
        R('Yes, I sleeped very well.', 0, 'Slept, my friend, slept! But I am glad.', 'A sleep rendhagyó: sleep, slept, slept.'),
        R('Yes, I sleep well every day tomorrow.', 0, 'Every day tomorrow? You are still dreaming!', 'Múltról kérdezett: Yes, I slept well.')] },
      { say: 'What are you going to do today?', hu: 'Mit fogsz ma csinálni?', replies: [
        R("I'm going to visit the museum and the ziggurat.", 1, 'Wonderful. Princess Ennigaldi will be happy to see a visitor.'),
        R('I visited the museum today tomorrow.', 0, 'Today, tomorrow... which one?', 'Tervről kérdezett: I\'m going to visit...'),
        R('I go museum.', 0, 'To the museum? Good, but say it fully.', 'Terv: I\'m going to go to the museum. A to elöljáró nem maradhat el.')] },
    ] },
  ],
  grandma: [
    { title: 'Ninsubur nagymama', steps: [
      { say: 'Come, sit with me, young one. Do you have a big family?', hu: 'Gyere, ülj le mellém, fiatal barátom. Nagy a családod?', replies: [
        R('Not very big. I have one brother and two cousins.', 1, 'Cousins are good. My cousins were my best friends when I was a girl.'),
        R('Yes, I have many family.', 0, 'Many family? You mean a big family, dear.', 'A family egy egység: a big family, nem many family.'),
        R('My family is having big.', 0, 'Is having big? You mean it is big?', 'Állapotnál egyszerű jelen: My family is big.')] },
      { say: 'When I was young, I lived in a house by the river. Where did you grow up?', hu: 'Fiatal koromban egy folyóparti házban laktam. Te hol nőttél fel?', replies: [
        R('I grew up in a small town with a big garden.', 1, 'A garden! Then you know how to grow dates, I hope.'),
        R('I growed up in a small town.', 0, 'Grew, dear. Grow, grew, grown.', 'A grow rendhagyó: grew, grown.'),
        R('I grow up in a small town now.', 0, 'Now? But you are already grown up!', 'A múltról kérdezett: I grew up in...')] },
    ], bye: ['Oh, and my grandson forgot his homework again! Please take this tablet to the school.', 'Ó, és az unokám megint itthon felejtette a házi feladatát! Kérlek, vidd el ezt a táblát az iskolába.'] },
    { title: 'A nagyapa története', steps: [
      { say: 'My husband was a fisherman. Every morning he went out on the river before sunrise.', hu: 'A férjem halász volt. Minden reggel napkelte előtt kiment a folyóra.', replies: [
        R('Did he catch a lot of fish?', 1, 'Oh yes. Once he caught a fish as big as a child!'),
        R('Did he caught a lot of fish?', 0, 'Caught? After did we say catch, dear.', 'Did után az ige alapalakja jön: Did he catch...?'),
        R('He is catching fish every morning?', 0, 'He WAS a fisherman, dear. Long ago.', 'A múltról beszél: Did he catch...?')] },
      { say: 'Now my grandson wants to be a scribe, not a fisherman. Times change, don\'t they?', hu: 'Most az unokám írnok akar lenni, nem halász. Változnak az idők, igaz?', replies: [
        R("They do. But stories like yours don't change.", 1, 'You have a kind heart. Come back any time.'),
        R("Yes, the times is changing.", 0, 'Times ARE changing, dear. Times is plural.', 'A times többes szám: times are changing.'),
        R('No, they don\'t never change.', 0, 'Never or not? You confuse me!', 'Dupla tagadás: they never change vagy they don\'t change.')] },
    ] },
  ],
  teacher: [
    { title: 'Az elfelejtett házi feladat', steps: [
      { say: 'Yes? This is a school. Are you looking for someone?', hu: 'Igen? Ez egy iskola. Keresel valakit?', replies: [
        R("Yes. Ninsubur's grandson forgot his homework. I brought it.", 1, 'Again! Thank you. Ninsubur is too good to that boy.'),
        R('Yes. I bringed the homework of the boy.', 0, 'Brought, not bringed. But thank you.', 'A bring rendhagyó: brought.'),
        R("I'm looking for the homework's grandmother.", 0, "The homework's grandmother? Ha! Try again.", 'Fordított birtokos: a nagymama unokájának a feladata. Ninsubur\'s grandson forgot his homework.')] },
      { say: 'In this school the pupils write on clay every day. Did you go to school when you were a child?', hu: 'Ebben az iskolában a tanulók minden nap agyagra írnak. Te jártál iskolába gyerekkorodban?', replies: [
        R('Yes, I did. But we wrote on wax tablets, not clay.', 1, 'Wax? How strange. Clay is better: it lasts for ever.'),
        R('Yes, I goed to school.', 0, 'Went, my friend. Go, went, gone.', 'A go múlt ideje went.'),
        R('Yes, I am going to school when I was child.', 0, 'You are going now? Or did you go then?', 'Múlt: Yes, I went to school / Yes, I did.')] },
    ], bye: ['Here, take this tablet to Princess Ennigaldi. She asked for my best pupil\'s work.', 'Tessék, vidd el ezt a táblát Ennigaldi hercegnőnek. A legjobb tanulóm munkáját kérte.'] },
    { title: 'Egy tanóra', steps: [
      { say: 'Today\'s lesson: the past. Tell me, what did you do yesterday?', hu: 'A mai lecke: a múlt. Mondd, mit csináltál tegnap?', replies: [
        R('I walked by the river and talked to an old fisherman.', 1, 'Two past forms, both correct. Very good!'),
        R('I walk by the river yesterday.', 0, 'Walk? Yesterday needs the past: walked.', 'Tegnap = múlt idő: I walked.'),
        R('I did walked by the river.', 0, 'Did walked? Just walked, my friend.', 'Állító mondatban nem kell did: I walked.')] },
      { say: 'Good. And what were you doing when the sun went down?', hu: 'Jó. És mit csináltál éppen, amikor lement a nap?', replies: [
        R('I was sitting on the roof and watching the sky.', 1, 'Excellent! "Was sitting": an action in progress. You are a good pupil.'),
        R('I sat on the roof when the sun was going down.', 1, 'Also good! You know your tenses.'),
        R('I am sitting on the roof.', 0, 'Am? It was yesterday evening!', 'Múltbeli folyamat: I was sitting...')] },
    ] },
  ],
  ennigaldi: [
    { title: 'Ennigaldi múzeuma', steps: [
      { say: 'Ah, the schoolmaster sent you! Welcome to my museum. I collect things from the old kings of Ur. What do you think of it?', hu: 'Á, a tanító küldött! Üdv a múzeumomban. Ur régi királyainak tárgyait gyűjtöm. Mit szólsz hozzá?', replies: [
        R("It's amazing. How old are these objects?", 1, 'Some of them are more than a thousand years old!'),
        R("It's amazing. How many old are they?", 0, 'How OLD, my friend. We ask "how old".', 'Életkorra: How old...? A how many megszámlálható dolgokra kell.'),
        R('I think it is a museum.', 0, 'Yes... it is. But do you like it?', 'Véleményt kérdezett: It\'s amazing / I like it.')] },
      { say: 'This golden helmet was found in an old tomb. It was made for a king. Can you read the label?', hu: 'Ezt az aranysisakot egy régi sírban találták. Egy királynak készült. El tudod olvasni a feliratot?', replies: [
        R('It says the helmet was made more than two thousand years ago.', 1, 'Yes! You read very well.'),
        R('It says the helmet made two thousand years ago.', 0, 'Made BY whom? It WAS made: the helmet did not make anything.', 'Szenvedő szerkezet: the helmet was made...'),
        R('It says the king is making the helmet.', 0, 'The king? He died long, long ago!', 'Régen készült: it was made, szenvedő múlt.')] },
    ] },
    { title: 'Címkék a tárgyakon', steps: [
      { say: 'I write a label for every object, so that people in the future will remember. Why do you think that is important?', hu: 'Minden tárgyhoz címkét írok, hogy a jövő emberei emlékezzenek. Szerinted miért fontos ez?', replies: [
        R('Because without labels, nobody would know their stories.', 1, 'Exactly. Objects without stories are just stones.'),
        R('Because the labels is beautiful.', 0, 'The labels ARE... but beauty is not the reason.', 'Többes szám: the labels are. És az okot kérdezte.'),
        R('Because I don\'t know.', 0, 'Ha! That is not a reason, my friend.', 'A because után okot mondj, ne azt, hogy nem tudod.')] },
      { say: 'If you could put one object from your life in my museum, what would it be?', hu: 'Ha a te életedből egy tárgyat tehetnél a múzeumomba, mi lenne az?', replies: [
        R('I would choose my grandfather\'s old fishing knife.', 1, 'A grandfather\'s knife! A fine exhibit with a good story.'),
        R('I will choose a stone.', 0, 'Will? I asked "would": it is only an idea.', 'Feltételes kérdésre feltételes válasz: I would choose...'),
        R('I would chose a stone.', 0, 'Choose, not chose, after would.', 'A would után az alapalak jön: would choose.')] },
    ], bye: ['Thank you, friend. Now, if you want to see a really old game, go to the inn. Lu-Nanna plays the Royal Game every evening.', 'Köszönöm, barátom. Ha egy igazán régi játékot akarsz látni, menj a fogadóba. Lu-Nanna minden este a királyi játékot játssza.'] },
  ],
  gamer: [
    { title: 'Ki az a Lu-Nanna?', steps: [
      { say: 'Do you know the Royal Game? My father taught me when I was five.', hu: 'Ismered a királyi játékot? Apám tanította meg, amikor ötéves voltam.', replies: [
        R("No, I don't. Could you teach me?", 1, 'Of course! Sit down. It is easy to learn but hard to win.'),
        R("No, I didn't know.", 0, 'Did you not? You still don\'t know it now, right?', 'Most nem ismered: No, I don\'t (jelen idő).'),
        R('Yes, my father teached me.', 0, 'Taught, my friend. Teach, taught, taught.', 'A teach rendhagyó: taught.')] },
    ] },
  ],
  moonpriest: [
    { title: 'A Hold temploma', steps: [
      { say: 'You climbed all the steps! Not many visitors come up here. Why did you come?', hu: 'Felmásztál az összes lépcsőn! Kevés látogató jön fel ide. Miért jöttél?', replies: [
        R('I wanted to see the city from above.', 1, 'Then look: the river, the palms, the houses of Ur. All of it under the moon.'),
        R('Because I want see the city.', 0, 'You want TO see... and you wanted, because you are already here.', 'want to + ige, és múltban: I wanted to see...'),
        R('I was climbing because I climbed.', 0, 'Ha! That is a riddle, not a reason.', 'Okot kérdezett: I wanted to see the city.')] },
      { say: 'What will you remember about Ur when you go home?', hu: 'Mire fogsz emlékezni Urból, amikor hazamész?', replies: [
        R("I'll remember the old grandmother and her stories.", 1, 'Then Ur will remember you too. Here is a gift from the city: a Royal Game board.'),
        R('I remembered the grandmother.', 0, 'Remembered? You have not left yet!', 'Jövőről kérdezett: I\'ll remember...'),
        R('I will remember of the grandmother.', 0, 'Remember OF? Just remember the grandmother.', 'A remember után nem kell of.')] },
    ], bye: ['Go in peace, traveller. The moon will light your way home.', 'Menj békével, utazó. A Hold megvilágítja az utad hazafelé.'] },
  ],
};

// a babiloni kapitány beszélgetése (ha nem utazni akarsz)
UR_CONVOS.captain = [
  { title: 'A nagy hajó', steps: [
    { say: 'This is the biggest ship on the river. It can carry forty sacks of grain. Have you ever sailed on a ship like this?', hu: 'Ez a legnagyobb hajó a folyón. Negyven zsák gabonát tud vinni. Hajóztál már ilyen hajón?', replies: [
      R("No, never. But I'd love to.", 1, 'Then come with me one day. Ur is only three days away.'),
      R('No, I never sailed never.', 0, 'Never, never? One "never" is enough!', 'Dupla tagadás: I have never sailed.'),
      R('Yes, I sail it tomorrow.', 0, 'Tomorrow? I asked about the past.', 'Tapasztalat: I have sailed / I have never sailed.')] },
  ] },
];
UR_CONVOS.urcaptain.push({ title: 'Ur kikötője', steps: [
  { say: 'Ur was once a city by the sea. Now the sea is far away. Did you know that?', hu: 'Ur egykor tengerparti város volt. Most a tenger messze van. Tudtad ezt?', replies: [
    R("No, I didn't. What happened?", 1, 'The river brought mud for hundreds of years, and the land grew.'),
    R("No, I don't knew.", 0, "Didn't know, my friend.", 'Múlt tagadás: I didn\'t know.'),
    R('Yes, the sea is going away now.', 0, 'Now? It happened very slowly, long ago.', 'Múltbeli folyamat: it moved away long ago.')] },
] });

// Ur királyi játéka: rozettán (plusz dobás) vagy ütéskor egy gyors angol kérdés; a rendhagyó igék múlt ideje és Ur szavai
export const IRREG = [['go', 'went'], ['see', 'saw'], ['take', 'took'], ['give', 'gave'], ['come', 'came'], ['eat', 'ate'], ['drink', 'drank'], ['write', 'wrote'], ['read', 'read'], ['find', 'found'], ['buy', 'bought'], ['bring', 'brought'], ['think', 'thought'], ['teach', 'taught'], ['catch', 'caught'], ['sleep', 'slept'], ['sit', 'sat'], ['stand', 'stood'], ['grow', 'grew'], ['throw', 'threw'], ['win', 'won'], ['lose', 'lost'], ['speak', 'spoke'], ['tell', 'told'], ['make', 'made'], ['build', 'built'], ['begin', 'began'], ['swim', 'swam'], ['know', 'knew'], ['forget', 'forgot']];
export const GAME_LINES = {
  start: ['Let\'s play! You are white, I am black. Throw the dice!', 'Játsszunk! Te vagy a fehér, én a fekete. Dobj!'],
  myRosette: ['A rosette! I throw again.', 'Rozetta! Újra dobok.'],
  capture: ['Ha! I captured your piece. Back to the start!', 'Ha! Leütöttem a bábudat. Vissza a startra!'],
  captured: ['Oh no! You captured my piece!', 'Jaj ne! Leütötted a bábumat!'],
  nomove: ['I can\'t move. Your turn.', 'Nem tudok lépni. Te jössz.'],
  win: ['You won! You are a real player of the Royal Game.', 'Nyertél! Igazi királyi játékos vagy.'],
  lose: ['I won this time. Play again?', 'Most én nyertem. Még egy kört?'],
  zero: ['Zero! Bad luck.', 'Nulla! Nincs szerencséd.'],
};
