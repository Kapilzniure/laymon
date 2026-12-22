import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface AdminThemeValue {
  lightMode: boolean;
  toggleTheme: () => void;
}

const AdminThemeContext = createContext<AdminThemeValue>({
  lightMode: false,
  toggleTheme: () => {},
});

const STORAGE_KEY = "laymon-admin-theme-v1";

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [lightMode, setLightMode] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "light") setLightMode(true);
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  const toggleTheme = () => {
    setLightMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "light" : "dark");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <AdminThemeContext.Provider value={{ lightMode, toggleTheme }}>
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  return useContext(AdminThemeContext);
}
