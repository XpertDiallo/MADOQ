import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, CheckCircle2, Clock3, FileText, UsersRound } from 'lucide-react';
import clsx from 'clsx';
import { departments } from '../../data/mockData';
import { fetchTickets } from '../../services/mockApi';
import { useUiStore } from '../../store/uiStore';
import { Skeleton } from '../common/Skeleton';

const projects = [
  { name: 'Grand compte IARD', progress: [38, 30, 28, 22, 18, 13, 8], tickets: 8 },
  { name: 'Sinistres majeurs', progress: [26, 26, 23, 21, 18, 14, 11], tickets: 11 },
  { name: 'Transformation SI', progress: [17, 14, 14, 10, 9, 7, 4], tickets: 4 },
];

export function Dashboard() {
  const { data: tickets = [], isLoading } = useQuery({ queryKey: ['tickets'], queryFn: fetchTickets });
  const openTicket = useUiStore((state) => state.openTicket);
  const setView = useUiStore((state) => state.setCurrentView);
  const kpi = useMemo(() => ({
    active: tickets.filter((ticket) => !['Résolu', 'Archivé'].includes(ticket.status)).length,
    overdue: tickets.filter((ticket) => ticket.dueDate < '2026-05-28' && !['Résolu', 'Archivé'].includes(ticket.status)).length,
    resolved: tickets.filter((ticket) => ticket.status === 'Résolu').length,
    users: new Set(tickets.map((ticket) => ticket.assignee.id)).size,
  }), [tickets]);
  const counts = useMemo(() => departments.map((department) => ({ department, total: tickets.filter((ticket) => ticket.department === department && ticket.status !== 'Archivé').length })), [tickets]);
  const max = Math.max(...counts.map((item) => item.total), 1);
  const recent = tickets.slice(0, 5);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        {isLoading ? Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-28" />) : (
          <>
            <KpiCard icon={FileText} label="Tickets actifs" value={kpi.active} trend="+ 12 depuis lundi" tone="blue" />
            <KpiCard icon={AlertTriangle} label="En retard" value={kpi.overdue} trend="À traiter en priorité" tone="red" />
            <KpiCard icon={CheckCircle2} label="Résolus ce mois" value={kpi.resolved} trend="Taux 78 %" tone="green" />
            <KpiCard icon={UsersRound} label="Membres actifs" value={kpi.users} trend="5 départements" tone="cyan" />
          </>
        )}
      </div>
      <div className="grid grid-cols-[minmax(520px,2fr)_minmax(340px,1fr)] gap-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Charge par département</h2><p className="text-xs text-slate-500">Tickets actifs et en révision</p></div><button type="button" className="focus-ring rounded-md px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50">Voir les tickets</button></div>
          <div className="space-y-4">
            {counts.map((item) => (
              <div key={item.department} className="grid grid-cols-[140px_1fr_40px] items-center gap-3 text-sm">
                <span className="font-medium text-slate-700">{item.department}</span>
                <div className="h-8 rounded-md bg-slate-50 p-1"><div style={{ width: `${(item.total / max) * 100}%` }} className="flex h-full items-center rounded bg-brand-700 px-2 text-[11px] font-semibold text-white"><span className="truncate">{item.total} tickets</span></div></div>
                <span className="text-right font-semibold text-slate-700">{item.total}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2"><Activity className="h-5 w-5 text-brand-700" /><div><h2 className="font-semibold text-slate-900">Activité récente</h2><p className="text-xs text-slate-500">Dernières mises à jour</p></div></div>
          <div className="space-y-1">
            {recent.map((ticket, index) => (
              <button key={ticket.id} type="button" onClick={() => { setView('tickets'); openTicket(ticket.id); }} className="focus-ring flex w-full gap-3 rounded-lg px-2 py-3 text-left hover:bg-brand-50">
                <span className={clsx('mt-2 h-2 w-2 shrink-0 rounded-full', index % 2 ? 'bg-cyan-500' : 'bg-brand-700')} />
                <span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-800">{ticket.title}</span><span className="block font-mono text-xs text-brand-700">{ticket.reference} · {ticket.assignee.name}</span></span>
              </button>
            ))}
          </div>
        </section>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4"><h2 className="font-semibold text-slate-900">Burndown des projets actifs</h2><p className="text-xs text-slate-500">Reste à traiter sur les sept derniers jours ouvrés</p></div>
        <div className="grid grid-cols-3 gap-4">
          {projects.map((project) => <Burndown key={project.name} {...project} />)}
        </div>
      </section>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, trend, tone }: { icon: typeof FileText; label: string; value: number; trend: string; tone: 'blue' | 'red' | 'green' | 'cyan' }) {
  const tones = { blue: 'bg-brand-50 text-brand-700', red: 'bg-red-50 text-red-600', green: 'bg-emerald-50 text-emerald-600', cyan: 'bg-cyan-50 text-cyan-700' };
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={clsx('rounded-lg p-2', tones[tone])}><Icon className="h-5 w-5" /></span></div>
      <p className="text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{trend}</p>
    </section>
  );
}

function Burndown({ name, progress, tickets }: { name: string; progress: number[]; tickets: number }) {
  const width = 270;
  const height = 75;
  const max = Math.max(...progress);
  const points = progress.map((value, index) => `${(index / (progress.length - 1)) * width},${height - (value / max) * (height - 12)}`).join(' ');
  return (
    <article className="rounded-lg border border-slate-100 p-4">
      <div className="mb-3 flex items-center justify-between"><div><p className="text-sm font-semibold text-slate-800">{name}</p><p className="text-xs text-slate-400">{tickets} tickets restants</p></div><Clock3 className="h-4 w-4 text-slate-300" /></div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-20 w-full" aria-label={`Courbe burndown ${name}`}>
        <line x1="0" x2={width} y1={height - 1} y2={height - 1} stroke="#E2E8F0" />
        <polyline points={points} fill="none" stroke="#1E40AF" strokeWidth="2.5" strokeLinejoin="round" />
        {progress.map((value, index) => <circle key={index} cx={(index / (progress.length - 1)) * width} cy={height - (value / max) * (height - 12)} r="3" fill="#06B6D4" />)}
      </svg>
    </article>
  );
}
