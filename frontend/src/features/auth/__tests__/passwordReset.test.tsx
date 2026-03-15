import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';
import { ResetPasswordForm } from '../components/ResetPasswordForm';

// Mock the API client
jest.mock('../../../shared/services/apiClient', () => ({
  api: {
    post: jest.fn(),
    put: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}));

// Mock the notification context
jest.mock('../../../context/NotificationContext', () => ({
  useNotification: () => ({
    addNotification: jest.fn(),
  }),
}));

let mockSearchParams: URLSearchParams;

// Mock useSearchParams
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useSearchParams: () => {
      return [mockSearchParams, jest.fn()];
    },
  };
});

import { api } from '../../../shared/services/apiClient';

describe('Password Reset Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset search params
    mockSearchParams = new URLSearchParams();
  });

  const renderWithToken = (component: React.ReactElement, token?: string) => {
    if (token) {
      mockSearchParams = new URLSearchParams(`token=${token}`);
    }
    return render(<BrowserRouter>{component}</BrowserRouter>);
  };

  describe('Forgot Password Form', () => {
    it('should render forgot password form', () => {
      render(
        <BrowserRouter>
          <ForgotPasswordForm />
        </BrowserRouter>
      );

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument();
    });

    it('should send forgot password request with email', async () => {
      const user = userEvent.setup();
      const mockResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      render(
        <BrowserRouter>
          <ForgotPasswordForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const submitButton = screen.getByRole('button', { name: /send reset link/i });

      await user.type(emailInput, 'test@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            email: 'test@example.com',
          })
        );
      });
    });

    it('should display success message after sending reset link', async () => {
      const user = userEvent.setup();
      const mockResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      render(
        <BrowserRouter>
          <ForgotPasswordForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const submitButton = screen.getByRole('button', { name: /send reset link/i });

      await user.type(emailInput, 'test@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/reset link sent/i)).toBeInTheDocument();
      });
    });

    it('should display error message on failed request', async () => {
      const user = userEvent.setup();
      (api.post as jest.Mock).mockRejectedValue(new Error('Email not found'));

      render(
        <BrowserRouter>
          <ForgotPasswordForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const submitButton = screen.getByRole('button', { name: /send reset link/i });

      await user.type(emailInput, 'nonexistent@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/email not found/i)).toBeInTheDocument();
      });
    });

    it('should validate email format', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <ForgotPasswordForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const submitButton = screen.getByRole('button', { name: /send reset link/i });

      await user.type(emailInput, 'invalid-email');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/please enter a valid email/i)).toBeInTheDocument();
      });
    });

    it('should disable submit button while loading', async () => {
      const user = userEvent.setup();
      let resolveRequest: any;
      const requestPromise = new Promise((resolve) => {
        resolveRequest = resolve;
      });

      (api.post as jest.Mock).mockReturnValue(requestPromise);

      render(
        <BrowserRouter>
          <ForgotPasswordForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const submitButton = screen.getByRole('button', { name: /send reset link/i });

      await user.type(emailInput, 'test@example.com');
      await user.click(submitButton);

      expect(submitButton).toBeDisabled();

      resolveRequest({ data: { success: true, data: {} } });

      // After success, the component shows success message and button remains disabled
      // This is expected behavior as the component redirects to login
      await waitFor(() => {
        expect(screen.getByText(/reset link sent/i)).toBeInTheDocument();
      });
    });
  });

  describe('Reset Password Form', () => {
    it('should render reset password form', () => {
      renderWithToken(<ResetPasswordForm />, 'reset-token-123');

      expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /reset password/i })).toBeInTheDocument();
    });

    it('should submit reset password request with token and new password', async () => {
      const user = userEvent.setup();
      const mockResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      renderWithToken(<ResetPasswordForm />, 'reset-token-123');

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole('button', { name: /reset password/i });

      await user.type(passwordInput, 'NewPassword123');
      await user.type(confirmInput, 'NewPassword123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            token: 'reset-token-123',
            password: 'NewPassword123',
          })
        );
      });
    });

    it('should validate password complexity', async () => {
      const user = userEvent.setup();

      renderWithToken(<ResetPasswordForm />, 'reset-token-123');

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole('button', { name: /reset password/i });

      await user.type(passwordInput, 'weak');
      await user.type(confirmInput, 'weak');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/must be at least 8 characters/i)).toBeInTheDocument();
      });
    });

    it('should validate password confirmation match', async () => {
      const user = userEvent.setup();

      renderWithToken(<ResetPasswordForm />, 'reset-token-123');

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole('button', { name: /reset password/i });

      await user.type(passwordInput, 'NewPassword123');
      await user.type(confirmInput, 'DifferentPassword123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/passwords does not match/i)).toBeInTheDocument();
      });
    });

    it('should display success message after reset', async () => {
      const user = userEvent.setup();
      const mockResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      renderWithToken(<ResetPasswordForm />, 'reset-token-123');

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole('button', { name: /reset password/i });

      await user.type(passwordInput, 'NewPassword123');
      await user.type(confirmInput, 'NewPassword123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password reset successfully/i)).toBeInTheDocument();
      });
    });

    it('should display error for invalid or expired token', async () => {
      const user = userEvent.setup();
      (api.post as jest.Mock).mockRejectedValue(new Error('Invalid or expired token'));

      renderWithToken(<ResetPasswordForm />, 'invalid-token');

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole('button', { name: /reset password/i });

      await user.type(passwordInput, 'NewPassword123');
      await user.type(confirmInput, 'NewPassword123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid or expired/i)).toBeInTheDocument();
      });
    });

    it('should disable submit button while loading', async () => {
      const user = userEvent.setup();
      let resolveRequest: any;
      const requestPromise = new Promise((resolve) => {
        resolveRequest = resolve;
      });

      (api.post as jest.Mock).mockReturnValue(requestPromise);

      renderWithToken(<ResetPasswordForm />, 'reset-token-123');

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole('button', { name: /reset password/i });

      await user.type(passwordInput, 'NewPassword123');
      await user.type(confirmInput, 'NewPassword123');
      await user.click(submitButton);

      expect(submitButton).toBeDisabled();

      resolveRequest({ data: { success: true, data: {} } });

      // After success, the component shows success message and button remains disabled
      // This is expected behavior as the component redirects to login
      await waitFor(() => {
        expect(screen.getByText(/password reset successfully/i)).toBeInTheDocument();
      });
    });
  });

  describe('Password Reset Flow Integration', () => {
    it('should complete full password reset flow', async () => {
      const user = userEvent.setup();
      const mockResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      // Step 1: Request password reset
      const { unmount: unmountForgot } = render(
        <BrowserRouter>
          <ForgotPasswordForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const submitButton = screen.getByRole('button', { name: /send reset link/i });

      await user.type(emailInput, 'test@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/reset link sent/i)).toBeInTheDocument();
      });

      unmountForgot();

      // Step 2: Reset password with token
      renderWithToken(<ResetPasswordForm />, 'reset-token-from-email');

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      const resetButton = screen.getByRole('button', { name: /reset password/i });

      await user.type(passwordInput, 'NewPassword123');
      await user.type(confirmInput, 'NewPassword123');
      await user.click(resetButton);

      await waitFor(() => {
        expect(screen.getByText(/password reset successfully/i)).toBeInTheDocument();
      });
    });
  });
});
