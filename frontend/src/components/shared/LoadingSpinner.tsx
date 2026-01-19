import React from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useThemeColors } from '../../hooks';

interface LoadingSpinnerProps {
  message?: string;
}

/**
 * Reusable loading spinner component
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Loading...' }) => {
  const colors = useThemeColors();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '200px',
        gap: '16px',
      }}
    >
      <CircularProgress />
      <span style={{ color: colors.mutedColor }}>{message}</span>
    </Box>
  );
};

export default LoadingSpinner;
