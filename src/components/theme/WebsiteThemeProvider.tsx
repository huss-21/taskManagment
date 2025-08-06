
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Theme = "light" | "dark";

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const WebsiteThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function WebsiteThemeProvider({
  children,
  defaultTheme = "light", // Always default to light for website
  storageKey = "website-theme",
  ...props
}: ThemeProviderProps) {
  // Force light theme for website
  const [theme] = useState<Theme>("light");

  useEffect(() => {
    // Only apply theme when not in admin pages
    if (!window.location.pathname.includes('/admin')) {
      const root = window.document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add("light"); // Always light for website
    }
  }, []);

  const value = {
    theme,
    // This setTheme doesn't actually change the theme for website
    setTheme: () => {
      // No-op - website theme is fixed to light
    },
  };

  return (
    <WebsiteThemeContext.Provider {...props} value={value}>
      {children}
    </WebsiteThemeContext.Provider>
  );
}

export const useWebsiteTheme = () => {
  const context = useContext(WebsiteThemeContext);
  
  if (context === undefined) {
    throw new Error("useWebsiteTheme must be used within a WebsiteThemeProvider");
  }
  
  return context;
};
