// Shared Hebrew vocabulary. `n` = word with niqqud (used for speech), `e` = emoji.
export const strip = (s = '') => s.replace(/[֑-ׇ]/g, '');

const w = (n, e) => ({ n, e });

export const W = {
  balloon: w('בַּלוֹן', '🎈'), watch: w('שָׁעוֹן', '⌚'), dog: w('כֶּלֶב', '🐶'), tree: w('עֵץ', '🌳'),
  rabbit: w('אַרְנָב', '🐰'), star: w('כּוֹכָב', '⭐'), fish: w('דָּג', '🐟'), elephant: w('פִּיל', '🐘'),
  water: w('מַיִם', '💧'), sky: w('שָׁמַיִם', '🌤️'), horse: w('סוּס', '🐴'), chair: w('כִּסֵּא', '🪑'),
  glasses: w('מִשְׁקָפַיִם', '👓'), bicycle: w('אוֹפַנַּיִם', '🚲'), chick: w('אַפְרוֹחַ', '🐥'), key: w('מַפְתֵּחַ', '🔑'),
  bell: w('פַּעֲמוֹן', '🔔'), phone: w('טֶלֶפוֹן', '📞'), door: w('דֶּלֶת', '🚪'), banana: w('בַּנָּנָה', '🍌'),
  sun: w('שֶׁמֶשׁ', '☀️'), chocolate: w('שׁוֹקוֹלָד', '🍫'), cat: w('חָתוּל', '🐱'), flower: w('פֶּרַח', '🌸'),
  milk: w('חָלָב', '🥛'), rain: w('גֶּשֶׁם', '🌧️'), carrot: w('גָּזָר', '🥕'), cake: w('עֻגָּה', '🎂'),
  book: w('סֵפֶר', '📖'), house: w('בַּיִת', '🏠'), car: w('מְכוֹנִית', '🚗'), bus: w('אוֹטוֹבּוּס', '🚌'),
  sea: w('יָם', '🌊'), apple: w('תַּפּוּחַ', '🍎'), helicopter: w('הֶלִיקוֹפְּטֶר', '🚁'), tv: w('טֶלֶוִיזְיָה', '📺'),
  butterfly: w('פַּרְפַּר', '🦋'), hand: w('יָד', '✋'), moon: w('יָרֵחַ', '🌙'), grapes: w('עֲנָבִים', '🍇'),
  bear: w('דֹּב', '🐻'), ball: w('כַּדּוּר', '⚽'), pizza: w('פִּיצָה', '🍕'), cow: w('פָּרָה', '🐄'),
  turtle: w('צָב', '🐢'), monkey: w('קוֹף', '🐒'), lion: w('אַרְיֵה', '🦁'), train: w('רַכֶּבֶת', '🚂'),
  heart: w('לֵב', '❤️'), candle: w('נֵר', '🕯️'), rose: w('וֶרֶד', '🌹'), ring: w('טַבַּעַת', '💍'),
  mountain: w('הַר', '⛰️'), bed: w('מִטָּה', '🛏️'), boat: w('סִירָה', '⛵'), plane: w('מָטוֹס', '✈️'),
  strawberry: w('תּוּת', '🍓'), cookie: w('עוּגִיָּה', '🍪'), bird: w('צִפּוֹר', '🐦'), umbrella: w('מִטְרִיָּה', '☂️'),
  icecream: w('גְּלִידָה', '🍦'), zebra: w('זֶבְּרָה', '🦓'), bridge: w('גֶּשֶׁר', '🌉'), camel: w('גָּמָל', '🐪'),
  window: w('חַלּוֹן', '🪟'), olive: w('זַיִת', '🫒'), rocket: w('טִיל', '🚀'), port: w('נָמָל', '⚓'), clown: w('לֵץ', '🤡'),
  roof: w('גַּג', '🏠'), fence: w('גָּדֵר', '🚧'), wall: w('קִיר', '🧱'), pot: w('סִיר', '🍲'), wind: w('רוּחַ', '💨'), girl: w('יַלְדָּה', '👧'),
  tomato: w('עַגְבָנִיָּה', '🍅'), egg: w('בֵּיצָה', '🥚'), pencil: w('עִפָּרוֹן', '✏️'), drum: w('תֹּף', '🥁'),
};

export const NUM_HE = ['אֶפֶס', 'אֶחָד', 'שְׁנַיִם', 'שְׁלוֹשָׁה', 'אַרְבָּעָה', 'חֲמִשָּׁה', 'שִׁשָּׁה', 'שִׁבְעָה', 'שְׁמוֹנָה', 'תִּשְׁעָה', 'עֲשָׂרָה'];

export const LETTERS = [
  { ch: 'א', name: 'אָלֶף', anchor: W.lion },
  { ch: 'ב', name: 'בֵּית', anchor: W.balloon },
  { ch: 'ג', name: 'גִּימֶל', anchor: W.camel },
  { ch: 'ד', name: 'דָּלֶת', anchor: W.fish },
  { ch: 'ה', name: 'הֵא', anchor: W.mountain },
  { ch: 'ו', name: 'וָו', anchor: W.rose },
  { ch: 'ז', name: 'זַיִן', anchor: W.zebra },
  { ch: 'ח', name: 'חֵית', anchor: W.cat },
  { ch: 'ט', name: 'טֵית', anchor: W.ring },
  { ch: 'י', name: 'יוֹד', anchor: W.hand },
  { ch: 'כ', name: 'כָּף', anchor: W.dog },
  { ch: 'ל', name: 'לָמֶד', anchor: W.heart },
  { ch: 'מ', name: 'מֵם', anchor: W.water },
  { ch: 'נ', name: 'נוּן', anchor: W.candle },
  { ch: 'ס', name: 'סָמֶךְ', anchor: W.horse },
  { ch: 'ע', name: 'עַיִן', anchor: W.tree },
  { ch: 'פ', name: 'פֵּא', anchor: W.elephant },
  { ch: 'צ', name: 'צָדִי', anchor: W.turtle },
  { ch: 'ק', name: 'קוֹף', anchor: W.monkey },
  { ch: 'ר', name: 'רֵישׁ', anchor: W.train },
  { ch: 'ש', name: 'שִׁין', anchor: W.sun },
  { ch: 'ת', name: 'תָּו', anchor: W.apple },
];

// Small groups for teaching, in alphabet order.
export const LETTER_GROUPS = [['א', 'ב', 'ג', 'ד'], ['ה', 'ו', 'ז', 'ח'], ['ט', 'י', 'כ', 'ל'], ['מ', 'נ', 'ס', 'ע'], ['פ', 'צ', 'ק'], ['ר', 'ש', 'ת']];

export const letterByCh = (ch) => LETTERS.find((l) => l.ch === ch);
// Children learn a letter by its sound ("גָּ"), not by its name ("גימל"). The silent ה makes a Hebrew voice read a
// syllable: a letter standing alone would be read by its name. Names are used only in the alphabet song.
const DOTTED = 'בגדכפת';
export const letterSound = (l) => (l.ch === 'ש' ? 'שָׁה' : `${l.ch}${DOTTED.includes(l.ch) ? 'ּ' : ''}ָה`);
export const soundText = (l) => letterSound(l).slice(0, -1);
export const letterSpeech = (l) => `${letterSound(l)}, כְּמוֹ ${l.anchor.n}`;
