# MADOQ MVP Codex v2

MVP local de MADOQ, servant maintenant le frontend Netlify exact, avec le socle backend Codex conservé :

- frontend Netlify exact dans `web_netlify_exact` ;
- ancienne proposition Codex conservée dans `web` ;
- backend local Python sans dependance externe ;
- donnees de demonstration exposees via API JSON ;
- controles de base : CSRF demo, validation serveur, RBAC, audit log et en-tetes de securite ;
- identite visuelle basee sur les logos et la charte MADOQ fournis.

## Lancer

```powershell
cd "C:\Users\Lenovo\Desktop\Projets Applis\MADOQ\MADOQ_MVP_Codex_v2"
& "C:\Users\Lenovo\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" .\server.py --port 5273
```

Puis ouvrir :

```text
http://127.0.0.1:5273/
```

## Perimetre MVP

Ce MVP est une application locale de demonstration. Pour la production, remplacer la session demo par OIDC/SSO, brancher PostgreSQL, un stockage objet chiffre pour les documents, un service e-mail transactionnel et un pipeline de scan antivirus.
