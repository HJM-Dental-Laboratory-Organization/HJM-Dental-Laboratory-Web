import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { RegisterForm } from '../RegisterForm';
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
const mockRegister = jest.fn();

describe('RegisterForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(AuthContext.useAuth).mockReturnValue({
      register: mockRegister,
      isLoading: false,
      isAuthenticated: false,
      user: null,
      token: null,
      login: jest.fn(),
      logout: jest.fn(),
      updateUser: jest.fn(),
    } as any);

    jest.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);
  });

  describe('Rendering', () => {
    it('should render all required form fields', () => {
      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      expect(screen.getByLabelText(/invitation code/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/confirm your password/i)).toBeInTheDocument();
    });

    it('should render submit button', () => {
      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });

    it('should render form with correct structure', () => {
      const { container } = render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const form = container.querySelector('form');
      expect(form).toBeInTheDocument();
    });

    it('should have correct input types', () => {
      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      const passwordInput = screen.getByPlaceholderText(/enter your password/i) as HTMLInputElement;
      const confirmPasswordInput = screen.getByPlaceholderText(/confirm your password/i) as HTMLInputElement;

      expect(emailInput).toHaveAttribute('type', 'email');
      expect(passwordInput).toHaveAttribute('type', 'password');
      expect(confirmPasswordInput).toHaveAttribute('type', 'password');
    });

    it('should display password complexity helper text', () => {
      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      expect(screen.getByText(/must be at least 8 characters with uppercase, lowercase, and number/i)).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('should show invitation code error when invalid', async () => {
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

    it('should show email error when invalid', async () => {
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

    it('should show password error when too short', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const passwordInput = screen.getByPlaceholderText(/enter your password/i);
      const submitButton = screen.getByRole('button', { name: /create account/i });

      await user.type(passwordInput, 'short');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
      });
    });

    it('should show password error when missing uppercase', async () => {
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

    it('should show password error when missing lowercase', async () => {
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

    it('should show password error when missing number', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const passwordInput = screen.getByPlaceholderText(/enter your password/i);
      const submitButton = screen.getByRole('button', { name: /create account/i });

      await user.type(passwordInput, 'Password');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must contain at least one number/i)).toBeInTheDocument();
      });
    });

    it('should show error when passwords do not match', async () => {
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
      await user.type(confirmPasswordInput, 'Password456');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/passwords does not match/i)).toBeInTheDocument();
      });
    });

    it('should show error when required fields are empty', async () => {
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
        expect(screen.getByText(/email is required/i)).toBeInTheDocument();
        expect(screen.getByText(/full name is required/i)).toBeInTheDocument();
        expect(screen.getByText(/username is required/i)).toBeInTheDocument();
        expect(screen.getByText(/password is required/i)).toBeInTheDocument();
      });
    });

    it('should not show errors for valid form data', async () => {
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

      await user.type(invitationCodeInput, 'INVITE123');
      await user.type(emailInput, 'test@example.com');
      await user.type(fullNameInput, 'John Doe');
      await user.type(usernameInput, 'johndoe');
      await user.type(passwordInput, 'Password123');
      await user.type(confirmPasswordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockRegister).toHaveBeenCalledWith({
          invitationCode: 'INVITE123',
          email: 'test@example.com',
          fullName: 'John Doe',
          username: 'johndoe',
          password: 'Password123',
        });
      });
    });
  });

  describe('Form Submission', () => {
    it('should call register with correct data on valid submission', async () => {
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

      await user.type(invitationCodeInput, 'INVITE123');
      await user.type(emailInput, 'test@example.com');
      await user.type(fullNameInput, 'John Doe');
      await user.type(usernameInput, 'johndoe');
      await user.type(passwordInput, 'Password123');
      await user.type(confirmPasswordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockRegister).toHaveBeenCalledWith({
          invitationCode: 'INVITE123',
          email: 'test@example.com',
          fullName: 'John Doe',
          username: 'johndoe',
          password: 'Password123',
        });
      });
    });

    it('should not call register if form validation fails', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const submitButton = screen.getByRole('button', { name: /create account/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockRegister).not.toHaveBeenCalled();
      });
    });

    it('should redirect to dashboard on successful registration', async () => {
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

      await user.type(invitationCodeInput, 'INVITE123');
      await user.type(emailInput, 'test@example.com');
      await user.type(fullNameInput, 'John Doe');
      await user.type(usernameInput, 'johndoe');
      await user.type(passwordInput, 'Password123');
      await user.type(confirmPasswordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });

    it('should display error message on registration failure', async () => {
      const user = userEvent.setup();
      const errorMessage = 'Email already exists';
      mockRegister.mockRejectedValue({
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

      await user.type(invitationCodeInput, 'INVITE123');
      await user.type(emailInput, 'test@example.com');
      await user.type(fullNameInput, 'John Doe');
      await user.type(usernameInput, 'johndoe');
      await user.type(passwordInput, 'Password123');
      await user.type(confirmPasswordInput, 'Password123');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });
  });

  describe('Loading State', () => {
    it('should disable inputs and button when loading', () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        register: mockRegister,
        isLoading: true,
        isAuthenticated: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const invitationCodeInput = screen.getByLabelText(/invitation code/i) as HTMLInputElement;
      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      const submitButton = screen.getByRole('button', { name: /creating account/i });

      expect(invitationCodeInput).toBeDisabled();
      expect(emailInput).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });

    it('should show loading text on button during submission', () => {
      jest.mocked(AuthContext.useAuth).mockReturnValue({
        register: mockRegister,
        isLoading: true,
        isAuthenticated: false,
        user: null,
        token: null,
        login: jest.fn(),
        logout: jest.fn(),
        updateUser: jest.fn(),
      } as any);

      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const submitButton = screen.getByRole('button', { name: /creating account/i });
      expect(submitButton).toHaveTextContent('Creating account...');
    });
  });

  describe('Field Blur Validation', () => {
    it('should validate invitation code on blur', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const invitationCodeInput = screen.getByLabelText(/invitation code/i);
      await user.type(invitationCodeInput, 'abc');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/invitation code must be at least 6 characters/i)).toBeInTheDocument();
      });
    });

    it('should validate email on blur', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const emailInput = screen.getByLabelText(/email address/i);
      await user.type(emailInput, 'invalid-email');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
      });
    });

    it('should clear error when user corrects input', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <RegisterForm />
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
    it('should have proper labels for all form fields', () => {
      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      expect(screen.getByLabelText(/invitation code/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/confirm your password/i)).toBeInTheDocument();
    });

    it('should have required indicators on fields', () => {
      const { container } = render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const requiredIndicators = container.querySelectorAll('.text-red-500');
      expect(requiredIndicators.length).toBeGreaterThan(0);
    });

    it('should have accessible submit button', () => {
      render(
        <BrowserRouter>
          <RegisterForm />
        </BrowserRouter>
      );

      const submitButton = screen.getByRole('button', { name: /create account/i });
      expect(submitButton).toBeInTheDocument();
    });
  });
});
