# Publication GitHub

## Dépôt recommandé

- Owner : `XpertDiallo`
- Nom : `madoq-mvp-documentation`
- Visibilité recommandée : privé
- Description : Documentation fonctionnelle et technique du MVP MADOQ, application de gestion des opérations quotidiennes inspirée de JIRA pour le secteur assurance.

## Situation actuelle

La documentation est prête localement, mais la création automatique du dépôt est bloquée parce que :

- GitHub demande une connexion dans le navigateur ;
- `git` et `gh` ne sont pas disponibles dans le terminal local ;
- le connecteur GitHub disponible ne fournit pas l'action de création de dépôt.

## Option A - Création manuelle du dépôt

1. Se connecter à GitHub.
2. Créer un dépôt `XpertDiallo/madoq-mvp-documentation`.
3. Laisser le dépôt vide ou avec seulement un README initial.
4. Revenir dans Codex et demander : `Publie la documentation dans XpertDiallo/madoq-mvp-documentation`.

## Option B - Installer GitHub CLI

Installer `gh`, puis exécuter :

```powershell
gh auth login
```

Ensuite Codex pourra créer le dépôt et pousser la documentation via CLI.
