import React from 'react';

/**
 * Spinner component props
 */
export interface SpinnerProps {
  /** Size of the spinner */
  size?: 'small' | 'medium' | 'large';
  /** Whether to display as full-screen overlay */
  overlay?: boolean;
  /** Custom CSS classes */
  className?: string;
  /** Loading message to display */
  message?: string;
  /** ARIA label for accessibility */
  ariaLabel?: string;
}

/**
 * Spinner Component
 *
 * A reusable loading spinner component for displaying loading states.
 *
 * Features:
 * - Multiple size options (small, medium, large)
 * - Overlay mode for full-screen loading
 * - Inline mode for inline loading indicators
 * - Smooth rotation animation
 * - Accessibility features (ARIA labels)
 * - Custom styling with Tailwind CSS
 *
 * Validates: Requirements 13 (Error Handling and User Feedback)
 *
 * @example
 * ```tsx
 * // Inline spinner
 * <Spinner size="medium" message="Loading..." />
 *
 * // Full-screen overlay
 * <Spinner overlay size="large" message="Processing..." />
 * ```
 */
export const Spinner: React.FC<SpinnerProps> = ({
  size = 'medium',
  overlay = false,
  className = '',
  message,
  ariaLabel = 'Loading',
}) => {
  // Size classes for the spinner circle
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-10 h-10 border-3',
    large: 'w-16 h-16 border-4',
  };

  // Size classes for the container
  const containerSizeClasses = {
    small: 'gap-2',
    medium: 'gap-3',
    large: 'gap-4',
  };

  // Message text size
  const messageSizeClasses = {
    small: 'text-xs',
    medium: 'text-sm',
    large: 'text-base',
  };

  const spinnerContent = (
    <div className={`flex flex-col items-center justify-center ${containerSizeClasses[size]}`}>
      {/* Spinner circle */}
      <div
        className={`
          ${sizeClasses[size]}
          border-gray-200
          border-t-dental-600
          rounded-full
          animate-spin
          ${className}
        `}
        role="status"
        aria-label={ariaLabel}
        data-testid="spinner"
      />

      {/* Loading message */}
      {message && (
        <p
          className={`
            ${messageSizeClasses[size]}
            text-gray-600
            font-medium
          `}
          data-testid="spinner-message"
        >
          {message}
        </p>
      )}
    </div>
  );

  // Overlay mode
  if (overlay) {
    return (
      <div
        className={`
          fixed inset-0 z-50
          flex items-center justify-center
          bg-black/50
          ${className}
        `}
        data-testid="spinner-overlay"
      >
        {spinnerContent}
      </div>
    );
  }

  // Inline mode
  return (
    <div
      className={`
        flex items-center justify-center
        ${className}
      `}
      data-testid="spinner-inline"
    >
      {spinnerContent}
    </div>
  );
};

export default Spinner;
