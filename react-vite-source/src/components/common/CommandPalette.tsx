import { useMemo, useState } from 'react';
import { FileText, LayoutDashboard, Search, SquareKanban, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useUiStore } from '../../store/uiStore';
import type { Ticket } from '../../types';

export function CommandPalette() {
  const open = useUiStore((state) => state.commandOpen);
  const setOpen = useUiStore((state) => state.setCommandOpen);
  const setCurrentView = useUiStore((state) => state.setCurrentView);
  const openTicket = useUiStore((state) => state.openTicket);
  const [query, setQuery] = useState('');
  const queryClient = useQueryClient();
  const tickets = queryClient.getQueryData<Ticket[]>(['tickets']) ?? [];
  const matches = useMemo(() => tickets.filter((ticket) => `${ticket.reference} ${ticket.title}`.toLowerCase().includes(query.toLowerCase())).slice(0, 5), [query, tickets]);
  if (!open) return null;

  const close = () => { setOpen(false); setQuery(''); };

  return (
    <div className="fixed inset-0 z-[70] flex justify-center bg-slate-950/30 pt-[12vh]" onMouseDown={close}>
      <section role="dialog" aria-modal="true" aria-label="Recherche globale" onMouseDown={(event) => event.stopPropagation()} className="w-[620px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-panel">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <Search className="h-5 w-5 text-slate-400" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un ticket, un projet ou une action…" className="w-full border-0 text-sm text-slate-800 outline-none placeholder:text-slate-400" />
          <button type="button" onClick={close} aria-label="Fermer" className="focus-ring rounded-md p-1 text-slate-500"><X className="h-4 w-4" /></button>
        </div>
        {!query && (
          <div className="p-3">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Navigation rapide</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Tableau de bord', icon: LayoutDashboard, view: 'dashboard' as const },
                { label: 'Tickets', icon: FileText, view: 'tickets' as const },
                { label: 'Kanban', icon: SquareKanban, view: 'kanban' as const },
              ].map((item) => (
                <button key={item.label} type="button" onClick={() => { setCurrentView(item.view); close(); }} className="focus-ring flex flex-col gap-2 rounded-lg border border-slate-100 p-3 text-left hover:bg-brand-50">
                  <item.icon className="h-5 w-5 text-brand-700" />
                  <span className="text-sm font-medium text-slate-800">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {query && (
          <div className="max-h-80 overflow-y-auto p-2">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Tickets</p>
            {matches.length === 0 && <p className="p-4 text-sm text-slate-500">Aucun résultat pour « {query} ».</p>}
            {matches.map((ticket) => (
              <button key={ticket.id} type="button" onClick={() => { setCurrentView('tickets'); openTicket(ticket.id); close(); }} className="focus-ring flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-brand-50">
                <FileText className="h-4 w-4 text-brand-700" />
                <span className="font-mono text-xs font-medium text-brand-700">{ticket.reference}</span>
                <span className="truncate text-sm text-slate-700">{ticket.title}</span>
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2 text-xs text-slate-400">
          <span>Entrée pour ouvrir · Échap pour fermer</span><kbd className="kbd">Ctrl K</kbd>
        </div>
      </section>
    </div>
  );
}
