# Modèle de Données et API

## Entités principales

### Ticket

Champs principaux :

- id ;
- titre ;
- description ;
- prospect ou client ;
- département ;
- assigné ;
- statut ;
- priorité ;
- type de risque ;
- date d'échéance ;
- documents ;
- commentaires ;
- observateurs ;
- historique.

### Utilisateur

Champs principaux :

- id ;
- nom ;
- initiales ;
- e-mail ;
- rôle ;
- département ;
- permissions.

### Document

Champs principaux :

- nom ;
- taille ;
- classification ;
- type MIME ;
- date d'upload ;
- uploader ;
- statut antivirus.

### Commentaire

Champs principaux :

- auteur ;
- date ;
- contenu ;
- mentions ;
- ticket lié.

### Audit

Champs principaux :

- date ;
- acteur ;
- action ;
- cible ;
- IP ;
- contexte.

## API locale du MVP

### Santé

```http
GET /api/health
```

Retourne l'état du serveur local.

### Bootstrap

```http
GET /api/bootstrap
```

Retourne les tickets, utilisateurs, départements, notifications, audit et token CSRF démo.

### Création ticket

```http
POST /api/tickets
```

Crée un ticket local en mémoire.

### Commentaire

```http
POST /api/tickets/{ticketId}/comments
```

Ajoute un commentaire et prépare une notification.

### Transition statut

```http
POST /api/tickets/{ticketId}/transition
```

Change le statut si la transition est autorisée.

### Notification lue

```http
POST /api/notifications/{notificationId}/read
```

Marque une notification comme lue.

## Modèle production recommandé

Tables principales :

- users ;
- departments ;
- projects ;
- tickets ;
- ticket_comments ;
- ticket_documents ;
- ticket_watchers ;
- ticket_history ;
- notifications ;
- audit_events ;
- roles ;
- permissions.
