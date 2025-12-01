import React, { useState, useEffect, createContext, useContext } from 'react';

export type ThemeName =
  | 'dark-default' | 'dark-catppuccin-mocha' | 'dark-nord' | 'dark-rose-pine' | 'dark-black-metal' | 'dark-gray-scale'
  | 'light-default' | 'light-catppuccin-latte' | 'light-rose-pine-dawn' | 'light-bamboo' | 'light-sage';

interface ThemeContextType {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeName>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as ThemeName) || 'dark-default';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return React.createElement(
    ThemeContext.Provider,
    { value: { theme, setTheme } },
    children
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
