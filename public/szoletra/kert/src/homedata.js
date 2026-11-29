// A saját ház berendezése: minden bútor egy angol szó, amit már megtaláltál a kertben vagy a városban.
// Ára ezüst sékelben van; a sékel a Szólétra-pontjaidból jön (5 pont = 1 sékel), de a rangodból nem vesz el semmit.
// [szó, ikon, ár, csoport]
export const HOME_ITEMS = [
  ['rug', '🧶', 12, 'Bútorok'], ['bench', '🪑', 15, 'Bútorok'], ['bookshelf', '📚', 30, 'Bútorok'], ['ink', '🖋', 14, 'Bútorok'],
  ['lantern', '🏮', 15, 'Bútorok'], ['oven', '🔥', 35, 'Bútorok'], ['jar', '🏺', 10, 'Bútorok'], ['amphora', '🍶', 15, 'Bútorok'],
  ['flowerpot', '🪴', 8, 'Díszek'], ['palm', '🌴', 20, 'Díszek'], ['basket', '🧺', 8, 'Díszek'], ['bouquet', '💐', 10, 'Díszek'],
  ['scroll', '📜', 10, 'Díszek'], ['brazier', '🔥', 25, 'Díszek'], ['banner', '🚩', 18, 'Díszek'], ['tile', '🦁', 30, 'Díszek'],
  ['pigeon', '🕊', 15, 'Díszek'], ['fountain', '⛲', 50, 'Díszek'],
  ['umbrella', '☂', 12, 'A napok emlékei'], ['sheaf', '🌾', 10, 'A napok emlékei'], ['bunting', '🎏', 12, 'A napok emlékei'],
  ['pearl', '🦪', 30, 'A napok emlékei'], ['trumpet', '📯', 18, 'A napok emlékei'],
  ['anchor', '⚓', 20, 'Ritkaságok'], ['crown', '👑', 60, 'Ritkaságok'], ['constellation', '✨', 40, 'Ritkaságok'],
  // úti emlékek: nem lehet megvenni, a városok küldetéséért járnak (ár: -1)
  ['boardgame', '🎲', -1, 'Úti emlékek'],
];
export const HOME_BY = Object.fromEntries(HOME_ITEMS.map(r => [r[0], r]));
export const SHEKEL_PER = 5;

// vendégkönyv: a szomszéd házában hagyott üzenet (a helyes angol mondatot kell kiválasztani)
// [magyarul, helyes, [rossz, miért rossz, nyelvtani pont], [rossz, miért, pont]]
export const GUEST = [
  ['Milyen szép otthonod van!', 'What a lovely home you have!', ['How a lovely home you have!', 'Felkiáltásban főnév előtt what a… áll, a how melléknév előtt (How lovely!).', 'mond'], ['What lovely home you have!', 'Megszámlálható egyes számú főnév előtt kell az a: what a lovely home.', 'elo']],
  ['Nagyon tetszik a szőnyeged.', 'I really like your rug.', ['I really like you rug.', 'A you = te; a tiéd (birtokos) your.', 'kif'], ['I like really your rug.', 'A really az ige elé kerül: I really like…', 'mond']],
  ['Köszönöm, hogy itt lehettem.', 'Thank you for having me.', ['Thank you for have me.', 'A for után -ing alak jön: for having.', 'ige'], ['Thanks that I could be here.', 'Angolul nem köszönünk that-tel; a megszokott fordulat: Thank you for having me.', 'kif']],
  ['Holnap is benézek.', "I'll drop by again tomorrow.", ['I drop by again tomorrow.', 'Most eldöntött jövőbeli szándékra will kell: I\'ll drop by.', 'jovo'], ["I'll drop by again yesterday.", 'A yesterday tegnapot jelent, a will jövőt; nem férnek össze.', 'jovo']],
  ['Ma sok új szót tanultam.', 'I learnt a lot of new words today.', ['I learnt a lot of new word today.', 'A lot of után megszámlálható főnév többes számban áll: words.', 'szam'], ['I have learnt many new words yesterday.', 'Konkrét múltbeli időponttal (yesterday) egyszerű múlt kell, nem have learnt.', 'perf']],
  ['Gyere át hozzám is!', 'Come over to my place too!', ['Come over to my place either!', 'Az either tagadó mondatba való; állítóban too.', 'kif'], ['Come over at my place too!', 'Mozgás iránya: to my place (hova?), az at a hol? kérdésre felel.', 'elo']],
  ['Hiányoztál.', 'I missed you.', ['You missed me.', 'Fordítva: a you missed me azt jelenti, hogy én hiányoztam neked.', 'ert'], ['I have missed you yesterday.', 'Yesterday mellett egyszerű múlt: I missed you.', 'perf']],
  ['Szép napot!', 'Have a nice day!', ['Make a nice day!', 'Állandósult kifejezés: have a nice day.', 'kif'], ['Have a nice daily!', 'A daily melléknév (napi); a nap főnév: day.', 'kif']],
];
