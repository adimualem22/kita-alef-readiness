// Builders shared by assessment data and the activity library.
import { strip, NUM_HE, letterByCh, letterSound, letterSpeech } from './vocab.js';

export const wordOpt = (w, correct = false) => ({ label: strip(w.n), emoji: w.e, speechText: w.n, correct });

// Word/picture multiple choice.
export const wordQ = (speechText, prompt, answer, others, extra = {}) => ({
  kind: 'choice', speechText, prompt,
  options: [wordOpt(answer, true), ...others.map((o) => wordOpt(o))],
  speakOptions: true, ...extra,
});

// Genuine phonetic rhyme: `target` and `answer` share the stressed vowel + ending; distractors do not.
export const rhymeQ = (target, answer, distractors) => wordQ(
  `אֵיזוֹ מִלָּה מִתְחַרֶזֶת עִם ${target.n}?`, `מי מתחרז עם ${strip(target.n)}?`, answer, distractors, { visual: { t: 'big', text: target.e }, target: wordOpt(target), sayAloud: true },
);

export const numOpts = (correct, others) => [
  { label: String(correct), big: true, correct: true },
  ...others.map((n) => ({ label: String(n), big: true, correct: false })),
];

export const countQ = (emoji, n, layout, others, speechText) => ({
  kind: 'choice', speechText: speechText || 'כַּמָּה יֵשׁ כָּאן? סִפְרוּ עִם הָאֶצְבַּע.',
  prompt: 'כמה יש כאן?', visual: { t: 'emojis', emoji, n, layout, seed: n * 7 }, count: { emoji, n, layout },
  options: numOpts(n, others),
});

export const digitQ = (n, others) => ({
  kind: 'choice', speechText: `הַצְבִּיעוּ עַל הַמִּסְפָּר ${NUM_HE[n]}`, prompt: 'הצביעו על המספר',
  options: numOpts(n, others),
});

export const qtyQ = (emoji, n, others) => ({
  kind: 'choice', speechText: 'אֵיזֶה מִסְפָּר מַתְאִים לַכַּמּוּת?', prompt: 'איזה מספר מתאים?',
  visual: { t: 'emojis', emoji, n, layout: 'grid', seed: n }, options: numOpts(n, others),
});

export const compareQ = (emoji, a, b, ask) => {
  const more = ask === 'more';
  const winner = a === b ? 'equal' : (more ? (a > b ? 'a' : 'b') : (a < b ? 'a' : 'b'));
  return {
    kind: 'choice',
    speechText: a === b ? 'בְּאֵיזוֹ קְבוּצָה יֵשׁ אוֹתוֹ מִסְפָּר? אוֹ שֶׁהֵן שָׁווֹת?' : (more ? 'בְּאֵיזוֹ קְבוּצָה יֵשׁ יוֹתֵר?' : 'בְּאֵיזוֹ קְבוּצָה יֵשׁ פָּחוֹת?'),
    prompt: a === b ? 'האם יש אותו מספר?' : (more ? 'איפה יש יותר?' : 'איפה יש פחות?'),
    optionStyle: 'groups',
    options: [
      { label: 'קבוצה', visual: { t: 'emojis', emoji, n: a, layout: 'grid', seed: a }, correct: winner === 'a' },
      { label: 'קבוצה', visual: { t: 'emojis', emoji, n: b, layout: 'grid', seed: b + 3 }, correct: winner === 'b' },
      { label: 'שווה', emoji: '🟰', correct: winner === 'equal' },
    ],
  };
};

export const neighborQ = (n, dir, others) => {
  const ans = dir === 'after' ? n + 1 : n - 1;
  return {
    kind: 'choice',
    speechText: dir === 'after' ? `אֵיזֶה מִסְפָּר בָּא אַחֲרֵי ${NUM_HE[n]}?` : `אֵיזֶה מִסְפָּר בָּא לִפְנֵי ${NUM_HE[n]}?`,
    prompt: dir === 'after' ? `מה בא אחרי ${n}?` : `מה בא לפני ${n}?`,
    visual: { t: 'big', text: String(n) }, options: numOpts(ans, others),
  };
};

export const plusQ = (speechText, emoji, a, b, others) => ({
  kind: 'choice', speechText, prompt: 'כמה יש עכשיו?', visual: { t: 'plus', emoji, a, b }, options: numOpts(a + b, others),
});
export const takeQ = (speechText, emoji, n, k, others) => ({
  kind: 'choice', speechText, prompt: 'כמה נשארו?', visual: { t: 'takeaway', emoji, n, k }, options: numOpts(n - k, others),
});

const SHAPE_SPEECH = { circle: 'הָעִגּוּל', square: 'הָרִבּוּעַ', triangle: 'הַמְּשֻׁלָּשׁ', rectangle: 'הַמַּלְבֵּן' };
const COLORS = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6'];
export const shapeQ = (target, others, colorShift = 0) => {
  const all = [target, ...others];
  return {
    kind: 'choice', speechText: `הַצְבִּיעוּ עַל ${SHAPE_SPEECH[target]}`, prompt: 'הצביעו על הצורה',
    optionStyle: 'visual',
    options: all.map((s, i) => ({ label: s, visual: { t: 'shape', shape: s, color: COLORS[(i + colorShift) % 4] }, correct: s === target })),
  };
};

const REL_SPEECH = {
  above: 'הַכַּדּוּר נִמְצָא מֵעַל הַקֻּפְסָה', below: 'הַכַּדּוּר נִמְצָא מִתַּחַת לַקֻּפְסָה',
  beside: 'הַכַּדּוּר נִמְצָא לְיַד הַקֻּפְסָה', between: 'הַכַּדּוּר נִמְצָא בֵּין שְׁתֵּי הַקֻּפְסָאוֹת',
  right: 'הַכַּדּוּר נִמְצָא מִימִין לַקֻּפְסָה', left: 'הַכַּדּוּר נִמְצָא מִשְּׂמֹאל לַקֻּפְסָה',
};
export const sceneQ = (rel, others) => {
  const boxes = (r) => (r === 'between' ? 2 : 1);
  const all = [rel, ...others];
  return {
    kind: 'choice', speechText: `${REL_SPEECH[rel]}. אֵיזוֹ תְּמוּנָה מַתְאִימָה?`, prompt: 'איזו תמונה מתאימה?',
    optionStyle: 'visual',
    options: all.map((r) => ({ label: r, visual: { t: 'scene', rel: r, boxes: boxes(r) }, correct: r === rel })),
  };
};

export const patternQ = (tokens, answer, others) => ({
  kind: 'choice', speechText: 'מָה בָּא אַחֲרֵי כָּל הַתְּמוּנוֹת? בּוֹאוּ נַמְשִׁיךְ אֶת הַתַּבְנִית.', prompt: 'ממשיכים את התבנית',
  visual: { t: 'pattern', tokens: [...tokens, '?'] }, optionStyle: 'tokens',
  options: [answer, ...others].map((e, i) => ({ label: e, emoji: e, correct: i === 0 })),
});

export const oddQ = (group, odd) => ({
  kind: 'choice', speechText: 'מָה לֹא שַׁיָּךְ לַקְּבוּצָה?', prompt: 'מה לא שייך?', optionStyle: 'tokens',
  options: [...group, odd].map((e) => ({ label: e, emoji: e, correct: e === odd })),
});

export const clapQ = (word, syllables) => ({
  kind: 'clap', word, syllables,
  speechText: `הַמִּלָּה הִיא ${word.n}. בּוֹאוּ נִמְחָא כַּפַּיִם עַל כָּל הֲבָרָה.`,
  prompt: 'מוחאים כף על כל הברה',
});

export const seqQ = (speechText, cards) => ({ kind: 'sequence', speechText, prompt: 'מסדרים לפי הסיפור', cards });

export const letterQ = (ch, others) => {
  const all = [ch, ...others].map(letterByCh);
  return {
    kind: 'choice', speechText: `הַצְבִּיעוּ עַל הָאוֹת ${letterSound(letterByCh(ch))}`, prompt: 'הצביעו על האות',
    optionStyle: 'letters',
    options: all.map((l) => ({ label: l.ch, big: true, speechText: letterSpeech(l), correct: l.ch === ch })),
  };
};

// Parent-voiced instruction item (no auto-scoring).
export const listenItem = (title, speechText, text, emoji) => ({ kind: 'listen', title, speechText, text, emoji });
