# Développement local — application MyCam

## Prérequis

- Node.js 22
- L'API lancée en local (voir `mycam-api/docs/DEVELOPPEMENT.md`) avec `CLIENT_URL=http://localhost:5173`
  et `COOKIE_SAMESITE=lax`
- VS Code recommandé (ESLint, Prettier, Vitest)

## Démarrer

```bash
git switch develop
npm ci
cp .env.example .env          # VITE_API_URL=http://localhost:3000
npm run dev                   # http://localhost:5173 (aussi accessible depuis le téléphone sur le réseau local)
```

Ouvrir **http://localhost:5173** (et non 127.0.0.1) : l'API est sur `localhost:3000`, le cookie de session
n'est envoyé que si les deux sont sur le même site.

## Scripts npm

| Commande                            | Rôle                                                               |
| ----------------------------------- | ------------------------------------------------------------------ |
| `npm run dev`                       | serveur de développement Vite (HMR)                                |
| `npm run check`                     | typecheck + lint + format + tests : **à lancer avant chaque push** |
| `npm test` / `npm run test:watch`   | tests Vitest                                                       |
| `npm run lint` / `npm run format`   | ESLint / Prettier                                                  |
| `npm run build` / `npm run preview` | build de production / servir `dist/` en local                      |

## Déboguer

- **React DevTools** (extension navigateur) : états de `AuthProvider`, `RealtimeProvider`, hooks des pages.
- **Onglet Réseau** :
  - `auth/me` en 401 au chargement = pas connecté (normal) ;
  - `cameras/:id/live` reste « en attente » tant que le direct tourne (normal : flux continu) ;
  - filtre `WS` : trames Socket.IO (`notification`, `camera:status`).
- **Points d'arrêt** : dans DevTools > Sources, les fichiers TypeScript apparaissent sous `src/` (source maps).
  Dans VS Code : configuration « Chrome » sur `http://localhost:5173`.
- **Sans caméra physique** : simuler une caméra avec le script décrit dans `mycam-api/docs/DEVELOPPEMENT.md`.
- **PWA / service worker** : désactivé en développement. Pour le tester : `npm run build && npm run preview`,
  puis DevTools > Application > Service Workers (« Update on reload » pour éviter le cache).
- **Sur téléphone** : `npm run dev` affiche l'adresse réseau ; l'API doit alors autoriser cette origine
  (`CLIENT_URL`) et être joignable depuis le téléphone.

## Problèmes fréquents

| Symptôme                                                  | Cause / solution                                                                                 |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Retour à l'écran de connexion juste après s'être connecté | cookie non envoyé : même hôte (`localhost`) des deux côtés, `COOKIE_SAMESITE=lax` côté API       |
| Erreur CORS                                               | `CLIENT_URL` de l'API ≠ origine exacte du front                                                  |
| « Impossible de joindre le serveur »                      | API arrêtée ou `VITE_API_URL` incorrecte (redémarrer `npm run dev` après modification du `.env`) |
| Direct noir avec « La caméra est hors ligne »             | aucune caméra connectée à la passerelle                                                          |
| Ancienne version affichée en production                   | service worker : recharger deux fois, ou vider le cache du site                                  |

## Conventions

- Nouvelle fonctionnalité → `src/features/<nom>/` ; composant réutilisable → `src/shared/ui/`.
- Appels réseau uniquement via `shared/api/httpClient.ts` (gestion de session et d'erreurs centralisée).
- Messages d'erreur : ajouter le code de l'API dans `FRIENDLY_MESSAGES` (`httpClient.ts`).
- Styles : un `*.module.css` par composant, couleurs via les variables de `styles/global.css`.
