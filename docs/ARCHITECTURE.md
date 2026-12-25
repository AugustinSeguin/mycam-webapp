# Architecture — application MyCam

## Rôle

Single Page Application React, installable (PWA), qui consomme l'API MyCam :

- REST (`fetch`, cookie de session HttpOnly géré par le navigateur) ;
- Socket.IO pour les alertes et l'état en ligne des caméras ;
- flux MJPEG (`fetch` en streaming) décodé et dessiné dans un `<canvas>`.

Aucun secret n'est présent dans l'application : la seule variable de build est `VITE_API_URL`.

## Organisation du code (par fonctionnalité)

```
src/
├── main.tsx                     point d'entrée
├── app/
│   ├── App.tsx                  fournisseurs globaux + table des routes
│   ├── AppShell.tsx             navigation (latérale ≥ 960 px, onglets en bas sur téléphone) + alerte temps réel
│   ├── routeGuards.tsx          ProtectedRoute / PublicOnlyRoute
│   └── redirect.ts              retour à la page demandée après connexion (lien du QR code)
├── features/
│   ├── auth/                    authApi, AuthProvider + authContext (useAuth), LoginPage
│   ├── realtime/                realtimeClient (Socket.IO), RealtimeProvider + realtimeContext
│   ├── push/                    notifications push : pushSupport (détection, iPhone), pushApi, pushManager
│   │                            (activer / désactiver / resynchroniser), usePushNotifications,
│   │                            PushSettings (Mon compte), PushPrompt (accueil), PushHelp
│   ├── cameras/                 camerasApi, useCameras, useCamera, HomePage + CameraTile,
│   │                            CameraPage + CameraSettings, AddCameraPage (?code=)
│   ├── alerts/                  useAlertHistory, AlertHistory (historique paginé, groupé par jour)
│   ├── stream/                  LiveMonitor, useMjpegStream, mjpegParser, useCanvasRecorder, useFullscreen, downloads
│   ├── account/                 accountApi, AccountPage, ChangePasswordForm
│   └── pwa/                     usePwaInstall
├── shared/
│   ├── api/httpClient.ts        fetch + cookies + erreurs (ApiError) + session expirée
│   ├── storage.ts               cache local non sensible (liste des caméras)
│   ├── format/dates.ts          formats de dates en français (testés)
│   ├── hooks/useNow.ts          horloge (incrustation du direct, durée d'enregistrement)
│   └── ui/                      composants réutilisables : Form (TextField, Button, Switch, Alert…), Icon,
│                                BrandMark, PageTitle, StatusDot, ConfirmDialog, Toast, FullScreenLoader
└── styles/global.css            jetons de design (couleurs, rayons), reset
```

Import absolu : `@/…` = `src/…` (configuré dans `vite.config.ts` et `tsconfig.json`).

### Règles

- **Une fonctionnalité = un dossier** : son API, ses hooks, ses pages et ses styles.
- `shared/` ne dépend d'aucune fonctionnalité.
- Les pages orchestrent ; la logique vit dans des **hooks** (`useCameras`, `useMjpegStream`, `useCanvasRecorder`,
  `usePwaInstall`) et des **modules purs** testables (`mjpegParser`, `httpClient`, `downloads`).
- Un fichier qui exporte un composant n'exporte que des composants (Fast Refresh) : les contextes et hooks
  associés sont dans des fichiers `*Context.ts` séparés.
- Styles : **CSS Modules** (`*.module.css`, classes en camelCase) — plus de collisions entre pages.
  Seul `styles/global.css` est global.

## État de l'application

```mermaid
flowchart TD
  AuthProvider -- "status: loading | authenticated | anonymous" --> RealtimeProvider
  AuthProvider --> routeGuards
  RealtimeProvider -- "lastNotification, cameraStatus" --> AppShell
  RealtimeProvider -- "subscribeNotifications()" --> useAlertHistory
  httpClient -- "401 → mycam:session-expired" --> AuthProvider
```

| État                             | Où                 | Source de vérité                                |
| -------------------------------- | ------------------ | ----------------------------------------------- |
| Session / utilisateur            | `AuthProvider`     | `GET /auth/me` au chargement, puis login/logout |
| Connexion temps réel             | `RealtimeProvider` | ouverte quand `status === "authenticated"`      |
| Dernière alerte, statut en ligne | `RealtimeProvider` | évènements Socket.IO                            |
| Liste des caméras                | `useCameras`       | `GET /cameras`, cache `localStorage` hors ligne |
| Une caméra et ses réglages       | `useCamera`        | `GET /cameras`, `PATCH /cameras/:id`            |
| Historique des alertes           | `useAlertHistory`  | `GET /cameras/:id/notifications` + temps réel   |
| Direct                           | `useMjpegStream`   | flux `GET /cameras/:id/live`                    |
| Notifications de cet appareil    | `pushManager`      | `PushManager.getSubscription()` du navigateur   |

## Notifications push

Le service worker est généré par `vite-plugin-pwa` ; `public/push-sw.js` y est importé
(`workbox.importScripts`) et gère `push` (affiche toujours la notification, exigé par Safari ;
`tag` = caméra, la nouvelle remplace l'ancienne) et `notificationclick` (ouvre l'URL de la caméra, même
origine uniquement). L'autorisation n'est demandée que sur un geste de l'utilisateur (« Activer »).

| Statut              | Signification                        | Affichage                        |
| ------------------- | ------------------------------------ | -------------------------------- |
| `unsupported`       | navigateur sans Web Push             | message                          |
| `ios-needs-install` | iPhone / iPad, appli non installée   | étapes « Sur l'écran d'accueil » |
| `denied`            | autorisation refusée dans le système | comment la réautoriser           |
| `server-disabled`   | API sans clés VAPID (503)            | message                          |
| `off` / `on`        | prêt / abonné                        | interrupteur                     |

Au démarrage, `pushManager.resync()` renvoie l'abonnement existant à l'API (il a pu être supprimé par un
changement de mot de passe). La déconnexion désabonne l'appareil avant de fermer la session.

## Flux du direct

```mermaid
sequenceDiagram
  participant LiveMonitor
  participant useMjpegStream
  participant API
  LiveMonitor->>useMjpegStream: cameraId, canvasRef
  useMjpegStream->>API: fetch /cameras/:id/live (cookie)
  loop morceaux réseau
    API-->>useMjpegStream: octets multipart
    useMjpegStream->>useMjpegStream: MjpegParser.push() → images JPEG
    useMjpegStream->>LiveMonitor: createImageBitmap + drawImage (dernière image seulement)
  end
```

Capture : `canvas.toDataURL`. Vidéo : `canvas.captureStream()` + `MediaRecorder` (format choisi selon le
navigateur : WebM ou MP4).

## Routes

| Chemin         | Page          | Accès                                                       |
| -------------- | ------------- | ----------------------------------------------------------- |
| `/`            | LoginPage     | visiteurs ; après connexion, retour à la page demandée      |
| `/home`        | HomePage      | connecté                                                    |
| `/add-camera`  | AddCameraPage | connecté ; `?code=` prérempli par le QR code de l'étiquette |
| `/cameras/:id` | CameraPage    | connecté (l'API vérifie l'accès à la caméra)                |
| `/stream/:id`  | redirection   | ancienne adresse, renvoie vers `/cameras/:id`               |
| `/account`     | AccountPage   | connecté                                                    |

## Interface

Voir [DESIGN.md](DESIGN.md) : palette, typographies, mise en page et principes.

## Technologies

| Domaine         | Choix                                                         |
| --------------- | ------------------------------------------------------------- |
| UI              | React 19, React Router 7                                      |
| Langage / build | TypeScript 5 (strict), Vite 7                                 |
| Temps réel      | socket.io-client 4                                            |
| PWA             | vite-plugin-pwa (Workbox, mise à jour automatique)            |
| Styles          | CSS Modules + variables CSS                                   |
| Tests           | Vitest                                                        |
| Qualité         | ESLint 9 (typescript-eslint, react-hooks, jsx-a11y), Prettier |
