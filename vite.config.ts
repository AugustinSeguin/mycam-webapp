import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

const BRAND_COLOR = "#82453C";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  css: {
    // Classes des fichiers *.module.css exposées en camelCase : styles.backButton
    modules: { localsConvention: "camelCaseOnly" },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["logo.png"],
      manifest: {
        name: "MyCam - Surveillance",
        short_name: "MyCam",
        description: "Application de surveillance caméra en temps réel",
        theme_color: BRAND_COLOR,
        background_color: "#FFE9E0",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png}"],
        // Les appels à l'API (session, flux vidéo) ne doivent jamais être servis depuis le cache.
        navigateFallbackDenylist: [/^\/api\//],
        // Réception et affichage des notifications push (public/push-sw.js).
        importScripts: ["push-sw.js"],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
  },
});
