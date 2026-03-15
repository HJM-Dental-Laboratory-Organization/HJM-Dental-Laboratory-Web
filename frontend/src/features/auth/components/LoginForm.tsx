import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { FormField } from '../../../shared/components/Forms/FormField';
import { Button } from '../../../shared/components/ui/button';
import { validateEmail, validatePassword } from '../../../shared/utils/validators';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../../../shared/utils/constants';

/**
 * LoginForm Component
 * 
 * Handles user login with email and password validation.
 * Integrates with AuthContext for authentication.
 * 
 * Features:
 * - Email and password input fields with validation
 * - Real-time validation feedback
 * - Loading state during authentication
 * - Error message display
 * - Success notification on login
 * - Responsive form layout
 * 
 * Validates: Requirements 2 (Authentication System), Requirements 12 (Form Validation)
 */
export const LoginForm = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({
    email: '',
    password: '',
    submit: '',
  });

  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  /**
   * Validate a single field
   */
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'email': {
        const result = validateEmail(value);
        return result.error || '';
      }
      case 'password': {
        const result = validatePassword(value);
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
      password: validateField('password', formData.password),
      submit: '',
    };

    setErrors(newErrors);
    setTouched({
      email: true,
      password: true,
    });

    return !newErrors.email && !newErrors.password;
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

    try {
      // Call login from AuthContext
      await login(formData.email, formData.password);

      // Show success message
      // Note: In a real app, you'd use a toast notification system
      console.log(SUCCESS_MESSAGES.LOGIN_SUCCESS);

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error: any) {
      // Handle login error
      const errorMessage =
        error?.response?.data?.error?.message ||
        error?.message ||
        ERROR_MESSAGES.SERVER_ERROR;

      setErrors((prev) => ({
        ...prev,
        submit: errorMessage,
      }));
    }
  };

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

      {/* Password Field */}
      <FormField
        name="password"
        label="Password"
        type="password"
        placeholder="Enter your password"
        value={formData.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.password}
        touched={touched.password}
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
        {isLoading ? 'Signing in...' : 'Sign In'}
      </Button>
    </form>
  );
};
