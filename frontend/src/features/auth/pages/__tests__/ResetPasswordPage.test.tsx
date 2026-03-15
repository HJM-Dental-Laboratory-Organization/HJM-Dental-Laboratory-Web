import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ResetPasswordPage } from '../ResetPasswordPage';
import * as AuthContext from '../../../../context/AuthContext';

// Mock the AuthContext
jest.mock('../../../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

// Mock the ResetPasswordForm component
jest.mock('../../components/ResetPasswordForm', () => ({
  ResetPasswordForm: () => <div data-testid="reset-password-form">Reset Password Form</div>,
}));

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  useSearchParams: jest.fn(),
}));

const mockNavigate = jest.fn();

// Helper to create mock search params
const createMockSearchParams = (token: string | null) => {
  const params = new URLSearchParams();
  if (token) {
    params.append('token', token);
  }
  return params;
};

describe('ResetPasswordPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    jest.mocked(AuthContext.useAuth).mockReturnValue({
      login: jest.fn(),
      isLoading: false,
      isAuthenticated: false,
      user: null,
      token: null,
      logout: jest.fn(),
      register: jest.fn(),
      updateUser: jest.fn(),
    } as any);

    jest.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);

    // Mock useSearchParams to return a token by default
    jest.mocked(require('react-router-dom').useSearchParams).mockReturnValue([
      createMockSearchParams('test-reset-token'),
      jest.fn(),
    ] as any);
  });

  describe('Rendering', () => {
    it('should render page title', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Reset Password')).toBeInTheDocument();
    });

    it('should render page description', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/enter your new password to reset your account/i)).toBeInTheDocument();
    });

    it('should render ResetPasswordForm component', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByTestId('reset-password-form')).toBeInTheDocument();
    });

    it('should render link to login page', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toBeInTheDocument();
      expect(loginLink).toHaveAttribute('href', '/login');
    });

    it('should render card layout', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const card = container.querySelector('[class*="rounded"]');
      expect(card).toBeInTheDocument();
    });

    it('should have centered layout', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const mainDiv = container.querySelector('.min-h-screen');
      expect(mainDiv).toHaveClass('flex', 'items-center', 'justify-center');
    });

    it('should have responsive padding', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const mainDiv = container.querySelector('.min-h-screen');
      expect(mainDiv).toHaveClass('px-4', 'sm:px-6', 'lg:px-8');
    });
  });

  describe('Authentication Redirect', () => {
    it('should redirect to dashboard if user is authenticated', () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        login: jest.fn(),
        isLoading: false,
        isAuthenticated: true,
        user: { id: '1', email: 'test@example.com' },
        token: 'test-token',
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    it('should not redirect if user is not authenticated', () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        login: jest.fn(),
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      expect(mockNavigate).not.toHaveBeenCalledWith('/dashboard');
    });

    it('should not redirect while loading', () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        login: jest.fn(),
        isLoading: true,
        isAuthenticated: true,
        user: { id: '1', email: 'test@example.com' },
        token: 'test-token',
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      expect(mockNavigate).not.toHaveBeenCalledWith('/dashboard');
    });

    it('should redirect after loading completes', async () => {
      const { rerender } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      jest.mocked(AuthContext.useAuth).mockReturnValue({
        login: jest.fn(),
        isLoading: false,
        isAuthenticated: true,
        user: { id: '1', email: 'test@example.com' },
        token: 'test-token',
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      rerender(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });
  });

  describe('Responsive Design', () => {
    it('should have responsive max-width', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const contentDiv = container.querySelector('.max-w-md');
      expect(contentDiv).toBeInTheDocument();
    });

    it('should have responsive background', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const mainDiv = container.querySelector('.bg-gray-50');
      expect(mainDiv).toBeInTheDocument();
    });

    it('should have responsive vertical padding', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const mainDiv = container.querySelector('.py-12');
      expect(mainDiv).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const title = screen.getByText('Reset Password');
      expect(title).toBeInTheDocument();
    });

    it('should have accessible links', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const loginLink = screen.getByRole('link', { name: /sign in/i });
      expect(loginLink).toBeInTheDocument();
    });

    it('should have proper semantic structure with Card component', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      // Card component should be rendered with proper structure
      expect(screen.getByText('Reset Password')).toBeInTheDocument();
      expect(screen.getByTestId('reset-password-form')).toBeInTheDocument();
    });
  });

  describe('Layout Structure', () => {
    it('should have full height container', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const mainDiv = container.querySelector('.min-h-screen');
      expect(mainDiv).toBeInTheDocument();
    });

    it('should have card with proper spacing', () => {
      const { container } = render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const card = container.querySelector('[class*="rounded"]');
      expect(card).toBeInTheDocument();
    });

    it('should have link section below card', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      const linkText = screen.getByText(/remember your password/i);
      expect(linkText).toBeInTheDocument();
    });

    it('should have ResetPasswordForm component rendered', () => {
      render(
        <BrowserRouter>
          <ResetPasswordPage />
        </BrowserRouter>
      );

      expect(screen.getByTestId('reset-password-form')).toBeInTheDocument();
    });
  });
});
