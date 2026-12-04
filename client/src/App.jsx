import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Home from "./pages/Home";
import { AdminThemeProvider } from "./context/AdminThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";

const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Terms = lazy(() => import("./pages/Terms"));
const NotFound = lazy(() => import("./pages/NotFound"));

const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
    <Loader2 className="animate-spin text-indigo-600" size={26} />
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />

          <Route
            path="/admin/login"
            element={
              <AdminThemeProvider>
                <AdminLogin />
              </AdminThemeProvider>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminThemeProvider>
                <AdminDashboard />
              </AdminThemeProvider>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
