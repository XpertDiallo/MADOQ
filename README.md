# MADOQ

MADOQ signifie **Management des Opérations Quotidiennes**.

Ce dépôt contient le code source et la documentation du MVP MADOQ, une application de gestion des tickets, projets, documents et opérations quotidiennes pour le secteur assurance.

## Contenu

- `react-vite-source/` : source React/Vite de l'application MADOQ.
- `mvp-codex/` : serveur local Python Codex qui sert le frontend Netlify exact.
- `mvp-codex/web_netlify_exact/` : build Netlify exact retenu comme dernière interface validée.
- `documentation/` : documentation fonctionnelle et technique du MVP.

## Lancer le MVP local Codex

```powershell
cd .\mvp-codex
python .\server.py --port 5273
```

Puis ouvrir :

```text
http://127.0.0.1:5273/
```

## Lancer le frontend React/Vite

```powershell
cd .\react-vite-source
npm install
npm run dev
```

## Notes

La dernière version validée visuellement est le frontend Netlify exact servi depuis `mvp-codex/web_netlify_exact`.

Pour une production réelle, voir `documentation/docs/05-securite-robustesse.md` et `documentation/docs/07-deploiement-exploitation.md`.
