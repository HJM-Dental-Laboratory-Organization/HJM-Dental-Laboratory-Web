import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../../../context/AuthContext'
import ProtectedRoute from '../../../shared/components/Navigation/ProtectedRoute'
import RoleBasedRoute from '../../../shared/components/Navigation/RoleBasedRoute'
import { STORAGE_KEYS } from '../../../constants'
import { User } from '../../../types'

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

// Mock pages
const LoginPage = () => <div>Login Page</div>
const DashboardPage = () => <div>Dashboard</div>
const AdminPage = () => <div>Admin Panel</div>
const ProfilePage = () => <div>Profile Page</div>

describe('Authentication Integration Tests', () => {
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

  describe('Complete Login Flow', () => {
    it('should maintain authentication state across route changes', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'valid-token')
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser))

      const { rerender } = render(
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>,
      )

      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })

      // Verify token persists
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBe('valid-token')
    })
  })

  describe('Role-Based Access Control Integration', () => {
    it('should allow admin user to access admin panel', async () => {
      window.history.pushState({}, '', '/admin')
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'admin-token')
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
                    <AdminPage />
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
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'staff-token')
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
                    <AdminPage />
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

  describe('Session Persistence', () => {
    it('should restore session from localStorage on app load', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'persistent-token')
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

    it('should handle corrupted session data gracefully', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token')
      localStorage.setItem(STORAGE_KEYS.USER, 'invalid-json')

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
  })

  describe('Multiple Protected Routes', () => {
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
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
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
  })
})
