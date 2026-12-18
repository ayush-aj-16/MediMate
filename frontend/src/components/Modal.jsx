import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function Modal() {
  const { modal, closeModal, t, applyVoiceDraft } = useApp();

  useEffect(() => {
    if (!modal) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, closeModal]);

  if (!modal) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        {modal === 'scanning' && (
          <>
            <div className="modal-icon" aria-hidden="true">📷</div>
            <h2 className="screen-title modal-title">{t('scanningTitle')}</h2>
            <p className="med-sub">{t('scanningDesc')}</p>
          </>
        )}

        {modal === 'listening' && (
          <>
            <div className="modal-icon" aria-hidden="true">🎤</div>
            <h2 className="screen-title modal-title">{t('listeningTitle')}</h2>
            <div className="ledger-row state-due modal-quote">
              <p>"Calcium 500 mg once daily after food for 30 days"</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={applyVoiceDraft} autoFocus>
              ✔ {t('useThis')}
            </button>
            <button type="button" className="btn btn-secondary" onClick={closeModal}>{t('cancel')}</button>
          </>
        )}

        {modal === 'calling' && (
          <>
            <div className="modal-icon" aria-hidden="true">📞</div>
            <h2 className="screen-title modal-title">{t('callingDadaji')}</h2>
            <p className="med-sub">+91 98260 •••••</p>
            <button type="button" className="btn btn-danger" onClick={closeModal} autoFocus>{t('endCall')}</button>
          </>
        )}
      </div>
    </div>
  );
}
