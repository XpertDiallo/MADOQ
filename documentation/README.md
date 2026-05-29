# MADOQ - Documentation MVP

MADOQ signifie **Management des Opérations Quotidiennes**.  
Ce dépôt documente la dernière version du MVP : le frontend Netlify exact servi localement par le serveur Codex.

## Version documentée

- Nom produit : MADOQ
- Secteur cible : assurance, opérations commerciales, souscription, indemnisation, comptabilité et informatique
- Version locale : `MADOQ_MVP_Codex_v2`
- Frontend actif : `web_netlify_exact`
- Serveur local : `server.py`
- URL locale : `http://127.0.0.1:5273/`

## Objectif

Centraliser les demandes opérationnelles sous forme de tickets : questionnaires d'assurance, documents du risque, commentaires, assignations, statuts, notifications et traçabilité.

## Documentation

- [Vision produit](docs/01-vision-produit.md)
- [Installation et lancement local](docs/02-installation-localhost.md)
- [Architecture technique](docs/03-architecture-technique.md)
- [Interface utilisateur](docs/04-interface-utilisateur.md)
- [Sécurité et robustesse](docs/05-securite-robustesse.md)
- [Modèle de données et API](docs/06-modele-donnees-api.md)
- [Déploiement et exploitation](docs/07-deploiement-exploitation.md)
- [Roadmap MVP vers production](docs/08-roadmap.md)

## Statut

Cette documentation décrit un MVP local. Pour une production réelle, il faut brancher une authentification SSO/OIDC, PostgreSQL, un stockage documentaire sécurisé, un service e-mail transactionnel, un antivirus documentaire et une journalisation centralisée.
