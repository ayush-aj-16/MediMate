import { AppProvider, useApp } from './context/AppContext';
import TopBar from './components/TopBar';
import BottomNav from './components/BottomNav';
import FloatingAdd from './components/FloatingAdd';
import ReminderOverlay from './components/ReminderOverlay';
import Toast from './components/Toast';
import Modal from './components/Modal';
import Today from './pages/Today';
import AddMedicine from './pages/AddMedicine';
import ConfirmDetails from './pages/ConfirmDetails';
import Medicines from './pages/Medicines';
import History from './pages/History';
import Wellbeing from './pages/Wellbeing';
import Caregiver from './pages/Caregiver';
import Settings from './pages/Settings';
import Account from './pages/Account';

const SCREENS = {
  today: Today,
  add: AddMedicine,
  confirm: ConfirmDetails,
  medicines: Medicines,
  history: History,
  wellbeing: Wellbeing,
  caregiver: Caregiver,
  settings: Settings,
};

function Shell() {
  const { screen, account, authLoading } = useApp();
  const Screen = SCREENS[screen] || Today;

  if (authLoading) return <div className="account-loading">Loading your secure account…</div>;
  if (!account) return <Account />;

  return (
    <>
      <div className="app-shell">
        <TopBar />
        <main className="ledger-main" role="main" aria-live="polite">
          <Screen />
        </main>
        <FloatingAdd />
        <BottomNav />
      </div>
      <ReminderOverlay />
      <Toast />
      <Modal />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
