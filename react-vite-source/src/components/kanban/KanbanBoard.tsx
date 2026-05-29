import { useMemo, useState } from 'react';
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, useDroppable, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Files, Plus } from 'lucide-react';
import clsx from 'clsx';
import { fetchTickets, updateTicketStatus } from '../../services/mockApi';
import { useUiStore } from '../../store/uiStore';
import type { Ticket, TicketStatus } from '../../types';
import { Avatar } from '../common/Avatar';
import { PriorityDot } from '../common/PriorityDot';
import { Skeleton } from '../common/Skeleton';

const columns: TicketStatus[] = ['À faire', 'En cours', 'En révision', 'Résolu'];
const columnTone: Record<TicketStatus, string> = { 'À faire': 'bg-brand-700', 'En cours': 'bg-cyan-500', 'En révision': 'bg-amber-500', 'Résolu': 'bg-emerald-600', 'Archivé': 'bg-slate-400' };

export function KanbanBoard() {
  const { data: tickets = [], isLoading } = useQuery({ queryKey: ['tickets'], queryFn: fetchTickets });
  const queryClient = useQueryClient();
  const openTicket = useUiStore((state) => state.openTicket);
  const openModal = useUiStore((state) => state.openTicketModal);
  const showToast = useUiStore((state) => state.showToast);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const projectTickets = useMemo(() => tickets.slice(0, 16), [tickets]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TicketStatus }) => updateTicketStatus(id, status),
    onMutate: ({ id, status }) => queryClient.setQueryData<Ticket[]>(['tickets'], (old = []) => old.map((ticket) => ticket.id === id ? { ...ticket, status } : ticket)),
    onSuccess: (updated) => { queryClient.setQueryData<Ticket[]>(['tickets'], (old = []) => old.map((ticket) => ticket.id === updated.id ? updated : ticket)); showToast(`Ticket déplacé vers « ${updated.status} ».`); },
  });
  const handleStart = ({ active }: DragStartEvent) => setActiveTicket(projectTickets.find((ticket) => ticket.id === active.id) ?? null);
  const handleEnd = ({ active, over }: DragEndEvent) => {
    setActiveTicket(null);
    if (!over) return;
    const dragged = projectTickets.find((ticket) => ticket.id === active.id);
    const overTicket = projectTickets.find((ticket) => ticket.id === over.id);
    const status = columns.includes(over.id as TicketStatus) ? over.id as TicketStatus : overTicket?.status;
    if (dragged && status && status !== dragged.status) mutation.mutate({ id: dragged.id, status });
  };

  if (isLoading) return <div className="grid grid-cols-4 gap-4">{columns.map((column) => <Skeleton key={column} className="h-[680px]" />)}</div>;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleStart} onDragEnd={handleEnd}>
      <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div><p className="text-sm font-semibold text-slate-900">Circuit de validation IARD</p><p className="text-xs text-slate-500">Glisser les cartes pour mettre à jour le statut · clavier compatible</p></div>
        <button type="button" onClick={openModal} className="btn-primary"><Plus className="h-4 w-4" />Ajouter une carte</button>
      </div>
      <div className="grid h-[calc(100vh-190px)] grid-cols-4 gap-4">
        {columns.map((column) => {
          const items = projectTickets.filter((ticket) => ticket.status === column);
          return <KanbanColumn key={column} status={column} tickets={items} onOpen={openTicket} onAdd={openModal} />;
        })}
      </div>
      <DragOverlay>{activeTicket ? <KanbanCard ticket={activeTicket} dragging onOpen={() => undefined} /> : null}</DragOverlay>
    </DndContext>
  );
}

function KanbanColumn({ status, tickets, onOpen, onAdd }: { status: TicketStatus; tickets: Ticket[]; onOpen: (id: string) => void; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} className={clsx('flex min-h-0 flex-col rounded-xl border border-slate-200 bg-slate-50/60 transition-colors', isOver && 'border-brand-700/35 bg-brand-50/70')}>
      <header className="flex items-center justify-between border-b border-slate-200/60 px-4 py-3"><div className="flex items-center gap-2"><span className={clsx('h-2.5 w-2.5 rounded-full', columnTone[status])} /><h2 className="text-sm font-semibold text-slate-800">{status}</h2><span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500">{tickets.length}</span></div><button type="button" onClick={onAdd} aria-label={`Ajouter dans ${status}`} className="focus-ring rounded-md p-1 text-slate-400 hover:bg-white hover:text-brand-700"><Plus className="h-4 w-4" /></button></header>
      <SortableContext items={tickets.map((ticket) => ticket.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-3 overflow-y-auto p-3">
          {tickets.map((ticket) => <SortableKanbanCard key={ticket.id} ticket={ticket} onOpen={onOpen} />)}
        </div>
      </SortableContext>
      <button type="button" onClick={onAdd} className="focus-ring m-3 mt-0 flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-500 hover:border-brand-700/30 hover:bg-white hover:text-brand-700"><Plus className="h-4 w-4" />Ajouter une carte</button>
    </section>
  );
}
function SortableKanbanCard({ ticket, onOpen }: { ticket: Ticket; onOpen: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: ticket.id });
  return <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} {...attributes} {...listeners}><KanbanCard ticket={ticket} dragging={isDragging} onOpen={() => onOpen(ticket.id)} /></div>;
}
function KanbanCard({ ticket, dragging, onOpen }: { ticket: Ticket; dragging?: boolean; onOpen: () => void }) {
  return (
    <article onDoubleClick={onOpen} className={clsx('cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing', dragging && 'opacity-70 shadow-panel')}>
      <button type="button" onClick={onOpen} className="focus-ring font-mono text-[11px] font-semibold text-brand-700 hover:underline">{ticket.reference}</button>
      <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-slate-800">{ticket.title}</p>
      <div className="mt-3 flex items-center justify-between"><div className="flex items-center gap-2"><Avatar user={ticket.assignee} size="sm" /><PriorityDot priority={ticket.priority} showLabel={false} /></div>{ticket.fileCount > 0 && <span className="inline-flex items-center gap-1 text-xs text-slate-500"><Files className="h-3.5 w-3.5" />{ticket.fileCount}</span>}</div>
    </article>
  );
}
