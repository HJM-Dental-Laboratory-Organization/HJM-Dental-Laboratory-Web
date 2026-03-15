import { useState, useCallback, ChangeEvent, FormEvent } from 'react';

/**
 * Form field error type
 */
export interface FormErrors {
  [key: string]: string;
}

/**
 * Form touched fields type
 */
export interface FormTouched {
  [key: string]: boolean;
}

/**
 * Validator function type
 */
export type ValidatorFunction = (value: any) => string;

/**
 * Validators configuration
 */
export interface FormValidators {
  [key: string]: ValidatorFunction | ValidatorFunction[];
}

/**
 * useForm hook configuration
 */
export interface UseFormConfig {
  initialValues: Record<string, any>;
  validators?: FormValidators;
  onSubmit?: (values: Record<string, any>) => void | Promise<void>;
}

/**
 * useForm hook return type
 */
export interface UseFormReturn {
  values: Record<string, any>;
  errors: FormErrors;
  touched: FormTouched;
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleBlur: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  setFieldValue: (fieldName: string, value: any) => void;
  setFieldError: (fieldName: string, error: string) => void;
  setFieldTouched: (fieldName: string, touched: boolean) => void;
  resetForm: () => void;
  isValid: boolean;
}

/**
 * Custom hook for managing form state and validation
 * 
 * Provides form state management with real-time validation feedback.
 * Validates on blur and on change (after first blur).
 * 
 * @param config - Configuration object with initialValues, validators, and onSubmit
 * @returns Form state and handlers
 * 
 * @example
 * ```tsx
 * const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useForm({
 *   initialValues: { email: '', password: '' },
 *   validators: {
 *     email: validateEmail,
 *     password: validatePassword,
 *   },
 *   onSubmit: async (values) => {
 *     await api.post('/login', values);
 *   },
 * });
 * ```
 */
export const useForm = ({
  initialValues,
  validators = {},
  onSubmit,
}: UseFormConfig): UseFormReturn => {
  const [values, setValues] = useState<Record<string, any>>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<FormTouched>({});

  /**
   * Validate a single field
   */
  const validateField = useCallback(
    (fieldName: string, value: any): string => {
      const validator = validators[fieldName];
      if (!validator) {
        return '';
      }

      // Handle array of validators (all must pass)
      if (Array.isArray(validator)) {
        for (const v of validator) {
          const error = v(value);
          if (error) {
            return error;
          }
        }
        return '';
      }

      // Single validator
      return validator(value);
    },
    [validators]
  );

  /**
   * Validate all fields
   */
  const validateAllFields = useCallback((): FormErrors => {
    const newErrors: FormErrors = {};
    Object.keys(values).forEach((fieldName) => {
      const error = validateField(fieldName, values[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
      }
    });
    return newErrors;
  }, [values, validateField]);

  /**
   * Check if form is valid
   */
  const isValid = Object.keys(errors).length === 0;

  /**
   * Handle field change
   */
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;
      
      // Handle different input types
      let fieldValue: any = value;
      if (type === 'checkbox') {
        fieldValue = (e.target as HTMLInputElement).checked;
      } else if (type === 'number') {
        fieldValue = value === '' ? '' : Number(value);
      }

      setValues((prev) => ({
        ...prev,
        [name]: fieldValue,
      }));

      // Validate on change only if field has been touched
      if (touched[name]) {
        const error = validateField(name, fieldValue);
        setErrors((prev) => ({
          ...prev,
          [name]: error,
        }));
      }
    },
    [touched, validateField]
  );

  /**
   * Handle field blur
   */
  const handleBlur = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;

      // Mark field as touched
      setTouched((prev) => ({
        ...prev,
        [name]: true,
      }));

      // Validate on blur
      const error = validateField(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    },
    [validateField]
  );

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      // Mark all fields as touched
      const allTouched: FormTouched = {};
      Object.keys(values).forEach((fieldName) => {
        allTouched[fieldName] = true;
      });
      setTouched(allTouched);

      // Validate all fields
      const newErrors = validateAllFields();
      setErrors(newErrors);

      // If there are errors, don't submit
      if (Object.keys(newErrors).length > 0) {
        return;
      }

      // Call onSubmit if provided
      if (onSubmit) {
        await onSubmit(values);
      }
    },
    [values, validateAllFields, onSubmit]
  );

  /**
   * Set field value programmatically
   */
  const setFieldValue = useCallback((fieldName: string, value: any) => {
    setValues((prev) => ({
      ...prev,
      [fieldName]: value,
    }));

    // Validate if field has been touched
    if (touched[fieldName]) {
      const error = validateField(fieldName, value);
      setErrors((prev) => ({
        ...prev,
        [fieldName]: error,
      }));
    }
  }, [touched, validateField]);

  /**
   * Set field error manually
   */
  const setFieldError = useCallback((fieldName: string, error: string) => {
    setErrors((prev) => ({
      ...prev,
      [fieldName]: error,
    }));
  }, []);

  /**
   * Set field touched status
   */
  const setFieldTouched = useCallback((fieldName: string, isTouched: boolean) => {
    setTouched((prev) => ({
      ...prev,
      [fieldName]: isTouched,
    }));
  }, []);

  /**
   * Reset form to initial state
   */
  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    resetForm,
    isValid,
  };
};

export default useForm;
