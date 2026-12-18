import { useRef } from 'react';
import { useApp } from '../context/AppContext';
import { TIME_SLOTS } from '../data';

function UnsureBadge({ show, label }) {
  return show ? <span className="unsure-badge">⚠️ {label}</span> : null;
}

export default function ConfirmDetails() {
  const { t, draft, setDraft, saveMedicine, showToast } = useApp();
  const nameRef = useRef(null);

  const update = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.value }));
  const unsure = (field) => draft.unsure.includes(field);

  const handleEdit = () => {
    setDraft((d) => ({ ...d, unsure: [] }));
    nameRef.current?.focus();
    showToast('✏️', t('edit'));
  };

  const handleSave = () => {
    const ok = saveMedicine();
    if (!ok) nameRef.current?.focus();
  };

  return (
    <>
      <div className="screen-header">
        <p className="screen-date">{t('step2')}</p>
        <h1 className="screen-title">{t('confirmTitle')}</h1>
      </div>

      <div className="ledger-group">
        <div className={`field-block ${unsure('name') ? 'ai-unsure' : ''}`}>
          <UnsureBadge show={unsure('name')} label={t('pleaseCheck')} />
          <label className="field-label" htmlFor="f-name">{t('medName')}</label>
          <input
            id="f-name" ref={nameRef} className="text-input" type="text"
            value={draft.name} placeholder={t('medPlaceholder')} onChange={update('name')}
          />
        </div>

        <div className={`field-block ${unsure('dose') ? 'ai-unsure' : ''}`}>
          <UnsureBadge show={unsure('dose')} label={t('pleaseCheck')} />
          <label className="field-label" htmlFor="f-dose">{t('dose')}</label>
          <input id="f-dose" className="text-input" type="text" value={draft.dose} onChange={update('dose')} />
        </div>

        <div className="field-block">
          <label className="field-label" htmlFor="f-time">Daily reminder time</label>
          <select id="f-time" className="text-input" value={draft.timesPerDay} onChange={update('timesPerDay')}>
            {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </div>

        <div className="field-block">
          <label className="field-label" htmlFor="f-quantity">Starting quantity</label>
          <div className="quantity-fields">
            <input id="f-quantity" className="text-input" type="number" min="0" step="1" value={draft.quantity || ''} onChange={update('quantity')} required />
            <select className="text-input" aria-label="Medicine quantity unit" value={draft.unit || 'tablets'} onChange={update('unit')}>
              <option value="tablets">Tablets</option><option value="capsules">Capsules</option><option value="ml">mL</option><option value="doses">Doses</option>
            </select>
          </div>
        </div>

        <div className="field-block">
          <span className="field-label">{t('beforeAfterFood')}</span>
          <div className="two-col-choice">
            {[['Before Food', 'beforeFood'], ['After Food', 'afterFood']].map(([value, key]) => (
              <button
                key={value} type="button"
                className={`choice-box ${draft.food === value ? 'selected' : ''}`}
                aria-pressed={draft.food === value}
                onClick={() => setDraft((d) => ({ ...d, food: value }))}
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="ledger-group note-box">
        <p>ℹ️ {t('disclaimer')}</p>
      </div>

      <button type="button" className="btn btn-primary" onClick={handleSave}>
        <span>✔ {t('looksCorrect')}</span>
      </button>

      <button type="button" className="btn btn-secondary" onClick={handleEdit}>
        <span>✏️ {t('edit')}</span>
      </button>
    </>
  );
}
