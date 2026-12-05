import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { LoginPage } from "@/features/auth/LoginPage";
import { AddCameraPage } from "@/features/cameras/AddCameraPage";
import { HomePage } from "@/features/cameras/HomePage";
import { RealtimeProvider } from "@/features/realtime/RealtimeProvider";
import { StreamPage } from "@/features/stream/StreamPage";
import { ProtectedRoute, PublicOnlyRoute } from "./routeGuards";

/** Fournisseurs globaux (session, temps réel) et table des routes. */
export function App() {
  return (
    <AuthProvider>
      <RealtimeProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-camera"
              element={
                <ProtectedRoute>
                  <AddCameraPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stream/:cameraId"
              element={
                <ProtectedRoute>
                  <StreamPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </RealtimeProvider>
    </AuthProvider>
  );
}
