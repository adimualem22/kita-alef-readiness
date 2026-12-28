import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AppProvider } from './context/AppContext.jsx';
import { unlockAudio } from './utils/sfx.js';
import { watchForUpdates } from './utils/appUpdate.js';

// Unlock Web Audio + speech synthesis on the first interaction (required by mobile browsers).
const unlock = () => {
  unlockAudio();
  try { window.speechSynthesis?.getVoices(); } catch { /* ignore */ }
  window.removeEventListener('pointerdown', unlock);
};
window.addEventListener('pointerdown', unlock);

window.__installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__installPrompt = e;
  window.dispatchEvent(new Event('install-available'));
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  watchForUpdates();
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(
  <AppProvider>
    <App />
  </AppProvider>
);
