/**
 * Contrat d’intégration REST cible.
 * Remplacer le mock adapter par ces appels lorsque le backend sécurisé est branché.
 * L’authentification attendue repose sur un cookie JWT httpOnly géré serveur.
 */
export const API_ROUTES = {
  tickets: '/api/tickets',
  ticket: (id: string) => `/api/tickets/${id}`,
  comments: (id: string) => `/api/tickets/${id}/comments`,
  files: (id: string) => `/api/tickets/${id}/files`,
  notifications: '/api/notifications',
} as const;
