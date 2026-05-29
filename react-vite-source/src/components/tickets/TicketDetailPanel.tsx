import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Download, FileText, Paperclip, PenLine, Trash2, UploadCloud, X } from 'lucide-react';
import clsx from 'clsx';
import { priorities, statuses } from '../../data/mockData';
import { addComment, createLocalNotification, updateTicketPriority, updateTicketStatus, updateTicketTitle } from '../../services/mockApi';
import { useUiStore } from '../../store/uiStore';
import type { Priority, Ticket, TicketComment, TicketFile, TicketStatus } from '../../types';
import { Avatar } from '../common/Avatar';
import { PriorityDot } from '../common/PriorityDot';
import { RichTextEditor } from '../common/RichTextEditor';
import { StatusBadge } from '../common/Badge';

const tabs = ['Détails', 'Commentaires', 'Fichiers', 'Historique'] as const;
type Tab = (typeof tabs)[number];

export function TicketDetailPanel() {
  const activeTicketId = useUiStore((state) => state.activeTicketId);
  const closeTicket = useUiStore((state) => state.closeTicket);
  const pushNotification = useUiStore((state) => state.pushNotification);
  const showToast = useUiStore((state) => state.showToast);
  const queryClient = useQueryClient();
  const tickets = queryClient.getQueryData<Ticket[]>(['tickets']) ?? [];
  const ticket = tickets.find((item) => item.id === activeTicketId);
  const [activeTab, setActiveTab] = useState<Tab>('Détails');
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [commentDraft, setCommentDraft] = useState('');

  useEffect(() => { setDraftTitle(ticket?.title ?? ''); setActiveTab('Détails'); }, [ticket?.id, ticket?.title]);

  const updateCache = (updated: Ticket) => queryClient.setQueryData<Ticket[]>(['tickets'], (old = []) => old.map((item) => item.id === updated.id ? updated : item));
  const statusMutation = useMutation({ mutationFn: ({ id, status }: { id: string; status: TicketStatus }) => updateTicketStatus(id, status), onSuccess: (updated) => { updateCache(updated); pushNotification(createLocalNotification(updated, `Statut modifié : ${updated.status}.`)); } });
  const priorityMutation = useMutation({ mutationFn: ({ id, priority }: { id: string; priority: Priority }) => updateTicketPriority(id, priority), onSuccess: (updated) => { updateCache(updated); showToast('Priorité mise à jour.'); } });
  const titleMutation = useMutation({ mutationFn: ({ id, title }: { id: string; title: string }) => updateTicketTitle(id, title), onSuccess: (updated) => { updateCache(updated); setEditingTitle(false); showToast('Titre enregistré.'); } });
  const commentMutation = useMutation({ mutationFn: ({ id, comment }: { id: string; comment: TicketComment }) => addComment(id, comment), onSuccess: (updated) => { updateCache(updated); setCommentDraft(''); pushNotification(createLocalNotification(updated, 'Un commentaire a été ajouté.')); showToast('Commentaire ajouté.'); } });

  if (!ticket || !activeTicketId) return null;

  const saveTitle = () => {
    const cleaned = draftTitle.trim();
    if (cleaned && cleaned !== ticket.title) titleMutation.mutate({ id: ticket.id, title: cleaned }); else setEditingTitle(false);
  };

  const submitComment = (html: string) => {
    if (html.replace(/<[^>]*>/g, '').trim().length === 0) return;
    commentMutation.mutate({
      id: ticket.id,
      comment: { id: crypto.randomUUID(), author: ticket.assignee, createdAt: 'À l’instant', html },
    });
  };

  return (
    <aside className="fixed bottom-0 right-0 top-[72px] z-30 flex w-[680px] flex-col border-l border-slate-200 bg-white shadow-drawer" aria-label={`Détail du ticket ${ticket.reference}`}>
      <header className="border-b border-slate-100 px-6 pb-4 pt-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <span className="mb-2 inline-flex rounded-md bg-brand-50 px-2 py-1 font-mono text-xs font-semibold text-brand-700">{ticket.reference}</span>
            {editingTitle ? (
              <input autoFocus value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} onBlur={saveTitle} onKeyDown={(event) => event.key === 'Enter' && saveTitle()} className="focus-ring w-full rounded-md border border-brand-700/30 px-2 py-1 text-lg font-bold text-slate-900" />
            ) : (
              <button type="button" onClick={() => setEditingTitle(true)} className="focus-ring group flex w-full items-start gap-2 rounded-md text-left">
                <h2 className="text-lg font-bold leading-7 text-slate-900">{ticket.title}</h2><PenLine className="mt-1.5 h-4 w-4 text-slate-300 opacity-0 group-hover:opacity-100" />
              </button>
            )}
          </div>
          <button type="button" onClick={closeTicket} aria-label="Fermer le panneau" className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <StatusPicker status={ticket.status} onChange={(status) => statusMutation.mutate({ id: ticket.id, status })} />
          <label className="flex items-center gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-sm">
            <PriorityDot priority={ticket.priority} />
            <select value={ticket.priority} aria-label="Priorité" onChange={(event) => priorityMutation.mutate({ id: ticket.id, priority: event.target.value as Priority })} className="bg-transparent text-xs font-semibold outline-none">
              {priorities.map((priority) => <option key={priority}>{priority}</option>)}
            </select>
          </label>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays className="h-4 w-4" />Échéance : {ticket.dueDate}</span>
        </div>
      </header>
      <nav aria-label="Onglets du ticket" className="flex border-b border-slate-100 px-6">
        {tabs.map((tab) => (
          <button type="button" key={tab} onClick={() => setActiveTab(tab)} className={clsx('focus-ring border-b-2 px-3 py-3 text-sm font-medium', activeTab === tab ? 'border-brand-700 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800')}>{tab}</button>
        ))}
      </nav>
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'Détails' && <DetailsTab ticket={ticket} />}
        {activeTab === 'Commentaires' && <CommentsTab ticket={ticket} />}
        {activeTab === 'Fichiers' && <FilesTab ticket={ticket} />}
        {activeTab === 'Historique' && <HistoryTab ticket={ticket} />}
      </div>
      <footer className="border-t border-slate-100 bg-white p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Ajouter un commentaire</p>
        <RichTextEditor value={commentDraft} onChange={setCommentDraft} compact withActions submitLabel="Commenter" onSubmit={submitComment} placeholder="Écrire un commentaire, utiliser @ pour mentionner…" />
      </footer>
    </aside>
  );
}

function StatusPicker({ status, onChange }: { status: TicketStatus; onChange: (status: TicketStatus) => void }) {
  return (
    <div className="relative">
      <StatusBadge status={status} className="pr-7" />
      <select value={status} onChange={(event) => onChange(event.target.value as TicketStatus)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Modifier le statut">
        {statuses.map((option) => <option key={option}>{option}</option>)}
      </select>
    </div>
  );
}

function DetailsTab({ ticket }: { ticket: Ticket }) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Description</h3>
        <RichTextEditor value={ticket.description} />
      </section>
      <section className="grid grid-cols-2 gap-4">
        <Info label="Assigné"><div className="flex items-center gap-2"><Avatar user={ticket.assignee} size="sm" /><span>{ticket.assignee.name}</span></div></Info>
        <Info label="Département">{ticket.department}</Info>
        <Info label="Projet">{ticket.project}</Info>
        <Info label="Création">27 mai 2026</Info>
      </section>
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Champs du projet</h3>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          {ticket.customFields.map((field) => <div key={field.label} className="grid grid-cols-[170px_1fr] border-b border-slate-100 px-3 py-2.5 text-sm last:border-0"><span className="text-slate-500">{field.label}</span><span className="font-medium text-slate-800">{field.value}</span></div>)}
        </div>
      </section>
    </div>
  );
}

function CommentsTab({ ticket }: { ticket: Ticket }) {
  return (
    <div className="space-y-4">
      {ticket.comments.map((comment) => (
        <article key={comment.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
          <header className="mb-3 flex items-center gap-2"><Avatar user={comment.author} size="sm" /><span className="text-sm font-semibold text-slate-800">{comment.author.name}</span><time className="text-xs text-slate-400">{comment.createdAt}</time><button type="button" className="focus-ring ml-auto text-xs font-medium text-slate-400 hover:text-brand-700">Modifier</button></header>
          <div className="text-sm leading-6 text-slate-700" dangerouslySetInnerHTML={{ __html: comment.html }} />
        </article>
      ))}
    </div>
  );
}

function FilesTab({ ticket }: { ticket: Ticket }) {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<TicketFile | null>(null);
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const selected: TicketFile[] = Array.from(files).filter((file) => file.size <= 20 * 1024 * 1024).map((file) => ({ id: crypto.randomUUID(), name: file.name, type: file.type, size: `${(file.size / 1024 / 1024).toFixed(1)} Mo`, uploadedAt: 'À l’instant', previewUrl: file.type === 'application/pdf' ? URL.createObjectURL(file) : undefined }));
    queryClient.setQueryData<Ticket[]>(['tickets'], (old = []) => old.map((item) => item.id === ticket.id ? { ...item, files: [...selected, ...item.files], fileCount: item.fileCount + selected.length } : item));
  };
  return (
    <div className="space-y-4">
      <button type="button" onClick={() => fileInput.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files); }} className="focus-ring flex w-full flex-col items-center rounded-xl border border-dashed border-brand-700/30 bg-brand-50/40 px-4 py-7 text-center hover:bg-brand-50">
        <UploadCloud className="mb-2 h-8 w-8 text-brand-700" /><span className="text-sm font-semibold text-slate-800">Déposer des documents ou parcourir</span><span className="mt-1 text-xs text-slate-500">PDF, images, tableurs · 20 Mo maximum par fichier</span>
        <input ref={fileInput} className="hidden" type="file" multiple onChange={(event) => addFiles(event.target.files)} />
      </button>
      {ticket.files.map((file) => (
        <div key={file.id} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3">
          <FileText className="h-8 w-8 rounded bg-brand-50 p-1.5 text-brand-700" />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{file.name}</p><p className="text-xs text-slate-400">{file.size} · {file.uploadedAt}</p></div>
          <button type="button" onClick={() => setPreview(file)} className="focus-ring rounded-md px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">Aperçu</button>
          <button type="button" aria-label="Télécharger" className="focus-ring rounded-md p-2 text-slate-400 hover:bg-slate-100"><Download className="h-4 w-4" /></button>
          <button type="button" aria-label="Supprimer" className="focus-ring rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
      {preview && (
        <section className="overflow-hidden rounded-lg border border-slate-200">
          <header className="flex items-center justify-between bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700"><span>Aperçu : {preview.name}</span><button type="button" onClick={() => setPreview(null)} aria-label="Fermer"><X className="h-4 w-4" /></button></header>
          {preview.previewUrl ? <iframe title={`Aperçu ${preview.name}`} src={preview.previewUrl} className="h-80 w-full" /> : <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-400"><Paperclip className="h-8 w-8" /><p className="text-sm">Aperçu disponible après branchement documentaire sécurisé.</p></div>}
        </section>
      )}
    </div>
  );
}

function HistoryTab({ ticket }: { ticket: Ticket }) {
  return (
    <ol className="relative ml-3 space-y-5 border-l border-slate-200 pl-6">
      {ticket.history.map((entry) => (
        <li key={entry.id} className="relative">
          <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-700" />
          <p className="text-sm text-slate-700"><span className="font-semibold">{entry.actor}</span> {entry.action}</p>
          <p className="mt-1 text-xs text-slate-400">{entry.createdAt}</p>
        </li>
      ))}
      <li className="rounded-md bg-slate-50 p-3 text-xs text-slate-500">Journal immuable. Les événements sont conservés pour audit et conformité.</li>
    </ol>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="rounded-lg border border-slate-100 p-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p><div className="text-sm font-medium text-slate-800">{children}</div></div>;
}
