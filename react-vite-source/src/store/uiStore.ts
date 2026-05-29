import { create } from 'zustand';
import type { Density, FilterState, Notification, View } from '../types';
import { initialNotifications } from '../data/mockData';

interface UiState {
  currentView: View;
  setCurrentView: (view: View) => void;
  density: Density;
  toggleDensity: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  activeTicketId: string | null;
  openTicket: (ticketId: string) => void;
  closeTicket: () => void;
  ticketModalOpen: boolean;
  openTicketModal: () => void;
  closeTicketModal: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  notificationOpen: boolean;
  setNotificationOpen: (open: boolean) => void;
  notifications: Notification[];
  pushNotification: (notification: Notification) => void;
  markNotificationsRead: () => void;
  filters: FilterState;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  applySavedFilter: (filter: FilterState) => void;
  selectedIds: Set<string>;
  toggleSelected: (id: string) => void;
  setSelectedIds: (ids: Set<string>) => void;
  clearSelected: () => void;
  toast: string | null;
  showToast: (message: string) => void;
  hideToast: () => void;
}

const defaultFilters: FilterState = {
  department: 'Tous',
  status: 'Tous',
  priority: 'Toutes',
  assignee: 'Tous',
  query: '',
  due: 'Tous',
};

export const useUiStore = create<UiState>((set) => ({
  currentView: 'tickets',
  setCurrentView: (view) => set({ currentView: view, activeTicketId: null }),
  density: 'comfortable',
  toggleDensity: () => set((state) => ({ density: state.density === 'comfortable' ? 'compact' : 'comfortable' })),
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  activeTicketId: null,
  openTicket: (ticketId) => set({ activeTicketId: ticketId }),
  closeTicket: () => set({ activeTicketId: null }),
  ticketModalOpen: false,
  openTicketModal: () => set({ ticketModalOpen: true }),
  closeTicketModal: () => set({ ticketModalOpen: false }),
  commandOpen: false,
  setCommandOpen: (open) => set({ commandOpen: open }),
  notificationOpen: false,
  setNotificationOpen: (open) => set({ notificationOpen: open }),
  notifications: initialNotifications,
  pushNotification: (notification) => set((state) => ({ notifications: [notification, ...state.notifications].slice(0, 20) })),
  markNotificationsRead: () => set((state) => ({ notifications: state.notifications.map((notification) => ({ ...notification, read: true })) })),
  filters: defaultFilters,
  setFilter: (key, value) => set((state) => ({ filters: { ...state.filters, [key]: value } })),
  applySavedFilter: (filter) => set({ filters: filter }),
  selectedIds: new Set(),
  toggleSelected: (id) => set((state) => {
    const selectedIds = new Set(state.selectedIds);
    if (selectedIds.has(id)) selectedIds.delete(id); else selectedIds.add(id);
    return { selectedIds };
  }),
  setSelectedIds: (selectedIds) => set({ selectedIds }),
  clearSelected: () => set({ selectedIds: new Set() }),
  toast: null,
  showToast: (message) => {
    set({ toast: message });
    window.setTimeout(() => set({ toast: null }), 3200);
  },
  hideToast: () => set({ toast: null }),
}));

export const savedFilters: { name: string; value: FilterState }[] = [
  { name: 'Mes urgences', value: { ...defaultFilters, priority: 'Haute', assignee: 'H. Diallo' } },
  { name: 'En retard', value: { ...defaultFilters, due: 'En retard' } },
  { name: 'À contrôler', value: { ...defaultFilters, status: 'En révision', department: 'Souscription' } },
];
