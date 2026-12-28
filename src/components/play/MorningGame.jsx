import React, { useEffect, useState } from 'react';
import { tapSound } from '../../utils/sfx.js';
import cave from '../../assets/dino/cave.webp';
import Painted from '../Painted.jsx';
import PlayStage from './PlayStage.jsx';
import { useRounds } from './useRounds.js';

const emoji = (e) => <span className="play-emoji flex h-full w-full items-center justify-center leading-none">{e}</span>;
const STEPS = [
  { pic: <Painted strip="things" frame={2} />, label: 'קמים', then: 'בֹּקֶר טוֹב! הַדִּינוֹזָאוּר קָם מֵהַמִּטָּה.' },
  { pic: emoji('🪥'), label: 'מצחצחים שיניים', then: 'הַדִּינוֹזָאוּר מְצַחְצֵחַ שִׁנַּיִם.' },
  { pic: emoji('👕'), label: 'מתלבשים', then: 'הַדִּינוֹזָאוּר מִתְלַבֵּשׁ.' },
  { pic: emoji('🥣'), label: 'אוכלים', then: 'הַדִּינוֹזָאוּר אוֹכֵל אֲרוּחַת בֹּקֶר.' },
  { pic: emoji('🎒'), label: 'לוקחים תיק', then: 'הַדִּינוֹזָאוּר לוֹקֵחַ אֶת הַתִּיק.' },
  { pic: <Painted strip="things" frame={0} />, label: 'יוצאים', then: 'הַדִּינוֹזָאוּר יוֹצֵא לַדֶּרֶךְ. לְהִתְרָאוֹת!' },
];
// What can be chosen at each step: the next thing and something that comes later. The last step has one card.
const CARDS = [[0, 3], [4, 1], [2, 5], [3, 4], [5, 4], [5]];

// The dinosaur's morning: the whole morning stands in a row, and the child finds what comes now. A second time the row
// can be hidden, only if the child asks for it.
export default function MorningGame(props) {
  const g = useRounds({ ...props, total: 1 });
  const [at, setAt] = useState(0);
  const [hint, setHint] = useState(0); // a card of a later step was chosen
  const [blind, setBlind] = useState(false);
  const say = 'בֹּקֶר! מָה הַדִּינוֹזָאוּר עוֹשֶׂה עַכְשָׁו?';
  useEffect(() => { g.speakAuto(`${say} ${blind ? '' : 'הַשּׁוּרָה לְמַעְלָה עוֹזֶרֶת.'}`); }, [g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i) => {
    tapSound();
    if (i !== at) { setHint(1); g.speak('גַּם אֶת זֶה נַעֲשֶׂה, עוֹד מְעַט. קֹדֶם, הַתְּמוּנָה שֶׁמְּאִירָה.'); return; }
    setHint(0); setAt(at + 1);
    if (at + 1 === STEPS.length) g.solve(`${STEPS[at].then} אֵיזֶה בֹּקֶר יָפֶה!`); else g.speak(`${STEPS[at].then} וּמָה עַכְשָׁו?`);
  };
  const restart = () => { setBlind(!blind); setAt(0); setHint(0); g.again(); };
  return (
    <PlayStage id="morning" picture={cave} title={g.solved ? 'הדינוזאור מוכן לגן! ☀️' : 'מה הוא עושה עכשיו?'} say={g.solved ? 'הַדִּינוֹזָאוּר מוּכָן לַגַּן!' : say} {...props} step={0} total={1} letters={[]} solved={g.solved} last onNext={g.next}
      onAgain={restart} again={blind ? '🔁 שוב' : '🙈 בלי השורה'} pose={g.solved ? 'cheer' : 'idle'} data-at={at} stageClass="flex flex-col items-center justify-evenly">
      <div dir="rtl" className="play-row flex w-full justify-center rounded-3xl bg-white/80 shadow-lg">
        {STEPS.map((s, i) => (
          <div key={s.label} className={`play-slot relative rounded-2xl ${i < at ? 'bg-mint-100' : i === at ? 'bg-sun-200' : ''}`}>
            <div className={`h-full w-full ${i < at ? 'pop' : blind ? 'opacity-0' : i === at ? '' : 'opacity-45'}`} aria-hidden>{s.pic}</div>
            {i < at && <span className="absolute -bottom-1 -left-1 text-sm" aria-hidden>⭐</span>}
          </div>
        ))}
      </div>
      <div dir="rtl" className="flex justify-center gap-[5cqw]">
        {(CARDS[at] || []).map((i) => (
          <button key={`${at}-${i}`} type="button" aria-label={STEPS[i].label} onClick={() => pick(i)} className={`tap play-card pop flex flex-col items-center rounded-3xl bg-white/95 p-2 shadow-lg active:scale-95 ${hint ? (i === at ? 'glow' : 'opacity-50') : ''}`}>
            <span className="play-card-pic block">{STEPS[i].pic}</span><span className="text-base font-extrabold leading-tight text-navy-800">{STEPS[i].label}</span>
          </button>
        ))}
      </div>
    </PlayStage>
  );
}
