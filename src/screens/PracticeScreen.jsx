import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { DOMAINS, DOMAIN_ORDER } from '../data/assessmentData.js';
import { pickToday } from '../utils/planEngine.js';
import ActivityPlayer from './ActivityPlayer.jsx';
import { StoryChapter } from '../components/StoryCards.jsx';
import RewardWatcher from '../components/RewardWatcher.jsx';
import Companion from '../components/Companion.jsx';
import SpeakStage from './SpeakStage.jsx';
import { useBack } from '../hooks/useBack.js';
import CalmTv from '../components/CalmTv.jsx';
import { RestGate } from '../components/Rest.jsx';
import VolcanoGame from '../components/VolcanoGame.jsx';
import LettersScreen from './LettersScreen.jsx';
import { tapSound } from '../utils/sfx.js';
import StickerCelebration from '../components/StickerCelebration.jsx';
import { totalStars, streakDays, stickersUnlocked, STARS_PER_STICKER, STICKERS } from '../utils/rewards.js';

function Card({ a, onPlay, big }) {
  const d = DOMAINS[a.domain];
  return (
    <button type="button" onClick={() => { tapSound(); onPlay(a); }}
      className={`tap flex w-full items-center gap-3 rounded-3xl bg-white p-4 text-right shadow-md active:scale-[0.98] ${big ? 'border-4 border-sun-400' : ''} ${a.status === 'mastered' ? 'opacity-60' : ''}`}>
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl" style={{ background: `${d.color}22` }}>{a.icon}</span>
      <span className="flex-1">
        <span className="block text-xl font-extrabold text-navy-800">{a.title}</span>
        <span className="text-sm text-navy-600">{d.short} · {a.minutes} דקות {a.kind === 'game' ? '· משחק על המסך' : '· משימה עם ההורה'}</span>
      </span>
      {a.status === 'mastered' ? <span className="text-2xl">✅</span> : <span className="text-3xl text-sun-500">▶</span>}
    </button>
  );
}

function VolcanoStage({ onClose }) {
  useBack(true, onClose);
  return <div className="child-zone"><RestGate><VolcanoGame onDone={onClose} onExit={onClose} /></RestGate></div>;
}

export default function PracticeScreen({ goHome, goAlbum }) {
  const { plan, logs, runs, createStarterPlan, profile } = useApp();
  const [playing, setPlaying] = useState(null);
  const [letters, setLetters] = useState(null); // 'say' | 'sand' | 'numbers' | 'write'
  const [speaking, setSpeaking] = useState(false);
  const [calm, setCalm] = useState(null); // 'volcano' | 'tv'
  if (letters) return <LettersScreen mode={letters} onClose={() => setLetters(null)} />;
  if (calm === 'tv') return <CalmTv onBack={() => setCalm(null)} />;
  if (calm === 'volcano') return <VolcanoStage onClose={() => setCalm(null)} />;
  if (speaking) return <SpeakStage onClose={() => setSpeaking(false)} onHome={() => { setSpeaking(false); goHome(); }} />;
  if (playing) return <ActivityPlayer activity={playing} onClose={() => setPlaying(null)} onHome={goHome} />;
  const { picks, doneToday } = pickToday(plan, logs);
  const total = logs.length;
  const path = total % 10;
  const stars = totalStars(runs, logs);
  const streak = streakDays(logs);
  const toNext = stickersUnlocked(stars) >= STICKERS.length ? 0 : STARS_PER_STICKER - (stars % STARS_PER_STICKER);
  return (
    <div className="child-zone mx-auto max-w-lg px-4 pb-6 pt-4">
      <StickerCelebration goAlbum={goAlbum} />
      <button type="button" onClick={goHome} className="tap mb-3 rounded-xl bg-white px-4 py-2 text-sm font-bold text-navy-700 shadow">🏠 חזרה להתחלה</button>
      <header className="mb-3 flex items-center justify-between">
        <div className="flex items-end gap-2">
          <Companion size={52} />
          <div>
            <h1 className="text-2xl font-extrabold text-navy-800">המשימות שלי</h1>
            <p className="text-navy-600">{profile?.firstName}, מה נשחק היום?</p>
          </div>
        </div>
        <button type="button" onClick={goAlbum} className="rounded-2xl bg-sun-200 px-4 py-2 text-xl font-extrabold text-amber-800" aria-label={`${stars} כוכבים, לאלבום המדבקות`}>⭐ {stars}</button>
      </header>
      {profile?.character && <StoryChapter />}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-white p-3 text-center shadow">
          <div className="text-2xl">{streak > 0 ? '🔥' : '🌱'}</div>
          <div className="text-sm font-bold text-navy-700">{streak > 1 ? `${streak} ימים ברצף!` : streak === 1 ? 'יום ראשון ברצף' : 'מתחילים רצף היום'}</div>
        </div>
        <button type="button" onClick={goAlbum} className="rounded-2xl bg-white p-3 text-center shadow">
          <div className="text-2xl">🎁</div>
          <div className="text-sm font-bold text-navy-700">{toNext ? `עוד ${toNext} ⭐ למדבקה` : 'האלבום מלא!'}</div>
        </button>
      </div>

      <button type="button" onClick={() => { tapSound(); setLetters('say'); }}
        className="tap mb-3 flex w-full items-center gap-3 rounded-3xl border-4 border-sun-400 bg-white p-4 text-right shadow-md active:scale-[0.98]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sun-100 text-3xl font-extrabold text-navy-800">אב</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold text-navy-800">מכירים אותיות</span>
          <span className="text-sm text-navy-600">שומעים, אומרים בקול ומחפשים את האותיות</span>
        </span>
        <span className="text-3xl text-sun-500">▶</span>
      </button>

      <button type="button" onClick={() => { tapSound(); setLetters('sand'); }}
        className="tap mb-3 flex w-full items-center gap-3 rounded-3xl border-4 border-sun-400 bg-white p-4 text-right shadow-md active:scale-[0.98]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sun-100 text-3xl font-extrabold text-navy-800">🏖️</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold text-navy-800">אותיות בחול</span>
          <span className="text-sm text-navy-600">ממלאים אותיות גדולות בחול צבעוני</span>
        </span>
        <span className="text-3xl text-sun-500">▶</span>
      </button>

      <button type="button" onClick={() => { tapSound(); setLetters('numbers'); }}
        className="tap mb-3 flex w-full items-center gap-3 rounded-3xl border-4 border-sun-400 bg-white p-4 text-right shadow-md active:scale-[0.98]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sun-100 text-3xl font-extrabold text-navy-800">123</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold text-navy-800">מספרים בחול</span>
          <span className="text-sm text-navy-600">ממלאים את המספרים 1 עד 10 בחול צבעוני</span>
        </span>
        <span className="text-3xl text-sun-500">▶</span>
      </button>

      <button type="button" onClick={() => { tapSound(); setCalm('volcano'); }}
        className="tap mb-3 flex w-full items-center gap-3 rounded-3xl border-4 border-sky-400 bg-white p-4 text-right shadow-md active:scale-[0.98]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sun-100 text-3xl font-extrabold text-navy-800">🌋</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold text-navy-800">הר הגעש הנרגע</span>
          <span className="text-sm text-navy-600">עוזרים לדינוזאור להירגע ונושמים יחד</span>
        </span>
        <span className="text-3xl text-sun-500">▶</span>
      </button>

      <button type="button" onClick={() => { tapSound(); setCalm('tv'); }}
        className="tap mb-3 flex w-full items-center gap-3 rounded-3xl border-4 border-sky-400 bg-white p-4 text-right shadow-md active:scale-[0.98]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sun-100 text-3xl font-extrabold text-navy-800">📺</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold text-navy-800">פינת הרוגע</span>
          <span className="text-sm text-navy-600">נחים ורואים דינוזאורים</span>
        </span>
        <span className="text-3xl text-sun-500">▶</span>
      </button>

      <button type="button" onClick={() => { tapSound(); setLetters('write'); }}
        className="tap mb-3 flex w-full items-center gap-3 rounded-3xl border-4 border-sun-400 bg-white p-4 text-right shadow-md active:scale-[0.98]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sun-100 text-3xl font-extrabold text-navy-800">✏️</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold text-navy-800">כותבים אותיות</span>
          <span className="text-sm text-navy-600">מושכים את הכדור לאורך האות</span>
        </span>
        <span className="text-3xl text-sun-500">▶</span>
      </button>

      <button type="button" onClick={() => { tapSound(); setSpeaking(true); }}
        className="tap mb-4 flex w-full items-center gap-3 rounded-3xl border-4 border-mint-400 bg-white p-4 text-right shadow-md active:scale-[0.98]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-4xl">🎤</span>
        <span className="flex-1">
          <span className="block text-xl font-extrabold text-navy-800">מדברים בקול</span>
          <span className="text-sm text-navy-600">אומרים את השם, סופרים עד 10, מספרים וצבעים · 4 דקות</span>
        </span>
        <span className="text-3xl text-mint-500">▶</span>
      </button>

      <div className="mb-4 rounded-3xl bg-gradient-to-l from-sky-100 to-mint-100 p-3">
        <div className="mb-1 text-sm font-bold text-navy-700">שביל הכוכבים</div>
        <div className="flex items-center justify-between" aria-label={`${path} מתוך 10 כוכבים בשביל`}>
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${i < path ? 'bg-sun-400' : 'bg-white/70 text-slate-300'}`}>{i < path ? '⭐' : i === 9 ? '🏆' : '·'}</span>
          ))}
        </div>
      </div>

      {!plan && (
        <div className="rounded-3xl bg-white p-5 text-center shadow">
          <div className="mb-2 text-6xl">🎒</div>
          <p className="mb-3 text-navy-700">עדיין אין תוכנית מותאמת. אפשר להשלים את המסע הראשון, או להתחיל עם תוכנית פתיחה כללית.</p>
          <button type="button" onClick={createStarterPlan} className="tap rounded-2xl bg-sun-500 px-6 py-3 text-lg font-bold text-white">תוכנית פתיחה</button>
        </div>
      )}

      {plan && (
        <>
          <h2 className="mb-2 text-xl font-extrabold text-navy-800">להיום 🌞</h2>
          {doneToday >= 2 && <p className="mb-2 rounded-2xl bg-mint-100 p-3 text-center font-bold text-navy-700">כל הכבוד! סיימנו את המשימות להיום 🎉 אפשר גם עוד אחת:</p>}
          <div className="mb-5 flex flex-col gap-3">{picks.map((a) => <Card key={a.id} a={a} onPlay={setPlaying} big />)}</div>
          <h2 className="mb-2 text-xl font-extrabold text-navy-800">עוד משימות בתוכנית</h2>
          {DOMAIN_ORDER.map((d) => {
            const list = plan.activities.filter((a) => a.domain === d && !picks.includes(a));
            if (!list.length) return null;
            return (
              <section key={d} className="mb-4">
                <h3 className="mb-1 font-bold" style={{ color: DOMAINS[d].color }}>{DOMAINS[d].icon} {DOMAINS[d].label}</h3>
                <div className="flex flex-col gap-2">{list.map((a) => <Card key={a.id} a={a} onPlay={setPlaying} />)}</div>
              </section>
            );
          })}
        </>
      )}
      <RewardWatcher />
    </div>
  );
}
