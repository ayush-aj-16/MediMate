import { useApp } from '../context/AppContext';
import PillIcon from '../components/PillIcon';
import StatusTag from '../components/StatusTag';

// How each dose status looks and what its button does
const STATUS_VIEW = {
  upcoming: { row: 'state-upcoming', label: 'upcoming', btn: 'btn-secondary', btnText: 'btnTaken', action: 'take' },
  due: { row: 'state-due', label: 'dueNow', btn: 'btn-primary', btnText: 'btnTaken', action: 'take' },
  taken: { row: 'state-taken', label: 'taken', btn: 'btn-taken', btnText: 'btnTakenUndo', action: 'undo' },
  missed: { row: 'state-missed', label: 'missed', btn: 'btn-danger', btnText: 'btnTakeNow', action: 'take' },
};

export default function Today() {
  const { t, loc, todayList, markTaken, undoTaken, openAlert, dateLabel, account, navigateTo } = useApp();

  const takenCount = todayList.filter((m) => m.status === 'taken').length;
  const pendingCount = todayList.length - takenCount;
  const reminderTarget = todayList.find((m) => m.status === 'due') || todayList.find((m) => m.status !== 'taken');

  return (
    <>
      <div className="screen-header">
        <p className="screen-date">{dateLabel}</p>
        <h1 className="screen-title">{account?.name ? `Hello, ${account.name}` : t('greeting')}</h1>
      </div>

      <section className="khatabook-summary" aria-label="Today's medicine summary">
        <div className="kb-col">
          <span className="kb-number">{takenCount}</span>
          <span className="kb-label">✔ {t('takenToday')}</span>
        </div>
        <div className="kb-col">
          <span className="kb-number">{pendingCount}</span>
          <span className="kb-label">⏰ {t('leftMissed')}</span>
        </div>
      </section>

      {reminderTarget && (
        <button type="button" className="btn btn-secondary" onClick={() => openAlert(reminderTarget.id)}>
          <span aria-hidden="true">🔔</span>
          <span>{t('openAlarm')}</span>
        </button>
      )}

      <section className="ledger-group" aria-label="Today's schedule">
        {!todayList.length && <div className="empty-state"><div className="empty-state-icon">＋</div><h2>No medicines added yet</h2><p>Add your medicine name, dose, schedule, and starting quantity to begin tracking.</p><button className="btn btn-primary" type="button" onClick={() => navigateTo('add')}>Add your first medicine</button></div>}
        {todayList.map((med) => {
          const view = STATUS_VIEW[med.status] || STATUS_VIEW.upcoming;
          return (
            <div key={med.id} className={`ledger-row ${view.row}`}>
              <div className="row-top-line">
                <span className="row-time">{loc(med.timeLocal)}</span>
                <StatusTag kind={med.status}>{t(view.label)}</StatusTag>
              </div>

              <div className="row-med-body">
                <div className="pill-thumb"><PillIcon shape={med.shape} size={46} /></div>
                <div className="med-details">
                  <h2 className="med-name">{loc(med.nameLocal)}</h2>
                  <p className="med-sub">{loc(med.doseLocal)} • <strong>{loc(med.foodLocal)}</strong></p>
                </div>
              </div>

              <button
                type="button"
                className={`btn ${view.btn}`}
                onClick={() => (view.action === 'undo' ? undoTaken(med.id) : markTaken(med.id))}
              >
                ✔ {t(view.btnText)}
              </button>
            </div>
          );
        })}
      </section>
    </>
  );
}
