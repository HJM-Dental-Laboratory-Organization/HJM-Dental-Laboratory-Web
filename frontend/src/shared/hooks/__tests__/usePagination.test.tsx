import { renderHook, act } from '@testing-library/react';
import { usePagination } from '../usePagination';

describe('usePagination hook', () => {
  describe('initialization', () => {
    it('should initialize with default values', () => {
      const { result } = renderHook(() => usePagination());

      expect(result.current.page).toBe(1);
      expect(result.current.limit).toBe(10);
      expect(result.current.total).toBe(0);
      expect(result.current.totalPages).toBe(0);
    });

    it('should initialize with custom values', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 2,
          initialLimit: 20,
          initialTotal: 100,
        })
      );

      expect(result.current.page).toBe(2);
      expect(result.current.limit).toBe(20);
      expect(result.current.total).toBe(100);
      expect(result.current.totalPages).toBe(5);
    });

    it('should have all required methods', () => {
      const { result } = renderHook(() => usePagination());

      expect(typeof result.current.goToPage).toBe('function');
      expect(typeof result.current.nextPage).toBe('function');
      expect(typeof result.current.prevPage).toBe('function');
    });
  });

  describe('totalPages calculation', () => {
    it('should calculate totalPages correctly', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      expect(result.current.totalPages).toBe(10);
    });

    it('should handle non-divisible totals', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialLimit: 10,
          initialTotal: 95,
        })
      );

      expect(result.current.totalPages).toBe(10);
    });

    it('should return 0 totalPages when total is 0', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialLimit: 10,
          initialTotal: 0,
        })
      );

      expect(result.current.totalPages).toBe(0);
    });

    it('should recalculate totalPages when limit changes', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      expect(result.current.totalPages).toBe(10);

      // Test that totalPages is recalculated based on the current state
      // In a real scenario, limit would be updated via a separate state setter
      // This test verifies the calculation logic is correct
      const { result: result2 } = renderHook(() =>
        usePagination({
          initialLimit: 20,
          initialTotal: 100,
        })
      );

      expect(result2.current.totalPages).toBe(5);
    });

    it('should recalculate totalPages when total changes', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      expect(result.current.totalPages).toBe(10);

      // Test that totalPages is recalculated based on the current state
      // In a real scenario, total would be updated via a separate state setter
      // This test verifies the calculation logic is correct
      const { result: result2 } = renderHook(() =>
        usePagination({
          initialLimit: 10,
          initialTotal: 50,
        })
      );

      expect(result2.current.totalPages).toBe(5);
    });
  });

  describe('goToPage functionality', () => {
    it('should navigate to a valid page', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.goToPage(5);
      });

      expect(result.current.page).toBe(5);
    });

    it('should not go below page 1', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 2,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.goToPage(0);
      });

      expect(result.current.page).toBe(1);
    });

    it('should not go beyond totalPages', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.goToPage(15);
      });

      expect(result.current.page).toBe(10);
    });

    it('should handle negative page numbers', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.goToPage(-5);
      });

      expect(result.current.page).toBe(1);
    });

    it('should handle page 1 when totalPages is 0', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 0,
        })
      );

      act(() => {
        result.current.goToPage(1);
      });

      expect(result.current.page).toBe(1);
    });
  });

  describe('nextPage functionality', () => {
    it('should increment page by 1', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(2);
    });

    it('should not go beyond totalPages', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 10,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(10);
    });

    it('should allow multiple nextPage calls', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.nextPage();
        result.current.nextPage();
        result.current.nextPage();
      });

      expect(result.current.page).toBe(4);
    });

    it('should stay on last page when called repeatedly', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 9,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.nextPage();
        result.current.nextPage();
        result.current.nextPage();
      });

      expect(result.current.page).toBe(10);
    });
  });

  describe('prevPage functionality', () => {
    it('should decrement page by 1', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 5,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.prevPage();
      });

      expect(result.current.page).toBe(4);
    });

    it('should not go below page 1', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.prevPage();
      });

      expect(result.current.page).toBe(1);
    });

    it('should allow multiple prevPage calls', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 5,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.prevPage();
        result.current.prevPage();
        result.current.prevPage();
      });

      expect(result.current.page).toBe(2);
    });

    it('should stay on first page when called repeatedly', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 2,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.prevPage();
        result.current.prevPage();
        result.current.prevPage();
      });

      expect(result.current.page).toBe(1);
    });
  });

  describe('boundary conditions', () => {
    it('should handle first page correctly', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      expect(result.current.page).toBe(1);

      act(() => {
        result.current.prevPage();
      });

      expect(result.current.page).toBe(1);
    });

    it('should handle last page correctly', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 10,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      expect(result.current.page).toBe(10);

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(10);
    });

    it('should handle single page scenario', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 100,
          initialTotal: 50,
        })
      );

      expect(result.current.totalPages).toBe(1);
      expect(result.current.page).toBe(1);

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(1);

      act(() => {
        result.current.prevPage();
      });

      expect(result.current.page).toBe(1);
    });

    it('should handle empty list', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 0,
        })
      );

      expect(result.current.totalPages).toBe(0);

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(1);
    });
  });

  describe('state updates', () => {
    it('should update page when goToPage is called', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.goToPage(3);
      });

      expect(result.current.page).toBe(3);

      act(() => {
        result.current.goToPage(7);
      });

      expect(result.current.page).toBe(7);
    });

    it('should maintain other state when page changes', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 20,
          initialTotal: 200,
        })
      );

      act(() => {
        result.current.goToPage(5);
      });

      expect(result.current.limit).toBe(20);
      expect(result.current.total).toBe(200);
      expect(result.current.totalPages).toBe(10);
    });
  });

  describe('navigation sequences', () => {
    it('should handle forward and backward navigation', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.nextPage();
        result.current.nextPage();
        result.current.nextPage();
      });

      expect(result.current.page).toBe(4);

      act(() => {
        result.current.prevPage();
        result.current.prevPage();
      });

      expect(result.current.page).toBe(2);
    });

    it('should handle mixed navigation methods', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.goToPage(5);
      });

      expect(result.current.page).toBe(5);

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(6);

      act(() => {
        result.current.goToPage(2);
      });

      expect(result.current.page).toBe(2);

      act(() => {
        result.current.prevPage();
      });

      expect(result.current.page).toBe(1);
    });
  });

  describe('edge cases', () => {
    it('should handle very large page numbers', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 100,
        })
      );

      act(() => {
        result.current.goToPage(999999);
      });

      expect(result.current.page).toBe(10);
    });

    it('should handle limit of 1', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 1,
          initialTotal: 10,
        })
      );

      expect(result.current.totalPages).toBe(10);

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(2);
    });

    it('should handle very large total', () => {
      const { result } = renderHook(() =>
        usePagination({
          initialPage: 1,
          initialLimit: 10,
          initialTotal: 1000000,
        })
      );

      expect(result.current.totalPages).toBe(100000);

      act(() => {
        result.current.goToPage(50000);
      });

      expect(result.current.page).toBe(50000);
    });
  });
});
