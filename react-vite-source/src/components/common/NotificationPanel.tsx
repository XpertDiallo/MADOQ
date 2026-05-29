import { Bell, CheckCheck } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

export function NotificationBell() {
  const open = useUiStore((state) => state.notificationOpen);
  const setOpen = useUiStore((state) => state.setNotificationOpen);
  const notifications = useUiStore((state) => state.notifications);
  const markRead = useUiStore((state) => state.markNotificationsRead);
  const openTicket = useUiStore((state) => state.openTicket);
  const setCurrentView = useUiStore((state) => state.setCurrentView);
  const unread = notifications.filter((item) => !item.read).length;

  return (
    <div className="relative">
      <button type="button" aria-expanded={open} aria-label={`${unread} notifications non lues`} onClick={() => setOpen(!open)} className="focus-ring relative rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50">
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <section className="absolute right-0 top-12 z-40 w-[380px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-panel" aria-label="Notifications">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
            <button type="button" onClick={markRead} className="focus-ring inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"><CheckCheck className="h-4 w-4" />Tout lire</button>
          </header>
          <div className="max-h-96 overflow-y-auto">
            {notifications.map((notification) => (
              <button key={notification.id} type="button" onClick={() => { if (notification.ticketId) { setCurrentView('tickets'); openTicket(notification.ticketId); } setOpen(false); }} className="focus-ring flex w-full gap-3 border-b border-slate-50 px-4 py-3 text-left hover:bg-brand-50">
                <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${notification.read ? 'bg-slate-200' : 'bg-cyan-500'}`} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-800">{notification.title} <span className="font-mono text-xs text-brand-700">{notification.ticketRef}</span></span>
                  <span className="mt-0.5 block text-sm text-slate-600">{notification.message}</span>
                  <span className="mt-1.5 block text-xs text-slate-400">{notification.createdAt}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
