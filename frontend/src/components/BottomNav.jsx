import { useApp } from '../context/AppContext';

const TABS = [
  { key: 'today', icon: '📅', label: 'tabToday' },
  { key: 'medicines', icon: '💊', label: 'tabMedicines' },
  { key: 'wellbeing', icon: '◔', label: 'Medicine use' },
  { key: 'settings', icon: '⚙️', label: 'tabSettings' },
];

export default function BottomNav() {
  const { screen, role, t, navigateTo } = useApp();

  const isActive = (key) =>
    screen === key ||
    (key === 'today' && screen === 'caregiver') ||
    (key === 'medicines' && (screen === 'add' || screen === 'confirm'));

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main tabs">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`nav-tab ${isActive(tab.key) ? 'active' : ''}`}
          aria-current={isActive(tab.key) ? 'page' : undefined}
          onClick={() => navigateTo(tab.key === 'today' && role === 'caregiver' ? 'caregiver' : tab.key)}
        >
          <span className="nav-icon" aria-hidden="true">{tab.icon}</span>
          <span className="nav-label">
          {tab.label === 'Medicine use' ? 'Usage' : (tab.key === 'today' && role === 'caregiver' ? t('tabOverview') : t(tab.label))}
          </span>
        </button>
      ))}
    </nav>
  );
}
