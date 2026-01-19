import React from 'react';
import { Box, Card, TextField } from '@mui/material';
import { useThemeColors } from '../../hooks';

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Reusable search input component
 */
export const SearchBox: React.FC<SearchBoxProps> = ({ 
  value, 
  onChange, 
  placeholder = 'Search...', 
  className 
}) => {
  const colors = useThemeColors();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        backgroundColor: colors.panel2Color,
        borderRadius: '8px',
        border: `1px solid ${colors.borderColor}`,
      }}
      className={className}
    >
      <TextField
        fullWidth
        size="small"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        InputProps={{
          style: { color: colors.textColor, fontSize: '14px' },
        }}
        sx={{
          '& .MuiInput-root': {
            color: colors.textColor,
          },
          '& .MuiOutlinedInput-root': {
            color: colors.textColor,
            '& fieldset': {
              borderColor: 'transparent',
            },
          },
        }}
      />
    </Box>
  );
};

export default SearchBox;
