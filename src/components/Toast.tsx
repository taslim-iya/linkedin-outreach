import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useAppStore } from '../store/appStore';

export default function ToastContainer() {
  const { toasts, removeToast } = useAppStore();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className="flex items-center gap-2.5 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium animate-in slide-in-from-right"
          style={{
            background: t.type === 'error' ? '#fef2f2' : t.type === 'info' ? '#e8f0fe' : '#dcfce7',
            borderColor: t.type === 'error' ? '#fecaca' : t.type === 'info' ? '#bfdbfe' : '#bbf7d0',
            color: t.type === 'error' ? '#991b1b' : t.type === 'info' ? '#1e40af' : '#166534',
          }}
        >
          {t.type === 'error' ? <XCircle size={16} /> : t.type === 'info' ? <Info size={16} /> : <CheckCircle size={16} />}
          {t.message}
          <button onClick={() => removeToast(t.id)} className="ml-2 opacity-50 hover:opacity-100"><X size={14} /></button>
        </div>
      ))}
    </div>
  );
}
