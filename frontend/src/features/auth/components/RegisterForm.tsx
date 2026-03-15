import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { FormField } from '../../../shared/components/Forms/FormField';
import { Button } from '../../../shared/components/ui/button';
import {
  validateEmail,
  validatePassword,
  validateRequired,
  validateInvitationCode,
  validateMatch,
} from '../../../shared/utils/validators';

/**
 * RegisterForm Component
 * 
 * Handles user registration with invitation code validation.
 * Integrates with AuthContext for registration.
 * 
 * Features:
 * - Invitation code input field with validation
 * - Email input field with format and uniqueness validation
 * - Password input field with complexity validation
 * - Confirm password field with match validation
 * - Real-time validation feedback
 * - Loading state during submission
 * - Error message display for validation and API errors
 * - Responsive form layout
 * 
 * Validates: Requirements 3 (User Registration with Invitation), Requirements 12 (Form Validation)
 */
export const RegisterForm = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    invitationCode: '',
    email: '',
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({
    invitationCode: '',
    email: '',
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
    submit: '',
  });

  const [touched, setTouched] = useState({
    invitationCode: false,
    email: false,
    fullName: false,
    username: false,
    password: false,
    confirmPassword: false,
  });

  /**
   * Validate a single field
   */
  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'invitationCode': {
        const result = validateInvitationCode(value);
        return result.error || '';
      }
      case 'email': {
        const result = validateEmail(value);
        return result.error || '';
      }
      case 'fullName': {
        const result = validateRequired(value, 'Full name');
        return result.error || '';
      }
      case 'username': {
        const result = validateRequired(value, 'Username');
        return result.error || '';
      }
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
      invitationCode: validateField('invitationCode', formData.invitationCode),
      email: validateField('email', formData.email),
      fullName: validateField('fullName', formData.fullName),
      username: validateField('username', formData.username),
      password: validateField('password', formData.password),
      confirmPassword: validateField('confirmPassword', formData.confirmPassword),
      submit: '',
    };

    setErrors(newErrors);
    setTouched({
      invitationCode: true,
      email: true,
      fullName: true,
      username: true,
      password: true,
      confirmPassword: true,
    });

    return (
      !newErrors.invitationCode &&
      !newErrors.email &&
      !newErrors.fullName &&
      !newErrors.username &&
      !newErrors.password &&
      !newErrors.confirmPassword
    );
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
      // Call register from AuthContext
      await register({
        invitationCode: formData.invitationCode,
        email: formData.email,
        fullName: formData.fullName,
        username: formData.username,
        password: formData.password,
      });

      // Show success message
      console.log('Registration successful');

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error: any) {
      // Handle registration error
      const errorMessage =
        error?.response?.data?.error?.message ||
        error?.message ||
        'An unexpected error occurred. Please try again later.';

      setErrors((prev) => ({
        ...prev,
        submit: errorMessage,
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Invitation Code Field */}
      <FormField
        name="invitationCode"
        label="Invitation Code"
        type="text"
        placeholder="Enter your invitation code"
        value={formData.invitationCode}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.invitationCode}
        touched={touched.invitationCode}
        required
        disabled={isLoading}
      />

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

      {/* Full Name Field */}
      <FormField
        name="fullName"
        label="Full Name"
        type="text"
        placeholder="Enter your full name"
        value={formData.fullName}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.fullName}
        touched={touched.fullName}
        required
        disabled={isLoading}
      />

      {/* Username Field */}
      <FormField
        name="username"
        label="Username"
        type="text"
        placeholder="Choose a username"
        value={formData.username}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.username}
        touched={touched.username}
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
        helperText="Must be at least 8 characters with uppercase, lowercase, and number"
      />

      {/* Confirm Password Field */}
      <FormField
        name="confirmPassword"
        label="Confirm Password"
        type="password"
        placeholder="Confirm your password"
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
        {isLoading ? 'Creating account...' : 'Create Account'}
      </Button>
    </form>
  );
};
