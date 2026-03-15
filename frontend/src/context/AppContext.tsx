import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';

const STORAGE_KEYS = {
  CURRENT_CLINIC: 'app_currentClinic',
  CURRENT_CLIENT: 'app_currentClient',
  FILTERS: 'app_filters',
  SORT_BY: 'app_sortBy',
};

/**
 * Represents the application state context
 * Manages global application state including clinic/client selection, filters, and sorting
 */
export interface AppContextType {
  /** Currently selected clinic ID */
  currentClinic: number | null;
  /** Currently selected client ID */
  currentClient: number | null;
  /** Active filters for data display */
  filters: Record<string, any>;
  /** Current sort field */
  sortBy: string | null;
  /**
   * Update the currently selected clinic
   * @param clinicId - The clinic ID to select, or null to clear selection
   */
  setCurrentClinic: (clinicId: number | null) => void;
  /**
   * Update the currently selected client
   * @param clientId - The client ID to select, or null to clear selection
   */
  setCurrentClient: (clientId: number | null) => void;
  /**
   * Update the active filters
   * @param filters - Object containing filter key-value pairs
   */
  setFilters: (filters: Record<string, any>) => void;
  /**
   * Update the sort field
   * @param sortBy - The field to sort by, or null to clear sorting
   */
  setSortBy: (sortBy: string | null) => void;
  /**
   * Clear all filters and reset sort to default
   */
  clearFilters: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

/**
 * Provider component for application state management
 * Wraps the application to provide global state access
 * Persists state to localStorage for session persistence
 *
 * @param children - React components to wrap
 * @returns Provider component
 *
 * @example
 * ```tsx
 * <AppProvider>
 *   <App />
 * </AppProvider>
 * ```
 */
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentClinic, setCurrentClinicState] = useState<number | null>(null);
  const [currentClient, setCurrentClientState] = useState<number | null>(null);
  const [filters, setFiltersState] = useState<Record<string, any>>({});
  const [sortBy, setSortByState] = useState<string | null>(null);

  /**
   * Initialize state from localStorage on mount
   * Restores application state if previously saved
   */
  useEffect(() => {
    try {
      const storedClinic = localStorage.getItem(STORAGE_KEYS.CURRENT_CLINIC);
      const storedClient = localStorage.getItem(STORAGE_KEYS.CURRENT_CLIENT);
      const storedFilters = localStorage.getItem(STORAGE_KEYS.FILTERS);
      const storedSort = localStorage.getItem(STORAGE_KEYS.SORT_BY);

      if (storedClinic) {
        setCurrentClinicState(JSON.parse(storedClinic));
      }
      if (storedClient) {
        setCurrentClientState(JSON.parse(storedClient));
      }
      if (storedFilters) {
        setFiltersState(JSON.parse(storedFilters));
      }
      if (storedSort) {
        setSortByState(JSON.parse(storedSort));
      }
    } catch (error) {
      console.error('Failed to restore app state from localStorage:', error);
    }
  }, []);

  /**
   * Update the currently selected clinic
   * Validates clinic ID and persists to localStorage
   */
  const setCurrentClinic = useCallback((clinicId: number | null) => {
    if (clinicId !== null && (typeof clinicId !== 'number' || clinicId < 0)) {
      console.warn('Invalid clinic ID:', clinicId);
      return;
    }
    setCurrentClinicState(clinicId);
    localStorage.setItem(STORAGE_KEYS.CURRENT_CLINIC, JSON.stringify(clinicId));
  }, []);

  /**
   * Update the currently selected client
   * Validates client ID and persists to localStorage
   */
  const setCurrentClient = useCallback((clientId: number | null) => {
    if (clientId !== null && (typeof clientId !== 'number' || clientId < 0)) {
      console.warn('Invalid client ID:', clientId);
      return;
    }
    setCurrentClientState(clientId);
    localStorage.setItem(STORAGE_KEYS.CURRENT_CLIENT, JSON.stringify(clientId));
  }, []);

  /**
   * Update the active filters
   * Validates filters object and persists to localStorage
   */
  const setFilters = useCallback((newFilters: Record<string, any>) => {
    if (!newFilters || typeof newFilters !== 'object') {
      console.warn('Invalid filters object:', newFilters);
      return;
    }
    setFiltersState(newFilters);
    localStorage.setItem(STORAGE_KEYS.FILTERS, JSON.stringify(newFilters));
  }, []);

  /**
   * Update the sort field
   * Validates sort field and persists to localStorage
   */
  const setSortBy = useCallback((sortField: string | null) => {
    if (sortField !== null && typeof sortField !== 'string') {
      console.warn('Invalid sort field:', sortField);
      return;
    }
    setSortByState(sortField);
    localStorage.setItem(STORAGE_KEYS.SORT_BY, JSON.stringify(sortField));
  }, []);

  /**
   * Clear all filters and reset sort to default
   * Removes filter state from localStorage
   */
  const clearFilters = useCallback(() => {
    setFiltersState({});
    setSortByState(null);
    localStorage.removeItem(STORAGE_KEYS.FILTERS);
    localStorage.removeItem(STORAGE_KEYS.SORT_BY);
  }, []);

  const value: AppContextType = {
    currentClinic,
    currentClient,
    filters,
    sortBy,
    setCurrentClinic,
    setCurrentClient,
    setFilters,
    setSortBy,
    clearFilters,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

/**
 * Hook to access application state context
 * Must be used within AppProvider
 *
 * @returns Application context with state and setters
 * @throws Error if used outside of AppProvider
 *
 * @example
 * ```tsx
 * const { currentClinic, setCurrentClinic } = useApp();
 * ```
 */
export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
