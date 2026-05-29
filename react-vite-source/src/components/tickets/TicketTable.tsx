import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, ChevronDown, Filter, Pencil, Save, Search, UserRoundPlus, X } from 'lucide-react';
import { endOfWeek, format, isBefore, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import clsx from 'clsx';
import { departments, priorities, statuses, users } from '../../data/mockData';
import { createLocalNotification, fetchTickets, updateTicketStatus } from '../../services/mockApi';
import { savedFilters, useUiStore } from '../../store/uiStore';
import type { FilterState, Ticket, TicketStatus } from '../../types';
import { StatusBadge } from '../common/Badge';
import { PriorityDot } from '../common/PriorityDot';
import { Avatar } from '../common/Avatar';
import { TableSkeleton } from '../common/Skeleton';

const rowHeight = { compact: 44, comfortable: 54 };
const headerColumns = ['Référence', 'Titre', 'Département', 'Assigné', 'Priorité', 'Statut', 'Date échéance'];

function dueMatch(ticket: Ticket, due: FilterState['due']) {
  if (due === 'Tous') return true;
  const date = parseISO(ticket.dueDate);
  const today = new Date('2026-05-28T12:00:00');
  if (due === 'En retard') return isBefore(date, today) && ticket.status !== 'Résolu' && ticket.status !== 'Archivé';
  return date <= endOfWeek(today, { weekStartsOn: 1 });
}

export function TicketTable() {
  const queryClient = useQueryClient();
  const { data: tickets = [], isLoading } = useQuery({ queryKey: ['tickets'], queryFn: fetchTickets });
  const density = useUiStore((state) => state.density);
  const filters = useUiStore((state) => state.filters);
  const setFilter = useUiStore((state) => state.setFilter);
  const applySavedFilter = useUiStore((state) => state.applySavedFilter);
  const selectedIds = useUiStore((state) => state.selectedIds);
  const setSelectedIds = useUiStore((state) => state.setSelectedIds);
  const toggleSelected = useUiStore((state) => state.toggleSelected);
  const clearSelected = useUiStore((state) => state.clearSelected);
  const openTicket = useUiStore((state) => state.openTicket);
  const showToast = useUiStore((state) => state.showToast);
  const pushNotification = useUiStore((state) => state.pushNotification);
  const [scrollTop, setScrollTop] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => tickets.filter((ticket) => {
    const text = `${ticket.reference} ${ticket.title}`.toLowerCase();
    return (!filters.query || text.includes(filters.query.toLowerCase()))
      && (filters.department === 'Tous' || ticket.department === filters.department)
      && (filters.status === 'Tous' || ticket.status === filters.status)
      && (filters.priority === 'Toutes' || ticket.priority === filters.priority)
      && (filters.assignee === 'Tous' || ticket.assignee.name === filters.assignee)
      && dueMatch(ticket, filters.due);
  }), [filters, tickets]);

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TicketStatus }) => updateTicketStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tickets'] });
      const previous = queryClient.getQueryData<Ticket[]>(['tickets']);
      queryClient.setQueryData<Ticket[]>(['tickets'], (old = []) => old.map((ticket) => ticket.id === id ? { ...ticket, status } : ticket));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(['tickets'], context.previous);
      showToast('La mise à jour n’a pas pu être enregistrée.');
    },
    onSuccess: (ticket) => {
      queryClient.setQueryData<Ticket[]>(['tickets'], (old = []) => old.map((item) => item.id === ticket.id ? ticket : item));
      pushNotification(createLocalNotification(ticket, `Statut modifié : ${ticket.status}.`));
      showToast('Statut mis à jour et notification préparée.');
    },
  });

  const bulkStatusChange = (status: TicketStatus) => {
    selectedIds.forEach((id) => mutation.mutate({ id, status }));
    clearSelected();
  };

  const allVisibleSelected = filtered.length > 0 && filtered.every((ticket) => selectedIds.has(ticket.id));
  const height = rowHeight[density];
  const viewportHeight = 570;
  const start = Math.max(0, Math.floor(scrollTop / height) - 4);
  const count = Math.ceil(viewportHeight / height) + 8;
  const visibleTickets = filtered.length > 100 ? filtered.slice(start, start + count) : filtered;
  const offsetY = filtered.length > 100 ? start * height : 0;
  const totalHeight = filtered.length > 100 ? filtered.length * height : undefined;

  return (
    <section className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
      <FiltersBar filters={filters} setFilter={setFilter} applySavedFilter={applySavedFilter} total={filtered.length} />
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-4 border-y border-brand-700/10 bg-brand-50 px-4 py-2 text-sm">
          <span className="font-semibold text-brand-700">{selectedIds.size} ticket{selectedIds.size > 1 ? 's' : ''} sélectionné{selectedIds.size > 1 ? 's' : ''}</span>
          <label className="flex items-center gap-2 text-slate-600">Changer le statut
            <select onChange={(event) => event.target.value && bulkStatusChange(event.target.value as TicketStatus)} defaultValue="" className="focus-ring rounded-md border border-brand-700/20 bg-white px-2 py-1.5 text-sm">
              <option value="" disabled>Choisir…</option>{statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <button type="button" onClick={clearSelected} className="focus-ring ml-auto rounded-md p-1 text-slate-500 hover:bg-white"><X className="h-4 w-4" /></button>
        </div>
      )}
      <div className="table-grid table-header border-b border-slate-100 bg-slate-50/70 px-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <label className="flex items-center"><input type="checkbox" checked={allVisibleSelected} onChange={(event) => setSelectedIds(event.target.checked ? new Set(filtered.map((ticket) => ticket.id)) : new Set())} className="checkbox" aria-label="Sélectionner tous les tickets filtrés" /></label>
        {headerColumns.map((header) => <span key={header}>{header}</span>)}<span aria-hidden="true" />
      </div>
      {isLoading ? <TableSkeleton /> : (
        <div ref={scrollRef} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)} className="overflow-y-auto" style={{ height: viewportHeight }}>
          {filtered.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center gap-2 text-slate-500">
              <Filter className="h-7 w-7 text-slate-300" /><p className="text-sm font-medium">Aucun ticket ne correspond aux filtres.</p>
            </div>
          ) : (
            <div style={{ height: totalHeight, position: totalHeight ? 'relative' : undefined }}>
              <div style={totalHeight ? { transform: `translateY(${offsetY}px)` } : undefined}>
                {visibleTickets.map((ticket) => (
                  <div key={ticket.id} onDoubleClick={() => openTicket(ticket.id)} className={clsx('table-grid ticket-row group border-b border-slate-50 px-4 text-sm hover:bg-brand-50/60', density === 'compact' ? 'h-[44px]' : 'h-[54px]')}>
                    <label className="flex items-center"><input type="checkbox" checked={selectedIds.has(ticket.id)} onChange={() => toggleSelected(ticket.id)} className="checkbox" aria-label={`Sélectionner ${ticket.reference}`} /></label>
                    <button type="button" onClick={() => openTicket(ticket.id)} className="focus-ring text-left font-mono text-xs font-semibold text-brand-700 hover:underline">{ticket.reference}</button>
                    <button type="button" onClick={() => openTicket(ticket.id)} className="focus-ring truncate text-left font-medium text-slate-800 hover:text-brand-700">{ticket.title}</button>
                    <span className="truncate text-slate-600">{ticket.department}</span>
                    <span className="flex items-center gap-2 truncate"><Avatar user={ticket.assignee} size="sm" /><span className="truncate text-slate-600">{ticket.assignee.name}</span></span>
                    <PriorityDot priority={ticket.priority} />
                    <InlineStatus status={ticket.status} onChange={(status) => mutation.mutate({ id: ticket.id, status })} />
                    <span className={clsx('text-slate-600', dueMatch(ticket, 'En retard') && 'font-semibold text-red-600')}>{format(parseISO(ticket.dueDate), 'dd MMM yyyy', { locale: fr })}</span>
                    <div className="flex justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                      <QuickAction label="Modifier"><Pencil className="h-4 w-4" /></QuickAction>
                      <QuickAction label="Assigner"><UserRoundPlus className="h-4 w-4" /></QuickAction>
                      <QuickAction label="Archiver" onClick={() => mutation.mutate({ id: ticket.id, status: 'Archivé' })}><Archive className="h-4 w-4" /></QuickAction>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function InlineStatus({ status, onChange }: { status: TicketStatus; onChange: (status: TicketStatus) => void }) {
  return (
    <div className="relative inline-flex items-center">
      <StatusBadge status={status} />
      <ChevronDown className="pointer-events-none absolute right-1 h-3 w-3 text-slate-400" />
      <select aria-label="Modifier le statut" value={status} onChange={(event) => onChange(event.target.value as TicketStatus)} className="focus-ring absolute inset-0 cursor-pointer opacity-0">
        {statuses.map((item) => <option key={item}>{item}</option>)}
      </select>
    </div>
  );
}

function QuickAction({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  return <button type="button" aria-label={label} onClick={onClick} className="focus-ring rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-brand-700">{children}</button>;
}

function FiltersBar({ filters, setFilter, applySavedFilter, total }: {
  filters: FilterState;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  applySavedFilter: (value: FilterState) => void;
  total: number;
}) {
  return (
    <div className="border-b border-slate-100 p-4">
      <div className="mb-3 flex items-center gap-2">
        <div className="relative w-[290px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input value={filters.query} onChange={(event) => setFilter('query', event.target.value)} placeholder="Référence ou titre…" className="input-control pl-9" />
        </div>
        <FilterSelect label="Département" value={filters.department} options={['Tous', ...departments]} onChange={(value) => setFilter('department', value as FilterState['department'])} />
        <FilterSelect label="Statut" value={filters.status} options={['Tous', ...statuses]} onChange={(value) => setFilter('status', value as FilterState['status'])} />
        <FilterSelect label="Priorité" value={filters.priority} options={['Toutes', ...priorities]} onChange={(value) => setFilter('priority', value as FilterState['priority'])} />
        <FilterSelect label="Assigné" value={filters.assignee} options={['Tous', ...users.map((user) => user.name)]} onChange={(value) => setFilter('assignee', value)} />
        <FilterSelect label="Échéance" value={filters.due} options={['Tous', 'En retard', 'Cette semaine']} onChange={(value) => setFilter('due', value as FilterState['due'])} />
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Save className="h-4 w-4" /><span className="mr-1 font-medium">Filtres enregistrés :</span>
        {savedFilters.map((filter) => <button key={filter.name} type="button" onClick={() => applySavedFilter(filter.value)} className="focus-ring rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600 hover:border-brand-700/30 hover:text-brand-700">{filter.name}</button>)}
        <span className="ml-auto font-medium text-slate-600">{total} résultat{total > 1 ? 's' : ''}</span>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="relative min-w-[130px]">
      <span className="sr-only">{label}</span>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="input-control appearance-none pr-8">
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-3 h-3.5 w-3.5 text-slate-400" />
    </label>
  );
}
