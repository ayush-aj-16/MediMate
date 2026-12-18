const VOICE_LANG = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' };

// Returns false if the browser has no speech support.
export function speak(text, lang, { onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = VOICE_LANG[lang] || 'en-IN';
  utter.rate = 0.86;
  utter.onend = onEnd;
  utter.onerror = onEnd;
  window.speechSynthesis.speak(utter);
  return true;
}
