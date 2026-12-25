import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { usePrefs } from '../hooks/useHebrewTTS.js';
import { setPrefs } from '../utils/prefs.js';
import { STICKERS, totalStars, stickersUnlocked } from '../utils/rewards.js';
import NewStickerModal from './NewStickerModal.jsx';

// Rendered only on the calm list screens (never inside a running task), so it never interrupts play.
export default function StickerCelebration({ goAlbum }) {
  const { runs, logs } = useApp();
  const prefs = usePrefs();
  const unlocked = stickersUnlocked(totalStars(runs, logs));
  // First launch after the update: what was already earned counts as seen, so only new stickers celebrate.
  useEffect(() => { if (prefs.stickersSeen < 0) setPrefs({ stickersSeen: unlocked }); }, [prefs.stickersSeen, unlocked]);
  if (prefs.stickersSeen < 0 || unlocked <= prefs.stickersSeen) return null;
  const seen = () => setPrefs({ stickersSeen: unlocked });
  return <NewStickerModal sticker={STICKERS[unlocked - 1]} onClose={seen} onAlbum={() => { seen(); goAlbum?.(); }} />;
}
