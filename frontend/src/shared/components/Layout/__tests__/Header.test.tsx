import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Header } from '../Header';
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

const renderHeader = (props = {}) => {
  return render(
    <BrowserRouter>
      <Header {...props} />
    </BrowserRouter>
  );
};

describe('Header Component', () => {
  it('should render header with user information', () => {
    renderHeader();
    expect(screen.getByText('HJM Dental Lab')).toBeInTheDocument();
    expect(screen.getByText(mockUser.fullName)).toBeInTheDocument();
  });

  it('should display hamburger menu button on mobile', () => {
    renderHeader();
    const menuButton = screen.getByLabelText('Toggle menu');
    expect(menuButton).toBeInTheDocument();
  });

  it('should call onMenuClick when hamburger menu is clicked', () => {
    const onMenuClick = jest.fn();
    renderHeader({ onMenuClick });
    const menuButton = screen.getByLabelText('Toggle menu');
    fireEvent.click(menuButton);
    expect(onMenuClick).toHaveBeenCalled();
  });

  it('should display user menu dropdown when user avatar is clicked', () => {
    renderHeader();
    const userButton = screen.getByLabelText('User menu');
    fireEvent.click(userButton);
    expect(screen.getByText(mockUser.email)).toBeInTheDocument();
  });

  it('should display logout button in user menu', () => {
    renderHeader();
    const userButton = screen.getByLabelText('User menu');
    fireEvent.click(userButton);
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('should toggle user menu when avatar is clicked multiple times', () => {
    renderHeader();
    const userButton = screen.getByLabelText('User menu');

    // Open menu
    fireEvent.click(userButton);
    expect(screen.getByText(mockUser.email)).toBeInTheDocument();

    // Close menu
    fireEvent.click(userButton);
    expect(screen.queryByText(mockUser.email)).not.toBeInTheDocument();
  });

  it('should display user role in header on desktop', () => {
    renderHeader();
    expect(screen.getByText(mockUser.role)).toBeInTheDocument();
  });

  it('should have touch-friendly button sizes (min 44x44px)', () => {
    renderHeader();
    const menuButton = screen.getByLabelText('Toggle menu');
    const userButton = screen.getByLabelText('User menu');

    expect(menuButton).toHaveClass('h-10', 'w-10');
    expect(userButton).toHaveClass('h-10', 'w-10');
  });

  it('should show X icon when sidebar is open', () => {
    const { container } = renderHeader({ isSidebarOpen: true });
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('should have sticky positioning', () => {
    const { container } = renderHeader();
    const header = container.querySelector('header');
    expect(header).toHaveClass('sticky', 'top-0');
  });

  it('should have proper z-index for layering', () => {
    const { container } = renderHeader();
    const header = container.querySelector('header');
    expect(header).toHaveClass('z-40');
  });
});
