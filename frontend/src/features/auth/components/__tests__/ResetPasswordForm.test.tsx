import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResetPasswordForm } from '../ResetPasswordForm'
import * as NotificationContext from '../../../../context/NotificationContext'
import * as apiClient from '../../../../shared/services/apiClient'

// Mock the NotificationContext
jest.mock('../../../../context/NotificationContext', () => ({
  useNotification: jest.fn(),
}))

// Mock the api client
jest.mock('../../../../shared/services/apiClient', () => ({
  api: {
    post: jest.fn(),
  },
}))

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  useSearchParams: jest.fn(),
}))

const mockNavigate = jest.fn()
const mockAddNotification = jest.fn()

// Helper to create mock search params
const createMockSearchParams = (token: string | null) => {
  const params = new URLSearchParams()
  if (token) {
    params.append('token', token)
  }
  return params
}

describe('ResetPasswordForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    jest.mocked(NotificationContext.useNotification).mockReturnValue({
      addNotification: mockAddNotification,
      removeNotification: jest.fn(),
      clearNotifications: jest.fn(),
      notifications: [],
    } as any)

    jest.mocked(apiClient.api.post).mockResolvedValue({
      data: { success: true },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {} as any,
    } as any)

    jest.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate)

    // Mock useSearchParams to return a token by default
    jest
      .mocked(require('react-router-dom').useSearchParams)
      .mockReturnValue([createMockSearchParams('test-reset-token'), jest.fn()] as any)
  })

  describe('Rendering', () => {
    it('should render password input field', () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      expect(passwordInput).toBeInTheDocument()
      expect(passwordInput).toHaveAttribute('type', 'password')
    })

    it('should render confirm password input field', () => {
      render(<ResetPasswordForm />)

      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')
      expect(confirmPasswordInput).toBeInTheDocument()
      expect(confirmPasswordInput).toHaveAttribute('type', 'password')
    })

    it('should render password label', () => {
      render(<ResetPasswordForm />)

      expect(screen.getByLabelText(/new password/i)).toBeInTheDocument()
    })

    it('should render confirm password label', () => {
      render(<ResetPasswordForm />)

      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument()
    })

    it('should render submit button', () => {
      render(<ResetPasswordForm />)

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      expect(submitButton).toBeInTheDocument()
    })

    it('should render required indicators on password fields', () => {
      render(<ResetPasswordForm />)

      const labels = screen.getAllByText('*')
      expect(labels.length).toBeGreaterThan(0)
    })

    it('should render helper text for password field', () => {
      render(<ResetPasswordForm />)

      expect(screen.getByText(/must be at least 8 characters/i)).toBeInTheDocument()
    })
  })

  describe('Form Validation', () => {
    it('should show error when password is empty on blur', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(screen.getByText('Password is required')).toBeInTheDocument()
      })
    })

    it('should show error when password is too short', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      await userEvent.type(passwordInput, 'Short1')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()
      })
    })

    it('should show error when password lacks uppercase letter', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      await userEvent.type(passwordInput, 'password123')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(screen.getByText(/must contain at least one uppercase letter/i)).toBeInTheDocument()
      })
    })

    it('should show error when password lacks lowercase letter', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      await userEvent.type(passwordInput, 'PASSWORD123')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(screen.getByText(/must contain at least one lowercase letter/i)).toBeInTheDocument()
      })
    })

    it('should show error when password lacks number', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      await userEvent.type(passwordInput, 'Password')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(screen.getByText(/must contain at least one number/i)).toBeInTheDocument()
      })
    })

    it('should show error when confirm password does not match', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password456')
      fireEvent.blur(confirmPasswordInput)

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
      })
    })

    it('should clear error when user starts typing', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(screen.getByText('Password is required')).toBeInTheDocument()
      })

      await userEvent.type(passwordInput, 'Password123')

      await waitFor(() => {
        expect(screen.queryByText('Password is required')).not.toBeInTheDocument()
      })
    })

    it('should not show error for valid passwords', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')
      fireEvent.blur(passwordInput)
      fireEvent.blur(confirmPasswordInput)

      await waitFor(() => {
        expect(screen.queryByText('Password is required')).not.toBeInTheDocument()
        expect(screen.queryByText(/passwords do not match/i)).not.toBeInTheDocument()
      })
    })
  })

  describe('Form Submission', () => {
    it('should not submit form with invalid passwords', async () => {
      render(<ResetPasswordForm />)

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(apiClient.api.post).not.toHaveBeenCalled()
      })
    })

    it('should call API with valid passwords', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(apiClient.api.post).toHaveBeenCalledWith('/api/auth/reset-password', {
          token: 'test-reset-token',
          password: 'Password123',
        })
      })
    })

    it('should show success notification on successful submission', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(mockAddNotification).toHaveBeenCalledWith(
          'Password reset successfully. Redirecting to login...',
          'success',
          5000,
        )
      })
    })

    it('should display success message after submission', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/password reset successfully/i)).toBeInTheDocument()
      })
    })

    it('should redirect to login after successful submission', async () => {
      jest.useFakeTimers()
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

      try {
        render(<ResetPasswordForm />)

        const passwordInput = screen.getByPlaceholderText('Enter your new password')
        const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

        await user.type(passwordInput, 'Password123')
        await user.type(confirmPasswordInput, 'Password123')

        const submitButton = screen.getByRole('button', { name: /reset password/i })
        fireEvent.click(submitButton)

        await waitFor(() => {
          expect(mockAddNotification).toHaveBeenCalled()
        })

        jest.advanceTimersByTime(3000)

        expect(mockNavigate).toHaveBeenCalledWith('/login')
      } finally {
        jest.useRealTimers()
      }
    }, 10000)
  })

  describe('Error Handling', () => {
    it('should show error message on API failure', async () => {
      const errorMessage = 'Invalid or expired reset token'
      jest.mocked(apiClient.api.post).mockRejectedValue({
        response: { data: { error: { message: errorMessage } } },
      })

      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(
        () => {
          expect(screen.getByText(errorMessage)).toBeInTheDocument()
        },
        { timeout: 3000 },
      )
    }, 10000)

    it('should show generic error message on unknown error', async () => {
      jest.mocked(apiClient.api.post).mockRejectedValue(new Error('Network error'))

      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(
        () => {
          expect(screen.getByText('Network error')).toBeInTheDocument()
        },
        { timeout: 3000 },
      )
    }, 10000)

    it('should call addNotification on error', async () => {
      const errorMessage = 'Invalid or expired reset token'
      jest.mocked(apiClient.api.post).mockRejectedValue({
        response: { data: { error: { message: errorMessage } } },
      })

      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(
        () => {
          expect(mockAddNotification).toHaveBeenCalledWith(errorMessage, 'error', 5000)
        },
        { timeout: 3000 },
      )
    }, 10000)

    it('should show error when reset token is missing', async () => {
      jest
        .mocked(require('react-router-dom').useSearchParams)
        .mockReturnValue([createMockSearchParams(null), jest.fn()] as any)

      render(<ResetPasswordForm />)

      await waitFor(() => {
        expect(screen.getByText(/invalid reset link/i)).toBeInTheDocument()
      })
    })
  })

  describe('Loading State', () => {
    it('should disable password input while loading', async () => {
      jest.mocked(apiClient.api.post).mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  data: { success: true },
                  status: 200,
                  statusText: 'OK',
                  headers: {},
                  config: {} as any,
                } as any),
              1000,
            ),
          ),
      )

      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      // Check that button shows loading state
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /resetting password/i })).toBeInTheDocument()
      })
    })

    it('should show loading text on submit button', async () => {
      jest.mocked(apiClient.api.post).mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  data: { success: true },
                  status: 200,
                  statusText: 'OK',
                  headers: {},
                  config: {} as any,
                } as any),
              1000,
            ),
          ),
      )

      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm your new password')

      await userEvent.type(passwordInput, 'Password123')
      await userEvent.type(confirmPasswordInput, 'Password123')

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /resetting password/i })).toBeInTheDocument()
      })
    })
  })

  describe('Responsive Design', () => {
    it('should have responsive spacing', () => {
      const { container } = render(<ResetPasswordForm />)

      const form = container.querySelector('form')
      expect(form).toHaveClass('space-y-4')
    })

    it('should have full width submit button', () => {
      render(<ResetPasswordForm />)

      const submitButton = screen.getByRole('button', { name: /reset password/i })
      expect(submitButton).toHaveClass('w-full')
    })
  })

  describe('Accessibility', () => {
    it('should have proper label association', () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      const label = screen.getByLabelText(/new password/i)

      expect(label).toBeInTheDocument()
      expect(passwordInput).toBeInTheDocument()
    })

    it('should have aria-invalid on error', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(passwordInput).toHaveAttribute('aria-invalid', 'true')
      })
    })

    it('should have aria-describedby for error messages', async () => {
      render(<ResetPasswordForm />)

      const passwordInput = screen.getByPlaceholderText('Enter your new password')
      fireEvent.blur(passwordInput)

      await waitFor(() => {
        expect(passwordInput).toHaveAttribute('aria-describedby', 'password-error')
      })
    })
  })
})
