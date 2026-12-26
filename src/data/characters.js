// Animal companions and the "lands" of the journey. `nameN` / `landN` carry niqqud for speech.
export const CHARACTERS = [
  { id: 'trex', emoji: '🦖', name: 'דינוזאור', nameN: 'הַדִּינוֹזָאוּר' },
  { id: 'lion', emoji: '🦁', name: 'אריה', nameN: 'הָאַרְיֵה' },
  { id: 'elephant', emoji: '🐘', name: 'פיל', nameN: 'הַפִּיל' },
  { id: 'monkey', emoji: '🐒', name: 'קוף', nameN: 'הַקּוֹף' },
  { id: 'rabbit', emoji: '🐰', name: 'ארנב', nameN: 'הָאַרְנָב' },
  { id: 'bear', emoji: '🐻', name: 'דוב', nameN: 'הַדֹּב' },
  { id: 'cat', emoji: '🐱', name: 'חתול', nameN: 'הֶחָתוּל' },
  { id: 'dog', emoji: '🐶', name: 'כלב', nameN: 'הַכֶּלֶב' },
  { id: 'penguin', emoji: '🐧', name: 'פינגווין', nameN: 'הַפִּינְגְוִין' },
  { id: 'owl', emoji: '🦉', name: 'ינשוף', nameN: 'הַיַּנְשׁוּף' },
  { id: 'turtle', emoji: '🐢', name: 'צב', nameN: 'הַצָּב' },
];
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS.find((c) => c.id === 'lion');

export const LANDS = {
  literacy: { name: 'יער האותיות', icon: '🌲', landN: 'יַעַר הָאוֹתִיּוֹת', bg: 'from-emerald-100 to-emerald-50' },
  math: { name: 'הר המספרים', icon: '⛰️', landN: 'הַר הַמִּסְפָּרִים', bg: 'from-sky-100 to-sky-50' },
  motor: { name: 'נחל היצירה', icon: '🏞️', landN: 'נַחַל הַיְּצִירָה', bg: 'from-cyan-100 to-cyan-50' },
  emotional: { name: 'גן הלבבות', icon: '🌷', landN: 'גַּן הַלְּבָבוֹת', bg: 'from-pink-100 to-pink-50' },
  social: { name: 'כפר החברים', icon: '🏘️', landN: 'כְּפַר הַחֲבֵרִים', bg: 'from-amber-100 to-amber-50' },
};

export const CHEERS = ['יופי!', 'איזה כיף!', 'כל הכבוד!', 'וואו, מצוין!', 'ממשיכים ביחד!'];
export const TRIES = ['בוא ננסה עוד פעם', 'אני חושב איתך…', 'כמעט! עוד ניסיון'];

// ---- Rewards: unlocked by stars. `acc` is worn by the animal, `decor` decorates its home. ----
export const REWARDS = [
  { id: 'cap', kind: 'acc', emoji: '🧢', name: 'כובע מצחייה', nameN: 'כּוֹבַע מִצְחִיָּה', at: 1 },
  { id: 'tree', kind: 'decor', emoji: '🌳', name: 'עץ גדול', nameN: 'עֵץ גָּדוֹל', at: 2 },
  { id: 'bow', kind: 'acc', emoji: '🎀', name: 'פפיון', nameN: 'פַּפִּיּוֹן', at: 3 },
  { id: 'flower', kind: 'decor', emoji: '🌻', name: 'חמניה', nameN: 'חַמָּנִיָּה', at: 4 },
  { id: 'shades', kind: 'acc', emoji: '🕶️', name: 'משקפי שמש', nameN: 'מִשְׁקְפֵי שֶׁמֶשׁ', at: 5 },
  { id: 'tent', kind: 'decor', emoji: '⛺', name: 'אוהל', nameN: 'אֹהֶל', at: 6 },
  { id: 'tophat', kind: 'acc', emoji: '🎩', name: 'כובע מגבעת', nameN: 'כּוֹבַע מִגְבַּעַת', at: 8 },
  { id: 'balloon', kind: 'decor', emoji: '🎈', name: 'בלון', nameN: 'בָּלוֹן', at: 9 },
  { id: 'headset', kind: 'acc', emoji: '🎧', name: 'אוזניות', nameN: 'אָזְנִיּוֹת', at: 12 },
  { id: 'butterfly', kind: 'decor', emoji: '🦋', name: 'פרפר', nameN: 'פַּרְפָּר', at: 14 },
  { id: 'crown', kind: 'acc', emoji: '👑', name: 'כתר', nameN: 'כֶּתֶר', at: 18 },
  { id: 'house', kind: 'decor', emoji: '🏡', name: 'בית קטן', nameN: 'בַּיִת קָטָן', at: 20 },
  { id: 'scarf', kind: 'acc', emoji: '🧣', name: 'צעיף', nameN: 'צָעִיף', at: 25 },
  { id: 'rainbow', kind: 'decor', emoji: '🌈', name: 'קשת', nameN: 'קֶשֶׁת', at: 30 },
];
export const unlockedRewards = (stars) => REWARDS.filter((r) => stars >= r.at);

// ---- Story: a new chapter every practice day. n = niqqud for speech, t = fully spelled plain text for display.
// {A} = chosen animal with niqqud ("הָאַרְיֵה"), {a} = the plain spelling ("האריה"). ----
export const STORY = [
  { tn: 'יוֹצְאִים לַדֶּרֶךְ', tt: 'יוצאים לדרך', n: 'בַּבֹּקֶר {A} קָם, לָקַח תִּיק קָטָן וְיָצָא לַמַּסָּע. הוּא רוֹצֶה לְהַגִּיעַ לְכִתָּה אָלֶף!', t: 'בבוקר {a} קם, לקח תיק קטן ויצא למסע. הוא רוצה להגיע לכיתה א׳!' },
  { tn: 'הַגֶּשֶׁר הַגָּדוֹל', tt: 'הגשר הגדול', n: '{A} הִגִּיעַ לְגֶשֶׁר גָּדוֹל שֶׁל חֲבָלִים. כְּדֵי לַעֲבֹר אֶת הַגֶּשֶׁר, הוּא צָרִיךְ עֶזְרָה.', t: '{a} הגיע לגשר גדול של חבלים. כדי לעבור את הגשר, הוא צריך עזרה.' },
  { tn: 'שִׁיר בַּיַּעַר', tt: 'שיר ביער', n: 'בַּיַּעַר הָיוּ הַרְבֵּה צִפֳּרִים. הֵן שָׁרוּ שִׁיר, וְ{A} הִקְשִׁיב וְשָׂמַח.', t: 'ביער היו הרבה ציפורים. הן שרו שיר, ו{a} הקשיב ושמח.' },
  { tn: 'הַנַּחַל הַקָּטָן', tt: 'הנחל הקטן', n: '{A} הִגִּיעַ לְנַחַל קָטָן. הוּא קָפַץ מֵאֶבֶן לְאֶבֶן, לְאַט לְאַט, עַד שֶׁעָבַר.', t: '{a} הגיע לנחל קטן. הוא קפץ מאבן לאבן, לאט לאט, עד שעבר.' },
  { tn: 'הָהָר הַגָּבוֹהַּ', tt: 'ההר הגבוה', n: 'לְיַד הַדֶּרֶךְ עָמַד הַר גָּבוֹהַּ. {A} אָמַר: אֲנִי יָכוֹל לַעֲלוֹת לְאַט לְאַט!', t: 'ליד הדרך עמד הר גבוה. {a} אמר: אני יכול לעלות לאט לאט!' },
  { tn: 'חָבֵר חָדָשׁ', tt: 'חבר חדש', n: 'עַל הָהָר {A} פָּגַשׁ חָבֵר חָדָשׁ. שְׁנֵיהֶם שִׂחֲקוּ יַחַד וְחָלְקוּ אֶת הָאֹכֶל.', t: 'על ההר {a} פגש חבר חדש. שניהם שיחקו יחד וחלקו את האוכל.' },
  { tn: 'הַכּוֹכָבִים בַּלַּיְלָה', tt: 'הכוכבים בלילה', n: 'הִגִּיעַ הָעֶרֶב. הַכּוֹכָבִים הִתְחִילוּ לְהַנְצִיץ, וְ{A} הִסְתַּכֵּל עַל הַשָּׁמַיִם.', t: 'הגיע הערב. הכוכבים התחילו להנציץ, ו{a} הסתכל על השמיים.' },
  { tn: 'הַמַּפָּה הַיְשָׁנָה', tt: 'המפה הישנה', n: '{A} מָצָא מַפָּה יְשָׁנָה. עַל הַמַּפָּה הָיָה צִיּוּר שֶׁל בֵּית סֵפֶר.', t: '{a} מצא מפה ישנה. על המפה היה ציור של בית ספר.' },
  { tn: 'כִּמְעַט שָׁם', tt: 'כמעט שם', n: '{A} כְּבָר רוֹאֶה מֵרָחוֹק אֶת הַשַּׁעַר שֶׁל הַכִּתָּה. עוֹד קְצָת וְהוּא מַגִּיעַ!', t: '{a} כבר רואה מרחוק את השער של הכיתה. עוד קצת והוא מגיע!' },
  { tn: 'כִּתָּה אָלֶף', tt: 'כיתה א׳', n: '{A} נִכְנַס לַכִּתָּה, וְהַמּוֹרָה חִיְּכָה אֵלָיו. הוּא הָיָה גֵּאֶה בְּעַצְמוֹ!', t: '{a} נכנס לכיתה, והמורה חייכה אליו. הוא היה גאה בעצמו!' },
];
export const STORY_TAIL = { n: 'בּוֹאוּ נַעֲזֹר לוֹ בַּמְּשִׂימוֹת שֶׁל הַיּוֹם!', t: 'בואו נעזור לו במשימות של היום!' };
export const fillN = (s, ch) => s.replace(/\{A\}/g, ch.nameN);
export const fillT = (s, ch) => s.replace(/\{a\}/g, `ה${ch.name}`);

// Arrival line per land in the assessment journey.
export const LAND_STORY = {
  literacy: { n: 'בַּיַּעַר הַזֶּה גָּרוֹת הָאוֹתִיּוֹת וְהַמִּלִּים. {A} רוֹצֶה לְשַׂחֵק אִתָּן!', t: 'ביער הזה גרות האותיות והמילים. {a} רוצה לשחק איתן!' },
  math: { n: 'עַל הָהָר הַזֶּה סוֹפְרִים, מַשְׁווִים וּמוֹצְאִים צוּרוֹת. {A} מוּכָן לִסְפֹּר!', t: 'על ההר הזה סופרים, משווים ומוצאים צורות. {a} מוכן לספור!' },
  motor: { n: 'לְיַד הַנַּחַל מְצַיְּרִים, גּוֹזְרִים וְכוֹתְבִים. {A} לוֹקֵחַ עִפָּרוֹן!', t: 'ליד הנחל מציירים, גוזרים וכותבים. {a} לוקח עיפרון!' },
};

// Gentle, never-failing encouragement (text shown, niqqud spoken in practice only).
export const TRY_LINES = [
  { t: 'כמעט! ננסה עוד פעם', n: 'כִּמְעַט! נְנַסֶּה עוֹד פַּעַם' },
  { t: 'אני חושב איתכם…', n: 'אֲנִי חוֹשֵׁב אִתְּכֶם' },
  { t: 'עוד ניסיון קטן!', n: 'עוֹד נִסָּיוֹן קָטָן' },
];
export const HINT_LINE = { t: 'הנה רמז קטן ✨', n: 'הִנֵּה רֶמֶז קָטָן. הַסְתַּכְּלוּ עַל מַה שֶּׁמַּנְצִיץ' };
