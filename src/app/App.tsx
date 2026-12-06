import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AccountPage } from "@/features/account/AccountPage";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { LoginPage } from "@/features/auth/LoginPage";
import { AddCameraPage } from "@/features/cameras/AddCameraPage";
import { CameraPage, LegacyStreamRedirect } from "@/features/cameras/CameraPage";
import { HomePage } from "@/features/cameras/HomePage";
import { RealtimeProvider } from "@/features/realtime/RealtimeProvider";
import { AppShell } from "./AppShell";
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
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route path="/home" element={<HomePage />} />
              <Route path="/add-camera" element={<AddCameraPage />} />
              <Route path="/cameras/:cameraId" element={<CameraPage />} />
              <Route path="/stream/:cameraId" element={<LegacyStreamRedirect />} />
              <Route path="/account" element={<AccountPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </RealtimeProvider>
    </AuthProvider>
  );
}
