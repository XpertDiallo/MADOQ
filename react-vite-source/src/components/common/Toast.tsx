import { CheckCircle2, X } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

export function Toast() {
  const toast = useUiStore((state) => state.toast);
  const hideToast = useUiStore((state) => state.hideToast);
  if (!toast) return null;
  return (
    <div role="status" className="fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-panel">
      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
      <p className="text-sm font-medium text-slate-800">{toast}</p>
      <button type="button" aria-label="Fermer" onClick={hideToast} className="focus-ring rounded-md p-1 text-slate-500 hover:bg-slate-100">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
