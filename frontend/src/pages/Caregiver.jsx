import { useApp } from '../context/AppContext';
import StatusTag from '../components/StatusTag';
import { LOW_STOCK_LIMIT } from '../data';

export default function Caregiver() {
  const { t, loc, todayList, stock, toggleRole, openCallModal } = useApp();

  const taken = todayList.filter((m) => m.status === 'taken').length;
  const missed = todayList.filter((m) => m.status === 'missed');
  const upcoming = todayList.filter((m) => m.status === 'upcoming' || m.status === 'due').length;
  const lowStock = stock.filter((m) => m.remaining <= LOW_STOCK_LIMIT);

  return (
    <>
      <div className="screen-header">
        <p className="screen-date">👨‍👩‍👧 {t('caregiverDash')}</p>
        <h1 className="screen-title">{t('dadajiStatus')}</h1>
      </div>
      <p className="entry-note">This preview uses the signed-in account’s medicine data. Sharing with another caregiver account is not connected yet.</p>

      {missed.length > 0 ? (
        <div className="ledger-group" style={{ borderColor: 'var(--red-border)' }}>
          <div className="ledger-row state-missed">
            <StatusTag kind="missed" style={{ alignSelf: 'flex-start' }}>{t('missedAlert')}</StatusTag>
            <p className="strong-line">{loc(missed[0].nameLocal)} — {loc(missed[0].timeLocal)}</p>
          </div>
        </div>
      ) : (
        <div className="ledger-group" style={{ borderColor: 'var(--green-border)' }}>
          <div className="ledger-row state-taken">
            <StatusTag kind="taken" style={{ alignSelf: 'flex-start' }}>{t('allOnTrack')}</StatusTag>
            <p className="strong-line">{t('noMissedToday')}</p>
          </div>
        </div>
      )}

      <button type="button" className="btn btn-secondary" disabled onClick={openCallModal}>
        <span aria-hidden="true">📞</span>
        <span>Calling is not connected</span>
      </button>

      <section className="ledger-group">
        <div className="ledger-row inline-row">
          <span className="strong-line">✔ {t('takenToday')}</span>
          <span className="row-time">{taken}</span>
        </div>
        <div className="ledger-row inline-row">
          <span className="strong-line">✘ {t('missedToday')}</span>
          <span className="row-time">{missed.length}</span>
        </div>
        <div className="ledger-row inline-row">
          <span className="strong-line">🕒 {t('dueUpcoming')}</span>
          <span className="row-time">{upcoming}</span>
        </div>
      </section>

      <section className="ledger-group">
        <div className="ledger-row state-due">
          <StatusTag kind="due" icon="⚠️" style={{ alignSelf: 'flex-start' }}>{t('lowStockWarn')}</StatusTag>
          {lowStock.length > 0
            ? lowStock.map((m) => (
                <p key={m.id} className="strong-line">• {loc(m.nameLocal)} — {m.remaining} {loc(m.unitLocal)} {t('leftCount')}</p>
              ))
            : <p className="strong-line">✔ {t('allStockOk')}</p>}
        </div>
      </section>

      <button type="button" className="btn btn-secondary" onClick={toggleRole}>
        <span>👴 {t('switchToDadaji')}</span>
      </button>
    </>
  );
}
