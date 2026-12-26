// "Instructions in the room" played in the dinosaur's cave: the child hears 2–3 steps and carries them out by tapping, in order.
// {A} = the child's dinosaur with niqqud. A thing followed by a place is carried there.
// f = frame in the strip of things. x, y = where it stands (% of the cave's width, and of its height from the bottom).
// s = size, and `to` = where the dinosaur stops next to it. `put` = where a carried thing lands on it (x, y from its foot).
export const ROOM = {
  door: { f: 0, name: 'דלת', x: 18.5, y: 43, s: 20, to: [37, 30] },
  book: { f: 1, name: 'ספר', x: 49, y: 45, s: 11, to: [47, 29], carry: true },
  bed: { f: 2, name: 'מיטה', x: 80, y: 40, s: 18, to: [56, 30], put: [0, 7.5] },
  ball: { f: 3, name: 'כדור', x: 13, y: 16, s: 10, to: [24, 23], carry: true },
  teddy: { f: 4, name: 'דובי', x: 37, y: 10.5, s: 12, to: [38, 23], carry: true },
  chair: { f: 5, name: 'כיסא', x: 63, y: 11, s: 16, to: [62, 24], put: [1, 6.5] },
  basket: { f: 6, name: 'סל', x: 87, y: 14, s: 12, to: [76, 24], put: [0, 4.5], front: true },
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
