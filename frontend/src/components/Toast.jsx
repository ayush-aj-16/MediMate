import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  // The live region stays mounted so screen readers announce changes
  return (
    <div role="status" aria-live="assertive">
      {toast && (
        <div className="toast-bar">
          <span aria-hidden="true">{toast.icon}</span>
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
