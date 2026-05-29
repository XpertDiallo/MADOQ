# Sécurité et Robustesse

## Mesures MVP local

Le serveur local applique déjà plusieurs protections :

- `Content-Security-Policy` ;
- `X-Frame-Options: DENY` ;
- `X-Content-Type-Options: nosniff` ;
- `Referrer-Policy` ;
- `Permissions-Policy` ;
- cookie de session démo `HttpOnly` et `SameSite=Strict` ;
- token CSRF démo pour écritures API ;
- validation basique des payloads JSON ;
- journal d'audit en mémoire.

## Limites du MVP

Ces mesures sont utiles pour un prototype, mais ne suffisent pas pour la production.

Limites actuelles :

- pas de vraie authentification ;
- données en mémoire ;
- pas de persistance PostgreSQL ;
- pas de stockage documentaire chiffré ;
- pas de scan antivirus ;
- pas de gestion fine des droits par ticket ;
- pas de journal append-only persistant.

## Cible production

### Authentification

- SSO OIDC : Microsoft Entra ID, Keycloak, Auth0 ou équivalent.
- MFA pour administrateurs et profils sensibles.
- Sessions courtes avec renouvellement contrôlé.

### Autorisations

- RBAC par rôle : Commercial, Souscription, Indemnisation, Comptabilité, Informatique, Admin.
- Permissions par département.
- Permissions par classification documentaire.
- Journalisation des accès aux documents.

### Documents

- Stockage objet chiffré.
- URL temporaires signées.
- Limite de taille.
- Validation MIME.
- Antivirus avant mise à disposition.

### Audit

- Journal append-only.
- Horodatage serveur.
- Actor ID, action, cible, IP, user-agent.
- Conservation selon politique interne.

### Sauvegarde

- sauvegarde PostgreSQL automatisée ;
- sauvegarde stockage objet ;
- test de restauration périodique.
