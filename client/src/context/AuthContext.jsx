import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { fetchCurrentUser, loginUser, logoutUser } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  const [user, setUser] = useState(null);
  const [capabilities, setCapabilities] = useState({ emailConfigured: false });
  const [loading, setLoading] = useState(isAdminRoute);

  const refreshUser = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await fetchCurrentUser();
      setUser(data.data?.user || null);
      if (data.data?.capabilities) {
        setCapabilities(data.data.capabilities);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdminRoute) {
      return undefined;
    }

    let active = true;
    fetchCurrentUser()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.data?.user || null);
        if (data.data?.capabilities) {
          setCapabilities(data.data.capabilities);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdminRoute]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener("flowcrm:unauthorized", onUnauthorized);
    return () => {
      window.removeEventListener("flowcrm:unauthorized", onUnauthorized);
    };
  }, []);

  const login = async (credentials) => {
    const { data } = await loginUser(credentials);
    setUser(data.data?.user || null);
    if (data.data?.capabilities) {
      setCapabilities(data.data.capabilities);
    }
    return data.data?.user;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        capabilities,
        loading: isAdminRoute ? loading : false,
        login,
        logout,
        refreshUser,
        isAuthenticated: Boolean(user),
        isSuperAdmin: user?.role === "super_admin",
        isAdminOrAbove:
          user?.role === "super_admin" || user?.role === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
