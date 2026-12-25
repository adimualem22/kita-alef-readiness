// "Instructions in the room" played on the screen: the child hears 2–3 steps and carries them out by tapping, in order.
// {A} = the child's animal with niqqud. A thing followed by a place is carried there.
export const ROOM = {
  door: { e: '🚪', name: 'דלת', x: 14, y: 20 },
  book: { e: '📖', name: 'ספר', x: 50, y: 20, carry: true },
  bed: { e: '🛏️', name: 'מיטה', x: 86, y: 20 },
  ball: { e: '⚽', name: 'כדור', x: 12, y: 80, carry: true },
  teddy: { e: '🧸', name: 'דובי', x: 37, y: 80, carry: true },
  chair: { e: '🪑', name: 'כיסא', x: 63, y: 80 },
  basket: { e: '🧺', name: 'סל', x: 88, y: 80 },
};

export const ROUNDS = {
  A: [
    { steps: ['door', 'bed'], n: 'שִׁלְחוּ אֶת {A} אֶל הַדֶּלֶת, וְאַחַר כָּךְ אֶל הַמִּטָּה.' },
    { steps: ['ball', 'basket'], n: 'קְחוּ אֶת הַכַּדּוּר, וְשִׂימוּ אוֹתוֹ בַּסַּל.' },
    { steps: ['teddy', 'bed', 'door'], n: 'קְחוּ אֶת הַדֻּבִּי, שִׂימוּ אוֹתוֹ עַל הַמִּטָּה, וְאַחַר כָּךְ לְכוּ אֶל הַדֶּלֶת.' },
    { steps: ['book', 'chair', 'hero'], n: 'קְחוּ אֶת הַסֵּפֶר, שִׂימוּ אוֹתוֹ עַל הַכִּסֵּא, וְאַחַר כָּךְ לַחֲצוּ עַל {A}, וְהוּא יִקְפֹּץ!' },
  ],
  B: [
    { steps: ['chair', 'door'], n: 'שִׁלְחוּ אֶת {A} אֶל הַכִּסֵּא, וְאַחַר כָּךְ אֶל הַדֶּלֶת.' },
    { steps: ['book', 'bed'], n: 'קְחוּ אֶת הַסֵּפֶר, וְשִׂימוּ אוֹתוֹ עַל הַמִּטָּה.' },
    { steps: ['ball', 'basket', 'bed'], n: 'קְחוּ אֶת הַכַּדּוּר, שִׂימוּ אוֹתוֹ בַּסַּל, וְאַחַר כָּךְ לְכוּ אֶל הַמִּטָּה.' },
    { steps: ['teddy', 'chair', 'hero'], n: 'קְחוּ אֶת הַדֻּבִּי, שִׂימוּ אוֹתוֹ עַל הַכִּסֵּא, וְאַחַר כָּךְ לַחֲצוּ עַל {A}, וְהוּא יִקְפֹּץ!' },
  ],
};
