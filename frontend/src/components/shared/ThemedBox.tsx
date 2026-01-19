import React from 'react';
import { Box } from '@mui/material';
import { useThemeColors } from '../../hooks';

interface ThemeBoxProps {
  children: React.ReactNode;
  variant?: 'panel' | 'panel2' | 'bg';
  sx?: any;
}

/**
 * Themed Box component - handles dark/light mode automatically
 */
export const ThemedBox: React.FC<ThemeBoxProps> = ({ children, variant = 'panel', sx = {} }) => {
  const colors = useThemeColors();

  const getBgColor = () => {
    switch (variant) {
      case 'panel':
        return colors.panelColor;
      case 'panel2':
        return colors.panel2Color;
      case 'bg':
        return colors.bgColor;
      default:
        return colors.panelColor;
    }
  };

  return (
    <Box sx={{ bgcolor: getBgColor(), color: colors.textColor, ...sx }}>
      {children}
    </Box>
  );
};

export default ThemedBox;
