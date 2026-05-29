import type { ReactNode } from 'react';
import { BellRing, ChevronLeft, ChevronRight, FileText, FolderKanban, LayoutDashboard, Plus, Search, Settings, SquareKanban } from 'lucide-react';
import clsx from 'clsx';
import { Logo } from '../common/Logo';
import { Avatar } from '../common/Avatar';
import { NotificationBell } from '../common/NotificationPanel';
import { currentUser } from '../../data/mockData';
import { useUiStore } from '../../store/uiStore';
import type { View } from '../../types';

const nav: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'tickets', label: 'Tickets', icon: FileText },
  { id: 'kanban', label: 'Tableau Kanban', icon: SquareKanban },
];

const projects = ['Grand compte IARD', 'Sinistres majeurs', 'Clôture mensuelle', 'Transformation SI'];
const viewTitles: Record<View, { title: string; subtitle: string }> = {
  dashboard: { title: 'Tableau de bord', subtitle: 'Vue opérationnelle de vos équipes' },
  tickets: { title: 'Tickets', subtitle: 'Gestion centralisée des demandes' },
  kanban: { title: 'Grand compte IARD', subtitle: 'Tableau Kanban du projet' },
};

export function AppShell({ children }: { children: ReactNode }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const view = useUiStore((state) => state.currentView);
  const setView = useUiStore((state) => state.setCurrentView);
  const openModal = useUiStore((state) => state.openTicketModal);
  const setCommandOpen = useUiStore((state) => state.setCommandOpen);
  const density = useUiStore((state) => state.density);
  const toggleDensity = useUiStore((state) => state.toggleDensity);
  const notifications = useUiStore((state) => state.notifications);
  const setNotificationOpen = useUiStore((state) => state.setNotificationOpen);
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <div className="flex min-h-screen min-w-[1280px] bg-neutral-25 text-slate-800">
      <aside className={clsx('fixed inset-y-0 left-0 z-30 flex flex-col border-r border-slate-200 bg-white transition-[width] duration-200', collapsed ? 'w-[72px]' : 'w-[220px]')}>
        <div className={clsx('flex h-[72px] items-center border-b border-slate-100', collapsed ? 'justify-center px-3' : 'justify-between px-5')}>
          <Logo collapsed={collapsed} />
          {!collapsed && (
            <button type="button" aria-label="Réduire la barre latérale" onClick={toggleSidebar} className="focus-ring rounded-md p-1 text-slate-400 hover:bg-slate-100"><ChevronLeft className="h-4 w-4" /></button>
          )}
        </div>
        {collapsed && (
          <button type="button" aria-label="Déployer la barre latérale" onClick={toggleSidebar} className="focus-ring mx-auto mt-3 rounded-md p-1 text-slate-400 hover:bg-slate-100"><ChevronRight className="h-4 w-4" /></button>
        )}
        <nav aria-label="Navigation principale" className={clsx('space-y-1 pt-4', collapsed ? 'px-2' : 'px-3')}>
          {nav.map((item) => (
            <button key={item.id} type="button" title={collapsed ? item.label : undefined} onClick={() => setView(item.id)} className={clsx('focus-ring flex w-full items-center rounded-lg font-medium transition-colors', collapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3 py-2.5 text-sm', view === item.id ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900')}>
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && item.label}
            </button>
          ))}
          <button type="button" onClick={() => setNotificationOpen(true)} title={collapsed ? 'Notifications' : undefined} className={clsx('focus-ring relative flex w-full items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900', collapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3 py-2.5 text-sm font-medium')}>
            <BellRing className="h-5 w-5 shrink-0" />
            {!collapsed && 'Notifications'}
            {unread > 0 && <span className={clsx('rounded-full bg-red-500 text-center text-[10px] font-bold text-white', collapsed ? 'absolute right-2 top-2 min-w-4 px-1' : 'ml-auto min-w-5 px-1 py-0.5')}>{unread}</span>}
          </button>
        </nav>
        {!collapsed && (
          <section className="mt-7 px-5" aria-label="Projets récents">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400"><span>Projets récents</span><FolderKanban className="h-4 w-4" /></div>
            <div className="space-y-1.5">
              {projects.map((project, index) => (
                <button type="button" key={project} className="focus-ring flex w-full items-center gap-2 rounded-md px-1 py-1.5 text-left text-sm text-slate-600 hover:text-brand-700">
                  <span className={clsx('h-2 w-2 rounded-full', index === 0 ? 'bg-brand-700' : index === 1 ? 'bg-red-500' : index === 2 ? 'bg-amber-500' : 'bg-cyan-500')} />
                  <span className="truncate">{project}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        <div className={clsx('mt-auto border-t border-slate-100 py-4', collapsed ? 'px-3' : 'px-4')}>
          {!collapsed && <button type="button" className="focus-ring mb-4 flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm text-slate-600 hover:bg-slate-50"><Settings className="h-5 w-5" />Paramètres</button>}
          <div className={clsx('flex items-center rounded-lg', collapsed ? 'justify-center' : 'gap-3 bg-slate-50 p-2')}>
            <Avatar user={currentUser} />
            {!collapsed && <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{currentUser.name}</p><p className="truncate text-xs text-slate-500">{currentUser.role}</p></div>}
          </div>
        </div>
      </aside>
      <main className={clsx('flex min-h-screen flex-1 flex-col transition-[margin] duration-200', collapsed ? 'ml-[72px]' : 'ml-[220px]')}>
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-5">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">{viewTitles[view].title}</h1>
            <p className="text-xs text-slate-500">{viewTitles[view].subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setCommandOpen(true)} className="focus-ring flex w-[276px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500 hover:bg-white">
              <Search className="h-4 w-4" /><span>Recherche globale…</span><kbd className="kbd ml-auto">Ctrl K</kbd>
            </button>
            <button type="button" onClick={toggleDensity} title="Changer la densité" className="focus-ring rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50">
              {density === 'comfortable' ? 'Confortable' : 'Compact'}
            </button>
            <NotificationBell />
            <button type="button" onClick={openModal} className="btn-primary"><Plus className="h-4 w-4" />Nouveau ticket</button>
          </div>
        </header>
        <div className="flex-1 p-5">{children}</div>
      </main>
    </div>
  );
}
