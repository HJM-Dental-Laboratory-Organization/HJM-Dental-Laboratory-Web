import { renderHook, act } from '@testing-library/react';
import { useForm, ValidatorFunction } from '../useForm';

describe('useForm Hook', () => {
  it('should initialize with provided initial values', () => {
    const initialValues = { email: '', password: '' };
    const { result } = renderHook(() =>
      useForm({ initialValues })
    );

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
  });

  it('should update field value on change', () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: '' } })
    );

    act(() => {
      const event = {
        target: { name: 'email', value: 'test@example.com', type: 'text' },
      } as any;
      result.current.handleChange(event);
    });

    expect(result.current.values.email).toBe('test@example.com');
  });

  it('should mark field as touched on blur', () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: '' } })
    );

    act(() => {
      const event = {
        target: { name: 'email', value: '', type: 'text' },
      } as any;
      result.current.handleBlur(event);
    });

    expect(result.current.touched.email).toBe(true);
  });

  it('should validate field on blur', () => {
    const validator: ValidatorFunction = (value) =>
      !value ? 'Field is required' : '';
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: '' },
        validators: { email: validator },
      })
    );

    act(() => {
      const event = {
        target: { name: 'email', value: '', type: 'text' },
      } as any;
      result.current.handleBlur(event);
    });

    expect(result.current.errors.email).toBe('Field is required');
  });

  it('should prevent submission if form has errors', () => {
    const onSubmit = jest.fn();
    const validator: ValidatorFunction = (value) =>
      !value ? 'Field is required' : '';
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: '' },
        validators: { email: validator },
        onSubmit,
      })
    );

    act(() => {
      const event = { preventDefault: jest.fn() } as any;
      result.current.handleSubmit(event);
    });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit if form is valid', () => {
    const onSubmit = jest.fn();
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: 'test@example.com' },
        onSubmit,
      })
    );

    act(() => {
      const event = { preventDefault: jest.fn() } as any;
      result.current.handleSubmit(event);
    });

    expect(onSubmit).toHaveBeenCalledWith({ email: 'test@example.com' });
  });

  it('should set field value programmatically', () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: '' } })
    );

    act(() => {
      result.current.setFieldValue('email', 'new@example.com');
    });

    expect(result.current.values.email).toBe('new@example.com');
  });

  it('should set field error manually', () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: '' } })
    );

    act(() => {
      result.current.setFieldError('email', 'Custom error');
    });

    expect(result.current.errors.email).toBe('Custom error');
  });

  it('should reset form to initial values', () => {
    const initialValues = { email: '', password: '' };
    const { result } = renderHook(() =>
      useForm({ initialValues })
    );

    act(() => {
      const event = {
        target: { name: 'email', value: 'test@example.com', type: 'text' },
      } as any;
      result.current.handleChange(event);
    });

    expect(result.current.values.email).toBe('test@example.com');

    act(() => {
      result.current.resetForm();
    });

    expect(result.current.values).toEqual(initialValues);
  });

  it('should support multiple validators', () => {
    const validator1: ValidatorFunction = (value) =>
      !value ? 'Email is required' : '';
    const validator2: ValidatorFunction = (value) =>
      !value.includes('@') ? 'Invalid email format' : '';

    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: '' },
        validators: { email: [validator1, validator2] },
      })
    );

    act(() => {
      const event = {
        target: { name: 'email', value: '', type: 'text' },
      } as any;
      result.current.handleBlur(event);
    });

    expect(result.current.errors.email).toBe('Email is required');
  });

  it('should have isValid true when no errors', () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { email: 'test@example.com' } })
    );

    expect(result.current.isValid).toBe(true);
  });

  it('should have isValid false when errors exist', () => {
    const validator: ValidatorFunction = () => 'Error';
    const { result } = renderHook(() =>
      useForm({
        initialValues: { email: '' },
        validators: { email: validator },
      })
    );

    act(() => {
      const event = {
        target: { name: 'email', value: '', type: 'text' },
      } as any;
      result.current.handleBlur(event);
    });

    expect(result.current.isValid).toBe(false);
  });

  it('should handle checkbox input type', () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { agree: false } })
    );

    act(() => {
      const event = {
        target: { name: 'agree', checked: true, type: 'checkbox' },
      } as any;
      result.current.handleChange(event);
    });

    expect(result.current.values.agree).toBe(true);
  });

  it('should handle number input type', () => {
    const { result } = renderHook(() =>
      useForm({ initialValues: { age: '' } })
    );

    act(() => {
      const event = {
        target: { name: 'age', value: '25', type: 'number' },
      } as any;
      result.current.handleChange(event);
    });

    expect(result.current.values.age).toBe(25);
  });
});
