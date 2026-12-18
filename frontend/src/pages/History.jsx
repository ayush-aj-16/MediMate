import { useApp } from '../context/AppContext';
import StatusTag from '../components/StatusTag';

export default function History() {
  const { t, todayList, doseHistory } = useApp();
  const todayKey = new Date().toLocaleDateString('en-CA');
  const days = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - offset));
    const key = date.toLocaleDateString('en-CA');
    const stored = doseHistory.find((day) => day.dayKey === key);
    const doses = key === todayKey ? todayList : (stored?.doses || []);
    const taken = doses.filter((dose) => dose.status === 'taken').length;
    return { key, date, doses, taken, percent: doses.length ? Math.round((taken / doses.length) * 100) : null };
  });
  const loggedDays = days.filter((day) => day.doses.length);
  const weekTotal = loggedDays.reduce((sum, day) => sum + day.doses.length, 0);
  const weekTaken = loggedDays.reduce((sum, day) => sum + day.taken, 0);
  const pct = weekTotal ? Math.round((weekTaken / weekTotal) * 100) : 0;

  return (
    <>
      <div className="screen-header">
        <p className="screen-date">{t('last7Days')}</p>
        <h1 className="screen-title">{t('weeklyReport')}</h1>
      </div>

      <section className="ledger-group adherence-card">
        <p className="adherence-number">{pct}%</p>
        <p className="adherence-label">{weekTaken} of {weekTotal} scheduled doses taken</p>
      </section>

      <section className="ledger-group">
        {days.map((day) => (
          <div key={day.key} className="ledger-row inline-row">
            <span className="strong-line">{day.date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            {day.percent === null
              ? <span className="history-empty">No doses recorded</span>
              : <StatusTag kind={day.percent === 100 ? 'taken' : day.percent === 0 ? 'missed' : 'due'} icon="">{day.taken}/{day.doses.length} taken · {day.percent}%</StatusTag>}
          </div>
        ))}
      </section>
    </>
  );
}
