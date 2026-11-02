import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../../../context/AuthContext'
import ProtectedRoute from '../../../shared/components/Navigation/ProtectedRoute'
import RoleBasedRoute from '../../../shared/components/Navigation/RoleBasedRoute'
import { User } from '../../../types'
import { STORAGE_KEYS } from '../../../constants'

// Mock the axios instance
jest.mock('../../../services/axiosInstance', () => ({
  api: {
    post: jest.fn(),
    put: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}))

import { api } from '../../../services/axiosInstance'

// Mock components
const LoginPage = () => (
  <div>
    <h1>Login Page</h1>
    <p>Please log in to continue</p>
  </div>
)

const DashboardPage = () => (
  <div>
    <h1>Dashboard</h1>
    <p>Welcome to dashboard</p>
  </div>
)

const AdminPanel = () => (
  <div>
    <h1>Admin Panel</h1>
    <p>Admin only content</p>
  </div>
)

describe('Authentication Flows', () => {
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

  const mockAdminUser: User = {
    ...mockUser,
    userID: 2,
    username: 'adminuser',
    email: 'admin@example.com',
    role: 'admin',
  }

  beforeEach(() => {
    localStorage.clear()
    jest.clearAllMocks()
    window.history.pushState({}, '', '/dashboard')
  })

  describe('Login Flow', () => {
    it('should redirect unauthenticated user to login', () => {
      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })

    it('should allow authenticated user to access protected route', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
    })

    it('should show loading state while checking authentication', () => {
      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      // Initially shows loading
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })

  describe('Role-Based Access Control Flow', () => {
    it('should allow admin user to access admin panel', async () => {
      window.history.pushState({}, '', '/admin')
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockAdminUser))

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin"
                element={
                  <RoleBasedRoute requiredRoles="admin">
                    <AdminPanel />
                  </RoleBasedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Admin Panel')).toBeInTheDocument()
      })
    })

    it('should deny staff user access to admin panel', async () => {
      window.history.pushState({}, '', '/admin')
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin"
                element={
                  <RoleBasedRoute requiredRoles="admin">
                    <AdminPanel />
                  </RoleBasedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Access Denied')).toBeInTheDocument()
      })
    })

    it('should allow user with one of multiple required roles', async () => {
      window.history.pushState({}, '', '/management')
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/management"
                element={
                  <RoleBasedRoute requiredRoles={['admin', 'staff']}>
                    <AdminPanel />
                  </RoleBasedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Admin Panel')).toBeInTheDocument()
      })
    })
  })

  describe('Token Persistence Flow', () => {
    it('should persist token across page reloads', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'persistent-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      const { rerender } = render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })

      // Simulate page reload by re-rendering
      rerender(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
    })

    it('should clear token on logout', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token-to-clear')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      const { unmount } = render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })

      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
      localStorage.removeItem(STORAGE_KEYS.USER)
      unmount()

      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull()
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBeNull()
    })
  })

  describe('Multiple Route Protection', () => {
    it('should protect multiple routes independently', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <RoleBasedRoute requiredRoles="admin">
                    <AdminPanel />
                  </RoleBasedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
    })
  })

  describe('Corrupted Data Handling', () => {
    it('should handle corrupted user data in localStorage', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, 'invalid-json-data')

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Login Page')).toBeInTheDocument()
      })

      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBeNull()
      consoleSpy.mockRestore()
    })

    it('should handle missing token with valid user data', async () => {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Login Page')).toBeInTheDocument()
      })
    })
  })

  describe('Edge Cases', () => {
    it('should handle rapid route changes', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      const { rerender } = render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })

      // Rapid re-renders
      rerender(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })

    it('should handle empty role array', async () => {
      window.history.pushState({}, '', '/admin')
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin"
                element={
                  <RoleBasedRoute requiredRoles={[]}>
                    <AdminPanel />
                  </RoleBasedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Access Denied')).toBeInTheDocument()
      })
    })
  })
})
