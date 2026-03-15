import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Link } from '../link';

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Link Component', () => {
  describe('Internal Links', () => {
    it('should render internal link with to prop', () => {
      renderWithRouter(<Link to="/dashboard">Dashboard</Link>);
      const link = screen.getByRole('link', { name: /dashboard/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/dashboard');
    });

    it('should render internal link with children', () => {
      renderWithRouter(
        <Link to="/home">
          <span>Home</span>
        </Link>
      );
      expect(screen.getByRole('link')).toBeInTheDocument();
      expect(screen.getByText('Home')).toBeInTheDocument();
    });

    it('should navigate to internal route', async () => {
      const user = userEvent.setup();
      renderWithRouter(<Link to="/about">About</Link>);

      const link = screen.getByRole('link', { name: /about/i });
      expect(link).toHaveAttribute('href', '/about');

      await user.click(link);
      expect(link).toHaveAttribute('href', '/about');
    });
  });

  describe('External Links', () => {
    it('should render external link with href prop', () => {
      renderWithRouter(
        <Link href="https://example.com" external>
          External
        </Link>
      );
      const link = screen.getByRole('link', { name: /external/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', 'https://example.com');
    });

    it('should have target="_blank" by default for external links', () => {
      renderWithRouter(
        <Link href="https://example.com" external>
          External
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('target', '_blank');
    });

    it('should have rel="noopener noreferrer" by default for external links', () => {
      renderWithRouter(
        <Link href="https://example.com" external>
          External
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('should support custom target for external links', () => {
      renderWithRouter(
        <Link href="https://example.com" external target="_self">
          External
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('target', '_self');
    });

    it('should support custom rel for external links', () => {
      renderWithRouter(
        <Link href="https://example.com" external rel="nofollow">
          External
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('rel', 'nofollow');
    });
  });

  describe('Variants', () => {
    const variants = ['default', 'underline', 'button', 'secondary', 'ghost', 'destructive'] as const;

    variants.forEach((variant) => {
      it(`should render ${variant} variant`, () => {
        const { container } = renderWithRouter(
          <Link to="/test" variant={variant}>
            Link
          </Link>
        );
        const link = container.querySelector('a');
        expect(link).toBeInTheDocument();
      });
    });

    it('should apply default variant when not specified', () => {
      const { container } = renderWithRouter(<Link to="/test">Link</Link>);
      const link = container.querySelector('a');
      expect(link).toHaveClass('text-dental-700');
    });
  });

  describe('Sizes', () => {
    const sizes = ['default', 'sm', 'md', 'lg'] as const;

    sizes.forEach((size) => {
      it(`should render ${size} size`, () => {
        const { container } = renderWithRouter(
          <Link to="/test" size={size}>
            Link
          </Link>
        );
        const link = container.querySelector('a');
        expect(link).toBeInTheDocument();
      });
    });

    it('should apply default size when not specified', () => {
      const { container } = renderWithRouter(<Link to="/test">Link</Link>);
      const link = container.querySelector('a');
      expect(link).toHaveClass('h-auto');
    });
  });

  describe('Accessibility', () => {
    it('should have focus ring on focus', () => {
      const { container } = renderWithRouter(<Link to="/test">Link</Link>);
      const link = container.querySelector('a');
      expect(link).toHaveClass('focus-visible:ring-2');
    });

    it('should be keyboard accessible', async () => {
      const user = userEvent.setup();
      renderWithRouter(<Link to="/test">Link</Link>);

      const link = screen.getByRole('link');
      link.focus();
      expect(link).toHaveFocus();
    });

    it('should have proper ARIA attributes', () => {
      renderWithRouter(
        <Link to="/test" aria-label="Custom label">
          Link
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('aria-label', 'Custom label');
    });

    it('should support aria-current for active links', () => {
      renderWithRouter(
        <Link to="/test" aria-current="page">
          Link
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page');
    });
  });

  describe('Custom Styling', () => {
    it('should apply custom className', () => {
      const { container } = renderWithRouter(
        <Link to="/test" className="custom-class">
          Link
        </Link>
      );
      const link = container.querySelector('a');
      expect(link).toHaveClass('custom-class');
    });

    it('should merge custom className with variant styles', () => {
      const { container } = renderWithRouter(
        <Link to="/test" variant="button" className="custom-class">
          Link
        </Link>
      );
      const link = container.querySelector('a');
      expect(link).toHaveClass('custom-class');
      expect(link).toHaveClass('bg-dental-700');
    });
  });

  describe('HTML Attributes', () => {
    it('should support data attributes', () => {
      renderWithRouter(
        <Link to="/test" data-testid="custom-link">
          Link
        </Link>
      );
      expect(screen.getByTestId('custom-link')).toBeInTheDocument();
    });

    it('should support id attribute', () => {
      renderWithRouter(
        <Link to="/test" id="my-link">
          Link
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('id', 'my-link');
    });

    it('should support title attribute', () => {
      renderWithRouter(
        <Link to="/test" title="Go to test page">
          Link
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('title', 'Go to test page');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long text', () => {
      const longText = 'A'.repeat(100);
      renderWithRouter(<Link to="/test">{longText}</Link>);
      expect(screen.getByRole('link')).toHaveTextContent(longText);
    });

    it('should handle empty link', () => {
      const { container } = renderWithRouter(<Link to="/test" />);
      expect(container.querySelector('a')).toBeInTheDocument();
    });

    it('should handle special characters in href', () => {
      renderWithRouter(
        <Link href="https://example.com?param=value&other=123" external>
          Link
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.com?param=value&other=123');
    });

    it('should handle hash routes', () => {
      renderWithRouter(<Link to="/page#section">Link</Link>);
      expect(screen.getByRole('link')).toHaveAttribute('href', '/page#section');
    });

    it('should handle query parameters', () => {
      renderWithRouter(<Link to="/search?q=test">Link</Link>);
      expect(screen.getByRole('link')).toHaveAttribute('href', '/search?q=test');
    });
  });

  describe('Combination Tests', () => {
    it('should render internal link with variant and size', () => {
      const { container } = renderWithRouter(
        <Link to="/test" variant="button" size="lg">
          Large Button Link
        </Link>
      );
      const link = container.querySelector('a');
      expect(link).toHaveClass('bg-dental-700');
      expect(link).toHaveClass('h-11');
    });

    it('should render external link with variant and size', () => {
      const { container } = renderWithRouter(
        <Link href="https://example.com" external variant="secondary" size="sm">
          Small Secondary External
        </Link>
      );
      const link = container.querySelector('a');
      expect(link).toHaveClass('text-secondary-foreground');
      expect(link).toHaveClass('h-9');
    });

    it('should render with all props combined for internal link', () => {
      const { container } = renderWithRouter(
        <Link
          to="/test"
          variant="underline"
          size="md"
          className="custom"
          id="test-link"
          aria-label="Test link"
        >
          Test
        </Link>
      );

      const link = container.querySelector('a');
      expect(link).toHaveClass('custom');
      expect(link).toHaveAttribute('id', 'test-link');
      expect(link).toHaveAttribute('aria-label', 'Test link');
    });

    it('should render with all props combined for external link', () => {
      const { container } = renderWithRouter(
        <Link
          href="https://example.com"
          external
          variant="button"
          size="lg"
          className="custom"
          id="ext-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          External
        </Link>
      );

      const link = container.querySelector('a');
      expect(link).toHaveClass('custom');
      expect(link).toHaveAttribute('id', 'ext-link');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  describe('Type Safety', () => {
    it('should require to prop for internal links', () => {
      // This test verifies TypeScript compilation
      // Internal links must have 'to' prop
      renderWithRouter(<Link to="/test">Internal</Link>);
      expect(screen.getByRole('link')).toHaveAttribute('href', '/test');
    });

    it('should require href and external props for external links', () => {
      // This test verifies TypeScript compilation
      // External links must have 'href' and 'external' props
      renderWithRouter(
        <Link href="https://example.com" external>
          External
        </Link>
      );
      expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.com');
    });
  });

  describe('Navigation', () => {
    it('should support nested routes', () => {
      renderWithRouter(<Link to="/admin/users/123">User Detail</Link>);
      expect(screen.getByRole('link')).toHaveAttribute('href', '/admin/users/123');
    });

    it('should support relative routes', () => {
      renderWithRouter(<Link to="../parent">Parent</Link>);
      // React Router normalizes relative routes to absolute paths
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href');
      expect(link.getAttribute('href')).toContain('parent');
    });

    it('should support root route', () => {
      renderWithRouter(<Link to="/">Home</Link>);
      expect(screen.getByRole('link')).toHaveAttribute('href', '/');
    });
  });
});
