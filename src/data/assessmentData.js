// Assessment content: Israeli MoE end-of-Gan-Hova (ages 5-6) expectations only.
// Two alternate cognitive item sets (A / B) rotate between assessment runs.
import { W, LETTER_GROUPS } from './vocab.js';
import {
  wordQ, rhymeQ, countQ, digitQ, qtyQ, compareQ, neighborQ, plusQ, takeQ, shapeQ, sceneQ, patternQ, oddQ,
  clapQ, seqQ, letterQ, listenItem, wordOpt,
} from './itemKit.js';

export const DOMAINS = {
  cognitive: { id: 'cognitive', label: 'קוגניטיבי ולימודי', short: 'קוגניטיבי', color: '#5b63e6', icon: '🧠' },
  motor: { id: 'motor', label: 'מוטורי ופיזיולוגי', short: 'מוטורי', color: '#16a888', icon: '✏️' },
  emotional: { id: 'emotional', label: 'רגשי', short: 'רגשי', color: '#f9733f', icon: '💛' },
  social: { id: 'social', label: 'חברתי', short: 'חברתי', color: '#b25bd6', icon: '🤝' },
};
export const DOMAIN_ORDER = ['cognitive', 'motor', 'emotional', 'social'];

export const AREAS = {
  literacy: { label: 'שפה ותשתית לקריאה וכתיבה', icon: '📖', domain: 'cognitive' },
  math: { label: 'חשבון וחשיבה מתמטית', icon: '🔢', domain: 'cognitive' },
  motor: { label: 'כתיבה, ציור ומוטוריקה', icon: '✏️', domain: 'motor' },
  emotional: { label: 'עולם הרגש', icon: '💛', domain: 'emotional' },
  social: { label: 'עולם החברה', icon: '🤝', domain: 'social' },
};
export const AREA_ORDER = ['literacy', 'math', 'motor', 'emotional', 'social'];

export const SKILLS = {
  syllables: { label: 'חלוקה להברות', domain: 'cognitive', area: 'literacy' },
  rhyme: { label: 'זיהוי חריזה', domain: 'cognitive', area: 'literacy' },
  openingSound: { label: 'צליל פותח', domain: 'cognitive', area: 'literacy' },
  closingSound: { label: 'צליל סוגר', domain: 'cognitive', area: 'literacy' },
  letterNames: { label: 'שמות וצלילי אותיות', domain: 'cognitive', area: 'literacy' },
  letterPairs: { label: 'הבחנה בין אותיות דומות', domain: 'cognitive', area: 'literacy' },
  alphabetSeq: { label: 'רצף האלף־בית', domain: 'cognitive', area: 'literacy' },
  storyComprehension: { label: 'הבנת הנשמע', domain: 'cognitive', area: 'literacy' },
  storySequencing: { label: 'סידור אירועי סיפור', domain: 'cognitive', area: 'literacy' },
  instructions: { label: 'הוראות בעל־פה (2–3 שלבים)', domain: 'cognitive', area: 'literacy' },
  counting: { label: 'ספירת כמויות', domain: 'cognitive', area: 'math' },
  digits: { label: 'זיהוי ספרות 1–10', domain: 'cognitive', area: 'math' },
  quantityMatch: { label: 'התאמת כמות לספרה', domain: 'cognitive', area: 'math' },
  comparison: { label: 'השוואת כמויות', domain: 'cognitive', area: 'math' },
  neighbors: { label: 'המספר שלפני ואחרי', domain: 'cognitive', area: 'math' },
  addSub: { label: 'חיבור וחיסור בחומר מוחשי', domain: 'cognitive', area: 'math' },
  shapes: { label: 'צורות גאומטריות', domain: 'cognitive', area: 'math' },
  position: { label: 'מושגי מיקום וכיוון', domain: 'cognitive', area: 'math' },
  patterns: { label: 'השלמת תבניות', domain: 'cognitive', area: 'math' },
  sorting: { label: 'מיון וסיווג', domain: 'cognitive', area: 'math' },
  writingName: { label: 'כתיבת שם פרטי', domain: 'motor', area: 'motor' },
  writingWords: { label: 'ניסיון כתיבה פונטית', domain: 'motor', area: 'motor' },
  drawPerson: { label: 'ציור אדם', domain: 'motor', area: 'motor' },
  copyShapes: { label: 'העתקת צורות', domain: 'motor', area: 'motor' },
  cutting: { label: 'גזירה', domain: 'motor', area: 'motor' },
  pencilControl: { label: 'אחיזת עיפרון ושליטה', domain: 'motor', area: 'motor' },
  grossMotor: { label: 'מוטוריקה גסה ויציבה', domain: 'motor', area: 'motor' },
  losing: { label: 'התמודדות עם הפסד ותסכול', domain: 'emotional', area: 'emotional' },
  delayedGratification: { label: 'דחיית סיפוקים', domain: 'emotional', area: 'emotional' },
  independence: { label: 'עצמאות יומיומית', domain: 'emotional', area: 'emotional' },
  transitions: { label: 'מעבר ממשחק חופשי למשימה', domain: 'emotional', area: 'emotional' },
  attention: { label: 'קשב והתמדה', domain: 'emotional', area: 'emotional' },
  rules: { label: 'קבלת סמכות וכללים', domain: 'social', area: 'social' },
  turnTaking: { label: 'משחק משותף ותורות', domain: 'social', area: 'social' },
  conflict: { label: 'התמודדות עם סכסוך', domain: 'social', area: 'social' },
  expressNeeds: { label: 'ביטוי צרכים במילים', domain: 'social', area: 'social' },
  teacherFeedback: { label: 'משוב הגננת', domain: 'social', area: 'social' },
};

export const RATINGS = [
  { id: 'easy', label: 'בקלות', value: 1 },
  { id: 'hint', label: 'עם רמז קל', value: 0.6 },
  { id: 'hard', label: 'התקשה', value: 0.25 },
];
export const BEHAVIOR_TAGS = ['מוסח', 'מתוסכל', 'זקוק לעידוד', 'ויתר מהר'];

export const SCALE = [
  { value: 4, label: 'כמעט תמיד' }, { value: 3, label: 'לרוב' },
  { value: 2, label: 'לפעמים' }, { value: 1, label: 'לעיתים רחוקות' },
];

const addIds = (id, items) => items.map((it, i) => ({ ...it, id: `${id}-${i}` }));
const itemsTask = (id, area, skill, title, icon, parentScript, items, extra = {}) =>
  ({ id, kind: 'items', domain: AREAS[area].domain, area, skill, title, icon, parentScript, items: addIds(id, items), ...extra });

// ---------- Cognitive: Version A ----------
const storyA = {
  title: 'דָּנִי וְהַכֶּלֶב',
  speechText: 'דָּנִי הָלַךְ לַגִּנָּה עִם הַכֶּלֶב שֶׁלּוֹ. הוּא מָצָא שָׁם כַּדּוּר אָדֹם. הַכֶּלֶב רָץ וְתָפַס אֶת הַכַּדּוּר. אַחַר כָּךְ דָּנִי וְהַכֶּלֶב שִׂחֲקוּ יַחַד, וְחָזְרוּ הַבַּיְתָה שְׂמֵחִים.',
  text: 'דני הלך לגינה עם הכלב שלו. הוא מצא שם כדור אדום. הכלב רץ ותפס את הכדור. אחר כך דני והכלב שיחקו יחד, וחזרו הביתה שמחים.',
};
const storyB = {
  title: 'נוֹעָה וְהַגֶּשֶׁם',
  speechText: 'נוֹעָה רָצְתָה לְהַשְׁקוֹת אֶת הַפְּרָחִים. הִיא מִלְּאָה דְּלִי בְּמַיִם. אֲבָל פִּתְאוֹם יָרַד גֶּשֶׁם גָּדוֹל! נוֹעָה צָחֲקָה וְאָמְרָה: הַגֶּשֶׁם הִשְׁקָה אֶת הַפְּרָחִים בִּשְׁבִילִי!',
  text: 'נועה רצתה להשקות את הפרחים. היא מילאה דלי במים. אבל פתאום ירד גשם גדול! נועה צחקה ואמרה: הגשם השקה את הפרחים בשבילי!',
};
const optT = (label, emoji, speechText, correct = false) => ({ label, emoji, speechText, correct });
const textQ = (speechText, prompt, opts) => ({ kind: 'choice', speechText, prompt, options: opts, speakOptions: true, optionStyle: 'cards' });

const literacy = {
  A: [
    itemsTask('syl', 'literacy', 'syllables', 'התוף של הדינוזאור', '🥁',
      'אמרו: "נשמע מילה ונתופף פעם אחת על כל חלק בה, כמו בַּ-לוֹן." הדגימו עם המילה הראשונה. אל תספרו בקול עבור הילד.',
      [clapQ(W.tree, 1), clapQ(W.dog, 2), clapQ(W.banana, 3), clapQ(W.helicopter, 4)]),
    itemsTask('rhy', 'literacy', 'rhyme', 'מילים שמתחרזות', '🎵',
      'אמרו: "נחפש מילה ששומעת דומה בסוף, כמו דג – גג." הילד בוחר תמונה. אפשר לחזור על המילים בקול ולהדגיש את הסוף.',
      [rhymeQ(W.balloon, W.window, [W.dog, W.tree]), rhymeQ(W.horse, W.bus, [W.flower, W.fish]), rhymeQ(W.cow, W.boat, [W.balloon, W.fish])]),
    itemsTask('open', 'literacy', 'openingSound', 'איך מתחילה המילה?', '🔤',
      'אמרו: "נחפש מילה שמתחילה באותו צליל." אפשר להאריך את הצליל הראשון בקול. אל תגידו את שם האות.',
      [wordQ('מָה מַתְחִיל בְּאוֹתוֹ צְלִיל כְּמוֹ בַּלוֹן?', 'מי מתחיל כמו בלון?', W.banana, [W.dog, W.tree], { visual: { t: 'big', text: W.balloon.e }, target: wordOpt(W.balloon) }),
       wordQ('מָה מַתְחִיל בְּאוֹתוֹ צְלִיל כְּמוֹ שֶׁמֶשׁ?', 'מי מתחיל כמו שמש?', W.chocolate, [W.fish, W.car], { visual: { t: 'big', text: W.sun.e }, target: wordOpt(W.sun) }),
       wordQ('מָה מַתְחִיל בְּאוֹתוֹ צְלִיל כְּמוֹ דָּג?', 'מי מתחיל כמו דג?', W.door, [W.apple, W.cat], { visual: { t: 'big', text: W.fish.e }, target: wordOpt(W.fish) })]),
    itemsTask('close', 'literacy', 'closingSound', 'איך נגמרת המילה?', '🔚',
      'אמרו: "נחפש מילה שנגמרת באותו צליל." אפשר להאריך את הצליל האחרון בקול.',
      [wordQ('מָה נִגְמָר בְּאוֹתוֹ צְלִיל כְּמוֹ כֶּלֶב?', 'מי נגמר כמו כלב?', W.milk, [W.tree, W.fish], { visual: { t: 'big', text: W.dog.e }, target: wordOpt(W.dog) }),
       wordQ('מָה נִגְמָר בְּאוֹתוֹ צְלִיל כְּמוֹ שָׁעוֹן?', 'מי נגמר כמו שעון?', W.balloon, [W.cat, W.banana], { visual: { t: 'big', text: W.watch.e }, target: wordOpt(W.watch) }),
       wordQ('מָה נִגְמָר בְּאוֹתוֹ צְלִיל כְּמוֹ סֵפֶר?', 'מי נגמר כמו ספר?', W.carrot, [W.door, W.horse], { visual: { t: 'big', text: W.book.e }, target: wordOpt(W.book) })]),
    { id: 'letters', kind: 'letterBoard', domain: 'cognitive', area: 'literacy', skill: 'letterNames', title: 'לוח האותיות', icon: '🔠',
      parentScript: 'הצביעו על כל אות ושאלו: "איך קוראים לאות הזאת?" (גם הצליל שלה נחשב נכון). לחצו על האות כדי לסמן: ירוק – ידע שם וצליל, צהוב – חלקי, אפור – עדיין לא.',
      speechText: 'בּוֹאוּ נִתְבּוֹנֵן בָּאוֹתִיּוֹת. הוֹרֶה יַצְבִּיעַ עַל אוֹת וְיִשְׁאַל אֶתְכֶם עָלֶיהָ.',
      letters: ['א', 'ב', 'כ', 'ד', 'ר', 'ח', 'ה', 'מ', 'ל', 'ש', 'ת', 'י'] },
    itemsTask('pairs', 'literacy', 'letterPairs', 'אותיות דומות', '👀',
      'אמרו את שם האות בבירור ובקשו מהילד להצביע. שימו לב אם הילד מחליף בין אותיות דומות.',
      [letterQ('ב', ['כ']), letterQ('ד', ['ר']), letterQ('ח', ['ה'])]),
    { id: 'alpha', kind: 'alphabet', start: 0, domain: 'cognitive', area: 'literacy', skill: 'alphabetSeq', title: 'שרים את האלף־בית', icon: '🎶',
      parentScript: 'אמרו: "בואו נגיד יחד את האותיות לפי הסדר, מהאות אָלֶף. תגידו כמה שאתם יודעים." אל תעזרו אלא אם הילד נתקע. רשמו עד איזו אות הגיע בהערה.',
      prompts: [{ speechText: 'בּוֹאוּ נֹאמַר אֶת הָאוֹתִיּוֹת לְפִי הַסֵּדֶר, מֵהָאוֹת אָלֶף. תֹּאמְרוּ כַּמָּה שֶׁאַתֶּם יוֹדְעִים!', text: 'אומרים את האותיות לפי הסדר מאלף' }] },
    itemsTask('story', 'literacy', 'storyComprehension', 'סיפור ושאלות', '📚',
      'הקריאו את הסיפור (או לחצו על "הקרא שוב") ושאלו את השאלות. אפשר לקרוא את הסיפור פעם נוספת אם הילד מבקש.',
      [listenItem(storyA.title, storyA.speechText, storyA.text, '🐶'),
       textQ('עִם מִי הָלַךְ דָּנִי לַגִּנָּה?', 'עם מי הלך דני לגינה?', [optT('כלב', '🐶', 'כֶּלֶב', true), optT('חתול', '🐱', 'חָתוּל'), optT('ארנב', '🐰', 'אַרְנָב')]),
       textQ('מָה מָצָא דָּנִי בַּגִּנָּה?', 'מה מצא דני?', [optT('כדור', '⚽', 'כַּדּוּר', true), optT('תפוח', '🍎', 'תַּפּוּחַ'), optT('ספר', '📖', 'סֵפֶר')]),
       textQ('מָה עָשָׂה הַכֶּלֶב עִם הַכַּדּוּר?', 'מה עשה הכלב?', [optT('רץ ותפס', '🏃', 'רָץ וְתָפַס אֶת הַכַּדּוּר', true), optT('ישן', '😴', 'יָשַׁן'), optT('אכל', '🍖', 'אָכַל')])]),
    itemsTask('storyseq', 'literacy', 'storySequencing', 'מה קרה קודם?', '🧩',
      'הזכירו את הסיפור על דני והכלב. בקשו מהילד לסדר את שלוש התמונות: התחלה, אמצע וסוף.',
      [seqQ('סַדְּרוּ אֶת הַתְּמוּנוֹת לְפִי הַסִּפּוּר עַל דָּנִי וְהַכֶּלֶב. מָה קָרָה רִאשׁוֹן?', [
        { emoji: '🚶', label: 'דני הולך לגינה', speechText: 'דָּנִי הוֹלֵךְ לַגִּנָּה' },
        { emoji: '⚽', label: 'מוצא כדור', speechText: 'דָּנִי מוֹצֵא כַּדּוּר' },
        { emoji: '🏠', label: 'חוזרים הביתה', speechText: 'חוֹזְרִים הַבַּיְתָה' }])]),
    { id: 'instr', kind: 'room', version: 'A', domain: 'cognitive', area: 'literacy', skill: 'instructions', title: 'הוראות בחדר', icon: '🏠',
      parentScript: 'אמרו כל הוראה פעם אחת בלבד, ללא הצבעה או רמזים, והסתכלו אם הילד מבצע בסדר הנכון. אפשר להתאים לחפצים בחדר.',
      prompts: [
        { speechText: 'לְכוּ אֶל הַדֶּלֶת וְאַחַר כָּךְ הָבִיאוּ לִי כָּרִית.', text: 'הוראה בת 2 שלבים: "לכו אל הדלת ואחר כך הביאו לי כרית"' },
        { speechText: 'קְחוּ כַּדּוּר, שִׂימוּ אוֹתוֹ עַל הַשֻּׁלְחָן, וְאַחַר כָּךְ קִפְצוּ פַּעֲמַיִם.', text: 'הוראה בת 3 שלבים: "קחו כדור, שימו אותו על השולחן, ואחר כך קפצו פעמיים"' }] },
  ],
  B: [
    itemsTask('syl', 'literacy', 'syllables', 'התוף של הדינוזאור', '🥁',
      'אמרו: "נשמע מילה ונתופף פעם אחת על כל חלק בה." הדגימו עם המילה הראשונה. אל תספרו בקול עבור הילד.',
      [clapQ(W.fish, 1), clapQ(W.cat, 2), clapQ(W.car, 3), clapQ(W.tv, 4)]),
    itemsTask('rhy', 'literacy', 'rhyme', 'מילים שמתחרזות', '🎵',
      'אמרו: "נחפש מילה ששומעת דומה בסוף, כמו חלון – בלון." הילד בוחר תמונה. אפשר לחזור על המילים בקול ולהדגיש את הסוף.',
      [rhymeQ(W.house, W.olive, [W.ball, W.sun]), rhymeQ(W.elephant, W.rocket, [W.cake, W.chair]), rhymeQ(W.camel, W.port, [W.apple, W.book])]),
    itemsTask('open', 'literacy', 'openingSound', 'איך מתחילה המילה?', '🔤',
      'אמרו: "נחפש מילה שמתחילה באותו צליל." אפשר להאריך את הצליל הראשון. אל תגידו את שם האות.',
      [wordQ('מָה מַתְחִיל בְּאוֹתוֹ צְלִיל כְּמוֹ פִּיל?', 'מי מתחיל כמו פיל?', W.flower, [W.milk, W.horse], { visual: { t: 'big', text: W.elephant.e }, target: wordOpt(W.elephant) }),
       wordQ('מָה מַתְחִיל בְּאוֹתוֹ צְלִיל כְּמוֹ גֶּשֶׁם?', 'מי מתחיל כמו גשם?', W.carrot, [W.chair, W.cake], { visual: { t: 'big', text: W.rain.e }, target: wordOpt(W.rain) }),
       wordQ('מָה מַתְחִיל בְּאוֹתוֹ צְלִיל כְּמוֹ סוּס?', 'מי מתחיל כמו סוס?', W.book, [W.house, W.banana], { visual: { t: 'big', text: W.horse.e }, target: wordOpt(W.horse) })]),
    itemsTask('close', 'literacy', 'closingSound', 'איך נגמרת המילה?', '🔚',
      'אמרו: "נחפש מילה שנגמרת באותו צליל." אפשר להאריך את הצליל האחרון בקול.',
      [wordQ('מָה נִגְמָר בְּאוֹתוֹ צְלִיל כְּמוֹ דֶּלֶת?', 'מי נגמר כמו דלת?', W.car, [W.dog, W.tree], { visual: { t: 'big', text: W.door.e }, target: wordOpt(W.door) }),
       wordQ('מָה נִגְמָר בְּאוֹתוֹ צְלִיל כְּמוֹ סוּס?', 'מי נגמר כמו סוס?', W.bus, [W.fish, W.sun], { visual: { t: 'big', text: W.horse.e }, target: wordOpt(W.horse) }),
       wordQ('מָה נִגְמָר בְּאוֹתוֹ צְלִיל כְּמוֹ גֶּשֶׁם?', 'מי נגמר כמו גשם?', W.sea, [W.cat, W.tree], { visual: { t: 'big', text: W.rain.e }, target: wordOpt(W.rain) })]),
    { id: 'letters', kind: 'letterBoard', domain: 'cognitive', area: 'literacy', skill: 'letterNames', title: 'לוח האותיות', icon: '🔠',
      parentScript: 'הצביעו על כל אות ושאלו: "איך קוראים לאות הזאת?" (גם הצליל שלה נחשב נכון). לחצו על האות כדי לסמן: ירוק – ידע שם וצליל, צהוב – חלקי, אפור – עדיין לא.',
      speechText: 'בּוֹאוּ נִתְבּוֹנֵן בָּאוֹתִיּוֹת. הוֹרֶה יַצְבִּיעַ עַל אוֹת וְיִשְׁאַל אֶתְכֶם עָלֶיהָ.',
      letters: ['ג', 'ו', 'ז', 'ט', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ב', 'ד'] },
    itemsTask('pairs', 'literacy', 'letterPairs', 'אותיות דומות', '👀',
      'אמרו את שם האות בבירור ובקשו מהילד להצביע. שימו לב אם הילד מחליף בין אותיות דומות.',
      [letterQ('כ', ['ב']), letterQ('ר', ['ד']), letterQ('ה', ['ח'])]),
    { id: 'alpha', kind: 'alphabet', start: 3, domain: 'cognitive', area: 'literacy', skill: 'alphabetSeq', title: 'ממשיכים את האלף־בית', icon: '🎶',
      parentScript: 'אמרו: "אני אגיד את האותיות א, ב, ג – ואתם תמשיכו משם." אל תעזרו אלא אם הילד נתקע. רשמו עד איזו אות הגיע.',
      prompts: [{ speechText: 'אֲנִי אוֹמֵר אָלֶף, בֵּית, גִּימֶל. עַכְשָׁיו תַּמְשִׁיכוּ אַתֶּם!', text: 'ההורה אומר א, ב, ג והילד ממשיך' }] },
    itemsTask('story', 'literacy', 'storyComprehension', 'סיפור ושאלות', '📚',
      'הקריאו את הסיפור (או לחצו על "הקרא שוב") ושאלו את השאלות. אפשר לקרוא את הסיפור פעם נוספת אם הילד מבקש.',
      [listenItem(storyB.title, storyB.speechText, storyB.text, '🌧️'),
       textQ('מָה רָצְתָה נוֹעָה לַעֲשׂוֹת?', 'מה רצתה נועה?', [optT('להשקות פרחים', '🌸', 'לְהַשְׁקוֹת פְּרָחִים', true), optT('לצבוע', '🎨', 'לִצְבֹּעַ'), optT('לאכול', '🍽️', 'לֶאֱכֹל')]),
       textQ('מָה יָרַד פִּתְאוֹם?', 'מה ירד פתאום?', [optT('גשם', '🌧️', 'גֶּשֶׁם', true), optT('שלג', '❄️', 'שֶׁלֶג'), optT('עלים', '🍂', 'עָלִים')]),
       textQ('אֵיךְ הִרְגִּישָׁה נוֹעָה בַּסּוֹף?', 'איך הרגישה נועה?', [optT('שמחה', '😄', 'שְׂמֵחָה', true), optT('עצובה', '😢', 'עֲצוּבָה'), optT('כועסת', '😠', 'כּוֹעֶסֶת')])]),
    itemsTask('storyseq', 'literacy', 'storySequencing', 'מה קרה קודם?', '🧩',
      'הזכירו את הסיפור על נועה והגשם. בקשו מהילדה או הילד לסדר את שלוש התמונות: התחלה, אמצע וסוף.',
      [seqQ('סַדְּרוּ אֶת הַתְּמוּנוֹת לְפִי הַסִּפּוּר עַל נוֹעָה וְהַגֶּשֶׁם. מָה קָרָה רִאשׁוֹן?', [
        { emoji: '🪣', label: 'ממלאת דלי', speechText: 'נוֹעָה מְמַלֵּאת דְּלִי' },
        { emoji: '🌧️', label: 'יורד גשם', speechText: 'יוֹרֵד גֶּשֶׁם' },
        { emoji: '😄', label: 'צוחקת', speechText: 'נוֹעָה צוֹחֶקֶת' }])]),
    { id: 'instr', kind: 'room', version: 'B', domain: 'cognitive', area: 'literacy', skill: 'instructions', title: 'הוראות בחדר', icon: '🏠',
      parentScript: 'אמרו כל הוראה פעם אחת בלבד, ללא הצבעה או רמזים, והסתכלו אם הילד מבצע בסדר הנכון. אפשר להתאים לחפצים בחדר.',
      prompts: [
        { speechText: 'קִפְצוּ פַּעֲמַיִם וְאַחַר כָּךְ שִׁבוּ עַל הַכִּסֵּא.', text: 'הוראה בת 2 שלבים: "קפצו פעמיים ואחר כך שבו על הכיסא"' },
        { speechText: 'קְחוּ סֵפֶר, שִׂימוּ אוֹתוֹ עַל הַכִּסֵּא, וְאַחַר כָּךְ טַפְּחוּ עַל הָרֹאשׁ.', text: 'הוראה בת 3 שלבים: "קחו ספר, שימו אותו על הכיסא, ואחר כך טפחו על הראש"' }] },
  ],
};

const mathScript = 'אמרו את השאלה בקול, תנו לילד לחשוב, ואל תרמזו. מותר לספור עם האצבע. אם הילד מתקשה, אמרו "בואו ננסה את הבאה".';
const mathTitles = {
  cnt: ['סופרים יחד', '🍎'], dig: ['מכירים מספרים', '🔟'], qty: ['כמות ומספר', '🍓'], cmp: ['יותר, פחות או שווה', '⚖️'],
  nb: ['לפני ואחרי', '↔️'], ws: ['סיפורי חשבון', '🎈'], shp: ['צורות', '🔷'], pos: ['איפה הכדור?', '📍'], pat: ['ממשיכים את התבנית', '🔁'], srt: ['מה לא שייך?', '🧺'],
};
const mt = (id, area, skill, items) => itemsTask(id, area, skill, mathTitles[id][0], mathTitles[id][1], mathScript, items);

const math = {
  A: [
    mt('cnt', 'math', 'counting', [countQ('🍎', 7, 'grid', [6, 8]), countQ('⭐', 12, 'scatter', [11, 13]), countQ('🍓', 16, 'scatter', [15, 14])]),
    mt('dig', 'math', 'digits', [digitQ(7, [3, 9]), digitQ(3, [8, 5]), digitQ(10, [1, 6])]),
    mt('qty', 'math', 'quantityMatch', [qtyQ('🍓', 4, [5, 3]), qtyQ('🍪', 9, [8, 6])]),
    mt('cmp', 'math', 'comparison', [compareQ('🍎', 5, 8, 'more'), compareQ('🎈', 9, 6, 'less'), compareQ('⭐', 7, 7, 'more')]),
    mt('nb', 'math', 'neighbors', [neighborQ(6, 'after', [5, 8]), neighborQ(9, 'before', [10, 7])]),
    mt('ws', 'math', 'addSub', [
      plusQ('לְדָנִי יֵשׁ שְׁלוֹשָׁה בַּלּוֹנִים. הוּא קִבֵּל עוֹד שְׁנַיִם. כַּמָּה בַּלּוֹנִים יֵשׁ לוֹ עַכְשָׁיו?', '🎈', 3, 2, [4, 6]),
      takeQ('הָיוּ שֵׁשׁ עוּגִיּוֹת עַל הַצַּלַּחַת. אָכַלְנוּ שְׁתַּיִם. כַּמָּה עוּגִיּוֹת נִשְׁאֲרוּ?', '🍪', 6, 2, [3, 5])]),
    mt('shp', 'math', 'shapes', [shapeQ('triangle', ['circle', 'square']), shapeQ('rectangle', ['triangle', 'circle'], 1), shapeQ('circle', ['square', 'rectangle'], 2), shapeQ('square', ['triangle', 'rectangle'], 3)]),
    mt('pos', 'math', 'position', [sceneQ('above', ['below', 'beside']), sceneQ('between', ['beside', 'above']), sceneQ('right', ['left', 'above'])]),
    mt('pat', 'math', 'patterns', [patternQ(['🍎', '🍌', '🍎', '🍌', '🍎'], '🍌', ['🍎', '🍇']), patternQ(['🐶', '🐶', '🐱', '🐶', '🐶'], '🐱', ['🐶', '🐰']), patternQ(['🟡', '🟢', '🟡', '🟢', '🟡'], '🟢', ['🟡', '🔴'])]),
    mt('srt', 'math', 'sorting', [oddQ(['🍎', '🍌', '🍇'], '🚗'), oddQ(['🐶', '🐱', '🐰'], '🪑')]),
  ],
  B: [
    mt('cnt', 'math', 'counting', [countQ('🍌', 6, 'grid', [5, 7]), countQ('🐥', 11, 'scatter', [10, 12]), countQ('🌸', 15, 'scatter', [14, 16])]),
    mt('dig', 'math', 'digits', [digitQ(5, [2, 8]), digitQ(9, [6, 4]), digitQ(2, [7, 10])]),
    mt('qty', 'math', 'quantityMatch', [qtyQ('🍩', 5, [4, 6]), qtyQ('🐦', 8, [9, 7])]),
    mt('cmp', 'math', 'comparison', [compareQ('🐟', 6, 9, 'more'), compareQ('🍌', 8, 5, 'less'), compareQ('🌸', 6, 6, 'more')]),
    mt('nb', 'math', 'neighbors', [neighborQ(4, 'after', [3, 6]), neighborQ(8, 'before', [9, 6])]),
    mt('ws', 'math', 'addSub', [
      plusQ('לְנוֹעָה יֵשׁ אַרְבָּעָה פְּרָחִים. הִיא קָטְפָה עוֹד שְׁלוֹשָׁה. כַּמָּה פְּרָחִים יֵשׁ לָהּ עַכְשָׁיו?', '🌸', 4, 3, [6, 8]),
      takeQ('הָיוּ שְׁמוֹנָה צִפֳּרִים עַל הָעֵץ. שָׁלוֹשׁ עָפוּ לָהֶן. כַּמָּה צִפֳּרִים נִשְׁאֲרוּ?', '🐦', 8, 3, [4, 6])]),
    mt('shp', 'math', 'shapes', [shapeQ('square', ['circle', 'triangle'], 2), shapeQ('circle', ['rectangle', 'square'], 3), shapeQ('rectangle', ['square', 'triangle']), shapeQ('triangle', ['rectangle', 'circle'], 1)]),
    mt('pos', 'math', 'position', [sceneQ('below', ['above', 'beside']), sceneQ('beside', ['between', 'below']), sceneQ('left', ['right', 'below'])]),
    mt('pat', 'math', 'patterns', [patternQ(['⭐', '⭐', '🌙', '⭐', '⭐'], '🌙', ['⭐', '☀️']), patternQ(['🚗', '🚌', '🚗', '🚌', '🚗'], '🚌', ['🚗', '🚲']), patternQ(['🟥', '🟥', '🟦', '🟥', '🟥'], '🟦', ['🟥', '🟩'])]),
    mt('srt', 'math', 'sorting', [oddQ(['🚗', '🚌', '🚲'], '🍎'), oddQ(['☀️', '🌙', '⭐'], '🐶')]),
  ],
};

// ---------- Motor ----------
const paperTask = (id, skill, title, icon, parentScript, speechText, extra = {}) =>
  ({ id, kind: 'paper', domain: 'motor', area: 'motor', skill, title, icon, parentScript, speechText, ...extra });

const motor = (set) => {
  const words = set === 'A'
    ? [{ w: { n: 'אַבָּא', e: '👨' } }, { w: W.sea }, { w: W.dog }]
    : [{ w: { n: 'אִמָּא', e: '👩' } }, { w: W.fish }, { w: W.house }];
  return [
    paperTask('writeName', 'writingName', 'כותבים את השם שלי', '✍️',
      'תנו לילד דף ריק ועיפרון. אמרו: "תכתבו את השם שלכם איך שאתם יודעים." אל תתקנו ואל תכתיבו אות אחר אות. צלמו את הדף.',
      'כִּתְבוּ אֶת הַשֵּׁם שֶׁלָּכֶם עַל דַּף, עִם עִפָּרוֹן אֲמִתִּי. אַחַר כָּךְ צַלְּמוּ אֶת הַדַּף.',
      { instruction: 'כותבים את השם הפרטי על דף נייר, בעיפרון' }),
    paperTask('writeWords', 'writingWords', 'כותבים מילים כמו ששומעים', '📝',
      'אמרו כל מילה בקול ובקשו מהילד לנסות לכתוב אותה "איך שאתם שומעים". אין צורך באיות מושלם – מחפשים צלילים שהילד שומע (למשל ים – י, ם). אל תתקנו. צלמו את הדף.',
      'נַסּוּ לִכְתֹּב אֶת הַמִּלִּים עַל הַדַּף, כְּמוֹ שֶׁאַתֶּם שׁוֹמְעִים אוֹתָן. אֵין צֹרֶךְ שֶׁיִּהְיֶה מֻשְׁלָם!',
      { instruction: 'כותבים כל מילה על הדף – ללא העתקה', words: words.map((x) => x.w) }),
    paperTask('drawPerson', 'drawPerson', 'מציירים אדם', '🧍',
      'אמרו: "תציירו אדם, כל האדם." אל תתקנו ואל תוסיפו הנחיות על חלקי גוף. אפשר לתת צבעים. צלמו את הציור.',
      'צַיְּרוּ אָדָם שָׁלֵם עַל הַדַּף. אֲנִי מַמְתִּין לִרְאוֹת אֶת הַצִּיּוּר שֶׁלָּכֶם!',
      { instruction: 'מציירים אדם שלם, בלי עזרה מההורה' }),
    paperTask('copyShapes', 'copyShapes', 'מעתיקים צורות', '🔷',
      'הראו את הצורות על המסך. הילד מעתיק כל צורה על דף נקי, אחת ליד השנייה. אל תנחו את היד. שימו לב לסגירת הצורה ולפינות. צלמו את הדף.',
      'הִסְתַּכְּלוּ עַל הַצּוּרוֹת, וְנַסּוּ לְצַיֵּר כָּל אַחַת עַל הַדַּף: עִגּוּל, רִבּוּעַ, מְשֻׁלָּשׁ וְאִקְס.',
      { instruction: 'מעתיקים את ארבע הצורות על דף', refs: 'shapes' }),
    paperTask('cutting', 'cutting', 'גוזרים עם מספריים', '✂️',
      'הדפיסו או ציירו על דף שני קווים: ישר ועגול/גלי. תנו מספריים מתאימים לילד וצפו: אחיזה, החזקת הדף ביד השנייה, דיוק. צילום – רשות.',
      'קַחוּ מִסְפָּרַיִם וּגְזְרוּ לְאֹרֶךְ הַקַּוִּים עַל הַדַּף. תַּחְזִיקוּ אֶת הַדַּף בַּיָּד הַשְּׁנִיָּה.',
      { instruction: 'גוזרים לאורך קו ישר וקו מעוגל', refs: 'cutting', optionalPhoto: true }),
    { id: 'motorObs', kind: 'observation', domain: 'motor', area: 'motor', skill: 'pencilControl', title: 'התבוננות מוטורית', icon: '👀',
      parentScript: 'מלאו לפי מה שראיתם בזמן המשימות על הדף ובמשחק קצר: דילוג על רגל אחת וזריקה ותפיסה של כדור.',
      speechText: 'עַכְשָׁיו נְשַׂחֵק מִשְׂחָקֵי תְּנוּעָה! נִקְפֹּץ עַל רֶגֶל אַחַת וְנִתְפֹּס כַּדּוּר.' },
  ];
};

export const MOTOR_OBSERVATION = {
  fine: [
    { id: 'grip', label: 'אחיזת עיפרון', options: [{ label: 'בשלה', v: 1 }, { label: 'חלקית', v: 0.5 }, { label: 'אגרופית', v: 0 }] },
    { id: 'dominance', label: 'יד דומיננטית', options: [{ label: 'קבועה', v: 1 }, { label: 'מתחלפת', v: 0.4 }] },
    { id: 'stabilize', label: 'מחזיק/ה את הדף ביד השנייה', options: [{ label: 'כן', v: 1 }, { label: 'לפעמים', v: 0.5 }, { label: 'לא', v: 0 }] },
    { id: 'pressure', label: 'לחץ עיפרון', options: [{ label: 'תקין', v: 1 }, { label: 'חזק מדי', v: 0.5 }, { label: 'חלש מדי', v: 0.5 }] },
  ],
  gross: [
    { id: 'hop', label: 'דילוג על רגל אחת', options: [{ label: 'בקלות', v: 1 }, { label: 'בקושי', v: 0.5 }, { label: 'עדיין לא', v: 0 }] },
    { id: 'catch', label: 'תפיסת כדור', options: [{ label: 'בקלות', v: 1 }, { label: 'בקושי', v: 0.5 }, { label: 'עדיין לא', v: 0 }] },
    { id: 'posture', label: 'ישיבה יציבה ליד שולחן', options: [{ label: 'יציבה', v: 1 }, { label: 'נזקק/ת לתנועה', v: 0.5 }, { label: 'מתקשה', v: 0 }] },
  ],
};

// ---------- Questionnaires (parent-gated) ----------
export const EMOTIONAL_ITEMS = [
  { id: 'emo-losing', skill: 'losing', text: 'כשהילד/ה מפסיד/ה במשחק או לא מצליח/ה במשימה – מתאושש/ת תוך זמן קצר, בלי התפרצות ארוכה.' },
  { id: 'emo-delay', skill: 'delayedGratification', text: 'מסוגל/ת להמתין לתורו/ה או לתגמול ("אחרי שנסיים נשחק") בלי להתפרץ.' },
  { id: 'emo-independence', skill: 'independence', text: 'מתלבש/ת, משתמש/ת בשירותים ומסדר/ת חפצים אישיים באופן עצמאי, עם הזכרה מינימלית.' },
  { id: 'emo-transition', skill: 'transitions', text: 'עובר/ת בקלות ממשחק חופשי לפעילות מובנית (ישיבה למשימה, מעבר בין פעילויות).' },
  { id: 'emo-attention', skill: 'attention', text: 'מצליח/ה להתמיד בפעילות מובנית אחת כ־15 דקות (עם הפסקות קצרות).' },
];
export const SOCIAL_ITEMS = [
  { id: 'soc-authority', skill: 'rules', text: 'מקבל/ת הוראות וגבולות מהגננת ומבוגרים ומציית/ת לכללים בלי התנגדות רבה.' },
  { id: 'soc-coop', skill: 'turnTaking', text: 'משחק/ת בשיתוף פעולה עם ילדים אחרים וממתין/ה לתורו/ה.' },
  { id: 'soc-conflict', skill: 'conflict', text: 'מתמודד/ת עם סכסוך עם חבר/ה במילים או בפנייה למבוגר, בלי אלימות.' },
  { id: 'soc-express', skill: 'expressNeeds', text: 'מבטא/ת צרכים ורצונות במילים כלפי ילדים ומבוגרים.' },
  { id: 'soc-teacher', skill: 'teacherFeedback', text: 'משוב הגננת: מתפקד/ת בגן באופן התואם לגיל, בכיתה ובקבוצה.' },
];

const questionnaire = (id, domain, title, icon, items, script) => ({ id, kind: 'questionnaire', domain, area: domain, skill: null, title, icon, items, parentScript: script });

// Stops that teach and are never scored.
export const LESSONS = ['learn', 'sand', 'write', 'calm', 'play'];

// The short games (components/play), as stops on the map and as tiles in the practice screen.
export const PLAY_GAMES = {
  feel: { title: 'מה הדינוזאור מרגיש?', icon: '😀' },
  turns: { title: 'תורי, תורך', icon: '🧱' },
  morning: { title: 'הבוקר של הדינוזאור', icon: '☀️' },
  tidy: { title: 'מסדרים את המערה', icon: '🧺' },
  run: { title: 'ריצה ועצירה', icon: '🚦' },
  boat: { title: 'סירת הצלילים', icon: '🚣' },
  boatEnd: { title: 'איך נגמרת המילה?', icon: '🌊' },
  train: { title: 'רכבת המספרים', icon: '🚂' },
  nest: { title: 'כמה ביצים בקן?', icon: '🥚' },
};
const playStop = (game, base) => ({ ...base, id: `play-${game}`, kind: 'play', game, letters: [0], skill: null, ...PLAY_GAMES[game] });

// Letters come first: the child meets, says, fills with sand and writes all of them, then the letter tasks, and only then sounds and syllables.
const learnLetters = LETTER_GROUPS.flatMap((letters, i) => {
  const base = { domain: 'cognitive', area: 'literacy', skill: null, letters };
  const range = `${letters[0]}–${letters[letters.length - 1]}`;
  const stops = [
    { ...base, id: `learn${i + 1}`, kind: 'learn', title: `מכירים אותיות ${range}`, icon: letters[0] },
    { ...base, id: `sand${i + 1}`, kind: 'sand', title: `אותיות בחול ${range}`, icon: '🏖️' },
    { ...base, id: `write${i + 1}`, kind: 'write', title: `כותבים אותיות ${range}`, icon: '✏️' },
  ];
  // Something else after every group: a quiet stop or a short game.
  const between = { 0: ['calm1', 'calm'], 1: ['feel'], 2: ['turns'], 3: ['calm2', 'calm'], 4: ['morning'], 5: ['tidy'] }[i];
  if (!between) return stops;
  const [id, kind = 'play'] = between;
  return [...stops, kind === 'calm' ? { ...base, id, kind, letters: [0], title: 'הר הגעש הנרגע', icon: '🌋' } : playStop(id, base)];
});
const MATH = { domain: 'cognitive', area: 'math' };
const sandNumbers = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]].map((letters, i) => (
  { id: `sandNumbers${i + 1}`, kind: 'sand', domain: 'cognitive', area: 'math', skill: null, letters, title: `מספרים בחול ${letters[0]}–${letters[4]}`, icon: '🏖️' }));
const LITERACY_ORDER = ['letters', 'pairs', 'alpha', 'syl', 'rhy', 'open', 'close', 'story', 'storyseq', 'instr'];
// The child says the letters in one game only, the eggs. These two older stops say them all again, so they are off the
// map; they appear only in the results of a journey that already has them.
const RETIRED = ['letters', 'alpha'];
const orderedLiteracy = (v, results) => [...learnLetters, ...LITERACY_ORDER.filter((id) => !RETIRED.includes(id) || results?.[id]?.done)
  .map((id) => literacy[v].find((t) => t.id === id))];

// The map passes only the version. Reports also pass the journey's results.
export function getAssessmentTasks(version = 'A', results = null) {
  const v = version === 'B' ? 'B' : 'A';
  return [
    ...orderedLiteracy(v, results), sandNumbers[0], playStop('nest', MATH), sandNumbers[1], playStop('train', MATH), ...math[v],
    playStop('run', { domain: 'motor', area: 'motor' }), ...motor(v),
    questionnaire('emotionalQ', 'emotional', 'שאלון רגשי להורים', '💛', EMOTIONAL_ITEMS, 'מלאו לפי ההתנהגות הרגילה בבית ובגן בחודש האחרון.'),
    questionnaire('socialQ', 'social', 'שאלון חברתי להורים', '🤝', SOCIAL_ITEMS, 'מלאו לפי ההתנהגות הרגילה בגן ועם חברים בחודש האחרון. מומלץ להתייעץ עם הגננת.'),
  ];
}

export const ASSESSMENT_META = {
  A: { label: 'מבדק גרסה א׳' },
  B: { label: 'מבדק גרסה ב׳' },
};
