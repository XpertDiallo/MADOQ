# MADOQ — Management des Opérations Quotidiennes

Application React de gestion de tickets et de projets orientée métiers de l’assurance en Afrique francophone. L’interface applique l’identité visuelle MADOQ fournie : bleu profond `#1E40AF`, cyan `#06B6D4`, surfaces claires et icônes en contour.

## Fonctionnalités livrées

- Shell fixe : sidebar 220 px, top bar, recherche globale `Ctrl K`, création `Ctrl N` et densité compact/confortable.
- Liste des tickets : filtres persistants nommés, sélection en masse, mise à jour inline du statut, actions rapides, virtualisation au-delà de 100 lignes et mises à jour optimistes.
- Panneau détail latéral : titre éditable, statut et priorité, éditeur riche TipTap, commentaires avec suggestions de mention, pièces avec prévisualisation PDF déposée, historique d’audit.
- Création guidée : modal en trois étapes, validation Zod, dépôt multiple de fichiers et simulation de notification assigné.
- Tableau de bord : quatre indicateurs, charge par département en CSS, activité récente et mini-burndown.
- Kanban : déplacement des cartes par glisser-déposer ou clavier avec `@dnd-kit/core`.
- Notifications : badge temps réel prêt à brancher sur Socket.io et panneau des vingt dernières notifications.
- Préparation backend : contrat REST, garde de rôle UI, modèle d’e-mail HTML de marque et configuration d’environnement.

## Exécution locale

```bash
npm install
npm run dev
```

Ouvrir l’URL affichée par Vite. La cible minimale de conception est un écran desktop de 1280 px de largeur.

## Construction de production

```bash
npm run build
npm run preview
```

## Branchement backend

Le démonstrateur utilise `src/services/mockApi.ts`. Le contrat d’intégration et les exigences d’authentification par cookie JWT `httpOnly` sont détaillés dans `docs/API_INTEGRATION.md`.
