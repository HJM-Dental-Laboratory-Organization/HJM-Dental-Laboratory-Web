import { useContext } from 'react';
import { AuthContext, AuthContextType } from '../../context/AuthContext';

/**
 * Custom hook to access authentication state and methods from AuthContext
 * 
 * Provides access to:
 * - user: Current authenticated user object
 * - token: JWT authentication token
 * - isAuthenticated: Boolean flag indicating if user is authenticated
 * - isLoading: Loading state during auth operations
 * - login(): Authenticate user with email and password
 * - logout(): Clear authentication and redirect to login
 * - register(): Create new user account
 * - updateUser(): Update user profile information
 * 
 * @returns {AuthContextType} Authentication context with state and methods
 * @throws {Error} If used outside of AuthProvider
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { user, isAuthenticated, login, logout } = useAuth();
 *   
 *   if (!isAuthenticated) {
 *     return <div>Please log in</div>;
 *   }
 *   
 *   return (
 *     <div>
 *       <p>Welcome, {user?.fullName}</p>
 *       <button onClick={logout}>Logout</button>
 *     </div>
 *   );
 * }
 * ```
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

export default useAuth;
