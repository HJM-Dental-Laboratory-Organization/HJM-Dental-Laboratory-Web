import React from 'react';
import { Box } from '@mui/material';
import { useThemeColors } from '../../hooks';

interface ErrorBoxProps {
  message: string;
}

/**
 * Reusable error display component
 */
export const ErrorBox: React.FC<ErrorBoxProps> = ({ message }) => {
  const colors = useThemeColors();

  return (
    <Box
      sx={{
        padding: '12px 16px',
        backgroundColor: 'rgba(255, 77, 79, 0.1)',
        border: '1px solid #ff4d4f',
        borderRadius: '8px',
        color: '#ff4d4f',
        fontSize: '14px',
      }}
    >
      {message}
    </Box>
  );
};

export default ErrorBox;
