import { useApp } from '../context/AppContext';
import PillIcon from '../components/PillIcon';

export default function Wellbeing() {
  const { loc, todayList, stock, dateLabel } = useApp();
  const taken = todayList.filter((dose) => dose.status === 'taken').length;
  const remainingDoses = todayList.filter((dose) => dose.status !== 'taken').length;
  const progress = todayList.length ? Math.round((taken / todayList.length) * 100) : 0;
  const totalStock = stock.reduce((sum, medicine) => sum + medicine.remaining, 0);

  return <>
    <div className="screen-header">
      <p className="screen-date">{dateLabel}</p>
      <h1 className="screen-title">Medicine use</h1>
    </div>

    <section className="wellbeing-hero">
      <div className="wellbeing-ring" style={{ '--progress': `${progress}%` }}>
        <div className="wellbeing-ring-center"><strong>{taken}<span>/{todayList.length}</span></strong><small>taken today</small></div>
      </div>
      <div className="wellbeing-hero-copy">
        <p className="wellbeing-eyebrow">DAILY DOSES</p>
        <h2>{remainingDoses === 0 ? 'All doses complete' : `${remainingDoses} ${remainingDoses === 1 ? 'dose' : 'doses'} remaining`}</h2>
        <p>Keep your routine on track, one dose at a time.</p>
      </div>
    </section>

    <section className="wellbeing-stats" aria-label="Medicine summary">
      <div><span>Medicine left</span><strong>{totalStock}</strong><small>units across {stock.length} medicines</small></div>
      <div><span>Today's progress</span><strong>{progress}%</strong><small>{taken} of {todayList.length} doses marked taken</small></div>
    </section>

    <section className="wellbeing-list">
      <div className="wellbeing-section-heading"><h2>Medicine cabinet</h2><span>{stock.length} active</span></div>
      {stock.map((medicine) => {
        const scheduled = todayList.filter((dose) => dose.stockId === medicine.id).length;
        const usedToday = todayList.filter((dose) => dose.stockId === medicine.id && dose.status === 'taken').length;
        return <article className="wellbeing-med" key={medicine.id}>
          <div className="wellbeing-med-main"><div className="pill-thumb"><PillIcon shape={medicine.shape} size={38} /></div><div className="med-details"><h3>{loc(medicine.nameLocal)}</h3><p>{loc(medicine.scheduleLocal)}</p></div></div>
          <div className="wellbeing-med-count"><strong>{medicine.remaining}</strong><span>{loc(medicine.unitLocal)} left</span></div>
          <p className="wellbeing-med-note">{usedToday} taken today{scheduled === 0 ? ' · No dose scheduled today' : ` · ${scheduled} scheduled today`}</p>
        </article>;
      })}
    </section>
  </>;
}
