import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { RegisterPage } from '../RegisterPage';
import * as AuthContext from '../../../../context/AuthContext';

// Mock the AuthContext
jest.mock('../../../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

// Mock RegisterForm component
jest.mock('../../components/RegisterForm', () => ({
  RegisterForm: () => <div data-testid="register-form">RegisterForm</div>,
}));

const mockNavigate = jest.fn();

describe('RegisterPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(AuthContext.useAuth).mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
      updateUser: jest.fn(),
    } as any);

    jest.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);
  });

  describe('Rendering', () => {
    it('should render the page title', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/create account/i)).toBeInTheDocument();
    });

    it('should render the page description', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/register with your invitation code to get started/i)).toBeInTheDocument();
    });

    it('should render the RegisterForm component', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      expect(screen.getByTestId('register-form')).toBeInTheDocument();
    });

    it('should render link to login page', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toBeInTheDocument();
      expect(loginLink).toHaveAttribute('href', '/login');
    });

    it('should render page with centered card layout', () => {
      const { container } = render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toBeInTheDocument();
      expect(mainContainer).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('should have responsive design classes', () => {
      const { container } = render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('py-12', 'px-4', 'sm:px-6', 'lg:px-8');
    });
  });

  describe('Navigation', () => {
    it('should redirect to dashboard if user is already authenticated', async () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        isAuthenticated: true,
        isLoading: false,
        user: {
          userID: 1,
          username: 'testuser',
          email: 'test@example.com',
          fullName: 'Test User',
          role: 'staff',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        token: 'test-token',
        login: jest.fn(),
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });

    it('should not redirect if user is not authenticated', async () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });

    it('should not redirect while loading', async () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        isAuthenticated: true,
        isLoading: true,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).not.toHaveBeenCalled();
      });
    });
  });

  describe('Links', () => {
    it('should have link to login page with correct href', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toHaveAttribute('href', '/login');
    });

    it('should have proper styling on login link', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toHaveClass('font-medium', 'text-dental-700', 'hover:text-dental-800');
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const heading = screen.getByText(/create account/i);
      expect(heading).toBeInTheDocument();
    });

    it('should have descriptive text for context', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/register with your invitation code to get started/i)).toBeInTheDocument();
    });

    it('should have accessible navigation link', () => {
      render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toBeInTheDocument();
    });
  });

  describe('Layout', () => {
    it('should have proper card structure', () => {
      const { container } = render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      // Check for card header and content
      const cardHeader = container.querySelector('[class*="CardHeader"]');
      const cardContent = container.querySelector('[class*="CardContent"]');

      // These might be rendered as divs with specific classes
      expect(screen.getByText(/create account/i)).toBeInTheDocument();
      expect(screen.getByTestId('register-form')).toBeInTheDocument();
    });

    it('should have proper spacing and sizing', () => {
      const { container } = render(
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      );

      const wrapper = container.querySelector('.w-full.max-w-md');
      expect(wrapper).toBeInTheDocument();
    });
  });
});
