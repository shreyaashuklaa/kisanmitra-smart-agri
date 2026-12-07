import { Component, Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { TextSizeProvider } from "./context/TextSizeContext";
import { ToastProvider } from "./components/ui/Toast";
import AppShell from "./components/layout/AppShell";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CropDisease = lazy(() => import("./pages/CropDisease"));
const Livestock = lazy(() => import("./pages/Livestock"));
const Recommendations = lazy(() => import("./pages/Recommendations"));
const Marketplace = lazy(() => import("./pages/Marketplace"));
const Schemes = lazy(() => import("./pages/Schemes"));
const Chatbot = lazy(() => import("./pages/Chatbot"));
const FarmTools = lazy(() => import("./pages/FarmTools"));
const Community = lazy(() => import("./pages/Community"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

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

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-cream text-soil p-6">
          <div className="max-w-md bg-surface border border-soil-border rounded-2xl p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold">Something went wrong</h2>
            <p className="text-sm text-soil-muted">{this.state.error.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-leaf text-cream text-sm font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
      <TextSizeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <Suspense
                fallback={
                  <div className="min-h-screen flex items-center justify-center bg-cream text-soil-muted text-sm">
                    Loading...
                  </div>
                }
              >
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
                    <Route path="sahayak" element={<Chatbot />} />
                    <Route path="tools" element={<FarmTools />} />
                    <Route path="community" element={<Community />} />
                    <Route path="chatbot" element={<Navigate to="/sahayak" replace />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </TextSizeProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}
