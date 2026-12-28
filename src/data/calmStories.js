// Short stories about wanting something and not getting it now. Every answer is a good one: the child helps the
// dinosaur calm down, and then chooses what he does meanwhile.
const book = { pic: ['things', 1], label: 'ספר', then: 'הַדִּינוֹזָאוּר קוֹרֵא סֵפֶר.' };
const teddy = { pic: ['things', 4], label: 'חיבוק', then: 'הַדִּינוֹזָאוּר מְחַבֵּק אֶת הַדֻּבִּי.' };
const wait = { pic: ['things', 5], label: 'מחכים', then: 'הַדִּינוֹזָאוּר יוֹשֵׁב וּמְחַכֶּה בְּסַבְלָנוּת.' };
const ball = { pic: ['things', 3], label: 'כדור', then: 'הַדִּינוֹזָאוּר מְשַׂחֵק בַּכַּדּוּר.' };
const apple = { pic: ['words2', 6], label: 'תפוח', then: 'הַדִּינוֹזָאוּר אוֹכֵל תַּפּוּחַ.' };

export const CALM_STORIES = [
  { id: 'ball', want: ['things', 3], title: 'הדינוזאור רוצה את הכדור', say: 'הַדִּינוֹזָאוּר רוֹצֶה אֶת הַכַּדּוּר. אֲבָל עַכְשָׁו חָבֵר מְשַׂחֵק בּוֹ.', why: 'עכשיו חבר משחק בו', picks: [wait, book, teddy] },
  { id: 'tv', want: ['drums', 4], title: 'הדינוזאור רוצה טלוויזיה', say: 'הַדִּינוֹזָאוּר רוֹצֶה עוֹד טֶלֶוִיזְיָה. אֲבָל עַכְשָׁו הַטֶּלֶוִיזְיָה נָחָה.', why: 'עכשיו הטלוויזיה נחה', picks: [ball, book, teddy] },
  { id: 'chocolate', want: ['drums', 5], title: 'הדינוזאור רוצה שוקולד', say: 'הַדִּינוֹזָאוּר רוֹצֶה שׁוֹקוֹלָד. אֲבָל עַכְשָׁו אִי אֶפְשָׁר, קֹדֶם אוֹכְלִים אֲרוּחָה.', why: 'קודם אוכלים ארוחה', picks: [apple, wait, teddy] },
  { id: 'car', want: ['drums', 3], title: 'הדינוזאור רוצה מכונית חדשה', say: 'הַדִּינוֹזָאוּר רָאָה בַּחֲנוּת מְכוֹנִית. אֲבָל הַיּוֹם לֹא קוֹנִים.', why: 'היום לא קונים', picks: [ball, teddy, book] },
];
