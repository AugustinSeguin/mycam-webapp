# MyCam — application web (PWA)

Application installable sur téléphone pour consulter ses caméras MyCam : liste et état en ligne, direct vidéo,
capture photo et vidéo, alertes de mouvement en temps réel.

> Projets liés : [mycam-api](https://github.com/AugustinSeguin/mycam-api) ·
> [arduino-esp32-cam-AI-thinker](https://github.com/AugustinSeguin/arduino-esp32-cam-AI-thinker) (firmware)

## Technologies

React 19 · TypeScript 5 · Vite 7 · React Router 7 · Socket.IO client · vite-plugin-pwa · CSS Modules ·
Vitest · ESLint (+ jsx-a11y) / Prettier · GitHub Actions · Nginx (fichiers statiques) sur VPS OVH.

## Démarrage rapide

```bash
git switch develop
npm ci
cp .env.example .env        # VITE_API_URL=http://localhost:3000 (API lancée en local)
npm run dev                 # http://localhost:5173
```

## Documentation

| Document                                       | Contenu                                                  |
| ---------------------------------------------- | -------------------------------------------------------- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)   | organisation du code, état, flux, technologies           |
| [docs/DEVELOPPEMENT.md](docs/DEVELOPPEMENT.md) | installation, débogage local, tests, problèmes fréquents |
| [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md)     | CI/CD, build, Nginx, PWA                                 |

## Branches

`develop` : intégration (CI : vérifications). `main` : production (CI : vérifications + déploiement).
Avant chaque push : `npm run check`.
