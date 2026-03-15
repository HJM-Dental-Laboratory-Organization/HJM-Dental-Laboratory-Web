import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FormField } from '../../../shared/components/Forms/FormField';
import { Button } from '../../../shared/components/ui/button';
import { validatePassword, validateMatch } from '../../../shared/utils/validators';
import { useNotification } from '../../../context/NotificationContext';
import { api } from '../../../shared/services/apiClient';

/**
 * ResetPasswordForm Component
 * 
 * Handles password reset with new password and confirmation.
 * Uses reset token from URL query parameter.
 * 
 * Features:
 * - Password input field with complexity validation
 * - Confirm password field with match validation
 * - Real-time validation feedback
 * - Display validation errors below each field
 * - Highlight invalid fields with red border
 * - Disable submit button if form is invalid
 * - Show validation errors in real-time as user types
 * - Loading state during submission
 * - Error message display for validation and API errors
 * - Success message on successful password reset
 * - Responsive form layout
 * 
 * Validates: Requirements 3 (User Registration with Invitation - password reset capability),
 *            Requirements 12 (Form Validation),
 *            Requirements 13 (Error Handling and User Feedback),
 *            Requirements 14 (Responsive Design)
 */
export const ResetPasswordForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addNotification } = useNotification();

  const resetToken = searchParams.get('token');

  // Form state
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({
    password: '',
    confirmPassword: '',
    submit: '',
  });

  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Validate a single field
   */
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'password': {
        const result = validatePassword(value);
        return result.error || '';
      }
      case 'confirmPassword': {
        const result = validateMatch(value, formData.password, 'Passwords');
        return result.error || '';
      }
      default:
        return '';
    }
  };

  /**
   * Handle input change
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  /**
   * Handle field blur - validate and mark as touched
   */
  const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const error = validateField(name, value);

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    if (error) {
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  /**
   * Validate all fields
   */
  const validateForm = (): boolean => {
    const newErrors = {
      password: validateField('password', formData.password),
      confirmPassword: validateField('confirmPassword', formData.confirmPassword),
      submit: '',
    };

    setErrors(newErrors);
    setTouched({
      password: true,
      confirmPassword: true,
    });

    return !newErrors.password && !newErrors.confirmPassword;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Check if reset token is present
    if (!resetToken) {
      setErrors((prev) => ({
        ...prev,
        submit: 'Invalid reset link. Please request a new password reset.',
      }));
      return;
    }

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Call reset password API
      await api.post('/api/auth/reset-password', {
        token: resetToken,
        password: formData.password,
      });

      // Show success message
      addNotification(
        'Password reset successfully. Redirecting to login...',
        'success',
        5000
      );

      // Mark as submitted to show success message
      setSubmitted(true);

      // Reset form
      setFormData({ password: '', confirmPassword: '' });
      setErrors({ password: '', confirmPassword: '', submit: '' });
      setTouched({ password: false, confirmPassword: false });

      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error: any) {
      // Handle error
      const errorMessage =
        error?.response?.data?.error?.message ||
        error?.message ||
        'An unexpected error occurred. Please try again later.';

      setErrors((prev) => ({
        ...prev,
        submit: errorMessage,
      }));

      addNotification(errorMessage, 'error', 5000);
    } finally {
      setIsLoading(false);
    }
  };

  // Show success message after submission
  if (submitted) {
    return (
      <div className="text-center space-y-4">
        <div className="p-4 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-700 font-medium">
            ✓ Password reset successfully
          </p>
          <p className="text-sm text-green-600 mt-2">
            Your password has been updated. You can now sign in with your new password.
          </p>
        </div>
        <p className="text-sm text-gray-600">
          Redirecting to login page...
        </p>
      </div>
    );
  }

  // Show error if no reset token
  if (!resetToken) {
    return (
      <div className="text-center space-y-4">
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-700 font-medium">
            ✗ Invalid Reset Link
          </p>
          <p className="text-sm text-red-600 mt-2">
            The password reset link is invalid or has expired. Please request a new one.
          </p>
        </div>
        <Button
          onClick={() => navigate('/forgot-password')}
          className="w-full"
        >
          Request New Reset Link
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Password Field */}
      <FormField
        name="password"
        label="New Password"
        type="password"
        placeholder="Enter your new password"
        value={formData.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.password}
        touched={touched.password}
        required
        disabled={isLoading}
        helperText="Must be at least 8 characters with uppercase, lowercase, and number"
      />

      {/* Confirm Password Field */}
      <FormField
        name="confirmPassword"
        label="Confirm Password"
        type="password"
        placeholder="Confirm your new password"
        value={formData.confirmPassword}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.confirmPassword}
        touched={touched.confirmPassword}
        required
        disabled={isLoading}
      />

      {/* Submit Error Message */}
      {errors.submit && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-700">{errors.submit}</p>
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        className="w-full"
        disabled={isLoading}
      >
        {isLoading ? 'Resetting Password...' : 'Reset Password'}
      </Button>
    </form>
  );
};
