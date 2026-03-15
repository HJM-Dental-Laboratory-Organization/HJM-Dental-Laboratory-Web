import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Layout } from '../Layout';
import { User } from '@/shared/types';

// Mock user data
const mockUser: User = {
  userID: 1,
  username: 'testuser',
  email: 'test@example.com',
  fullName: 'Test User',
  role: 'admin',
  status: 'active',
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Mock AuthContext
jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    logout: jest.fn(),
  }),
}));

const renderLayout = (props = {}) => {
  return render(
    <BrowserRouter>
      <Layout {...props}>
        <div data-testid="test-content">Test Content</div>
      </Layout>
    </BrowserRouter>
  );
};

describe('Layout Component', () => {
  it('should render layout with header, sidebar, and footer', () => {
    renderLayout();
    expect(screen.getByText('HJM Dental Lab')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/© \d{4}/)).toBeInTheDocument();
  });

  it('should render children content', () => {
    renderLayout();
    expect(screen.getByTestId('test-content')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should toggle sidebar when menu button is clicked', () => {
    renderLayout();
    const menuButton = screen.getByLabelText('Toggle menu');

    // Initially sidebar should be closed
    let sidebar = screen.getByText('Dashboard').closest('aside');
    expect(sidebar).toHaveClass('-translate-x-full');

    // Click menu button to open
    fireEvent.click(menuButton);
    sidebar = screen.getByText('Dashboard').closest('aside');
    expect(sidebar).toHaveClass('translate-x-0');

    // Click menu button to close
    fireEvent.click(menuButton);
    sidebar = screen.getByText('Dashboard').closest('aside');
    expect(sidebar).toHaveClass('-translate-x-full');
  });

  it('should close sidebar when navigation item is clicked', () => {
    renderLayout();
    const menuButton = screen.getByLabelText('Toggle menu');

    // Open sidebar
    fireEvent.click(menuButton);
    let sidebar = screen.getByText('Dashboard').closest('aside');
    expect(sidebar).toHaveClass('translate-x-0');

    // Click a navigation item
    const dashboardLink = screen.getByText('Dashboard');
    fireEvent.click(dashboardLink);

    // Sidebar should close
    sidebar = screen.getByText('Dashboard').closest('aside');
    expect(sidebar).toHaveClass('-translate-x-full');
  });

  it('should display footer by default', () => {
    renderLayout();
    expect(screen.getByText(/© \d{4}/)).toBeInTheDocument();
  });

  it('should hide footer when showFooter is false', () => {
    renderLayout({ showFooter: false });
    expect(screen.queryByText(/© \d{4}/)).not.toBeInTheDocument();
  });

  it('should have proper layout structure', () => {
    const { container } = renderLayout();
    const mainLayout = container.querySelector('.flex.flex-col.min-h-screen');
    expect(mainLayout).toBeInTheDocument();
  });

  it('should have main content area with flex-1', () => {
    const { container } = renderLayout();
    const main = container.querySelector('main');
    expect(main).toHaveClass('flex-1');
  });

  it('should have responsive padding in main content', () => {
    const { container } = renderLayout();
    const contentDiv = container.querySelector('main > div');
    expect(contentDiv).toHaveClass('p-4', 'md:p-6', 'lg:p-8');
  });

  it('should have proper z-index layering', () => {
    const { container } = renderLayout();
    const header = container.querySelector('header');
    const sidebar = container.querySelector('aside');
    expect(header).toHaveClass('z-40');
    expect(sidebar).toHaveClass('z-40');
  });

  it('should have min-h-screen for full height layout', () => {
    const { container } = renderLayout();
    const layout = container.querySelector('.flex.flex-col.min-h-screen');
    expect(layout).toHaveClass('min-h-screen');
  });

  it('should render with background color', () => {
    const { container } = renderLayout();
    const layout = container.querySelector('.flex.flex-col.min-h-screen');
    expect(layout).toHaveClass('bg-background');
  });

  it('should have overlay when sidebar is open on mobile', () => {
    const { container } = renderLayout();
    const menuButton = screen.getByLabelText('Toggle menu');

    // Open sidebar
    fireEvent.click(menuButton);

    // Check for overlay
    const overlay = container.querySelector('[aria-hidden="true"]');
    expect(overlay).toBeInTheDocument();
  });

  it('should close sidebar when overlay is clicked', () => {
    const { container } = renderLayout();
    const menuButton = screen.getByLabelText('Toggle menu');

    // Open sidebar
    fireEvent.click(menuButton);
    let sidebar = screen.getByText('Dashboard').closest('aside');
    expect(sidebar).toHaveClass('translate-x-0');

    // Click overlay
    const overlay = container.querySelector('[aria-hidden="true"]');
    if (overlay) {
      fireEvent.click(overlay);
    }

    // Sidebar should close
    sidebar = screen.getByText('Dashboard').closest('aside');
    expect(sidebar).toHaveClass('-translate-x-full');
  });
});
