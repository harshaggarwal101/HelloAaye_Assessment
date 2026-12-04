import { createContext, useContext, useEffect, useState } from "react";

const AdminThemeContext = createContext(null);

const resolveSystemDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

export const AdminThemeProvider = ({ children }) => {
  const [preference, setPreference] = useState(() => {
    try {
      const saved = localStorage.getItem("admin-theme");
      return saved === "light" || saved === "dark" || saved === "system"
        ? saved
        : "light";
    } catch {
      return "light";
    }
  });

  const [systemDark, setSystemDark] = useState(resolveSystemDark);

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e) => setSystemDark(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  const isDark = preference === "dark" || (preference === "system" && systemDark);

  useEffect(() => {
    try {
      localStorage.setItem("admin-theme", preference);
      if (isDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch {
      // Ignore storage failures
    }
  }, [preference, isDark]);

  const toggleTheme = () => {
    setPreference(isDark ? "light" : "dark");
  };

  return (
    <AdminThemeContext.Provider
      value={{
        preference,
        setPreference,
        isDark,
        toggleTheme,
      }}
    >
      {children}
    </AdminThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAdminTheme = () => {
  const ctx = useContext(AdminThemeContext);
  if (!ctx) {
    throw new Error("useAdminTheme must be used inside AdminThemeProvider");
  }
  return ctx;
};
