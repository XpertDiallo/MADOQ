# MADOQ - cible technique production

## Frontend

- Next.js ou React/Vite avec TypeScript strict.
- Design system MADOQ : couleurs de marque, badges courts, sidebar 220 px, composants accessibles.
- Validation formulaire côté client et côté serveur.
- CSP sans script inline, assets servis depuis domaine contrôlé.

## Backend

- API NestJS, Spring Boot ou FastAPI selon l'équipe.
- PostgreSQL pour tickets, commentaires, équipes, audit et permissions.
- Stockage objet S3 compatible pour documents scannés.
- File d'attente Redis/RabbitMQ pour notifications e-mail, OCR, antivirus et tâches longues.

## Sécurité

- Authentification OIDC/SSO avec MFA pour profils sensibles.
- RBAC : Commercial, Souscription, Indemnisation, Comptabilité, Informatique, Admin.
- Autorisations par projet, département, ticket et classification documentaire.
- Documents chiffrés au repos, URL temporaires signées, journal d'accès.
- Audit append-only : création, modification, statut, téléchargement, commentaire.
- Scan antivirus sur documents entrants et limite stricte de taille/type MIME.
- Sauvegarde PostgreSQL + stockage objet avec tests de restauration.

## Observabilité

- Logs structurés JSON.
- Traces OpenTelemetry.
- Alertes sur erreurs API, files bloquées, SLA dépassés, échecs d'e-mails.
