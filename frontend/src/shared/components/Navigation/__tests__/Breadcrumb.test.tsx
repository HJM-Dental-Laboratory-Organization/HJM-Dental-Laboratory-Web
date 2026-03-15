import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, MemoryRouter, Routes, Route } from 'react-router-dom';
import { Breadcrumb, BreadcrumbItem } from '../Breadcrumb';

// Mock component for testing routes
const MockPage = () => <div>Page Content</div>;

interface RenderBreadcrumbOptions {
  items?: BreadcrumbItem[];
  initialRoute?: string;
  separator?: React.ReactNode;
  className?: string;
}

const renderBreadcrumb = (options: RenderBreadcrumbOptions = {}) => {
  const { items, initialRoute = '/', separator, className } = options;

  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route path="/" element={<MockPage />} />
        <Route path="/clinics" element={<MockPage />} />
        <Route path="/clinics/:id" element={<MockPage />} />
        <Route path="/clinics/:id/details" element={<MockPage />} />
        <Route path="/clients" element={<MockPage />} />
        <Route path="/clients/:id" element={<MockPage />} />
      </Routes>
      <Breadcrumb items={items} separator={separator} className={className} />
    </MemoryRouter>
  );
};

describe('Breadcrumb Component', () => {
  describe('Rendering', () => {
    it('should render breadcrumb navigation', () => {
      renderBreadcrumb();
      const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
      expect(nav).toBeInTheDocument();
    });

    it('should render home link by default', () => {
      renderBreadcrumb();
      expect(screen.getByText('Home')).toBeInTheDocument();
    });

    it('should render custom breadcrumb items when provided', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
        { label: 'Details', path: '/clinics/1' },
      ];

      renderBreadcrumb({ items });

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Clinics')).toBeInTheDocument();
      expect(screen.getByText('Details')).toBeInTheDocument();
    });

    it('should not render breadcrumb when items array is empty', () => {
      renderBreadcrumb({ items: [] });
      const nav = screen.queryByRole('navigation', { name: 'Breadcrumb' });
      expect(nav).not.toBeInTheDocument();
    });
  });

  describe('Auto-generation from Route', () => {
    it('should generate breadcrumbs from current route path', () => {
      renderBreadcrumb({ initialRoute: '/clinics' });

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Clinics')).toBeInTheDocument();
    });

    it('should generate breadcrumbs for nested routes', () => {
      renderBreadcrumb({ initialRoute: '/clinics/1/details' });

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Clinics')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('Details')).toBeInTheDocument();
    });

    it('should capitalize route segments in breadcrumb labels', () => {
      renderBreadcrumb({ initialRoute: '/clinics' });

      const clinicsLink = screen.getByText('Clinics');
      expect(clinicsLink).toBeInTheDocument();
    });

    it('should handle hyphenated route segments', () => {
      renderBreadcrumb({ initialRoute: '/job-orders' });

      expect(screen.getByText('Job Orders')).toBeInTheDocument();
    });
  });

  describe('Current Page Highlighting', () => {
    it('should highlight current page as non-link', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
      ];

      renderBreadcrumb({ items, initialRoute: '/clinics' });

      const clinicsItem = screen.getByText('Clinics');
      expect(clinicsItem.tagName).not.toBe('A');
      expect(clinicsItem).toHaveAttribute('aria-current', 'page');
    });

    it('should make non-current items clickable links', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
        { label: 'Details', path: '/clinics/1' },
      ];

      renderBreadcrumb({ items, initialRoute: '/clinics/1' });

      const homeLink = screen.getByText('Home');
      const clinicsLink = screen.getByText('Clinics');

      expect(homeLink.tagName).toBe('A');
      expect(clinicsLink.tagName).toBe('A');
    });

    it('should have proper styling for current page', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
      ];

      renderBreadcrumb({ items, initialRoute: '/clinics' });

      const clinicsItem = screen.getByText('Clinics');
      expect(clinicsItem).toHaveClass('font-medium', 'text-foreground');
    });
  });

  describe('Separators', () => {
    it('should render default separator between items', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
      ];

      const { container } = renderBreadcrumb({ items });

      const separators = container.querySelectorAll('svg');
      expect(separators.length).toBeGreaterThan(0);
    });

    it('should render custom separator when provided', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
      ];

      renderBreadcrumb({
        items,
        separator: <span data-testid="custom-separator">/</span>,
      });

      expect(screen.getByTestId('custom-separator')).toBeInTheDocument();
    });

    it('should not render separator before first item', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
      ];

      const { container } = renderBreadcrumb({ items });

      const nav = container.querySelector('nav');
      const firstChild = nav?.firstChild;

      // First item should not have a separator before it
      expect(firstChild?.childNodes.length).toBeLessThan(3);
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      renderBreadcrumb();
      const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
      expect(nav).toHaveAttribute('aria-label', 'Breadcrumb');
    });

    it('should mark current page with aria-current', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
      ];

      renderBreadcrumb({ items, initialRoute: '/clinics' });

      const currentPage = screen.getByText('Clinics');
      expect(currentPage).toHaveAttribute('aria-current', 'page');
    });

    it('should have aria-hidden on separators', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
      ];

      const { container } = renderBreadcrumb({ items });

      const separators = container.querySelectorAll('[aria-hidden="true"]');
      expect(separators.length).toBeGreaterThan(0);
    });
  });

  describe('Styling', () => {
    it('should apply custom className', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
      ];

      const { container } = renderBreadcrumb({
        items,
        className: 'custom-class',
      });

      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('custom-class');
    });

    it('should have responsive text size', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
      ];

      const { container } = renderBreadcrumb({ items });

      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('text-sm');
    });
  });

  describe('Deep Linking', () => {
    it('should support navigation to any breadcrumb item', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
        { label: 'Details', path: '/clinics/1' },
      ];

      renderBreadcrumb({ items, initialRoute: '/clinics/1' });

      const homeLink = screen.getByText('Home') as HTMLAnchorElement;
      const clinicsLink = screen.getByText('Clinics') as HTMLAnchorElement;

      expect(homeLink.href).toContain('/');
      expect(clinicsLink.href).toContain('/clinics');
    });
  });

  describe('Edge Cases', () => {
    it('should handle single item breadcrumb', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
      ];

      renderBreadcrumb({ items });

      expect(screen.getByText('Home')).toBeInTheDocument();
    });

    it('should handle breadcrumb with special characters in labels', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinic & Lab', path: '/clinics' },
      ];

      renderBreadcrumb({ items });

      expect(screen.getByText('Clinic & Lab')).toBeInTheDocument();
    });

    it('should handle very long breadcrumb paths', () => {
      const items: BreadcrumbItem[] = [
        { label: 'Home', path: '/' },
        { label: 'Clinics', path: '/clinics' },
        { label: 'Clinic 1', path: '/clinics/1' },
        { label: 'Details', path: '/clinics/1/details' },
        { label: 'Edit', path: '/clinics/1/details/edit' },
      ];

      renderBreadcrumb({ items });

      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('Edit')).toBeInTheDocument();
    });
  });
});
