import React, { createContext, useState, useContext, useEffect } from "react";

interface ThemeContextType {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  uiScale: number;
  setUiScale: (value: number) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [uiScale, setUiScale] = useState(() => {
    const saved = localStorage.getItem("uiScale");
    return saved ? parseInt(saved) : 100;
  });

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const cappedScale = Math.max(50, Math.min(150, uiScale));
    localStorage.setItem("uiScale", String(cappedScale));
    document.documentElement.style.setProperty("--ui-scale", String(cappedScale / 100));
  }, [uiScale]);

  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode");
    const isDark = savedDarkMode !== null ? JSON.parse(savedDarkMode) : true;
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");

    const savedUiScale = localStorage.getItem("uiScale");
    const scale = savedUiScale ? parseInt(savedUiScale) : 100;
    document.documentElement.style.setProperty("--ui-scale", `${scale / 100}`);
  }, []);

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode, uiScale, setUiScale }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
