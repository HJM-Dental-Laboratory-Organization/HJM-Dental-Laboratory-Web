import React, { useState, useCallback } from 'react';
import { Button } from '../ui/button';

/**
 * Pagination component props
 */
export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onNextPage?: () => void;
  onPrevPage?: () => void;
  className?: string;
  showPageNumbers?: boolean;
  maxVisiblePages?: number;
  disabled?: boolean;
}

/**
 * Pagination Component
 * 
 * A reusable pagination component for managing page navigation in tables and lists.
 * Displays page navigation controls with previous/next buttons and optional page numbers.
 * 
 * Features:
 * - Previous/Next page navigation
 * - Direct page navigation via input or page number buttons
 * - Current page and total pages display
 * - Responsive design (mobile-friendly with 44x44px minimum touch targets)
 * - Disabled state support
 * - Customizable page number display
 * 
 * @example
 * ```tsx
 * const { page, totalPages, goToPage, nextPage, prevPage } = usePagination({
 *   initialPage: 1,
 *   initialLimit: 10,
 *   initialTotal: 100,
 * });
 * 
 * <Pagination
 *   page={page}
 *   totalPages={totalPages}
 *   onPageChange={goToPage}
 *   onNextPage={nextPage}
 *   onPrevPage={prevPage}
 *   showPageNumbers={true}
 * />
 * ```
 */
const PaginationComponent = React.forwardRef<HTMLDivElement, PaginationProps>(
  (
    {
      page,
      totalPages,
      onPageChange,
      onNextPage,
      onPrevPage,
      className = '',
      showPageNumbers = true,
      maxVisiblePages = 5,
      disabled = false,
    },
    ref
  ) => {
    const [inputValue, setInputValue] = useState<string>(String(page));

    /**
     * Handle direct page input
     */
    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value);
    }, []);

    /**
     * Handle page input submission
     */
    const handleInputSubmit = useCallback(() => {
      const newPage = parseInt(inputValue, 10);
      if (!isNaN(newPage) && newPage >= 1 && newPage <= totalPages) {
        onPageChange(newPage);
        setInputValue(String(newPage));
      } else {
        // Reset to current page if invalid
        setInputValue(String(page));
      }
    }, [inputValue, page, totalPages, onPageChange]);

    /**
     * Handle Enter key in input
     */
    const handleInputKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
          handleInputSubmit();
        }
      },
      [handleInputSubmit]
    );

    /**
     * Calculate visible page numbers
     */
    const getVisiblePages = (): number[] => {
      if (totalPages <= maxVisiblePages) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
      }

      const pages: number[] = [];
      const halfVisible = Math.floor(maxVisiblePages / 2);

      let start = Math.max(1, page - halfVisible);
      let end = Math.min(totalPages, start + maxVisiblePages - 1);

      // Adjust start if we're near the end
      if (end - start + 1 < maxVisiblePages) {
        start = Math.max(1, end - maxVisiblePages + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      return pages;
    };

    const visiblePages = getVisiblePages();
    const canGoPrev = page > 1;
    const canGoNext = page < totalPages;

    return (
      <div
        ref={ref}
        className={`flex flex-col gap-4 items-center justify-between py-4 px-2 sm:px-4 ${className}`}
      >
        {/* Mobile-friendly pagination controls */}
        <div className="flex flex-col gap-3 w-full sm:flex-row sm:items-center sm:justify-between">
          {/* Previous/Next buttons */}
          <div className="flex gap-2 justify-center sm:justify-start">
            <Button
              variant="outline"
              size="sm"
              onClick={onPrevPage}
              disabled={disabled || !canGoPrev}
              className="min-h-11 min-w-11 sm:min-h-10 sm:min-w-10"
              title="Previous page"
              aria-label="Previous page"
            >
              ← Prev
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onNextPage}
              disabled={disabled || !canGoNext}
              className="min-h-11 min-w-11 sm:min-h-10 sm:min-w-10"
              title="Next page"
              aria-label="Next page"
            >
              Next →
            </Button>
          </div>

          {/* Page info and input */}
          <div className="flex flex-col gap-2 items-center sm:flex-row sm:gap-3">
            <span className="text-sm text-gray-600 whitespace-nowrap">
              Page {page} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 hidden sm:inline">Go to:</span>
              <input
                type="number"
                min="1"
                max={totalPages}
                value={inputValue}
                onChange={handleInputChange}
                onBlur={handleInputSubmit}
                onKeyDown={handleInputKeyDown}
                disabled={disabled || totalPages === 0}
                className="w-16 px-2 py-2 border border-gray-300 rounded-md text-sm text-center focus:outline-none focus:ring-2 focus:ring-dental-700 disabled:bg-gray-100 disabled:cursor-not-allowed"
                aria-label="Go to page"
                title="Enter page number and press Enter"
              />
            </div>
          </div>
        </div>

        {/* Page number buttons - visible on larger screens */}
        {showPageNumbers && totalPages > 1 && (
          <div className="hidden md:flex gap-1 flex-wrap justify-center">
            {/* First page button if not visible */}
            {visiblePages[0] > 1 && (
              <>
                <Button
                  variant={page === 1 ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onPageChange(1)}
                  disabled={disabled}
                  className="min-h-11 min-w-11"
                  title="Go to page 1"
                >
                  1
                </Button>
                {visiblePages[0] > 2 && (
                  <span className="flex items-center px-2 text-gray-500">...</span>
                )}
              </>
            )}

            {/* Visible page numbers */}
            {visiblePages.map((pageNum) => (
              <Button
                key={pageNum}
                variant={page === pageNum ? 'default' : 'outline'}
                size="sm"
                onClick={() => onPageChange(pageNum)}
                disabled={disabled}
                className="min-h-11 min-w-11"
                title={`Go to page ${pageNum}`}
              >
                {pageNum}
              </Button>
            ))}

            {/* Last page button if not visible */}
            {visiblePages[visiblePages.length - 1] < totalPages && (
              <>
                {visiblePages[visiblePages.length - 1] < totalPages - 1 && (
                  <span className="flex items-center px-2 text-gray-500">...</span>
                )}
                <Button
                  variant={page === totalPages ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onPageChange(totalPages)}
                  disabled={disabled}
                  className="min-h-11 min-w-11"
                  title={`Go to page ${totalPages}`}
                >
                  {totalPages}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }
);

PaginationComponent.displayName = 'Pagination';

export const Pagination = PaginationComponent as React.ForwardRefExoticComponent<
  PaginationProps & React.RefAttributes<HTMLDivElement>
>;

export default Pagination;
