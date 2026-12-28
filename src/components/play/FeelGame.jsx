import React, { useEffect } from 'react';
import { tapSound } from '../../utils/sfx.js';
import meadow from '../../assets/dino/meadow.webp';
import Painted from '../Painted.jsx';
import PlayStage from './PlayStage.jsx';
import { useRounds } from './useRounds.js';

const FEEL = {
  happy: { face: '😀', label: 'שמח', n: 'שָׂמֵחַ' },
  sad: { face: '😢', label: 'עצוב', n: 'עָצוּב' },
  angry: { face: '😠', label: 'כועס', n: 'כּוֹעֵס' },
  scared: { face: '😨', label: 'מפחד', n: 'מְפַחֵד' },
  tired: { face: '😴', label: 'עייף', n: 'עָיֵף' },
};
const pic = (strip, frame) => <Painted strip={strip} frame={frame} />;
const emoji = (e) => <span className="play-emoji flex h-full w-full items-center justify-center leading-none">{e}</span>;
const ROUNDS = [
  { id: 'happy', pic: pic('babies', 0), title: 'חבר בא לשחק איתו', say: 'חָבֵר בָּא לְשַׂחֵק עִם הַדִּינוֹזָאוּר.', options: ['happy', 'sad'], then: 'כֵּיף לִהְיוֹת עִם חָבֵר!', helpPic: pic('things', 3) },
  { id: 'sad', pic: pic('things', 4), title: 'הדובי שלו הלך לאיבוד', say: 'הַדֻּבִּי שֶׁל הַדִּינוֹזָאוּר הָלַךְ לְאִבּוּד.', options: ['tired', 'sad', 'happy'], then: 'כְּשֶׁעֲצוּבִים, חִבּוּק עוֹזֵר.', helpPic: emoji('🤗') },
  { id: 'angry', pic: pic('drums', 3), title: 'לקחו לו את המכונית', say: 'לָקְחוּ לַדִּינוֹזָאוּר אֶת הַמְּכוֹנִית בְּאֶמְצַע הַמִּשְׂחָק.', options: ['angry', 'happy', 'tired'], then: 'כְּשֶׁכּוֹעֲסִים, נוֹשְׁמִים לְאַט וְאוֹמְרִים: אֲנִי כּוֹעֵס.', helpPic: emoji('🌬️') },
  { id: 'scared', pic: emoji('⛈️'), title: 'בחוץ יש רעם חזק', say: 'בַּחוּץ יֵשׁ רַעַם חָזָק.', options: ['happy', 'tired', 'scared'], then: 'כְּשֶׁמְּפַחֲדִים, אֶפְשָׁר לָתֵת יָד לְמִישֶׁהוּ שֶׁאוֹהֲבִים.', helpPic: emoji('🤝') },
  { id: 'tired', pic: emoji('🌙'), title: 'כבר לילה', say: 'כְּבָר לַיְלָה, וְהַדִּינוֹזָאוּר שִׂחֵק כָּל הַיּוֹם.', options: ['tired', 'angry', 'scared'], then: 'כְּשֶׁעֲיֵפִים, הוֹלְכִים לִישֹׁן.', helpPic: pic('things', 2) },
];

// What does the dinosaur feel? No feeling is wrong: another pick is accepted ("one can feel that too"), and then the
// feeling of this story lights up. Every story ends with something that helps.
export default function FeelGame(props) {
  const g = useRounds({ ...props, total: ROUNDS.length });
  const r = ROUNDS[g.step];
  const f = FEEL[r.id];
  const help = g.misses > 0;
  const say = `${r.say} מָה הַדִּינוֹזָאוּר מַרְגִּישׁ?`;
  useEffect(() => { g.speakAuto(say); }, [g.step, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (id) => {
    tapSound();
    if (id === r.id) g.solve(`הַדִּינוֹזָאוּר ${f.n}. ${r.then}`);
    else g.miss(`לִפְעָמִים מַרְגִּישִׁים גַּם ${FEEL[id].n}. עַכְשָׁו הַדִּינוֹזָאוּר ${f.n}.`);
  };
  return (
    <PlayStage id="feel" picture={meadow} title={g.solved ? <>הדינוזאור {f.label} {f.face}</> : <>{r.title}<span className="block text-base font-bold text-navy-600">מה הוא מרגיש?</span></>} say={g.solved ? `הַדִּינוֹזָאוּר ${f.n}. ${r.then}` : say} {...props}
      step={g.step} total={ROUNDS.length} solved={g.solved} last={g.last} onNext={g.next} onAgain={g.again} pose={g.solved && r.id === 'happy' ? 'cheer' : 'listen'} stageClass="flex flex-col items-center justify-evenly">
      <div key={`${g.step}${g.solved}`} className="play-story pop rounded-full bg-white/95 shadow-lg" aria-hidden>{g.solved ? r.helpPic : r.pic}</div>
      <div dir="rtl" className="flex justify-center gap-[3cqw]">
        {r.options.map((id) => (
          <button key={id} type="button" aria-label={FEEL[id].label} disabled={g.solved} onClick={() => pick(id)}
            className={`tap play-face flex flex-col items-center justify-center rounded-3xl bg-white/95 shadow-lg transition active:scale-95 ${g.solved ? (id === r.id ? '' : 'hidden') : help ? (id === r.id ? 'glow scale-105' : 'opacity-50') : ''}`}>
            <span className="leading-tight" aria-hidden>{FEEL[id].face}</span><span className="text-lg font-extrabold text-navy-800">{FEEL[id].label}</span>
          </button>
        ))}
      </div>
    </PlayStage>
  );
}
