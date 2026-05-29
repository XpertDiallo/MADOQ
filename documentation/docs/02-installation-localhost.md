# Installation et Lancement Local

## Prérequis

Le MVP local utilise Python et ne nécessite pas d'installation npm pour l'aperçu actuel.

Chemin du projet :

```text
C:\Users\Lenovo\Desktop\Projets Applis\MADOQ\MADOQ_MVP_Codex_v2
```

## Lancement

```powershell
cd "C:\Users\Lenovo\Desktop\Projets Applis\MADOQ\MADOQ_MVP_Codex_v2"
& "C:\Users\Lenovo\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" .\server.py --port 5273
```

Puis ouvrir :

```text
http://127.0.0.1:5273/
```

## Arrêt du serveur

Si le serveur actif utilise le PID indiqué dans le terminal :

```powershell
Stop-Process -Id <PID>
```

Exemple :

```powershell
Stop-Process -Id 20308
```

## Structure locale

```text
MADOQ_MVP_Codex_v2/
  server.py
  README.md
  docs/
    production-blueprint.md
  web_netlify_exact/
    index.html
    assets/
    brand/
  web/
    ancienne proposition Codex conservée
```

## Notes

La racine web active est `web_netlify_exact`. Elle contient le frontend Netlify exact que l'utilisateur a préféré.
