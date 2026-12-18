# Déploiement — application MyCam

## Vue d'ensemble

| Élément           | Valeur                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| Type              | fichiers statiques (`dist/`) servis par Nginx                                                                      |
| Serveur           | VPS OVH (`ssh ovh`), dossier = secret GitHub `VPS_TARGET_PATH` (ex. `/var/www/mycam`)                              |
| URL               | `https://app.mycam.cleanascode.fr` (à adapter ; même domaine que l'API, indispensable au cookie `SameSite=Strict`) |
| Variable de build | `VITE_API_URL` (variable de dépôt GitHub, publique)                                                                |

## Branches et CI/CD

`.github/workflows/deploy.yml` :

| Évènement              | Étapes                                     |
| ---------------------- | ------------------------------------------ |
| PR, push sur `develop` | `npm ci` → audit → `npm run check` → build |
| push sur `main`        | idem, puis copie de `dist/` sur le VPS     |

Configuration GitHub (Settings > Secrets and variables > Actions) :

- Variables : `VITE_API_URL=https://api.mycam.cleanascode.fr`
- Secrets : `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_PORT`, `VPS_TARGET_PATH`

## Nginx

```nginx
server {
    server_name app.mycam.cleanascode.fr;
    listen 443 ssl;   # certbot
    root /var/www/mycam;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;        # routes React (/home, /cameras/3…)
    }
    location = /sw.js {
        add_header Cache-Control "no-cache";     # mise à jour PWA immédiate
    }
    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";   # fichiers versionnés par Vite
    }
    add_header X-Content-Type-Options nosniff;
    add_header Referrer-Policy same-origin;
    add_header Content-Security-Policy "default-src 'self'; connect-src 'self' https://api.mycam.cleanascode.fr wss://api.mycam.cleanascode.fr; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'";
}
```

## Déploiement manuel (dépannage)

```bash
VITE_API_URL=https://api.mycam.cleanascode.fr npm run build
scp -r dist/* ovh:/var/www/mycam/
```

## Mise à jour chez les utilisateurs

La PWA se met à jour automatiquement (`registerType: "autoUpdate"`) : la nouvelle version est active au
prochain lancement. En cas de doute, fermer complètement l'application et la rouvrir.
