import { useState, useCallback, useMemo } from 'react';

/**
 * Pagination state type
 */
export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * usePagination hook return type
 */
export interface UsePaginationReturn extends PaginationState {
  goToPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
}

/**
 * Configuration for usePagination hook
 */
export interface UsePaginationConfig {
  initialPage?: number;
  initialLimit?: number;
  initialTotal?: number;
}

/**
 * Custom hook for managing pagination state
 * 
 * Manages pagination state for lists and tables with support for:
 * - Page navigation (goToPage, nextPage, prevPage)
 * - Dynamic limit changes
 * - Total items tracking
 * - Automatic totalPages calculation
 * - Boundary condition handling (first/last page)
 * 
 * @param config - Configuration object with initial values
 * @returns Pagination state and navigation methods
 * 
 * @example
 * ```tsx
 * const { page, limit, total, totalPages, goToPage, nextPage, prevPage } = usePagination({
 *   initialPage: 1,
 *   initialLimit: 10,
 *   initialTotal: 100,
 * });
 * ```
 */
export const usePagination = ({
  initialPage = 1,
  initialLimit = 10,
  initialTotal = 0,
}: UsePaginationConfig = {}): UsePaginationReturn => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [total, setTotal] = useState(initialTotal);

  /**
   * Calculate total pages based on total items and limit
   */
  const totalPages = useMemo(() => {
    if (total === 0) return 0;
    return Math.ceil(total / limit);
  }, [total, limit]);

  /**
   * Navigate to a specific page
   * Ensures page is within valid bounds (1 to totalPages)
   */
  const goToPage = useCallback(
    (newPage: number) => {
      const validPage = Math.max(1, Math.min(newPage, totalPages || 1));
      setPage(validPage);
    },
    [totalPages]
  );

  /**
   * Navigate to next page
   * Does nothing if already on last page
   */
  const nextPage = useCallback(() => {
    setPage((currentPage) => {
      const nextPageNum = currentPage + 1;
      return nextPageNum <= totalPages ? nextPageNum : currentPage;
    });
  }, [totalPages]);

  /**
   * Navigate to previous page
   * Does nothing if already on first page
   */
  const prevPage = useCallback(() => {
    setPage((currentPage) => {
      const prevPageNum = currentPage - 1;
      return prevPageNum >= 1 ? prevPageNum : currentPage;
    });
  }, []);

  return {
    page,
    limit,
    total,
    totalPages,
    goToPage,
    nextPage,
    prevPage,
  };
};

export default usePagination;
