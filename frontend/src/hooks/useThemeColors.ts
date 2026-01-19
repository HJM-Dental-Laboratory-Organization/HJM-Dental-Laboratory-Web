import { useTheme } from '../context/ThemeContext';

export interface ThemeColors {
  bgColor: string;
  panelColor: string;
  panel2Color: string;
  textColor: string;
  borderColor: string;
  mutedColor: string;
  tableHeaderBg: string;
  tableRowBg: string;
  tableRowAltBg: string;
}

/**
 * Custom hook to get all theme colors based on dark/light mode
 * Centralizes color logic used across components
 */
export const useThemeColors = (): ThemeColors => {
  const { darkMode } = useTheme();

  return {
    bgColor: darkMode ? '#0f1115' : '#f6f7fb',
    panelColor: darkMode ? '#171a21' : '#ffffff',
    panel2Color: darkMode ? '#1d222b' : '#f1f4f9',
    textColor: darkMode ? '#e7ecf3' : '#101319',
    borderColor: darkMode ? '#2a2f3a' : '#e5e7eb',
    mutedColor: darkMode ? '#a8b0bd' : '#4b5563',
    tableHeaderBg: darkMode ? '#1d222b' : '#f1f4f9',
    tableRowBg: darkMode ? '#171a21' : '#ffffff',
    tableRowAltBg: darkMode ? '#0f1115' : '#f1f4f9',
  };
};
