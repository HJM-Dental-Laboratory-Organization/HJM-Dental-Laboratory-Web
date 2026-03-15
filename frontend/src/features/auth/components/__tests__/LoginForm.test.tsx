import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { LoginForm } from '../LoginForm';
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

const mockNavigate = jest.fn();
const mockLogin = jest.fn();

describe('LoginForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(AuthContext.useAuth).mockReturnValue({
      login: mockLogin,
      isLoading: false,
      isAuthenticated: false,
      user: null,
      token: null,
      logout: jest.fn(),
      register: jest.fn(),
      updateUser: jest.fn(),
    } as any);

    jest.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);
  });

  describe('Rendering', () => {
    it('should render email and password input fields', () => {
      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it('should render submit button', () => {
      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('should render form with correct structure', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const form = container.querySelector('form');
      expect(form).toBeInTheDocument();
    });

    it('should have email field with type email', () => {
      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      expect(emailInput).toHaveAttribute('type', 'email');
    });

    it('should have password field with type password', () => {
      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
      expect(passwordInput).toHaveAttribute('type', 'password');
    });
  });

  describe('Form Validation', () => {
    it('should show email error when email is invalid', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(emailInput, 'invalid-email');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
      });
    });

    it('should show password error when password is too short', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(passwordInput, 'short');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
      });
    });

    it('should not show errors for valid credentials', async () => {
      const user = userEvent.setup();
      mockLogin.mockResolvedValue(undefined);

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'Password123');
      });
    });
  });

  describe('Form Submission', () => {
    it('should call login with email and password on valid submission', async () => {
      const user = userEvent.setup();
      mockLogin.mockResolvedValue(undefined);

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'Password123');
      });
    });

    it('should not call login if form validation fails', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockLogin).not.toHaveBeenCalled();
      });
    });

    it('should redirect to dashboard on successful login', async () => {
      const user = userEvent.setup();
      mockLogin.mockResolvedValue(undefined);

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });

    it('should display error message on login failure', async () => {
      const user = userEvent.setup();
      const errorMessage = 'Invalid credentials';
      mockLogin.mockRejectedValue({
        response: {
          data: {
            error: {
              message: errorMessage,
            },
          },
        },
      });

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });
  });

  describe('Loading State', () => {
    it('should disable inputs and button when loading', () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        login: mockLogin,
        isLoading: true,
        isAuthenticated: false,
        user: null,
        token: null,
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
      const submitButton = screen.getByRole('button', { name: /signing in/i });

      expect(emailInput).toBeDisabled();
      expect(passwordInput).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });

    it('should show loading text on button during submission', () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        login: mockLogin,
        isLoading: true,
        isAuthenticated: false,
        user: null,
        token: null,
        logout: jest.fn(),
        register: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const submitButton = screen.getByRole('button', { name: /signing in/i });
      expect(submitButton).toHaveTextContent('Signing in...');
    });
  });

  describe('Field Blur Validation', () => {
    it('should validate email on blur', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      await user.type(emailInput, 'invalid-email');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
      });
    });

    it('should validate password on blur', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const passwordInput = screen.getByLabelText(/password/i);
      await user.type(passwordInput, 'short');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
      });
    });

    it('should clear error when user corrects input', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);

      // Type invalid email
      await user.type(emailInput, 'invalid-email');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
      });

      // Clear and type valid email
      await user.clear(emailInput);
      await user.type(emailInput, 'test@example.com');

      await waitFor(() => {
        expect(screen.queryByText(/please enter a valid email address/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for form fields', () => {
      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it('should have required indicators on fields', () => {
      const { container } = render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const requiredIndicators = container.querySelectorAll('.text-red-500');
      expect(requiredIndicators.length).toBeGreaterThan(0);
    });

    it('should have accessible submit button', () => {
      render(
        <BrowserRouter>
          <LoginForm />
        </BrowserRouter>
      );

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      expect(submitButton).toBeInTheDocument();
    });
  });
});
