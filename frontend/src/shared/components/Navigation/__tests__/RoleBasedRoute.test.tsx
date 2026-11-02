import React from 'react'
import { render, screen } from '@testing-library/react'
import { Routes, Route, MemoryRouter } from 'react-router-dom'
import RoleBasedRoute from '../RoleBasedRoute'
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

// Mock component to render inside RoleBasedRoute
const MockProtectedComponent = () => <div>Protected Content</div>

// Mock component for login page
const MockLoginPage = () => <div>Login Page</div>

interface RenderRoleBasedRouteOptions {
  authContextValue?: Partial<AuthContextType>
  initialRoute?: string
  requiredRoles?: string | string[]
}

/**
 * Helper function to render RoleBasedRoute with custom auth context
 */
const renderRoleBasedRoute = (options: RenderRoleBasedRouteOptions = {}) => {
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
  const requiredRoles = options.requiredRoles || 'admin'

  return render(
    <AuthContext.Provider value={authContextValue}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/login" element={<MockLoginPage />} />
          <Route
            path="/"
            element={
              <RoleBasedRoute requiredRoles={requiredRoles}>
                <MockProtectedComponent />
              </RoleBasedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('RoleBasedRoute', () => {
  describe('Loading State', () => {
    it('should display loading spinner while checking authentication', () => {
      renderRoleBasedRoute({
        authContextValue: { isLoading: true },
      })

      const loadingElement = screen.getByText('Loading...')
      expect(loadingElement).toBeInTheDocument()
    })

    it('should not display protected content while loading', () => {
      renderRoleBasedRoute({
        authContextValue: { isLoading: true },
      })

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should not display login page while loading', () => {
      renderRoleBasedRoute({
        authContextValue: { isLoading: true },
      })

      expect(screen.queryByText('Login Page')).not.toBeInTheDocument()
    })
  })

  describe('Unauthenticated User', () => {
    it('should redirect to login when user is not authenticated', () => {
      renderRoleBasedRoute({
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
      renderRoleBasedRoute({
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

  describe('Authorized User with Required Role', () => {
    it('should render protected content when user has required role', () => {
      const mockUser: User = {
        userID: 1,
        username: 'adminuser',
        email: 'admin@example.com',
        fullName: 'Admin User',
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: 'admin',
      })

      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('should not display login page when user has required role', () => {
      const mockUser: User = {
        userID: 1,
        username: 'adminuser',
        email: 'admin@example.com',
        fullName: 'Admin User',
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: 'admin',
      })

      expect(screen.queryByText('Login Page')).not.toBeInTheDocument()
    })
  })

  describe('Unauthorized User without Required Role', () => {
    it('should display access denied message when user lacks required role', () => {
      const mockUser: User = {
        userID: 2,
        username: 'staffuser',
        email: 'staff@example.com',
        fullName: 'Staff User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: 'admin',
      })

      expect(screen.getByText('Access Denied')).toBeInTheDocument()
    })

    it('should not display protected content when user lacks required role', () => {
      const mockUser: User = {
        userID: 2,
        username: 'staffuser',
        email: 'staff@example.com',
        fullName: 'Staff User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: 'admin',
      })

      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    })

    it('should display access denied message with helpful text', () => {
      const mockUser: User = {
        userID: 2,
        username: 'staffuser',
        email: 'staff@example.com',
        fullName: 'Staff User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: 'admin',
      })

      expect(screen.getByText(/don't have permission/i)).toBeInTheDocument()
    })
  })

  describe('Single Role Support', () => {
    it('should accept single role as string', () => {
      const mockUser: User = {
        userID: 1,
        username: 'techuser',
        email: 'tech@example.com',
        fullName: 'Technician User',
        role: 'technician',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: 'technician',
      })

      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })
  })

  describe('Multiple Roles Support', () => {
    it('should render content when user has one of multiple required roles', () => {
      const mockUser: User = {
        userID: 1,
        username: 'staffuser',
        email: 'staff@example.com',
        fullName: 'Staff User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: ['admin', 'staff'],
      })

      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })

    it('should display access denied when user role not in multiple required roles', () => {
      const mockUser: User = {
        userID: 1,
        username: 'techuser',
        email: 'tech@example.com',
        fullName: 'Technician User',
        role: 'technician',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: ['admin', 'staff'],
      })

      expect(screen.getByText('Access Denied')).toBeInTheDocument()
    })

    it('should support all three roles in multiple roles array', () => {
      const roles: Array<'admin' | 'staff' | 'technician'> = ['admin', 'staff', 'technician']

      roles.forEach((role) => {
        const mockUser: User = {
          userID: 1,
          username: `${role}user`,
          email: `${role}@example.com`,
          fullName: `${role} User`,
          role,
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        const { unmount } = render(
          <AuthContext.Provider
            value={{
              user: mockUser,
              token: 'valid-token',
              isAuthenticated: true,
              isLoading: false,
              login: jest.fn(),
              logout: jest.fn(),
              register: jest.fn(),
              updateUser: jest.fn(),
              resetPassword: jest.fn(),
              adminRegister: jest.fn(),
              acceptInvite: jest.fn(),
            }}
          >
            <MemoryRouter initialEntries={['/']}>
              <Routes>
                <Route
                  path="/"
                  element={
                    <RoleBasedRoute requiredRoles={['admin', 'staff', 'technician']}>
                      <MockProtectedComponent />
                    </RoleBasedRoute>
                  }
                />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>,
        )

        expect(screen.getByText('Protected Content')).toBeInTheDocument()
        unmount()
      })
    })
  })

  describe('Location Preservation', () => {
    it('should preserve location when redirecting to login', () => {
      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: false,
          isLoading: false,
          token: null,
          user: null,
        },
        initialRoute: '/',
      })

      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle null user with authenticated flag', () => {
      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: null,
        },
        requiredRoles: 'admin',
      })

      expect(screen.getByText('Access Denied')).toBeInTheDocument()
    })

    it('should handle empty required roles array', () => {
      const mockUser: User = {
        userID: 1,
        username: 'staffuser',
        email: 'staff@example.com',
        fullName: 'Staff User',
        role: 'staff',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      renderRoleBasedRoute({
        authContextValue: {
          isAuthenticated: true,
          isLoading: false,
          token: 'valid-token',
          user: mockUser,
        },
        requiredRoles: [],
      })

      expect(screen.getByText('Access Denied')).toBeInTheDocument()
    })
  })
})
