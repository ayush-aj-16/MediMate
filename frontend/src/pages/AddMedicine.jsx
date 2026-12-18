import { useApp } from '../context/AppContext';

export default function AddMedicine() {
  const { t, navigateTo, scanPrescription, startVoiceEntry, startTypedEntry } = useApp();

  return (
    <>
      <div className="screen-header">
        <p className="screen-date">{t('step1')}</p>
        <h1 className="screen-title">{t('addMedicine')}</h1>
      </div>

      <p className="entry-note">Enter the details exactly as shown on your prescription. Photo reading and voice transcription are not connected yet.</p>

      <button type="button" className="btn btn-secondary btn-option" onClick={scanPrescription} disabled>
        <span className="option-icon" aria-hidden="true">📷</span>
        <span>{t('takePhoto')}</span>
      </button>

      <button type="button" className="btn btn-secondary btn-option" onClick={startVoiceEntry} disabled>
        <span className="option-icon" aria-hidden="true">🎤</span>
        <span>{t('speakIt')}</span>
      </button>

      <button type="button" className="btn btn-secondary btn-option" onClick={startTypedEntry}>
        <span className="option-icon" aria-hidden="true">⌨️</span>
        <span>{t('typeIt')}</span>
      </button>

      <button type="button" className="btn btn-secondary" onClick={() => navigateTo('today')}>
        <span>⬅️ {t('cancel')}</span>
      </button>
    </>
  );
}
