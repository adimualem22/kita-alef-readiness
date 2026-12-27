// The counting game. Counting aloud in Hebrew uses the feminine numbers.
export const COUNT_ALOUD = ['', 'אַחַת', 'שְׁתַּיִם', 'שָׁלוֹשׁ', 'אַרְבַּע', 'חָמֵשׁ', 'שֵׁשׁ', 'שֶׁבַע', 'שְׁמוֹנֶה', 'תֵּשַׁע', 'עֶשֶׂר',
  'אַחַת עֶשְׂרֵה', 'שְׁתֵּים עֶשְׂרֵה', 'שְׁלוֹשׁ עֶשְׂרֵה', 'אַרְבַּע עֶשְׂרֵה', 'חֲמֵשׁ עֶשְׂרֵה', 'שֵׁשׁ עֶשְׂרֵה'];

// pic = [strip, frame]. Food goes into the bowl and is eaten; the rest is gathered in the basket.
// ask / total agree with the gender of the word, so each amount used in the game is written out.
export const COUNTABLES = {
  '🍎': { pic: ['words2', 6], food: true, label: 'תפוח', many: 'הַתַּפּוּחִים', title: 'התפוחים', ask: 'כַּמָּה תַּפּוּחִים', total: { 7: 'שִׁבְעָה תַּפּוּחִים' } },
  '🍌': { pic: ['counts', 0], food: true, label: 'בננה', many: 'הַבָּנָנוֹת', title: 'הבננות', ask: 'כַּמָּה בָּנָנוֹת', total: { 6: 'שֵׁשׁ בָּנָנוֹת' } },
  '⭐': { pic: ['counts', 1], label: 'כוכב', many: 'הַכּוֹכָבִים', title: 'הכוכבים', ask: 'כַּמָּה כּוֹכָבִים', total: { 12: 'שְׁנֵים עָשָׂר כּוֹכָבִים' } },
  '🐥': { pic: ['counts', 4], label: 'אפרוח', many: 'הָאֶפְרוֹחִים', title: 'האפרוחים', ask: 'כַּמָּה אֶפְרוֹחִים', total: { 11: 'אַחַד עָשָׂר אֶפְרוֹחִים' } },
  '🍓': { pic: ['counts', 2], food: true, label: 'תות', many: 'הַתּוּתִים', title: 'התותים', ask: 'כַּמָּה תּוּתִים', total: { 16: 'שִׁשָּׁה עָשָׂר תּוּתִים' } },
  '🌸': { pic: ['words1', 6], label: 'פרח', many: 'הַפְּרָחִים', title: 'הפרחים', ask: 'כַּמָּה פְּרָחִים', total: { 15: 'חֲמִשָּׁה עָשָׂר פְּרָחִים' } },
};
