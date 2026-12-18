import { useApp } from '../context/AppContext';

export default function FloatingAdd() {
  const { screen, t, navigateTo } = useApp();
  if (screen !== 'today' && screen !== 'medicines') return null;
  return (
    <div className="floating-add-dock">
      <button type="button" className="floating-add-btn" onClick={() => navigateTo('add')}>
        <span aria-hidden="true">➕</span>
        <span>{t('addMedicine')}</span>
      </button>
    </div>
  );
}
