# MADOQ — Contrat d’intégration backend

## Sécurité et rôles

L’interface attend une session authentifiée par cookie `JWT` sécurisé, `httpOnly`, `sameSite=lax` et `secure` en production. Le contrôle d’accès doit être réalisé côté serveur, par rôle et département : manager, gestionnaire, commercial terrain, comptable, administrateur SI.

## Endpoints REST attendus

| Méthode | Route | Usage |
| --- | --- | --- |
| GET | `/api/tickets` | Liste filtrée et paginée des tickets |
| POST | `/api/tickets` | Création d’un ticket et notification assigné |
| PATCH | `/api/tickets/:id` | Statut, priorité, titre, assignation |
| POST | `/api/tickets/:id/comments` | Commentaire et mentions |
| POST | `/api/tickets/:id/files` | Téléversement contrôlé des pièces |
| GET | `/api/tickets/:id/audit` | Historique immuable |
| GET | `/api/notifications` | Dernières notifications |
| PATCH | `/api/notifications/read` | Marquage comme lu |

## Temps réel

Le client écoute Socket.io sur l’événement `notification:new`. La variable `VITE_SOCKET_URL` permet le branchement de l’URL du serveur ; en son absence, le démonstrateur reste entièrement utilisable avec des données locales.

## Notifications électroniques

Les événements déclencheurs sont : création et assignation, commentaire, mention et changement de statut. Le fichier `src/services/emailTemplate.ts` fournit un modèle HTML aux couleurs MADOQ avec lien cliquable vers le ticket.

## Remplacement du mock adapter

Le fichier `src/services/mockApi.ts` encapsule les appels simulés. Pour l’intégration réelle, conserver les signatures des fonctions et remplacer leur implémentation par des appels REST utilisant `credentials: 'include'`, sans exposer de jeton dans le navigateur.
