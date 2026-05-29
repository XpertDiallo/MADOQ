import type { Notification, Priority, Ticket, TicketComment, TicketStatus } from '../types';
import { tickets as seedTickets } from '../data/mockData';

let ticketDatabase = structuredClone(seedTickets);
const latency = (delay = 260) => new Promise((resolve) => window.setTimeout(resolve, delay));

export async function fetchTickets(): Promise<Ticket[]> {
  await latency(420);
  return structuredClone(ticketDatabase);
}

export async function updateTicketStatus(id: string, status: TicketStatus): Promise<Ticket> {
  await latency();
  const ticket = ticketDatabase.find((item) => item.id === id);
  if (!ticket) throw new Error('Ticket introuvable');
  ticket.status = status;
  ticket.history.unshift({ id: crypto.randomUUID(), actor: 'H. Diallo', action: `a défini le statut « ${status} »`, createdAt: 'À l’instant' });
  return structuredClone(ticket);
}

export async function updateTicketPriority(id: string, priority: Priority): Promise<Ticket> {
  await latency();
  const ticket = ticketDatabase.find((item) => item.id === id);
  if (!ticket) throw new Error('Ticket introuvable');
  ticket.priority = priority;
  ticket.history.unshift({ id: crypto.randomUUID(), actor: 'H. Diallo', action: `a défini la priorité « ${priority} »`, createdAt: 'À l’instant' });
  return structuredClone(ticket);
}

export async function updateTicketTitle(id: string, title: string): Promise<Ticket> {
  await latency();
  const ticket = ticketDatabase.find((item) => item.id === id);
  if (!ticket) throw new Error('Ticket introuvable');
  ticket.title = title;
  ticket.history.unshift({ id: crypto.randomUUID(), actor: 'H. Diallo', action: 'a modifié le titre', createdAt: 'À l’instant' });
  return structuredClone(ticket);
}

export async function createTicket(ticket: Ticket): Promise<Ticket> {
  await latency(420);
  ticketDatabase = [ticket, ...ticketDatabase];
  return structuredClone(ticket);
}

export async function addComment(id: string, comment: TicketComment): Promise<Ticket> {
  await latency();
  const ticket = ticketDatabase.find((item) => item.id === id);
  if (!ticket) throw new Error('Ticket introuvable');
  ticket.comments.push(comment);
  ticket.history.unshift({ id: crypto.randomUUID(), actor: comment.author.name, action: 'a ajouté un commentaire', createdAt: 'À l’instant' });
  return structuredClone(ticket);
}

export function createLocalNotification(ticket: Ticket, message: string): Notification {
  return {
    id: crypto.randomUUID(),
    title: 'Mise à jour du ticket',
    ticketRef: ticket.reference,
    message,
    createdAt: 'À l’instant',
    read: false,
    ticketId: ticket.id,
  };
}
