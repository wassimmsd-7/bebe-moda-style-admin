# Panel admin — Bèbè moda style

Panel d'administration (React + TypeScript + Vite) : produits, stock, commandes,
tableau de bord. Consomme l'API `bebe-moda-style-api` (à lancer en parallèle, sur le
port 3000).

## Lancer le projet

1. Démarre d'abord l'API (`bebe-moda-style-api`) — voir son propre README.
2. Puis, dans ce dossier :

```bash
npm install
npm run dev
```

Ouvre `http://localhost:5173` dans ton navigateur.

## Se connecter

| Email | Mot de passe |
|---|---|
| admin@bebemodastyle.dz | demo1234 |
| caisse@bebemodastyle.dz | demo1234 |

## Pages disponibles

- **Tableau de bord** — chiffre d'affaires et bénéfice du jour (site + caisse consolidés), alertes de stock
- **Produits** — liste du catalogue, ajout d'un produit avec ses variantes (taille/couleur/stock), désactivation
- **Stock** — enregistrer une entrée/sortie/ajustement, voir les alertes zone orange/rouge en direct
- **Commandes** — liste des commandes du site, changement de statut (à confirmer → confirmée → expédiée → livrée...)

## Où sont les données ?

L'API tourne sur un store en mémoire pour l'instant (voir le README de l'API) : les
données sont réinitialisées à chaque redémarrage de l'API. C'est normal à ce stade du
projet — la vraie base de données PostgreSQL sera branchée à une prochaine étape, sans
que ce panel ait besoin de changer.

## Pour aller plus loin

- La caisse (point de vente physique) n'est pas encore construite dans ce panel — c'est
  la prochaine étape technique logique, sous forme d'une interface séparée optimisée pour
  un usage rapide en boutique (voir les maquettes déjà validées).
- Le panel ne connaît que l'adresse de l'API, modifiable via un fichier `.env` avec
  `VITE_API_URL=...` si besoin (par exemple une fois l'API déployée en ligne).

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
