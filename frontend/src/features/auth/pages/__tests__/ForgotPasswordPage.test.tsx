import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ForgotPasswordPage } from '../ForgotPasswordPage';
import * as AuthContext from '../../../../context/AuthContext';

// Mock the AuthContext
jest.mock('../../../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

// Mock the ForgotPasswordForm component
jest.mock('../../components/ForgotPasswordForm', () => ({
  ForgotPasswordForm: () => <div data-testid="forgot-password-form">Forgot Password Form</div>,
}));

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

const mockNavigate = jest.fn();

describe('ForgotPasswordPage Component', () => {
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
    it('should render page title', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Reset Password')).toBeInTheDocument();
    });

    it('should render page description', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(
        screen.getByText(/enter your email address and we'll send you a link/i)
      ).toBeInTheDocument();
    });

    it('should render ForgotPasswordForm component', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByTestId('forgot-password-form')).toBeInTheDocument();
    });

    it('should render link back to login', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toBeInTheDocument();
      expect(loginLink).toHaveAttribute('href', '/login');
    });

    it('should have responsive layout', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toBeInTheDocument();
      expect(mainContainer).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('should have centered card with max width', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const cardContainer = container.querySelector('.max-w-md');
      expect(cardContainer).toBeInTheDocument();
    });

    it('should have light gray background', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('bg-gray-50');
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
          <ForgotPasswordPage />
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
          <ForgotPasswordPage />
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
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should redirect when authentication completes', async () => {
      const { rerender } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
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
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });
  });

  describe('Page Content', () => {
    it('should display reset password title', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Reset Password')).toBeInTheDocument();
    });

    it('should display helpful description', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(
        screen.getByText(/enter your email address and we'll send you a link/i)
      ).toBeInTheDocument();
    });

    it('should display sign in prompt', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/remember your password/i)).toBeInTheDocument();
    });
  });

  describe('Links Navigation', () => {
    it('should have correct href for login link', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toHaveAttribute('href', '/login');
    });

    it('should have hover styles on login link', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const link = container.querySelector('a[href="/login"]');
      expect(link).toHaveClass('hover:text-dental-800');
    });
  });

  describe('Styling and Layout', () => {
    it('should have full height container', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('min-h-screen');
    });

    it('should have centered flex layout', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('should have responsive padding', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const mainContainer = container.querySelector('.min-h-screen');
      expect(mainContainer).toHaveClass('px-4', 'sm:px-6', 'lg:px-8');
    });

    it('should have max width constraint on card', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const cardContainer = container.querySelector('.max-w-md');
      expect(cardContainer).toHaveClass('max-w-md');
    });

    it('should have spacing between card and links', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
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
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const card = container.querySelector('[class*="rounded-lg"]');
      expect(card).toBeInTheDocument();
    });

    it('should have accessible login link', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toBeInTheDocument();
    });

    it('should have proper heading hierarchy', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      const heading = screen.getByText('Reset Password');
      expect(heading).toBeInTheDocument();
    });
  });

  describe('Integration', () => {
    it('should render complete forgot password page with all elements', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Reset Password')).toBeInTheDocument();
      expect(screen.getByTestId('forgot-password-form')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    });

    it('should maintain layout consistency', () => {
      const { container } = render(
        <BrowserRouter>
          <ForgotPasswordPage />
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
