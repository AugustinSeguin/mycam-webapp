# MyCam — application web (PWA)

React + Vite. Consultation des caméras, direct vidéo, alertes en temps réel.

```bash
cp .env.example .env   # VITE_API_URL uniquement
npm ci
npm run dev
```

## Sécurité

- Session portée par un **cookie HttpOnly** posé par l'API : aucun jeton dans `localStorage`.
- Aucune clé d'API dans le bundle : tout ce qui commence par `VITE_` est public.
- L'application et l'API doivent partager le même domaine (ex. `mycam.cleanascode.fr` et `api.mycam.cleanascode.fr`) pour que le cookie `SameSite=Strict` fonctionne. Sinon, régler `COOKIE_SAMESITE=none` côté API.
