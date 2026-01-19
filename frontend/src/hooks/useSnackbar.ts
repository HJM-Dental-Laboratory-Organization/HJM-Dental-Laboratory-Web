import { useState, useCallback } from 'react';

export type SnackbarSeverity = 'success' | 'error' | 'info' | 'warning';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
}

interface UseSnackbarReturn extends SnackbarState {
  openSnackbar: (message: string, severity?: SnackbarSeverity) => void;
  closeSnackbar: () => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
}

/**
 * Custom hook for managing snackbar notifications
 * Simplifies notification logic across components
 */
export const useSnackbar = (): UseSnackbarReturn => {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'success',
  });

  const openSnackbar = useCallback(
    (message: string, severity: SnackbarSeverity = 'success') => {
      setSnackbar({ open: true, message, severity });
    },
    []
  );

  const closeSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const showSuccess = useCallback(
    (message: string) => openSnackbar(message, 'success'),
    [openSnackbar]
  );

  const showError = useCallback(
    (message: string) => openSnackbar(message, 'error'),
    [openSnackbar]
  );

  return {
    ...snackbar,
    openSnackbar,
    closeSnackbar,
    showSuccess,
    showError,
  };
};
