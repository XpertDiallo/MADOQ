# Architecture Technique

## Architecture MVP local

```mermaid
flowchart LR
    U["Utilisateur"] --> B["Navigateur"]
    B --> S["server.py"]
    S --> F["Frontend Netlify exact"]
    S --> A["API locale JSON"]
    A --> D["Données mock en mémoire"]
```

## Composants actuels

- `server.py` : serveur HTTP local, API JSON, headers sécurité.
- `web_netlify_exact` : build frontend Netlify exact.
- Données en mémoire : tickets, utilisateurs, départements, notifications, audit.
- Documentation : blueprint production et documents fonctionnels.

## Architecture cible production

```mermaid
flowchart TB
    Web["Frontend React / Next.js"] --> Api["Backend API"]
    Api --> Db["PostgreSQL"]
    Api --> Obj["Stockage objet chiffré"]
    Api --> Queue["File de messages"]
    Queue --> Mail["Service e-mail"]
    Queue --> Av["Antivirus / OCR"]
    Api --> Obs["Logs, métriques, traces"]
    Idp["SSO / OIDC / MFA"] --> Web
    Idp --> Api
```

## Choix recommandés

- Frontend : React, Vite ou Next.js.
- Backend : NestJS, FastAPI, Spring Boot ou ASP.NET selon compétences internes.
- Base de données : PostgreSQL.
- Stockage documents : S3 compatible, Azure Blob ou MinIO.
- Notifications : SMTP, Microsoft Graph, SendGrid ou Amazon SES.
- File d'attente : Redis/BullMQ ou RabbitMQ.
- Observabilité : OpenTelemetry, logs JSON, dashboard d'alertes.
