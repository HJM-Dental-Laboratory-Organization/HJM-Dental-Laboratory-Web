import React from 'react'
import { render, screen } from '@testing-library/react'
import { BrowserRouter, Routes, Route, MemoryRouter } from 'react-router-dom'
import ProtectedRoute from '../ProtectedRoute'
import { AuthContext, AuthContextType } from '../../../../context/AuthContext'
import { User } from '../../../../types'

// Mock the axios instance to avoid import.meta.env issues
jest.mock('../../../../services/axiosInstance', () => ({
  api: {
    post: jest.fn(),
    put: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}))

// Mock component to render inside ProtectedRoute
const MockProtectedComponent = () => <div>Protected Content</div>

// Mock component for login page
const MockLoginPage = () => <div>Login Page</div>

interface RenderProtectedRouteOptions {
  authContextValue?: Partial<AuthContextType>
  initialRoute?: string
}

/**
 * Helper function to render ProtectedRoute with custom auth context
 */
const renderProtectedRoute = (options: RenderProtectedRouteOptions = {}) => {
  const defaultAuthContext: AuthContextType = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    login: jest.fn(),
    logout: jest.fn(),
    register: jest.fn(),
    updateUser: jest.fn(),
    resetPassword: jest.fn(),
    adminRegister: jest.fn(),
    acceptInvite: jest.fn(),
  }

  const authContextValue = {
    ...defaultAuthContext,
    ...options.authContextValue,
  }

  const initialRoute = options.initialRoute || '/'

  return render(
    <AuthContext.Provider value={authContextValue}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/login" element={<MockLoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MockProtectedComponent />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('ProtectedRoute', () => {
  describe('Loading State', () => {
    it('should display loading spinner while checking authentication', () => {
      renderProtectedRoute({
        authContextValue: { isLoading: true },
      })

      // Check for loading text
      const loadingElement = screen.getByText('Loading...')
      expect(loadingElement).toBeInTheDocument()
    })

    it('should not display protected content while loading', () => {
      renderProtectedRoute({
        authContextValue: { isLoading: true },
      })

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should not display login page while loading', () => {
      renderProtectedRoute({
        authContextValue: { isLoading: true },
      })

      expect(screen.queryByText('Login Page')).not.toBeInTheDocument()
    })
  })

  describe('Unauthenticated User', () => {
    it('should redirect to login when user is not authenticated', () => {
      renderProtectedRoute({
        authContextValue: {
          isAuthenticated: false,
          isLoading: false,
          token: null,
          user: null,
        },
      })

      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('should not display protected content when not authenticated', () => {
      renderProtectedRoute({
        authContextValue: {
          isAuthenticated: false,
          isLoading: false,
          token: null,
          user: null,
        },
      })

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })
  })

  describe('Authenticated User', () => {
    it('should render protected content when user is authenticated', () => {
      const mockUser: User = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderProtectedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
      })

      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('should not display login page when user is authenticated', () => {
      const mockUser: User = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderProtectedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
      })

      expect(screen.queryByText('Login Page')).not.toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle token without user object', () => {
      renderProtectedRoute({
        authContextValue: {
          isAuthenticated: false,
          isLoading: false,
          token: 'token-but-no-user',
          user: null,
        },
      })

      // Should redirect to login since isAuthenticated is false
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('should handle user without token', () => {
      const mockUser: User = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderProtectedRoute({
        authContextValue: {
          isAuthenticated: false,
          isLoading: false,
          token: null,
          user: mockUser,
        },
      })

      // Should redirect to login since isAuthenticated is false
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })
})
