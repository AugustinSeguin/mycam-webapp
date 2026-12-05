/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL publique de l'API, ex. https://api.mycam.cleanascode.fr (seule variable de build). */
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
