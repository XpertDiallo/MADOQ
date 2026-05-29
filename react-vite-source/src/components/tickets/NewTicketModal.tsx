import { useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, FileText, UploadCloud, X } from 'lucide-react';
import { z } from 'zod';
import clsx from 'clsx';
import { currentUser, departments, priorities, users } from '../../data/mockData';
import { createLocalNotification, createTicket } from '../../services/mockApi';
import { useUiStore } from '../../store/uiStore';
import type { Department, Priority, Ticket } from '../../types';
import { RichTextEditor } from '../common/RichTextEditor';

const schema = z.object({
  title: z.string().trim().min(3, 'Le titre est obligatoire.'),
  department: z.enum(['Commercial', 'Souscription', 'Indemnisation', 'Comptabilité', 'Informatique']),
  priority: z.enum(['Haute', 'Moyenne', 'Basse']),
  assigneeId: z.string().min(1),
  dueDate: z.string().min(1),
});
type TicketForm = z.infer<typeof schema>;
const steps = ['Informations essentielles', 'Traitement', 'Documents'];

export function NewTicketModal() {
  const open = useUiStore((state) => state.ticketModalOpen);
  const close = useUiStore((state) => state.closeTicketModal);
  const openTicket = useUiStore((state) => state.openTicket);
  const pushNotification = useUiStore((state) => state.pushNotification);
  const showToast = useUiStore((state) => state.showToast);
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, watch, trigger, formState: { errors }, reset } = useForm<TicketForm>({ resolver: zodResolver(schema), mode: 'onChange', defaultValues: { title: '', department: 'Souscription', priority: 'Moyenne', assigneeId: currentUser.id, dueDate: '2026-06-04' } });
  const department = watch('department') as Department;
  const matchingUsers = useMemo(() => users.filter((user) => user.department === department), [department]);

  const mutation = useMutation({
    mutationFn: createTicket,
    onSuccess: (ticket) => {
      queryClient.setQueryData<Ticket[]>(['tickets'], (old = []) => [ticket, ...old]);
      pushNotification(createLocalNotification(ticket, `Ticket créé et assigné à ${ticket.assignee.name}. Courriel de notification préparé.`));
      showToast('Ticket créé. Notification envoyée à l’assigné.');
      close(); reset(); setFiles([]); setDescription(''); setStep(0); openTicket(ticket.id);
    },
  });

  if (!open) return null;
  const addFiles = (selected: FileList | null) => selected && setFiles((previous) => [...previous, ...Array.from(selected).filter((file) => file.size <= 20 * 1024 * 1024)]);
  const submit = (values: TicketForm) => {
    const existing = queryClient.getQueryData<Ticket[]>(['tickets']) ?? [];
    const number = Math.max(...existing.map((ticket) => Number(ticket.reference.replace('MDQ-', ''))), 1000) + 1;
    const assignee = users.find((user) => user.id === values.assigneeId) ?? matchingUsers[0] ?? currentUser;
    const ticket: Ticket = {
      id: crypto.randomUUID(), reference: `MDQ-${number}`, title: values.title, description: description || '<p>Description à compléter.</p>', department: values.department, assignee, priority: values.priority as Priority, status: 'À faire', dueDate: values.dueDate, createdAt: new Date().toISOString(), project: `${values.department} — demandes`, fileCount: files.length,
      files: files.map((file) => ({ id: crypto.randomUUID(), name: file.name, size: `${(file.size / 1024 / 1024).toFixed(1)} Mo`, type: file.type, uploadedAt: 'À l’instant', previewUrl: file.type === 'application/pdf' ? URL.createObjectURL(file) : undefined })),
      comments: [], history: [{ id: crypto.randomUUID(), actor: currentUser.name, action: 'a créé le ticket', createdAt: 'À l’instant' }], customFields: [{ label: 'Circuit', value: values.department }, { label: 'Contrôle', value: values.priority === 'Haute' ? 'Double validation' : 'Standard' }],
    };
    mutation.mutate(ticket);
  };
  const goNext = async () => { if (step === 0) await trigger(['title', 'department']); setStep((current) => Math.min(current + 1, 2)); };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-950/35 pt-[7vh]" onMouseDown={close}>
      <form onSubmit={handleSubmit(submit)} onMouseDown={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Nouveau ticket" className="flex max-h-[88vh] w-[640px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel">
        <header className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div><h2 className="text-xl font-bold text-slate-900">Nouveau ticket</h2><p className="text-sm text-slate-500">Création rapide · raccourci Ctrl N</p></div>
          <button type="button" onClick={close} aria-label="Fermer" className="focus-ring rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </header>
        <div className="grid grid-cols-3 border-b border-slate-100 px-6 py-4">
          {steps.map((label, index) => (
            <div key={label} className="flex items-center gap-2">
              <span className={clsx('flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold', index < step ? 'bg-emerald-600 text-white' : index === step ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-500')}>{index < step ? <Check className="h-4 w-4" /> : index + 1}</span>
              <span className={clsx('text-xs font-medium', index === step ? 'text-slate-800' : 'text-slate-400')}>{label}</span>
            </div>
          ))}
        </div>
        <div className="min-h-[390px] flex-1 overflow-y-auto p-6">
          {step === 0 && (
            <div className="space-y-5">
              <Field label="Titre *" error={errors.title?.message}><input autoFocus {...register('title')} placeholder="Ex. Étude du risque construction…" className={clsx('input-control', errors.title && 'border-red-400')} /></Field>
              <Field label="Département *" error={errors.department?.message}><select {...register('department')} className="input-control">{departments.map((item) => <option key={item}>{item}</option>)}</select></Field>
              <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-900">Le ticket peut être complété après sa création. Les deux champs ci-dessus suffisent pour initier le traitement.</p>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <Field label="Description"><RichTextEditor value={description} onChange={setDescription} placeholder="Contexte, garanties concernées, attente de validation…" /></Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Priorité"><select {...register('priority')} className="input-control">{priorities.map((item) => <option key={item}>{item}</option>)}</select></Field>
                <Field label="Assigné"><select {...register('assigneeId')} className="input-control">{matchingUsers.map((user) => <option value={user.id} key={user.id}>{user.name}</option>)}</select></Field>
                <Field label="Échéance"><input type="date" {...register('dueDate')} className="input-control" /></Field>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <button type="button" onClick={() => fileRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files); }} className="focus-ring flex w-full flex-col items-center rounded-xl border border-dashed border-brand-700/30 bg-brand-50/40 py-10 hover:bg-brand-50">
                <UploadCloud className="mb-3 h-9 w-9 text-brand-700" /><span className="text-sm font-semibold text-slate-800">Glisser-déposer vos documents</span><span className="mt-1 text-xs text-slate-500">Plusieurs fichiers autorisés · 20 Mo maximum</span>
                <input ref={fileRef} type="file" multiple className="hidden" onChange={(event) => addFiles(event.target.files)} />
              </button>
              {files.map((file) => <div key={`${file.name}-${file.size}`} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3"><FileText className="h-5 w-5 text-brand-700" /><span className="flex-1 truncate text-sm text-slate-700">{file.name}</span><span className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(1)} Mo</span></div>)}
            </div>
          )}
        </div>
        <footer className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
          <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0} className="focus-ring inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 disabled:opacity-0"><ArrowLeft className="h-4 w-4" />Retour</button>
          {step < 2 ? <button type="button" onClick={goNext} className="btn-primary">Continuer<ArrowRight className="h-4 w-4" /></button> : <button type="submit" disabled={mutation.isPending} className="btn-primary">{mutation.isPending ? 'Création…' : 'Créer le ticket'}<Check className="h-4 w-4" /></button>}
        </footer>
      </form>
    </div>
  );
}
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>{children}{error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}</label>;
}
