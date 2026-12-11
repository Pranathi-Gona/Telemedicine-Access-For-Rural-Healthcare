import { BrowserRouter, useLocation, Navigate } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthProvider } from "./context/AuthContext";
import { LocationProvider } from "./context/LocationContext";
import AppRoutes from "./routes/AppRoutes";
import { hasSelectedLanguage } from "./i18n/i18n";
import "./styles/global.css";

function RequireLanguageSelected({ children }) {
  const location = useLocation();

  if (
    location.pathname === "/select-language" ||
    location.pathname === "/route-test" ||
    location.pathname.startsWith("/consultation/") ||
    location.pathname.startsWith("/doctor/consultations/")
  ) {
    return children;
  }

  if (!hasSelectedLanguage()) {
    return <Navigate to="/select-language" replace />;
  }

  return children;
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <LocationProvider>
          <BrowserRouter>
            <RequireLanguageSelected>
              <AppRoutes />
            </RequireLanguageSelected>
          </BrowserRouter>
        </LocationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
