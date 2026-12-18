import { useApp } from '../context/AppContext';
import PillIcon from '../components/PillIcon';
import StatusTag from '../components/StatusTag';
import { LOW_STOCK_LIMIT } from '../data';

export default function Medicines() {
  const { t, loc, stock, refillStock } = useApp();

  return (
    <>
      <div className="screen-header">
        <p className="screen-date">{stock.length} {t('activeMeds')}</p>
        <h1 className="screen-title">{t('myMedicines')}</h1>
      </div>

      <section className="ledger-group">
        {stock.map((m) => {
          const isLow = m.remaining <= LOW_STOCK_LIMIT;
          return (
            <div key={m.id} className={`ledger-row ${isLow ? 'state-due' : 'state-taken'}`}>
              <div className="row-med-body">
                <div className="pill-thumb"><PillIcon shape={m.shape} size={46} /></div>
                <div className="med-details">
                  <h2 className="med-name">{loc(m.nameLocal)}</h2>
                  <p className="med-sub">{loc(m.scheduleLocal)}</p>
                </div>
              </div>

              <div className="row-top-line">
                <span className="strong-line">{m.remaining} {loc(m.unitLocal)} {t('leftCount')}</span>
                {isLow
                  ? <StatusTag kind="missed" icon="⚠️">{t('runningLow')}</StatusTag>
                  : <StatusTag kind="taken">{t('inStock')}</StatusTag>}
              </div>

              {isLow && (
                <button type="button" className="btn btn-secondary" onClick={() => refillStock(m.id)}>
                  ➕ {t('addRefill')}
                </button>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}
