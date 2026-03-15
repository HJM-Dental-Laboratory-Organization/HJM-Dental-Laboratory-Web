import React from 'react';
import { render, screen } from '@testing-library/react';
import Skeleton from '../Skeleton';

describe('Skeleton Component', () => {
  describe('Rendering', () => {
    it('should render skeleton with default props', () => {
      render(<Skeleton />);

      expect(screen.getByTestId('skeleton')).toBeInTheDocument();
    });

    it('should render with role status', () => {
      render(<Skeleton />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveAttribute('role', 'status');
    });

    it('should render with default aria-label', () => {
      render(<Skeleton />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveAttribute('aria-label', 'Loading');
    });
  });

  describe('Variants', () => {
    it('should render rectangular variant by default', () => {
      const { container } = render(<Skeleton variant="rectangular" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-md');
    });

    it('should render text variant with sm border radius', () => {
      const { container } = render(<Skeleton variant="text" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-sm');
    });

    it('should render circular variant with full border radius', () => {
      const { container } = render(<Skeleton variant="circular" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-full');
    });
  });

  describe('Dimensions', () => {
    it('should apply default width and height', () => {
      render(<Skeleton />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '100%', height: '1rem' });
    });

    it('should apply custom string width and height', () => {
      render(<Skeleton width="50%" height="2rem" />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '50%', height: '2rem' });
    });

    it('should apply custom numeric width and height', () => {
      render(<Skeleton width={200} height={100} />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '200px', height: '100px' });
    });

    it('should handle mixed width and height types', () => {
      render(<Skeleton width="100%" height={24} />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '100%', height: '24px' });
    });
  });

  describe('Border Radius', () => {
    it('should apply none border radius', () => {
      const { container } = render(<Skeleton borderRadius="none" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-none');
    });

    it('should apply sm border radius', () => {
      const { container } = render(<Skeleton borderRadius="sm" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-sm');
    });

    it('should apply md border radius', () => {
      const { container } = render(<Skeleton borderRadius="md" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-md');
    });

    it('should apply lg border radius', () => {
      const { container } = render(<Skeleton borderRadius="lg" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-lg');
    });

    it('should apply full border radius', () => {
      const { container } = render(<Skeleton borderRadius="full" />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-full');
    });

    it('should override borderRadius for circular variant', () => {
      const { container } = render(
        <Skeleton variant="circular" borderRadius="sm" />
      );

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-full');
    });

    it('should override borderRadius for text variant', () => {
      const { container } = render(
        <Skeleton variant="text" borderRadius="lg" />
      );

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('rounded-sm');
    });
  });

  describe('Multiple Lines', () => {
    it('should render single line by default', () => {
      render(<Skeleton lines={1} />);

      expect(screen.getByTestId('skeleton')).toBeInTheDocument();
      expect(screen.queryByTestId('skeleton-lines')).not.toBeInTheDocument();
    });

    it('should render multiple lines for text variant', () => {
      render(<Skeleton variant="text" lines={3} />);

      expect(screen.getByTestId('skeleton-lines')).toBeInTheDocument();
      expect(screen.getByTestId('skeleton-line-0')).toBeInTheDocument();
      expect(screen.getByTestId('skeleton-line-1')).toBeInTheDocument();
      expect(screen.getByTestId('skeleton-line-2')).toBeInTheDocument();
    });

    it('should render correct number of lines', () => {
      const { container } = render(
        <Skeleton variant="text" lines={5} />
      );

      const lines = container.querySelectorAll('[data-testid^="skeleton-line-"]');
      expect(lines).toHaveLength(5);
    });

    it('should apply 80% width to last line', () => {
      render(<Skeleton variant="text" lines={3} width="100%" height="1rem" />);

      const lastLine = screen.getByTestId('skeleton-line-2');
      expect(lastLine).toHaveStyle({ width: '80%', height: '1rem' });
    });

    it('should apply full width to non-last lines', () => {
      render(<Skeleton variant="text" lines={3} width="100%" height="1rem" />);

      const firstLine = screen.getByTestId('skeleton-line-0');
      const secondLine = screen.getByTestId('skeleton-line-1');

      expect(firstLine).toHaveStyle({ width: '100%', height: '1rem' });
      expect(secondLine).toHaveStyle({ width: '100%', height: '1rem' });
    });

    it('should have space-y-2 class for multiple lines', () => {
      render(<Skeleton variant="text" lines={3} />);

      const container = screen.getByTestId('skeleton-lines');
      expect(container).toHaveClass('space-y-2');
    });

    it('should not render multiple lines for non-text variants', () => {
      render(<Skeleton variant="circular" lines={3} />);

      expect(screen.queryByTestId('skeleton-lines')).not.toBeInTheDocument();
      expect(screen.getByTestId('skeleton')).toBeInTheDocument();
    });
  });

  describe('Animation', () => {
    it('should have animate-pulse class', () => {
      const { container } = render(<Skeleton />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass('animate-pulse');
    });

    it('should have animate-pulse class for each line', () => {
      const { container } = render(<Skeleton variant="text" lines={3} />);

      const lines = container.querySelectorAll('[data-testid^="skeleton-line-"]');
      lines.forEach((line) => {
        expect(line).toHaveClass('animate-pulse');
      });
    });
  });

  describe('Styling', () => {
    it('should have gradient background', () => {
      const { container } = render(<Skeleton />);

      const skeleton = container.querySelector('[data-testid="skeleton"]');
      expect(skeleton).toHaveClass(
        'bg-gradient-to-r',
        'from-gray-200',
        'via-gray-100',
        'to-gray-200'
      );
    });

    it('should have gradient background for each line', () => {
      const { container } = render(<Skeleton variant="text" lines={3} />);

      const lines = container.querySelectorAll('[data-testid^="skeleton-line-"]');
      lines.forEach((line) => {
        expect(line).toHaveClass(
          'bg-gradient-to-r',
          'from-gray-200',
          'via-gray-100',
          'to-gray-200'
        );
      });
    });
  });

  describe('Custom Classes', () => {
    it('should apply custom className', () => {
      render(<Skeleton className="custom-class" />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('custom-class');
    });

    it('should apply custom className to each line', () => {
      const { container } = render(
        <Skeleton variant="text" lines={3} className="custom-line" />
      );

      const lines = container.querySelectorAll('[data-testid^="skeleton-line-"]');
      lines.forEach((line) => {
        expect(line).toHaveClass('custom-line');
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<Skeleton />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveAttribute('role', 'status');
      expect(skeleton).toHaveAttribute('aria-label', 'Loading');
    });

    it('should have ARIA attributes for each line', () => {
      const { container } = render(<Skeleton variant="text" lines={3} />);

      const lines = container.querySelectorAll('[data-testid^="skeleton-line-"]');
      lines.forEach((line) => {
        expect(line).toHaveAttribute('role', 'status');
        expect(line).toHaveAttribute('aria-label', 'Loading');
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero lines', () => {
      render(<Skeleton variant="text" lines={0} />);

      expect(screen.queryByTestId('skeleton-lines')).not.toBeInTheDocument();
    });

    it('should handle very large dimensions', () => {
      render(<Skeleton width={5000} height={3000} />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '5000px', height: '3000px' });
    });

    it('should handle very small dimensions', () => {
      render(<Skeleton width={1} height={1} />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '1px', height: '1px' });
    });

    it('should render multiple skeletons on same page', () => {
      const { container } = render(
        <>
          <Skeleton variant="circular" width={48} height={48} />
          <Skeleton variant="text" width="100%" height="1rem" lines={2} />
          <Skeleton variant="rectangular" width="100%" height="200px" />
        </>
      );

      const skeletons = container.querySelectorAll('[data-testid^="skeleton"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Common Use Cases', () => {
    it('should render avatar skeleton', () => {
      render(<Skeleton variant="circular" width={48} height={48} />);

      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '48px', height: '48px' });
      expect(skeleton).toHaveClass('rounded-full');
    });

    it('should render card skeleton', () => {
      const { container } = render(
        <div className="space-y-4">
          <Skeleton variant="rectangular" width="100%" height={200} />
          <Skeleton variant="text" width="100%" height="1.5rem" />
          <Skeleton variant="text" width="80%" height="1rem" />
        </div>
      );

      const skeletons = container.querySelectorAll('[data-testid="skeleton"]');
      expect(skeletons).toHaveLength(3);
    });

    it('should render text skeleton with multiple lines', () => {
      render(
        <Skeleton variant="text" width="100%" height="1rem" lines={4} />
      );

      const lines = screen.getAllByTestId(/skeleton-line-/);
      expect(lines).toHaveLength(4);
    });
  });
});
