import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import PillIcon from './PillIcon';

export default function ReminderOverlay() {
  const { alertId, todayList, t, loc, confirmAlertTaken, snoozeAlert, speakReminderAlert } = useApp();
  const takeBtn = useRef(null);
  const med = todayList.find((m) => m.id === alertId);

  useEffect(() => {
    if (med) takeBtn.current?.focus();
  }, [med]);

  if (!med) return null;

  return (
    <section className="fullscreen-alarm" role="dialog" aria-modal="true" aria-labelledby="alarmMedTitle">
      <div className="alarm-header-strip">⏰ {t('alarmBanner')}</div>

      <div className="alarm-center">
        <p className="alarm-time-giant">{loc(med.timeLocal)}</p>
        <div className="pill-thumb large"><PillIcon shape={med.shape} size={68} /></div>
        <h1 className="alarm-med-giant" id="alarmMedTitle">{loc(med.nameLocal)}</h1>
        <p className="med-sub alarm-dose-line">{loc(med.doseLocal)} • {loc(med.foodLocal)}</p>
        <button type="button" className="btn btn-secondary" onClick={speakReminderAlert}>
          <span aria-hidden="true">🔊</span>
          <span>{t('readAloud')}</span>
        </button>
      </div>

      <div className="alarm-actions">
        <button ref={takeBtn} type="button" className="btn btn-primary" onClick={confirmAlertTaken}>
          <span aria-hidden="true">✔</span>
          <span>{t('iTookIt')}</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={snoozeAlert}>
          <span aria-hidden="true">⏰</span>
          <span>{t('snooze10')}</span>
        </button>
      </div>
    </section>
  );
}
