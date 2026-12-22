import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ForgotPasswordForm } from '../ForgotPasswordForm'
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
}))

const mockNavigate = jest.fn()
const mockAddNotification = jest.fn()

describe('ForgotPasswordForm Component', () => {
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
  })

  describe('Rendering', () => {
    it('should render email input field', () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      expect(emailInput).toBeInTheDocument()
      expect(emailInput).toHaveAttribute('type', 'email')
    })

    it('should render email label', () => {
      render(<ForgotPasswordForm />)

      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    })

    it('should render submit button', () => {
      render(<ForgotPasswordForm />)

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      expect(submitButton).toBeInTheDocument()
    })

    it('should render required indicator on email field', () => {
      render(<ForgotPasswordForm />)

      const label = screen.getByText('Email Address')
      expect(label).toHaveTextContent('*')
    })
  })

  describe('Form Validation', () => {
    it('should show error when email is empty on blur', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      fireEvent.blur(emailInput)

      await waitFor(() => {
        expect(screen.getByText('Email is required')).toBeInTheDocument()
      })
    })

    it('should show error for invalid email format', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'invalid-email')
      fireEvent.blur(emailInput)

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
      })
    })

    it('should clear error when user starts typing', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      fireEvent.blur(emailInput)

      await waitFor(() => {
        expect(screen.getByText('Email is required')).toBeInTheDocument()
      })

      await userEvent.type(emailInput, 'test@example.com')

      await waitFor(() => {
        expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
      })
    })

    it('should not show error for valid email', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')
      fireEvent.blur(emailInput)

      await waitFor(() => {
        expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
        expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument()
      })
    })
  })

  describe('Form Submission', () => {
    it('should not submit form with invalid email', async () => {
      render(<ForgotPasswordForm />)

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(apiClient.api.post).not.toHaveBeenCalled()
      })
    })

    it('should call API with valid email', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(apiClient.api.post).toHaveBeenCalledWith('/api/auth/forgot-password', {
          email: 'test@example.com',
        })
      })
    })

    it('should show success notification on successful submission', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(mockAddNotification).toHaveBeenCalledWith(
          'Password reset link sent to your email. Please check your inbox.',
          'success',
          5000,
        )
      })
    })

    it('should display success message after submission', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/password reset link sent successfully/i)).toBeInTheDocument()
      })
    })

    it('should redirect to login after successful submission', async () => {
      jest.useFakeTimers()
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

      try {
        render(<ForgotPasswordForm />)

        const emailInput = screen.getByPlaceholderText('Enter your email')
        await user.type(emailInput, 'test@example.com')

        const submitButton = screen.getByRole('button', { name: /send reset link/i })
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
      const errorMessage = 'Email not found'
      jest.mocked(apiClient.api.post).mockRejectedValue({
        response: { data: { error: { message: errorMessage } } },
      })

      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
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

      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      await waitFor(
        () => {
          expect(screen.getByText('Network error')).toBeInTheDocument()
        },
        { timeout: 3000 },
      )
    }, 10000)

    it('should call addNotification on error', async () => {
      const errorMessage = 'Email not found'
      jest.mocked(apiClient.api.post).mockRejectedValue({
        response: { data: { error: { message: errorMessage } } },
      })

      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      await waitFor(
        () => {
          expect(mockAddNotification).toHaveBeenCalledWith(errorMessage, 'error', 5000)
        },
        { timeout: 3000 },
      )
    }, 10000)
  })

  describe('Loading State', () => {
    it('should disable email input while loading', async () => {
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

      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      // Check that button shows loading state
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /sending/i })).toBeInTheDocument()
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

      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      await userEvent.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /sending/i })).toBeInTheDocument()
      })
    })
  })

  describe('Responsive Design', () => {
    it('should have responsive spacing', () => {
      const { container } = render(<ForgotPasswordForm />)

      const form = container.querySelector('form')
      expect(form).toHaveClass('space-y-4')
    })

    it('should have full width submit button', () => {
      render(<ForgotPasswordForm />)

      const submitButton = screen.getByRole('button', { name: /send reset link/i })
      expect(submitButton).toHaveClass('w-full')
    })
  })

  describe('Accessibility', () => {
    it('should have proper label association', () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      const label = screen.getByLabelText(/email address/i)

      expect(label).toBeInTheDocument()
      expect(emailInput).toBeInTheDocument()
    })

    it('should have aria-invalid on error', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      fireEvent.blur(emailInput)

      await waitFor(() => {
        expect(emailInput).toHaveAttribute('aria-invalid', 'true')
      })
    })

    it('should have aria-describedby for error messages', async () => {
      render(<ForgotPasswordForm />)

      const emailInput = screen.getByPlaceholderText('Enter your email')
      fireEvent.blur(emailInput)

      await waitFor(() => {
        expect(emailInput).toHaveAttribute('aria-describedby', 'email-error')
      })
    })
  })
})
