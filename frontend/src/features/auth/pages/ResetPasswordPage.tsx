import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { ResetPasswordForm } from '../components/ResetPasswordForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../shared/components/ui/card';

/**
 * ResetPasswordPage Component
 * 
 * Main password reset page that displays the reset password form.
 * Redirects to dashboard if user is already authenticated.
 * 
 * Features:
 * - Displays reset password form with password and confirm password fields
 * - Shows page title and description
 * - Has link to login page
 * - Responsive design with centered card layout
 * - Follows same layout pattern as LoginPage, RegisterPage, and ForgotPasswordPage
 * 
 * Validates: Requirements 3 (User Registration with Invitation - password reset capability),
 *            Requirements 14 (Responsive Design)
 */
export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to dashboard if already authenticated
  React.useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
            <CardDescription>
              Enter your new password to reset your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResetPasswordForm />
          </CardContent>
        </Card>

        {/* Link back to login */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Remember your password?{' '}
            <a
              href="/login"
              className="font-medium text-dental-700 hover:text-dental-800 transition-colors"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
