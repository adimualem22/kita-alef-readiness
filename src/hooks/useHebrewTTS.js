import { useCallback, useSyncExternalStore } from 'react';
import { subscribeAudio, getAudioSnapshot, speak, stopSpeech, setVoice, setScript, initVoices, TEST_PHRASE } from '../utils/hebrewAudio.js';
import { getPrefsSnapshot, subscribePrefs, setPrefs } from '../utils/prefs.js';

initVoices();

export function usePrefs() {
  return useSyncExternalStore(subscribePrefs, getPrefsSnapshot);
}

export function useHebrewTTS() {
  const audio = useSyncExternalStore(subscribeAudio, getAudioSnapshot);
  const prefs = usePrefs();
  const say = useCallback((text) => (text ? speak(text) : Promise.resolve()), []);
  const sayAuto = useCallback((text) => { if (!text) return; if (getPrefsSnapshot().autoRead) speak(text); else setScript(text); }, []);
  const testVoice = useCallback(() => speak(TEST_PHRASE), []);
  return {
    speak: say, speakAuto: sayAuto, stop: stopSpeech, testVoice, setVoice,
    heVoices: audio.heVoices, ready: audio.ready, noVoice: audio.noVoice,
    fallback: audio.fallback, lastScript: audio.lastScript, speaking: audio.speaking,
    selectedURI: prefs.voiceURI, autoRead: prefs.autoRead,
    setAutoRead: (v) => setPrefs({ autoRead: v }),
  };
}
