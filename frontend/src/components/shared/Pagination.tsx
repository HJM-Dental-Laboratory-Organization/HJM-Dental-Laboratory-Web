import React from 'react';
import { Box, Button } from '@mui/material';
import { useThemeColors } from '../../hooks';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/**
 * Reusable pagination component
 */
export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const colors = useThemeColors();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        marginTop: '16px',
        padding: '16px',
      }}
    >
      <Button
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        variant="outlined"
        size="small"
      >
        Previous
      </Button>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ color: colors.mutedColor }}>
          Page {currentPage} of {totalPages}
        </span>
      </Box>

      <Button
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        variant="outlined"
        size="small"
      >
        Next
      </Button>
    </Box>
  );
};

export default Pagination;
