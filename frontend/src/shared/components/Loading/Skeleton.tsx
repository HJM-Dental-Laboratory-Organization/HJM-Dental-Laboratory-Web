import React from 'react';

/**
 * Skeleton component props
 */
export interface SkeletonProps {
  /** Width of the skeleton */
  width?: string | number;
  /** Height of the skeleton */
  height?: string | number;
  /** Border radius */
  borderRadius?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  /** Custom CSS classes */
  className?: string;
  /** Number of lines to display (for text skeleton) */
  lines?: number;
  /** Variant type */
  variant?: 'text' | 'circular' | 'rectangular';
}

/**
 * Skeleton Component
 *
 * A reusable skeleton loading component for displaying placeholder content while data is loading.
 *
 * Features:
 * - Multiple variant types (text, circular, rectangular)
 * - Customizable dimensions
 * - Shimmer animation
 * - Multiple lines support for text skeleton
 * - Accessibility features
 * - Custom styling with Tailwind CSS
 *
 * Validates: Requirements 13 (Error Handling and User Feedback)
 *
 * @example
 * ```tsx
 * // Text skeleton
 * <Skeleton variant="text" width="100%" height="1rem" />
 *
 * // Circular skeleton (avatar)
 * <Skeleton variant="circular" width="3rem" height="3rem" />
 *
 * // Multiple lines
 * <Skeleton variant="text" width="100%" height="1rem" lines={3} />
 * ```
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1rem',
  borderRadius = 'md',
  className = '',
  lines = 1,
  variant = 'rectangular',
}) => {
  // Border radius classes
  const borderRadiusClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  };

  // Determine border radius based on variant
  const getDefaultBorderRadius = () => {
    if (variant === 'circular') return 'full';
    if (variant === 'text') return 'sm';
    return borderRadius;
  };

  const finalBorderRadius = getDefaultBorderRadius();

  // Convert dimensions to style
  const getStyle = (w: string | number, h: string | number) => {
    const widthValue = typeof w === 'number' ? `${w}px` : w;
    const heightValue = typeof h === 'number' ? `${h}px` : h;
    return {
      width: widthValue,
      height: heightValue,
    };
  };

  // Single skeleton element
  const SkeletonElement = () => (
    <div
      className={`
        ${borderRadiusClasses[finalBorderRadius]}
        bg-gradient-to-r
        from-gray-200
        via-gray-100
        to-gray-200
        animate-pulse
        ${className}
      `}
      style={getStyle(width, height)}
      data-testid="skeleton"
      role="status"
      aria-label="Loading"
    />
  );

  // Multiple lines
  if (lines > 1 && variant === 'text') {
    return (
      <div className="space-y-2" data-testid="skeleton-lines">
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={`
              ${borderRadiusClasses[finalBorderRadius]}
              bg-gradient-to-r
              from-gray-200
              via-gray-100
              to-gray-200
              animate-pulse
              ${className}
            `}
            style={getStyle(
              index === lines - 1 ? '80%' : width,
              height
            )}
            data-testid={`skeleton-line-${index}`}
            role="status"
            aria-label="Loading"
          />
        ))}
      </div>
    );
  }

  return <SkeletonElement />;
};

export default Skeleton;
