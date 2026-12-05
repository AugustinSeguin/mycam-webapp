import type { ReactNode } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext.tsx";
import { RealtimeProvider } from "./auth/RealtimeContext.tsx";
import AddCamera from "./pages/AddCamera.tsx";
import Home from "./pages/Home.tsx";
import Login from "./pages/Login.tsx";
import Stream from "./pages/Stream.tsx";
import "./App.css";

function FullScreenLoader() {
  return (
    <div className="loading">
      <img src="/logo.png" alt="MyCam" className="loading-logo" />
      <p>Chargement...</p>
    </div>
  );
}

function ProtectedRoute({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  if (status === "loading") return <FullScreenLoader />;
  if (status === "anonymous") return <Navigate to="/" replace />;
  return children;
}

function PublicOnlyRoute({ children }: Readonly<{ children: ReactNode }>) {
  const { status } = useAuth();
  if (status === "loading") return <FullScreenLoader />;
  if (status === "authenticated") return <Navigate to="/home" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <RealtimeProvider>
        <Router>
          <Routes>
            <Route path="/" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
            <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/add-camera" element={<ProtectedRoute><AddCamera /></ProtectedRoute>} />
            <Route path="/stream/:cameraId" element={<ProtectedRoute><Stream /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </RealtimeProvider>
    </AuthProvider>
  );
}

export default App;
