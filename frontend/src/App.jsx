import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/ui/Toast";
import AppShell from "./components/layout/AppShell";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CropDisease from "./pages/CropDisease";
import Livestock from "./pages/Livestock";
import Recommendations from "./pages/Recommendations";
import Marketplace from "./pages/Marketplace";
import Schemes from "./pages/Schemes";
import Chatbot from "./pages/Chatbot";
import NotFound from "./pages/NotFound";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream text-soil-muted text-sm">
        Loading your farm desk...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="disease" element={<CropDisease />} />
              <Route path="livestock" element={<Livestock />} />
              <Route path="recommend" element={<Recommendations />} />
              <Route path="marketplace" element={<Marketplace />} />
              <Route path="schemes" element={<Schemes />} />
              <Route path="chatbot" element={<Chatbot />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
