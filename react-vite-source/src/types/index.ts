export type Department = 'Commercial' | 'Souscription' | 'Indemnisation' | 'Comptabilité' | 'Informatique';
export type TicketStatus = 'À faire' | 'En cours' | 'En révision' | 'Résolu' | 'Archivé';
export type Priority = 'Haute' | 'Moyenne' | 'Basse';
export type View = 'dashboard' | 'tickets' | 'kanban';
export type Density = 'compact' | 'comfortable';

export interface User {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: Department;
}

export interface TicketFile {
  id: string;
  name: string;
  size: string;
  type: string;
  uploadedAt: string;
  previewUrl?: string;
}

export interface TicketComment {
  id: string;
  author: User;
  createdAt: string;
  html: string;
  edited?: boolean;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  reference: string;
  title: string;
  description: string;
  department: Department;
  assignee: User;
  priority: Priority;
  status: TicketStatus;
  dueDate: string;
  createdAt: string;
  project: string;
  fileCount: number;
  files: TicketFile[];
  comments: TicketComment[];
  history: AuditEntry[];
  customFields: { label: string; value: string }[];
}

export interface Notification {
  id: string;
  title: string;
  ticketRef: string;
  message: string;
  createdAt: string;
  read: boolean;
  ticketId?: string;
}

export interface FilterState {
  department: Department | 'Tous';
  status: TicketStatus | 'Tous';
  priority: Priority | 'Toutes';
  assignee: string | 'Tous';
  query: string;
  due: 'Tous' | 'En retard' | 'Cette semaine';
}
