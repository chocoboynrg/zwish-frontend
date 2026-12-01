# Zwish Web

Application Angular regroupant le site public, l'espace utilisateur (`/app`)
et l'espace d'administration (`/admin`).

## Développement

Utiliser Node.js 22, puis :

```bash
npm ci
npm start
```

Le serveur de développement est accessible sur `http://localhost:4200` et
utilise l'API locale sur `http://localhost:3000/api`.

```bash
npm test
npm run build
npm run build:staging
```

Les routes sont définies dans `src/app/app.routes.ts`. Les fonctionnalités sont
organisées par domaine dans `src/app/features`, et les services communs dans
`src/app/core` et `src/app/shared`.
Les pages et leurs layouts sont chargés à la demande à la navigation ; les
guards continuent de protéger les espaces utilisateur et administration.

## Déploiement

Le déploiement Docker du backend suppose que ce dépôt est situé dans le dossier
frère `../zwish-web`. Sur une installation existante, renommer l'ancien dossier
`wishlist-admin` en `zwish-web` avant d'utiliser le nouveau compose et le script
de déploiement. Le build produit `dist/zwish-web/browser`, servi par Nginx.
Le workflow GitHub déploie ce dépôt indépendamment après validation ; la
préparation du VPS et des secrets est décrite dans le fichier `DEPLOYMENT.md`
du dépôt backend.
