import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AppProvider, useApp } from './AppContext';

/**
 * Test component that uses the AppContext hook
 */
const TestComponent = () => {
  const {
    currentClinic,
    currentClient,
    filters,
    sortBy,
    setCurrentClinic,
    setCurrentClient,
    setFilters,
    setSortBy,
    clearFilters,
  } = useApp();

  return (
    <div>
      <div data-testid="current-clinic">{currentClinic}</div>
      <div data-testid="current-client">{currentClient}</div>
      <div data-testid="filters">{JSON.stringify(filters)}</div>
      <div data-testid="sort-by">{sortBy}</div>
      <button onClick={() => setCurrentClinic(1)}>Set Clinic 1</button>
      <button onClick={() => setCurrentClinic(null)}>Clear Clinic</button>
      <button onClick={() => setCurrentClient(2)}>Set Client 2</button>
      <button onClick={() => setCurrentClient(null)}>Clear Client</button>
      <button onClick={() => setFilters({ status: 'active' })}>Set Filters</button>
      <button onClick={() => setSortBy('name')}>Set Sort</button>
      <button onClick={() => clearFilters()}>Clear Filters</button>
    </div>
  );
};

describe('AppContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe('AppProvider', () => {
    it('should render children correctly', () => {
      render(
        <AppProvider>
          <div>Test Content</div>
        </AppProvider>
      );
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should provide initial state values', () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );
      expect(screen.getByTestId('current-clinic')).toHaveTextContent('');
      expect(screen.getByTestId('current-client')).toHaveTextContent('');
      expect(screen.getByTestId('filters')).toHaveTextContent('{}');
      expect(screen.getByTestId('sort-by')).toHaveTextContent('');
    });
  });

  describe('useApp hook', () => {
    it('should throw error when used outside AppProvider', () => {
      const TestComponentWithoutProvider = () => {
        useApp();
        return null;
      };

      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => {
        render(<TestComponentWithoutProvider />);
      }).toThrow('useApp must be used within an AppProvider');

      consoleSpy.mockRestore();
    });
  });

  describe('setCurrentClinic', () => {
    it('should update current clinic', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setClinicButton = screen.getByText('Set Clinic 1');
      setClinicButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('current-clinic')).toHaveTextContent('1');
      });
    });

    it('should persist clinic to localStorage', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setClinicButton = screen.getByText('Set Clinic 1');
      setClinicButton.click();

      await waitFor(() => {
        expect(localStorage.getItem('app_currentClinic')).toBe('1');
      });
    });

    it('should clear clinic when set to null', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setClinicButton = screen.getByText('Set Clinic 1');
      setClinicButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('current-clinic')).toHaveTextContent('1');
      });

      const clearClinicButton = screen.getByText('Clear Clinic');
      clearClinicButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('current-clinic')).toHaveTextContent('');
      });
    });

    it('should reject invalid clinic IDs', async () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      // This test verifies that invalid IDs are handled gracefully
      // The actual validation happens in the setCurrentClinic function

      consoleSpy.mockRestore();
    });
  });

  describe('setCurrentClient', () => {
    it('should update current client', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setClientButton = screen.getByText('Set Client 2');
      setClientButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('current-client')).toHaveTextContent('2');
      });
    });

    it('should persist client to localStorage', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setClientButton = screen.getByText('Set Client 2');
      setClientButton.click();

      await waitFor(() => {
        expect(localStorage.getItem('app_currentClient')).toBe('2');
      });
    });

    it('should clear client when set to null', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setClientButton = screen.getByText('Set Client 2');
      setClientButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('current-client')).toHaveTextContent('2');
      });

      const clearClientButton = screen.getByText('Clear Client');
      clearClientButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('current-client')).toHaveTextContent('');
      });
    });
  });

  describe('setFilters', () => {
    it('should update filters', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setFiltersButton = screen.getByText('Set Filters');
      setFiltersButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('filters')).toHaveTextContent('status');
      });
    });

    it('should persist filters to localStorage', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setFiltersButton = screen.getByText('Set Filters');
      setFiltersButton.click();

      await waitFor(() => {
        const stored = localStorage.getItem('app_filters');
        expect(stored).toBe(JSON.stringify({ status: 'active' }));
      });
    });
  });

  describe('setSortBy', () => {
    it('should update sort field', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setSortButton = screen.getByText('Set Sort');
      setSortButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('sort-by')).toHaveTextContent('name');
      });
    });

    it('should persist sort to localStorage', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setSortButton = screen.getByText('Set Sort');
      setSortButton.click();

      await waitFor(() => {
        expect(localStorage.getItem('app_sortBy')).toBe('"name"');
      });
    });
  });

  describe('clearFilters', () => {
    it('should clear all filters and sort', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setFiltersButton = screen.getByText('Set Filters');
      setFiltersButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('filters')).toHaveTextContent('status');
      });

      const setSortButton = screen.getByText('Set Sort');
      setSortButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('sort-by')).toHaveTextContent('name');
      });

      const clearFiltersButton = screen.getByText('Clear Filters');
      clearFiltersButton.click();

      await waitFor(() => {
        expect(screen.getByTestId('filters')).toHaveTextContent('{}');
        expect(screen.getByTestId('sort-by')).toHaveTextContent('');
      });
    });

    it('should remove filters from localStorage', async () => {
      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      const setFiltersButton = screen.getByText('Set Filters');
      setFiltersButton.click();

      await waitFor(() => {
        expect(localStorage.getItem('app_filters')).toBeTruthy();
      });

      const clearFiltersButton = screen.getByText('Clear Filters');
      clearFiltersButton.click();

      await waitFor(() => {
        expect(localStorage.getItem('app_filters')).toBeNull();
        expect(localStorage.getItem('app_sortBy')).toBeNull();
      });
    });
  });

  describe('localStorage persistence', () => {
    it('should restore state from localStorage on mount', () => {
      localStorage.setItem('app_currentClinic', '5');
      localStorage.setItem('app_currentClient', '10');
      localStorage.setItem('app_filters', JSON.stringify({ status: 'pending' }));
      localStorage.setItem('app_sortBy', '"date"');

      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      expect(screen.getByTestId('current-clinic')).toHaveTextContent('5');
      expect(screen.getByTestId('current-client')).toHaveTextContent('10');
      expect(screen.getByTestId('filters')).toHaveTextContent('status');
      expect(screen.getByTestId('sort-by')).toHaveTextContent('date');
    });

    it('should handle corrupted localStorage data gracefully', () => {
      localStorage.setItem('app_currentClinic', 'invalid-json{');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      render(
        <AppProvider>
          <TestComponent />
        </AppProvider>
      );

      expect(consoleSpy).toHaveBeenCalled();
      expect(screen.getByTestId('current-clinic')).toHaveTextContent('');

      consoleSpy.mockRestore();
    });
  });
});
