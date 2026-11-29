// A heti kimutatás adatai: nyelvtani pontok, és hogy egy rossz válasz magyarázata melyikhez tartozik.
// A beszélgetések rossz válaszaihoz írt magyarázatokból (pl. "Múlt idő: I forgot.") kulcsszavak alapján soroljuk be,
// így a kert tudja, melyik pontnál hibázol, és melyik beszélgetés gyakoroltatja azt.

export const GRAM = {
  udv: { name: 'Udvariasság, kérés', icon: '🙏', tip: 'Could I have…? / Would you…? / please: a kérés hangneme' },
  mult: { name: 'Múlt idő, rendhagyó igék', icon: '⏳', tip: 'did + alapalak, went, found, became, ago' },
  jelen: { name: 'Egyszerű és folyamatos jelen', icon: '🔁', tip: 'it often rains / I am carrying…, szokás vagy éppen most' },
  perf: { name: 'Befejezett jelen', icon: '🔗', tip: 'have been / have worked, for és since' },
  jovo: { name: 'Jövő idő, szándék', icon: '🔮', tip: 'will, going to, I\'ll' },
  mell: { name: 'Melléknév, fokozás', icon: '📏', tip: 'cheaper, the most expensive, too big, small enough' },
  hat: { name: 'Határozószó, look/smell + melléknév', icon: '🎚', tip: 'quietly; it looks fresh, it smells wonderful' },
  szam: { name: 'Megszámlálható, many/much', icon: '🔢', tip: 'how many / how much, some, a bunch of, loaves' },
  elo: { name: 'Elöljárók, névelők', icon: '📍', tip: 'for, to, at, near, next to, without; a/the' },
  ige: { name: 'Igeszerkezetek', icon: '🧩', tip: 'would love to + ige, can/must után alapalak, állapotigék' },
  szenv: { name: 'Szenvedő szerkezet, függő beszéd', icon: '📣', tip: 'it was built, he said that…, I don\'t know who he is' },
  mond: { name: 'Kérdés, tagadás, szórend', icon: '🔀', tip: 'do you…?, I don\'t think…, a szavak sorrendje' },
  kif: { name: 'Kifejezések, szóhasználat', icon: '💬', tip: 'That\'s kind of you, made of gold, ripe vagy mature' },
  ert: { name: 'Szövegértés', icon: '👂', tip: 'mit kérdezett valójában: figyeld a kérdőszót' },
};
export const GRAM_IDS = Object.keys(GRAM);

// sorrend számít: az első találat dönt (elöl a pontosabb minták)
const RULES = [
  ['kif', /^Kifejezés|made of|prefer|both a|sorszám|bring =/i],
  ['szenv', /szenvedő|függő beszéd|függő kérdés/i],
  ['mond', /szórend|who az alany|how far/i],
  ['mell', /too (big|expensive)|enough|középfok|felsőfok|exhaust/i],
  ['hat', /(look|smell|be"?) után melléknév|határozószó|mellé nem tehetsz melléknevet/i],
  ['elo', /look (for|at)|look után for|névelő|elé nem kell the|come from/i],
  ['ige', /után nincs to|után -ing|were áll|If I were|nem ige|főnév kell|után to nélkül/i],
  ['jelen', /present simple|egyszerű jelen|folyamatos:|általános tény|szokásra|ismétlődő/i],
  ['perf', /tapasztalat|never been|jelen befejezett|befejezett jelen|present perfect|have been|have worked|időtartam|\bsince\b|\bfor a few\b/i],
  ['jovo', /jövő|\bwill\b|going to|I'll|szándék/i],
  ['mult', /past simple|múlt id|múltra|múltról|rendhagyó ige|\bdid\b|didn't|\bago\b|ezelőtt|became|found|forgot|tegnap/i],
  ['szam', /megszám|many|much|többes|\bsome\b|\bany\b|bunch|loaves|mennyiség|darabszám/i],
  ['mell', /melléknév|-er\b|the most|fokoz/i],
  ['elo', /elöljár|\bnear\b|next to|\bfor\b \(|valakinek|\bat night\b|without|with honey|\bof\b|helyhatároz/i],
  ['udv', /udvarias|nyers|parancs|felszólít|megszólít|please|could you|could i|majesty|sürget|laza|lekezelő|türelmetlen|hála|köszön|szabadkoz|körülményes|bizonytalan/i],
  ['ige', /alapalak|állapotige|\+ ige|szenvedő|\bto help\b|ige(:|\b)|agree|vonzat/i],
  ['mond', /kérdés|tagad|szórend|do you|nobody|igen\/nem|alany|tárgy/i],
  ['kif', /kifejezés|természetes|made of|golden|ripe|mature|own|jelent|összekever/i],
];
export function classify(why, lv) {
  if (lv === 'nyers' || lv === 'kor') return 'udv';
  const t = String(why || '');
  for (const [k, re] of RULES) if (re.test(t)) return k;
  return 'ert';
}
// egy beszélgetés "nyelvtani profilja": a rossz válaszai mely pontokat gyakoroltatják
export function convProfile(conv) {
  const p = {};
  for (const s of conv.steps) for (const r of s.replies) if (r[1] !== 1) { const k = classify(r[3], r[4]); p[k] = (p[k] || 0) + 1; }
  return p;
}
