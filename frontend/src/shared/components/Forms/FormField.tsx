import React, { InputHTMLAttributes } from 'react';

/**
 * FormField component props
 */
export interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onBlur'> {
  /** Field name for form integration */
  name: string;
  /** Label text displayed above the field */
  label: string;
  /** Error message to display below the field */
  error?: string;
  /** Whether the field has been touched by the user */
  touched?: boolean;
  /** Change event handler */
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Blur event handler */
  onBlur?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Whether the field is required */
  required?: boolean;
  /** Placeholder text */
  placeholder?: string;
  /** Whether the field is disabled */
  disabled?: boolean;
  /** Input type (text, email, password, number, date, etc.) */
  type?: string;
  /** Additional CSS classes for the container */
  containerClassName?: string;
  /** Additional CSS classes for the label */
  labelClassName?: string;
  /** Additional CSS classes for the input */
  inputClassName?: string;
  /** Additional CSS classes for the error message */
  errorClassName?: string;
  /** Helper text displayed below the field */
  helperText?: string;
}

/**
 * FormField Component
 * 
 * A reusable form field component that wraps input fields with label and error display.
 * 
 * Features:
 * - Renders input field with label
 * - Displays validation errors below field
 * - Highlights invalid fields with red border
 * - Supports different input types (text, email, password, number, date, etc.)
 * - Shows error icon when field has errors
 * - Supports required field indicator
 * - Integrates with form validation system
 * 
 * Validates: Requirements 12 (Form Validation)
 * 
 * @example
 * ```tsx
 * <FormField
 *   name="email"
 *   label="Email Address"
 *   type="email"
 *   value={values.email}
 *   onChange={handleChange}
 *   onBlur={handleBlur}
 *   error={errors.email}
 *   touched={touched.email}
 *   required
 *   placeholder="Enter your email"
 * />
 * ```
 */
export const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  (
    {
      name,
      label,
      error,
      touched = false,
      onChange,
      onBlur,
      required = false,
      placeholder,
      disabled = false,
      type = 'text',
      containerClassName = '',
      labelClassName = '',
      inputClassName = '',
      errorClassName = '',
      helperText,
      ...inputProps
    },
    ref
  ) => {
    // Determine if field has error and is touched
    const hasError = error && touched;

    // Base input classes
    const baseInputClasses = `
      w-full
      px-3
      py-2
      border
      rounded-md
      font-medium
      text-gray-900
      placeholder-gray-400
      transition-colors
      focus:outline-none
      focus:ring-2
      focus:ring-offset-0
    `;

    // Conditional input classes based on error state
    const conditionalInputClasses = hasError
      ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
      : 'border-gray-300 focus:ring-dental-700 focus:border-dental-700';

    const inputClasses = `${baseInputClasses} ${conditionalInputClasses} ${inputClassName}`;

    return (
      <div className={`mb-4 ${containerClassName}`}>
        {/* Label */}
        <label
          htmlFor={name}
          className={`
            block
            mb-2
            text-sm
            font-semibold
            text-gray-700
            ${labelClassName}
          `}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>

        {/* Input field */}
        <input
          ref={ref}
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          onChange={onChange}
          onBlur={onBlur}
          className={inputClasses}
          aria-invalid={hasError ? 'true' : 'false'}
          aria-describedby={hasError ? `${name}-error` : helperText ? `${name}-helper` : undefined}
          {...inputProps}
        />

        {/* Error message */}
        {hasError && (
          <div
            id={`${name}-error`}
            className={`
              mt-1
              flex
              items-center
              gap-1
              text-sm
              text-red-600
              ${errorClassName}
            `}
          >
            <span className="text-lg">✕</span>
            <span>{error}</span>
          </div>
        )}

        {/* Helper text */}
        {helperText && !hasError && (
          <p
            id={`${name}-helper`}
            className="mt-1 text-sm text-gray-500"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

FormField.displayName = 'FormField';

export default FormField;
