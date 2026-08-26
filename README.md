# Le jardin secret de Chaton

Version statique Vite prévue pour GitHub Pages et les écrans tactiles.

## Tester le site sur son ordinateur

Prérequis : Node.js 22 ou une version ultérieure.

```bash
npm install
npm run dev
```

Ouvrir ensuite l'adresse affichée dans le terminal.

## Publier avec GitHub Pages

1. Créer un nouveau dépôt GitHub, par exemple `jardin-chaton`.
2. Envoyer tous les fichiers de ce dossier à la racine du dépôt.
3. Dans le dépôt, ouvrir **Settings > Pages**.
4. Dans **Build and deployment**, choisir **GitHub Actions** comme source.
5. Ouvrir l'onglet **Actions** et attendre la fin du workflow
   `Publier le site sur GitHub Pages`.
6. Le lien du site apparaît dans le résultat du workflow et dans
   **Settings > Pages**.

Chaque nouvelle modification envoyée sur la branche `main` republie
automatiquement le site.
