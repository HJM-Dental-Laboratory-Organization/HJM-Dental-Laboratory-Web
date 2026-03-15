import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { LoginForm } from '../components/LoginForm';
import { RegisterForm } from '../components/RegisterForm';
import * as AuthContext from '../../../context/AuthContext';

// Mock the AuthContext
jest.mock('../../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
}));

const mockNavigate = jest.fn();
const mockLogin = jest.fn();
const mockRegister = jest.fn();

describe('Authentication Form Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(AuthContext.useAuth).mockReturnValue({
      login: mockLogin,
      register: mockRegister,
      isLoading: false,
      isAuthenticated: false,
      user: null,
      token: null,
      logout: jest.fn(),
      updateUser: jest.fn(),
    } as any);

    jest.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);
  });

  describe('Login Form Validation', () => {
    describe('Email Validation', () => {
      it('should reject empty email', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <LoginForm />
          </BrowserRouter>
        );

        const submitButton = screen.getByRole('button', { name: /sign in/i });
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/email is required/i)).toBeInTheDocument();
        });
      });

      it('should reject invalid email format', async () => {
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

      it('should accept valid email formats', async () => {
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

        await user.type(emailInput, 'test.user+tag@example.co.uk');
        await user.type(passwordInput, 'Password123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(mockLogin).toHaveBeenCalledWith('test.user+tag@example.co.uk', 'Password123');
        });
      });

      it('should reject email with spaces', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <LoginForm />
          </BrowserRouter>
        );

        const emailInput = screen.getByLabelText(/email address/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        await user.type(emailInput, 'test @example.com');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
        });
      });

      it('should reject email without domain', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <LoginForm />
          </BrowserRouter>
        );

        const emailInput = screen.getByLabelText(/email address/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        await user.type(emailInput, 'testuser@');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
        });
      });
    });

    describe('Password Validation', () => {
      it('should reject empty password', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <LoginForm />
          </BrowserRouter>
        );

        const submitButton = screen.getByRole('button', { name: /sign in/i });
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/password is required/i)).toBeInTheDocument();
        });
      });

      it('should reject password shorter than 8 characters', async () => {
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

      it('should accept password with 8 or more characters', async () => {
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
          expect(mockLogin).toHaveBeenCalled();
        });
      });

      it('should accept password with special characters', async () => {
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
        await user.type(passwordInput, 'P@ssw0rd!#$%');
        await user.click(submitButton);

        await waitFor(() => {
          expect(mockLogin).toHaveBeenCalled();
        });
      });
    });

    describe('Form-Level Validation', () => {
      it('should not submit form with invalid data', async () => {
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

      it('should clear errors when user corrects input', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <LoginForm />
          </BrowserRouter>
        );

        const emailInput = screen.getByLabelText(/email address/i);
        const submitButton = screen.getByRole('button', { name: /sign in/i });

        // Type invalid email
        await user.type(emailInput, 'invalid-email');
        await user.click(submitButton);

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
  });

  describe('Register Form Validation', () => {
    describe('Invitation Code Validation', () => {
      it('should reject empty invitation code', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const submitButton = screen.getByRole('button', { name: /create account/i });
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/invitation code is required/i)).toBeInTheDocument();
        });
      });

      it('should reject invitation code shorter than 6 characters', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const invitationCodeInput = screen.getByLabelText(/invitation code/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(invitationCodeInput, 'abc');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/invitation code must be at least 6 characters/i)).toBeInTheDocument();
        });
      });

      it('should accept valid invitation code', async () => {
        const user = userEvent.setup();
        mockRegister.mockResolvedValue(undefined);

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const invitationCodeInput = screen.getByLabelText(/invitation code/i);
        const emailInput = screen.getByLabelText(/email address/i);
        const fullNameInput = screen.getByLabelText(/full name/i);
        const usernameInput = screen.getByLabelText(/username/i);
        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const confirmPasswordInput = screen.getByPlaceholderText(/confirm your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(invitationCodeInput, 'INVITE123456');
        await user.type(emailInput, 'newuser@example.com');
        await user.type(fullNameInput, 'New User');
        await user.type(usernameInput, 'newuser');
        await user.type(passwordInput, 'Password123');
        await user.type(confirmPasswordInput, 'Password123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(mockRegister).toHaveBeenCalled();
        });
      });
    });

    describe('Email Validation', () => {
      it('should reject empty email', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const submitButton = screen.getByRole('button', { name: /create account/i });
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/email is required/i)).toBeInTheDocument();
        });
      });

      it('should reject invalid email format', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const emailInput = screen.getByLabelText(/email address/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(emailInput, 'invalid-email');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
        });
      });
    });

    describe('Password Validation', () => {
      it('should reject password without uppercase letter', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(passwordInput, 'password123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/password must contain at least one uppercase letter/i)).toBeInTheDocument();
        });
      });

      it('should reject password without lowercase letter', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(passwordInput, 'PASSWORD123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/password must contain at least one lowercase letter/i)).toBeInTheDocument();
        });
      });

      it('should reject password without number', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(passwordInput, 'PasswordABC');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/password must contain at least one number/i)).toBeInTheDocument();
        });
      });

      it('should reject password shorter than 8 characters', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(passwordInput, 'Pass1');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
        });
      });

      it('should accept valid password', async () => {
        const user = userEvent.setup();
        mockRegister.mockResolvedValue(undefined);

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const invitationCodeInput = screen.getByLabelText(/invitation code/i);
        const emailInput = screen.getByLabelText(/email address/i);
        const fullNameInput = screen.getByLabelText(/full name/i);
        const usernameInput = screen.getByLabelText(/username/i);
        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const confirmPasswordInput = screen.getByPlaceholderText(/confirm your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(invitationCodeInput, 'INVITE123456');
        await user.type(emailInput, 'newuser@example.com');
        await user.type(fullNameInput, 'New User');
        await user.type(usernameInput, 'newuser');
        await user.type(passwordInput, 'ValidPass123');
        await user.type(confirmPasswordInput, 'ValidPass123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(mockRegister).toHaveBeenCalled();
        });
      });
    });

    describe('Password Confirmation Validation', () => {
      it('should reject mismatched passwords', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const confirmPasswordInput = screen.getByPlaceholderText(/confirm your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(passwordInput, 'Password123');
        await user.type(confirmPasswordInput, 'DifferentPass123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/passwords does not match/i)).toBeInTheDocument();
        });
      });

      it('should accept matching passwords', async () => {
        const user = userEvent.setup();
        mockRegister.mockResolvedValue(undefined);

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const invitationCodeInput = screen.getByLabelText(/invitation code/i);
        const emailInput = screen.getByLabelText(/email address/i);
        const fullNameInput = screen.getByLabelText(/full name/i);
        const usernameInput = screen.getByLabelText(/username/i);
        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const confirmPasswordInput = screen.getByPlaceholderText(/confirm your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(invitationCodeInput, 'INVITE123456');
        await user.type(emailInput, 'newuser@example.com');
        await user.type(fullNameInput, 'New User');
        await user.type(usernameInput, 'newuser');
        await user.type(passwordInput, 'Password123');
        await user.type(confirmPasswordInput, 'Password123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(mockRegister).toHaveBeenCalled();
        });
      });
    });

    describe('Username Validation', () => {
      it('should reject empty username', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const submitButton = screen.getByRole('button', { name: /create account/i });
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/username is required/i)).toBeInTheDocument();
        });
      });
    });

    describe('Full Name Validation', () => {
      it('should reject empty full name', async () => {
        const user = userEvent.setup();

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const submitButton = screen.getByRole('button', { name: /create account/i });
        await user.click(submitButton);

        await waitFor(() => {
          expect(screen.getByText(/full name is required/i)).toBeInTheDocument();
        });
      });

      it('should accept full name with spaces', async () => {
        const user = userEvent.setup();
        mockRegister.mockResolvedValue(undefined);

        render(
          <BrowserRouter>
            <RegisterForm />
          </BrowserRouter>
        );

        const invitationCodeInput = screen.getByLabelText(/invitation code/i);
        const emailInput = screen.getByLabelText(/email address/i);
        const fullNameInput = screen.getByLabelText(/full name/i);
        const usernameInput = screen.getByLabelText(/username/i);
        const passwordInput = screen.getByPlaceholderText(/enter your password/i);
        const confirmPasswordInput = screen.getByPlaceholderText(/confirm your password/i);
        const submitButton = screen.getByRole('button', { name: /create account/i });

        await user.type(invitationCodeInput, 'INVITE123456');
        await user.type(emailInput, 'newuser@example.com');
        await user.type(fullNameInput, 'John Michael Doe');
        await user.type(usernameInput, 'newuser');
        await user.type(passwordInput, 'Password123');
        await user.type(confirmPasswordInput, 'Password123');
        await user.click(submitButton);

        await waitFor(() => {
          expect(mockRegister).toHaveBeenCalled();
        });
      });
    });
  });

  describe('Real-Time Validation', () => {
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
  });
});
