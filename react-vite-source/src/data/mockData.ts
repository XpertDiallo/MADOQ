import type { Department, Notification, Priority, Ticket, TicketStatus, User } from '../types';

export const departments: Department[] = ['Commercial', 'Souscription', 'Indemnisation', 'Comptabilité', 'Informatique'];
export const statuses: TicketStatus[] = ['À faire', 'En cours', 'En révision', 'Résolu', 'Archivé'];
export const priorities: Priority[] = ['Haute', 'Moyenne', 'Basse'];

export const users: User[] = [
  { id: 'u1', name: 'H. Diallo', initials: 'HD', role: 'Manager Souscription', department: 'Souscription' },
  { id: 'u2', name: 'A. Mensah', initials: 'AM', role: 'Gestionnaire sinistres', department: 'Indemnisation' },
  { id: 'u3', name: 'S. Koffi', initials: 'SK', role: 'Comptable', department: 'Comptabilité' },
  { id: 'u4', name: 'F. Traoré', initials: 'FT', role: 'Commercial terrain', department: 'Commercial' },
  { id: 'u5', name: 'K. Koné', initials: 'KK', role: 'Administrateur SI', department: 'Informatique' },
];

const ticketSeeds = [
  ['Étude du risque construction ACME Logistics', 'Souscription', 'Haute', 'En cours', 'Projet Infrastructure'],
  ['Déclaration sinistre incendie entrepôt Bouaké', 'Indemnisation', 'Haute', 'À faire', 'Sinistres majeurs'],
  ['Rapprochement encaissement prime flotte', 'Comptabilité', 'Moyenne', 'En révision', 'Clôture mensuelle'],
  ['Création prospect multirisque entreprise', 'Commercial', 'Basse', 'À faire', 'Développement portefeuille'],
  ['Contrôle accès API polices IARD', 'Informatique', 'Moyenne', 'Résolu', 'Transformation SI'],
  ['Validation clause RC professionnelle', 'Souscription', 'Moyenne', 'À faire', 'Grand compte'],
  ['Révision provision sinistre automobile', 'Indemnisation', 'Haute', 'En cours', 'Provisionnement'],
  ['Lettrage commission apporteur', 'Comptabilité', 'Basse', 'À faire', 'Réseau courtage'],
] as const;

const createTicket = (index: number): Ticket => {
  const seed = ticketSeeds[index % ticketSeeds.length];
  const department = seed[1] as Department;
  const priority = seed[2] as Priority;
  const status = seed[3] as TicketStatus;
  const assignee = users.find((user) => user.department === department) ?? users[0];
  const dueDate = new Date(2026, 4, 30 + ((index % 17) - 6));
  const reference = `MDQ-${String(1001 + index).padStart(4, '0')}`;
  const fileCount = index % 4;
  return {
    id: `ticket-${index + 1}`,
    reference,
    title: index < ticketSeeds.length ? seed[0] : `${seed[0]} — Lot ${Math.floor(index / ticketSeeds.length) + 1}`,
    description: `<p>Traitement opérationnel du dossier <strong>${reference}</strong>. Vérifier les pièces reçues, documenter la décision et assurer la traçabilité.</p><p>Ce ticket est configuré selon le circuit ${department}.</p>`,
    department,
    assignee,
    priority,
    status,
    dueDate: dueDate.toISOString().slice(0, 10),
    createdAt: new Date(2026, 4, Math.max(1, 2 + (index % 25))).toISOString(),
    project: seed[4],
    fileCount,
    files: Array.from({ length: fileCount }, (_, fileIndex) => ({
      id: `${reference}-file-${fileIndex}`,
      name: fileIndex === 0 ? 'Conditions_particulieres.pdf' : `Piece_justificative_${fileIndex + 1}.pdf`,
      size: `${(1.1 + fileIndex * 0.7).toFixed(1)} Mo`,
      type: 'application/pdf',
      uploadedAt: '27 mai 2026 · 10:18',
    })),
    comments: [
      {
        id: `${reference}-c1`,
        author: assignee,
        createdAt: 'Aujourd’hui · 09:25',
        html: '<p>Dossier reçu. Analyse initiale en cours, pièces contractuelles à valider.</p>',
      },
    ],
    history: [
      { id: `${reference}-h1`, actor: 'F. Traoré', action: 'a créé le ticket', createdAt: '27 mai 2026 · 08:44' },
      { id: `${reference}-h2`, actor: assignee.name, action: `a défini le statut « ${status} »`, createdAt: 'Aujourd’hui · 09:12' },
    ],
    customFields: [
      { label: 'Branche', value: department === 'Indemnisation' ? 'Incendie' : 'Multirisque professionnelle' },
      { label: 'Client / Prospect', value: 'ACME Côte d’Ivoire' },
      { label: 'Niveau de contrôle', value: priority === 'Haute' ? 'Double validation' : 'Standard' },
    ],
  };
};

export const tickets: Ticket[] = Array.from({ length: 148 }, (_, index) => createTicket(index));

export const initialNotifications: Notification[] = [
  {
    id: 'n1',
    title: 'Nouvelle assignation',
    ticketRef: 'MDQ-1001',
    message: 'Le dossier ACME Logistics vous a été assigné.',
    createdAt: 'Il y a 4 min',
    read: false,
    ticketId: 'ticket-1',
  },
  {
    id: 'n2',
    title: 'Commentaire ajouté',
    ticketRef: 'MDQ-1002',
    message: 'A. Mensah a mentionné votre équipe.',
    createdAt: 'Il y a 18 min',
    read: false,
    ticketId: 'ticket-2',
  },
  {
    id: 'n3',
    title: 'Statut mis à jour',
    ticketRef: 'MDQ-1003',
    message: 'Le contrôle comptable est en révision.',
    createdAt: 'Aujourd’hui · 08:40',
    read: true,
    ticketId: 'ticket-3',
  },
];

export const currentUser = users[0];
