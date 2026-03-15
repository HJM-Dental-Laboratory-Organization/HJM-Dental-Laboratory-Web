import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormField } from '../../../shared/components/Forms/FormField';
import { Button } from '../../../shared/components/ui/button';
import { validateEmail } from '../../../shared/utils/validators';
import { useNotification } from '../../../context/NotificationContext';
import { api } from '../../../shared/services/apiClient';

/**
 * ForgotPasswordForm Component
 * 
 * Handles password reset request with email validation.
 * Sends reset link to user's email address.
 * 
 * Features:
 * - Email input field with validation
 * - Validate email format (required, valid email)
 * - Display validation errors below field
 * - Show loading state during submission
 * - Handle form submission to POST /api/auth/forgot-password
 * - Display success message when email is sent
 * - Display error message on failure
 * - Responsive (mobile-first design)
 * 
 * Validates: Requirements 3 (User Registration with Invitation - password reset capability),
 *            Requirements 12 (Form Validation),
 *            Requirements 13 (Error Handling and User Feedback),
 *            Requirements 14 (Responsive Design)
 */
export const ForgotPasswordForm = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();

  // Form state
  const [formData, setFormData] = useState({
    email: '',
  });

  const [errors, setErrors] = useState({
    email: '',
    submit: '',
  });

  const [touched, setTouched] = useState({
    email: false,
  });

  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Validate a single field
   */
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'email': {
        const result = validateEmail(value);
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
      email: validateField('email', formData.email),
      submit: '',
    };

    setErrors(newErrors);
    setTouched({
      email: true,
    });

    return !newErrors.email;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Call forgot password API
      await api.post('/api/auth/forgot-password', { email: formData.email });

      // Show success message
      addNotification(
        'Password reset link sent to your email. Please check your inbox.',
        'success',
        5000
      );

      // Mark as submitted to show success message
      setSubmitted(true);

      // Reset form
      setFormData({ email: '' });
      setErrors({ email: '', submit: '' });
      setTouched({ email: false });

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
            ✓ Password reset link sent successfully
          </p>
          <p className="text-sm text-green-600 mt-2">
            Please check your email for instructions to reset your password.
          </p>
        </div>
        <p className="text-sm text-gray-600">
          Redirecting to login page...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Email Field */}
      <FormField
        name="email"
        label="Email Address"
        type="email"
        placeholder="Enter your email"
        value={formData.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.email}
        touched={touched.email}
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
        {isLoading ? 'Sending...' : 'Send Reset Link'}
      </Button>
    </form>
  );
};
