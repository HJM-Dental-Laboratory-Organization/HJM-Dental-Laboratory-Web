import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface RoleBasedRouteProps {
  children: React.ReactNode;
  requiredRoles: string | string[];
}

/**
 * RoleBasedRoute Component
 * 
 * Wrapper component that requires specific user role(s) to access protected routes.
 * Extends ProtectedRoute functionality with role-based access control.
 * 
 * Features:
 * - Checks if user is authenticated (token exists)
 * - Verifies user has required role(s)
 * - Shows loading spinner while checking authentication
 * - Redirects to login if not authenticated
 * - Displays "Access denied" message if user lacks required role
 * - Renders the requested component if user has required role
 * - Preserves the location for redirect after login
 * - Supports single role (string) or multiple roles (string[])
 * 
 * @param {RoleBasedRouteProps} props - Component props
 * @param {React.ReactNode} props.children - Component to render if authorized
 * @param {string | string[]} props.requiredRoles - Required role(s) for access
 * @returns {React.ReactElement} Loading spinner, redirect, access denied, or children component
 * 
 * @example
 * ```tsx
 * // Single role
 * <RoleBasedRoute requiredRoles="admin">
 *   <AdminPanel />
 * </RoleBasedRoute>
 * 
 * // Multiple roles
 * <RoleBasedRoute requiredRoles={['admin', 'staff']}>
 *   <ManagementPanel />
 * </RoleBasedRoute>
 * ```
 */
const RoleBasedRoute: React.FC<RoleBasedRouteProps> = ({ children, requiredRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Normalize requiredRoles to array
  const rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-dental-700"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated, preserving the location
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user has required role
  if (!user || !rolesArray.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="text-6xl">🔒</div>
          <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
          <p className="text-gray-600 max-w-md">
            You don't have permission to access this page. Please contact your administrator if you believe this is an error.
          </p>
        </div>
      </div>
    );
  }

  // Render the component if user has required role
  return <>{children}</>;
};

export default RoleBasedRoute;
