import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './components/layout/AppShell';
import { TicketTable } from './components/tickets/TicketTable';
import { Skeleton } from './components/common/Skeleton';
import { Toast } from './components/common/Toast';
import { useUiStore } from './store/uiStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useSocketNotifications } from './hooks/useSocketNotifications';
import { RoleGuard } from './auth/RoleGuard';

const Dashboard = lazy(() => import('./components/dashboard/Dashboard').then((module) => ({ default: module.Dashboard })));
const KanbanBoard = lazy(() => import('./components/kanban/KanbanBoard').then((module) => ({ default: module.KanbanBoard })));
const TicketDetailPanel = lazy(() => import('./components/tickets/TicketDetailPanel').then((module) => ({ default: module.TicketDetailPanel })));
const NewTicketModal = lazy(() => import('./components/tickets/NewTicketModal').then((module) => ({ default: module.NewTicketModal })));
const CommandPalette = lazy(() => import('./components/common/CommandPalette').then((module) => ({ default: module.CommandPalette })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false },
  },
});

function PageFallback() {
  return <div className="grid grid-cols-4 gap-4">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-36" />)}</div>;
}

function Application() {
  const view = useUiStore((state) => state.currentView);
  const activeTicketId = useUiStore((state) => state.activeTicketId);
  const ticketModalOpen = useUiStore((state) => state.ticketModalOpen);
  const commandOpen = useUiStore((state) => state.commandOpen);
  useKeyboardShortcuts();
  useSocketNotifications();
  return (
    <AppShell>
      <Suspense fallback={<PageFallback />}>
        {view === 'dashboard' && <Dashboard />}
        {view === 'tickets' && <TicketTable />}
        {view === 'kanban' && <RoleGuard allow={['Manager Souscription', 'Gestionnaire sinistres', 'Administrateur SI']}><KanbanBoard /></RoleGuard>}
      </Suspense>
      {activeTicketId && <Suspense fallback={null}><TicketDetailPanel /></Suspense>}
      {ticketModalOpen && <Suspense fallback={null}><NewTicketModal /></Suspense>}
      {commandOpen && <Suspense fallback={null}><CommandPalette /></Suspense>}
      <Toast />
    </AppShell>
  );
}

export default function App() {
  return <QueryClientProvider client={queryClient}><Application /></QueryClientProvider>;
}
