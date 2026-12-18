import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DATE_LOCALE, translate } from '../i18n';
import { BLANK_DRAFT } from '../data';
import { createAccount, loadUserData, restoreSession, saveUserData, signIn, signOut } from '../backendApi';
import { speak } from '../utils/speech';
import { playTone } from '../utils/tone';
import { buildScreenMessage } from '../utils/screenSpeech';

const AppContext = createContext(null);
const doseQuantity = (dose) => {
  const amount = Number.parseFloat(String(dose || '').match(/\d+(?:\.\d+)?/)?.[0]);
  return Number.isFinite(amount) && amount > 0 ? amount : 1;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export function AppProvider({ children }) {
  // ---- navigation & settings ----
  const [screen, setScreen] = useState('today'); // today | add | confirm | medicines | history | settings | caregiver
  const [role, setRole] = useState('patient'); // patient | caregiver
  const [theme, setTheme] = useState('light');
  const [textSize, setTextSizeState] = useState('normal');
  const [language, setLanguageState] = useState('en');
  const [soundType, setSoundType] = useState('chime');

  // ---- data ----
  const [todayList, setTodayList] = useState([]);
  const [doseHistory, setDoseHistory] = useState([]);
  const [stock, setStock] = useState([]);
  const [draft, setDraft] = useState(BLANK_DRAFT);
  const [account, setAccount] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [dataHydrated, setDataHydrated] = useState(false);

  // ---- overlays ----
  const [alertId, setAlertId] = useState(null);
  const [modal, setModal] = useState(null); // null | 'scanning' | 'listening' | 'calling'
  const [toast, setToast] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const toastTimer = useRef(null);

  // Keep <html> attributes in sync so the CSS tokens switch
  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); }, [theme]);
  useEffect(() => { document.documentElement.setAttribute('data-text-size', textSize); }, [textSize]);
  useEffect(() => { document.documentElement.setAttribute('lang', language); }, [language]);

  const t = useCallback((key) => translate(language, key), [language]);
  const loc = useCallback((obj) => (obj ? obj[language] || obj.en || '' : ''), [language]);

  const dateLabel = useMemo(
    () => new Date().toLocaleDateString(DATE_LOCALE[language], { weekday: 'long', day: 'numeric', month: 'long' }),
    [language]
  );

  const loadAccountData = useCallback(async (session) => {
    const data = await loadUserData();
    const currentDay = new Date().toLocaleDateString('en-CA');
    const storedDay = data?.dayKey || currentDay;
    const history = Array.isArray(data?.doseHistory) ? data.doseHistory : [];
    const savedToday = Array.isArray(data?.todayList) ? data.todayList : [];
    const nextHistory = storedDay !== currentDay && savedToday.length
      ? [...history.filter((entry) => entry.dayKey !== storedDay), { dayKey: storedDay, doses: savedToday }].slice(-30)
      : history;
    setAccount({ uid: session.id, email: session.email, name: data?.profile?.name || session.name });
    setStock(Array.isArray(data?.stock) ? data.stock : []);
    setTodayList(storedDay === currentDay ? savedToday : savedToday.map((dose) => ({ ...dose, status: 'upcoming', prevStatus: undefined })));
    setDoseHistory(nextHistory);
    setDataHydrated(true);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await restoreSession();
        if (session && active) await loadAccountData(session);
      } catch (error) {
        if (active) setAuthError(`Could not load your saved account data: ${error.message}`);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => { active = false; };
  }, [loadAccountData]);

  const clearAuthError = useCallback(() => setAuthError(''), []);
  const authenticate = useCallback(async (action, details) => {
    setAuthBusy(true);
    setAuthError('');
    try {
      const user = await action(details);
      await loadAccountData(user);
      setAuthLoading(false);
      setScreen('today');
    } catch (error) {
      setAuthError(error.message || 'Unable to sign in. Check your connection and try again.');
    } finally {
      setAuthBusy(false);
    }
  }, [loadAccountData]);
  const login = useCallback((details) => authenticate(signIn, details), [authenticate]);
  const register = useCallback((details) => authenticate(createAccount, details), [authenticate]);
  const logout = useCallback(() => {
    signOut(); setAccount(null); setDataHydrated(false); setTodayList([]); setStock([]); setDoseHistory([]); setScreen('today');
  }, []);

  // ---- feedback helpers ----
  const showToast = useCallback((icon, text) => {
    setToast({ icon, text });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    if (!account || !dataHydrated) return undefined;
    if (!sessionStorage.getItem('medifriend-session')) return undefined;
    const timer = setTimeout(() => {
      const dayKey = new Date().toLocaleDateString('en-CA');
      const history = [...doseHistory.filter((entry) => entry.dayKey !== dayKey), ...(todayList.length ? [{ dayKey, doses: todayList }] : [])].slice(-30);
      saveUserData({ stock, todayList, doseHistory: history, dayKey })
        .catch((error) => showToast('!', `Save failed: ${error.message}`));
    }, 500);
    return () => clearTimeout(timer);
  }, [account, dataHydrated, stock, todayList, doseHistory, showToast]);

  const speakText = useCallback((text, lang = language, announce = true) => {
    setSpeaking(true);
    const ok = speak(text, lang, { onEnd: () => setSpeaking(false) });
    if (!ok) {
      setSpeaking(false);
      showToast('🔊', text);
    } else if (announce) {
      showToast('🔊', translate(lang, 'speakingToast'));
    }
  }, [language, showToast]);

  const speakCurrentScreen = useCallback(() => {
    const msg = buildScreenMessage({ screen, lang: language, todayList, stock, draft, loc });
    speakText(msg);
  }, [screen, language, todayList, stock, draft, loc, speakText]);

  // ---- settings actions ----
  const navigateTo = useCallback((next) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setTextSize = useCallback((size) => {
    setTextSizeState(size);
    showToast('🔠', `Text size: ${size.toUpperCase()}`);
  }, [showToast]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    showToast(next === 'light' ? '☀️' : '🌙', t(next === 'light' ? 'white' : 'navy'));
  }, [theme, t, showToast]);

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    speakText(translate(lang, 'langSwitchedSpeech'), lang, false);
  }, [speakText]);

  const toggleRole = useCallback(() => {
    if (role === 'patient') {
      setRole('caregiver');
      setScreen('caregiver');
      showToast('👨‍👩‍👧', t('caregiverDash'));
    } else {
      setRole('patient');
      setScreen('today');
      showToast('👴', t('greeting'));
    }
    window.scrollTo({ top: 0 });
  }, [role, t, showToast]);

  const changeSound = useCallback((type) => {
    setSoundType(type);
    playTone(type);
  }, []);

  // ---- dose actions ----
  const markTaken = useCallback((id) => {
    const item = todayList.find((m) => m.id === id);
    if (!item || item.status === 'taken') return;
    const medicine = stock.find((entry) => entry.id === item.stockId);
    const amount = doseQuantity(item.dose);
    if (!medicine || medicine.remaining < amount) {
      showToast('!', `${loc(item.nameLocal)} — not enough stock for this dose`);
      return;
    }
    setTodayList((list) => list.map((m) => (m.id === id ? { ...m, prevStatus: m.status, status: 'taken' } : m)));
    setStock((s) => s.map((x) => (x.id === item.stockId ? { ...x, remaining: x.remaining - amount } : x)));
    playTone('chime');
    showToast('✔', `${loc(item.nameLocal)} — ${t('taken')}`);
  }, [todayList, stock, loc, t, showToast]);

  const undoTaken = useCallback((id) => {
    const item = todayList.find((m) => m.id === id);
    if (!item || item.status !== 'taken') return;
    setTodayList((list) => list.map((m) => (m.id === id ? { ...m, status: m.prevStatus || 'upcoming' } : m)));
    const amount = doseQuantity(item.dose);
    setStock((s) => s.map((x) => (x.id === item.stockId ? { ...x, remaining: x.remaining + amount } : x)));
    showToast('↩️', loc(item.nameLocal));
  }, [todayList, loc, showToast]);

  const refillStock = useCallback((id) => {
    const item = stock.find((m) => m.id === id);
    if (!item) return;
    setStock((s) => s.map((x) => (x.id === id ? { ...x, remaining: x.remaining + 15 } : x)));
    showToast('✔', `${loc(item.nameLocal)} (+15)`);
  }, [stock, loc, showToast]);

  // ---- reminder overlay ----
  const openAlert = useCallback((id) => {
    setAlertId(id);
    playTone(soundType);
  }, [soundType]);

  const closeAlert = useCallback(() => setAlertId(null), []);

  const confirmAlertTaken = useCallback(() => {
    markTaken(alertId);
    setAlertId(null);
  }, [alertId, markTaken]);

  const snoozeAlert = useCallback(() => {
    setAlertId(null);
    showToast('⏰', t('snoozedToast'));
  }, [t, showToast]);

  const speakReminderAlert = useCallback(() => {
    const med = todayList.find((m) => m.id === alertId);
    if (!med) return;
    const text =
      language === 'hi'
        ? `दादाजी, ${loc(med.timeLocal)} हो गए हैं। ${loc(med.nameLocal)}, ${loc(med.doseLocal)}, ${loc(med.foodLocal)} लें।`
        : language === 'mr'
        ? `आजोबा, ${loc(med.timeLocal)} झाले आहेत. ${loc(med.nameLocal)}, ${loc(med.doseLocal)}, ${loc(med.foodLocal)} घ्या.`
        : `Dadaji, it is ${med.time}. Please take ${med.name}, ${med.dose}, ${med.food}.`;
    speakText(text);
  }, [todayList, alertId, language, loc, speakText]);

  // ---- add-medicine flow ----
  const closeModal = useCallback(() => setModal(null), []);

  const scanPrescription = useCallback(() => {
    showToast('ⓘ', 'Prescription photo reading is not connected yet. Please type the details.');
  }, [showToast]);

  const startVoiceEntry = useCallback(() => showToast('ⓘ', 'Voice transcription is not connected yet. Please type the details.'), [showToast]);

  const applyVoiceDraft = useCallback(() => {
    setModal(null);
    showToast('ⓘ', 'Voice transcription is not connected yet. Please type the details.');
  }, [showToast]);

  const startTypedEntry = useCallback(() => {
    setDraft(BLANK_DRAFT);
    navigateTo('confirm');
  }, [navigateTo]);

  const saveMedicine = useCallback(() => {
    const name = draft.name.trim();
    if (!name) {
      showToast('⚠️', t('medPlaceholder'));
      return false;
    }
    const timeMatch = draft.timesPerDay.match(/\((.*?)\)/);
    const timeStr = timeMatch ? timeMatch[1] : '8:30 AM';
    const stockId = `stk-${Date.now()}`;
    const foodObj = draft.food === 'Before Food'
      ? { en: 'Before Food', hi: 'खाने से पहले', mr: 'जेवणाआधी' }
      : { en: 'After Food', hi: 'खाने के बाद', mr: 'जेवणानंतर' };
    const dose = draft.dose.trim() || '1 Tablet';

    setStock((s) => [{
      id: stockId, name,
      nameLocal: { en: name, hi: name, mr: name }, // medicine names are never translated
      scheduleLocal: {
        en: `${timeStr} • ${foodObj.en}`, hi: `${timeStr} • ${foodObj.hi}`, mr: `${timeStr} • ${foodObj.mr}`,
      },
      remaining: Math.max(0, parseInt(draft.quantity, 10) || 0),
      unitLocal: { en: draft.unit || 'tablets', hi: draft.unit === 'capsules' ? 'कैप्सूल' : draft.unit === 'ml' ? 'मिलीलीटर' : 'गोलियां', mr: draft.unit === 'capsules' ? 'कॅप्सूल' : draft.unit === 'ml' ? 'मिलीलीटर' : 'गोळ्या' },
      shape: 'round-green',
    }, ...s]);

    setTodayList((list) => [...list, {
      id: `med-${Date.now()}`, stockId, time: timeStr,
      timeLocal: { en: timeStr, hi: timeStr, mr: timeStr },
      name, nameLocal: { en: name, hi: name, mr: name },
      dose, doseLocal: { en: dose, hi: dose, mr: dose },
      food: foodObj.en, foodLocal: foodObj,
      shape: 'round-green', status: 'upcoming',
    }]);

    playTone('chime');
    showToast('✔', `${name} — ${t('looksCorrect')}`);
    navigateTo('today');
    return true;
  }, [draft, t, showToast, navigateTo]);

  const value = {
    screen, role, theme, textSize, language, soundType,
    todayList, stock, doseHistory, draft, setDraft,
    alertId, modal, toast, speaking, dateLabel,
    account, authLoading, authBusy, authError, login, register, logout, clearAuthError,
    t, loc, showToast, speakCurrentScreen, navigateTo,
    setTextSize, toggleTheme, setLanguage, toggleRole, changeSound,
    markTaken, undoTaken, refillStock,
    openAlert, closeAlert, confirmAlertTaken, snoozeAlert, speakReminderAlert,
    closeModal, scanPrescription, startVoiceEntry, applyVoiceDraft, startTypedEntry, saveMedicine,
    openCallModal: () => setModal('calling'),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
