import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../i18n';

export default function Settings() {
  const {
    t, language, setLanguage, textSize, setTextSize, soundType, changeSound, role, toggleRole,
  } = useApp();

  const sizes = [['normal', 'sizeNormal'], ['large', 'sizeLarge'], ['xlarge', 'sizeXLarge']];

  return (
    <>
      <div className="screen-header">
        <p className="screen-date">{t('preferences')}</p>
        <h1 className="screen-title">{t('settings')}</h1>
      </div>

      <section className="ledger-group">
        <div className="field-block">
          <span className="field-label">🗣️ {t('voiceLang')}</span>
          <div className="stack-choice">
            {LANGUAGES.map((l) => (
              <button
                key={l.code} type="button"
                className={`choice-box ${language === l.code ? 'selected' : ''}`}
                aria-pressed={language === l.code}
                onClick={() => setLanguage(l.code)}
              >
                {l.long}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <span className="field-label">🔠 {t('textSize')}</span>
          <div className="stack-choice">
            {sizes.map(([key, label]) => (
              <button
                key={key} type="button"
                className={`choice-box ${textSize === key ? 'selected' : ''}`}
                aria-pressed={textSize === key}
                onClick={() => setTextSize(key)}
              >
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <span className="field-label">🔔 {t('reminderSound')}</span>
          <div className="two-col-choice">
            {[['chime', 'gentleChime'], ['bell', 'loudBell']].map(([key, label]) => (
              <button
                key={key} type="button"
                className={`choice-box ${soundType === key ? 'selected' : ''}`}
                aria-pressed={soundType === key}
                onClick={() => changeSound(key)}
              >
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <span className="field-label">👨‍👩‍👧 {t('caregiverLink')}</span>
          <p className="strong-line">Caregiver sharing is not set up yet.</p>
          <button type="button" className="btn btn-primary" onClick={toggleRole}>
            <span>{role === 'caregiver' ? `👴 ${t('switchToDadaji')}` : `👨‍👩‍👧 ${t('openCaregiver')}`}</span>
          </button>
        </div>
      </section>
    </>
  );
}
