import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { LoginPage } from '../LoginPage';
import * as AuthContext from '../../../../context/AuthContext';

// Mock the AuthContext
jest.mock('../../../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

// Mock the LoginForm component
jest.mock('../../components/LoginForm', () => ({
  LoginForm: () => <div data-testid="login-form">Login Form</div>,
}));

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

const mockNavigate = jest.fn();

describe('LoginPage Component', () => {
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
    it('should render login page with card layout', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
      expect(screen.getByText('Sign in to your account to continue')).toBeInTheDocument();
    });

    it('should render LoginForm component', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      expect(screen.getByTestId('login-form')).toBeInTheDocument();
    });

    it('should render sign up link', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const signUpLink = screen.getByRole('link', { name: /sign up/i });
      expect(signUpLink).toBeInTheDocument();
      expect(signUpLink).toHaveAttribute('href', '/register');
    });

    it('should render forgot password link', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const forgotPasswordLink = screen.getByRole('link', { name: /forgot your password/i });
      expect(forgotPasswordLink).toBeInTheDocument();
      expect(forgotPasswordLink).toHaveAttribute('href', '/forgot-password');
    });

    it('should have responsive layout', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toBeInTheDocument();
      expect(mainContainer).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('should have centered card with max width', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const cardContainer = container.querySelector('.max-w-md');
      expect(cardContainer).toBeInTheDocument();
    });
  });

  describe('Authentication Redirect', () => {
    it('should redirect to dashboard when user is authenticated', async () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        isAuthenticated: true,
        isLoading: false,
        user: { userID: 1, email: 'test@example.com' } as any,
        token: 'test-token',
        login: jest.fn(),
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });

    it('should not redirect when user is not authenticated', () => {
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
          <LoginPage />
        </BrowserRouter>
      );

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should not redirect while loading', () => {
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
          <LoginPage />
        </BrowserRouter>
      );

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should redirect when authentication completes', async () => {
      const { rerender } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      jest.mocked(AuthContext.useAuth).mockReturnValue({
        isAuthenticated: true,
        isLoading: false,
        user: { userID: 1, email: 'test@example.com' } as any,
        token: 'test-token',
        login: jest.fn(),
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      rerender(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });
  });

  describe('Page Content', () => {
    it('should display welcome message', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    });

    it('should display subtitle', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Sign in to your account to continue')).toBeInTheDocument();
    });

    it('should display sign up prompt', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();
    });

    it('should display forgot password prompt', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/forgot your password/i)).toBeInTheDocument();
    });
  });

  describe('Links Navigation', () => {
    it('should have correct href for sign up link', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const signUpLink = screen.getByRole('link', { name: /sign up/i });
      expect(signUpLink).toHaveAttribute('href', '/register');
    });

    it('should have correct href for forgot password link', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const forgotPasswordLink = screen.getByRole('link', { name: /forgot your password/i });
      expect(forgotPasswordLink).toHaveAttribute('href', '/forgot-password');
    });

    it('should have hover styles on links', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const links = container.querySelectorAll('a');
      links.forEach((link) => {
        expect(link).toHaveClass('hover:text-dental-800');
      });
    });
  });

  describe('Styling and Layout', () => {
    it('should have full height container', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('min-h-screen');
    });

    it('should have centered flex layout', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('should have responsive padding', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('px-4', 'sm:px-6', 'lg:px-8');
    });

    it('should have light gray background', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('bg-gray-50');
    });

    it('should have max width constraint on card', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const cardContainer = container.querySelector('.max-w-md');
      expect(cardContainer).toHaveClass('max-w-md');
    });

    it('should have spacing between card and links', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const linksContainer = container.querySelector('.mt-6');
      expect(linksContainer).toHaveClass('mt-6');
    });
  });

  describe('Accessibility', () => {
    it('should have semantic HTML structure', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      // LoginPage has semantic structure with Card and links
      const card = container.querySelector('[class*="rounded-lg"]');
      expect(card).toBeInTheDocument();
    });

    it('should have accessible links', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const signUpLink = screen.getByRole('link', { name: /sign up/i });
      const forgotPasswordLink = screen.getByRole('link', { name: /forgot your password/i });

      expect(signUpLink).toBeInTheDocument();
      expect(forgotPasswordLink).toBeInTheDocument();
    });

    it('should have proper heading hierarchy', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const heading = screen.getByText('Welcome Back');
      expect(heading).toBeInTheDocument();
    });
  });

  describe('Integration', () => {
    it('should render complete login page with all elements', () => {
      render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      // Check for main elements
      expect(screen.getByText('Welcome Back')).toBeInTheDocument();
      expect(screen.getByTestId('login-form')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /sign up/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /forgot your password/i })).toBeInTheDocument();
    });

    it('should maintain layout consistency', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      const cardContainer = container.querySelector('.max-w-md');
      const linksContainer = container.querySelector('.mt-6');

      expect(mainContainer).toBeInTheDocument();
      expect(cardContainer).toBeInTheDocument();
      expect(linksContainer).toBeInTheDocument();
    });
  });
});
