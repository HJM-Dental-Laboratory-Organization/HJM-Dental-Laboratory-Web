import { useState, useCallback } from 'react';

interface UseFormReturn<T> {
  formData: T;
  setFormData: (data: T) => void;
  updateField: (field: keyof T, value: any) => void;
  resetForm: (initialData: T) => void;
  setError: (error: string | null) => void;
  error: string | null;
}

/**
 * Custom hook for managing form state and errors
 * Reduces boilerplate in form components
 */
export const useForm = <T extends object>(initialData: T): UseFormReturn<T> => {
  const [formData, setFormData] = useState<T>(initialData);
  const [error, setError] = useState<string | null>(null);

  const updateField = useCallback((field: keyof T, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const resetForm = useCallback((data: T) => {
    setFormData(data);
    setError(null);
  }, []);

  return {
    formData,
    setFormData,
    updateField,
    resetForm,
    setError,
    error,
  };
};
