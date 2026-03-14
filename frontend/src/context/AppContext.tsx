import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface AppContextType {
  currentClinic: number | null;
  currentClient: number | null;
  filters: Record<string, any>;
  sortBy: string | null;
  setCurrentClinic: (clinicId: number | null) => void;
  setCurrentClient: (clientId: number | null) => void;
  setFilters: (filters: Record<string, any>) => void;
  setSortBy: (sortBy: string | null) => void;
  clearFilters: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentClinic, setCurrentClinic] = useState<number | null>(null);
  const [currentClient, setCurrentClient] = useState<number | null>(null);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [sortBy, setSortBy] = useState<string | null>(null);

  const clearFilters = () => {
    setFilters({});
    setSortBy(null);
  };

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

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
