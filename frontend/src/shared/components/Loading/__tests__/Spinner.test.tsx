import React from 'react';
import { render, screen } from '@testing-library/react';
import Spinner from '../Spinner';

describe('Spinner Component', () => {
  describe('Rendering', () => {
    it('should render spinner with default props', () => {
      render(<Spinner />);

      expect(screen.getByTestId('spinner')).toBeInTheDocument();
    });

    it('should render with role status', () => {
      render(<Spinner />);

      const spinner = screen.getByTestId('spinner');
      expect(spinner).toHaveAttribute('role', 'status');
    });

    it('should render with default aria-label', () => {
      render(<Spinner />);

      const spinner = screen.getByTestId('spinner');
      expect(spinner).toHaveAttribute('aria-label', 'Loading');
    });

    it('should render with custom aria-label', () => {
      render(<Spinner ariaLabel="Processing data" />);

      const spinner = screen.getByTestId('spinner');
      expect(spinner).toHaveAttribute('aria-label', 'Processing data');
    });
  });

  describe('Size Variants', () => {
    it('should render small spinner', () => {
      const { container } = render(<Spinner size="small" />);

      const spinner = container.querySelector('[data-testid="spinner"]');
      expect(spinner).toHaveClass('w-6', 'h-6', 'border-2');
    });

    it('should render medium spinner', () => {
      const { container } = render(<Spinner size="medium" />);

      const spinner = container.querySelector('[data-testid="spinner"]');
      expect(spinner).toHaveClass('w-10', 'h-10', 'border-3');
    });

    it('should render large spinner', () => {
      const { container } = render(<Spinner size="large" />);

      const spinner = container.querySelector('[data-testid="spinner"]');
      expect(spinner).toHaveClass('w-16', 'h-16', 'border-4');
    });
  });

  describe('Loading Message', () => {
    it('should not render message when not provided', () => {
      render(<Spinner />);

      expect(screen.queryByTestId('spinner-message')).not.toBeInTheDocument();
    });

    it('should render message when provided', () => {
      render(<Spinner message="Loading..." />);

      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should render message with correct size class for small spinner', () => {
      render(<Spinner size="small" message="Loading..." />);

      const message = screen.getByTestId('spinner-message');
      expect(message).toHaveClass('text-xs');
    });

    it('should render message with correct size class for medium spinner', () => {
      render(<Spinner size="medium" message="Loading..." />);

      const message = screen.getByTestId('spinner-message');
      expect(message).toHaveClass('text-sm');
    });

    it('should render message with correct size class for large spinner', () => {
      render(<Spinner size="large" message="Loading..." />);

      const message = screen.getByTestId('spinner-message');
      expect(message).toHaveClass('text-base');
    });
  });

  describe('Inline Mode', () => {
    it('should render inline spinner by default', () => {
      render(<Spinner />);

      expect(screen.getByTestId('spinner-inline')).toBeInTheDocument();
      expect(screen.queryByTestId('spinner-overlay')).not.toBeInTheDocument();
    });

    it('should have flex layout for inline mode', () => {
      render(<Spinner />);

      const inline = screen.getByTestId('spinner-inline');
      expect(inline).toHaveClass('flex', 'items-center', 'justify-center');
    });
  });

  describe('Overlay Mode', () => {
    it('should render overlay spinner when overlay prop is true', () => {
      render(<Spinner overlay />);

      expect(screen.getByTestId('spinner-overlay')).toBeInTheDocument();
      expect(screen.queryByTestId('spinner-inline')).not.toBeInTheDocument();
    });

    it('should have fixed positioning for overlay mode', () => {
      render(<Spinner overlay />);

      const overlay = screen.getByTestId('spinner-overlay');
      expect(overlay).toHaveClass('fixed', 'inset-0', 'z-50');
    });

    it('should have semi-transparent background for overlay mode', () => {
      render(<Spinner overlay />);

      const overlay = screen.getByTestId('spinner-overlay');
      expect(overlay).toHaveClass('bg-black/50');
    });

    it('should center content in overlay mode', () => {
      render(<Spinner overlay />);

      const overlay = screen.getByTestId('spinner-overlay');
      expect(overlay).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('should render overlay with message', () => {
      render(<Spinner overlay message="Processing..." />);

      expect(screen.getByTestId('spinner-overlay')).toBeInTheDocument();
      expect(screen.getByText('Processing...')).toBeInTheDocument();
    });
  });

  describe('Animation', () => {
    it('should have animate-spin class', () => {
      const { container } = render(<Spinner />);

      const spinner = container.querySelector('[data-testid="spinner"]');
      expect(spinner).toHaveClass('animate-spin');
    });
  });

  describe('Custom Classes', () => {
    it('should apply custom className', () => {
      const { container } = render(<Spinner className="custom-class" />);

      const spinner = container.querySelector('[data-testid="spinner"]');
      expect(spinner).toHaveClass('custom-class');
    });

    it('should apply custom className to overlay', () => {
      render(<Spinner overlay className="custom-overlay" />);

      const overlay = screen.getByTestId('spinner-overlay');
      expect(overlay).toHaveClass('custom-overlay');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<Spinner ariaLabel="Loading data" />);

      const spinner = screen.getByTestId('spinner');
      expect(spinner).toHaveAttribute('role', 'status');
      expect(spinner).toHaveAttribute('aria-label', 'Loading data');
    });

    it('should be keyboard accessible', () => {
      render(<Spinner overlay />);

      const overlay = screen.getByTestId('spinner-overlay');
      expect(overlay).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty message string', () => {
      render(<Spinner message="" />);

      expect(screen.queryByTestId('spinner-message')).not.toBeInTheDocument();
    });

    it('should handle very long message', () => {
      const longMessage = 'A'.repeat(100);
      render(<Spinner message={longMessage} />);

      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });

    it('should handle special characters in message', () => {
      const specialMessage = 'Loading & processing <data>';
      render(<Spinner message={specialMessage} />);

      expect(screen.getByText(specialMessage)).toBeInTheDocument();
    });

    it('should render multiple spinners on same page', () => {
      const { container } = render(
        <>
          <Spinner size="small" message="Small" />
          <Spinner size="medium" message="Medium" />
          <Spinner size="large" message="Large" />
        </>
      );

      const spinners = container.querySelectorAll('[data-testid="spinner"]');
      expect(spinners).toHaveLength(3);
    });
  });

  describe('Styling', () => {
    it('should have correct border color', () => {
      const { container } = render(<Spinner />);

      const spinner = container.querySelector('[data-testid="spinner"]');
      expect(spinner).toHaveClass('border-gray-200', 'border-t-dental-600');
    });

    it('should have rounded-full class', () => {
      const { container } = render(<Spinner />);

      const spinner = container.querySelector('[data-testid="spinner"]');
      expect(spinner).toHaveClass('rounded-full');
    });
  });
});
