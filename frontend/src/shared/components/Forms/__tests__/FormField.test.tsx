import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormField } from '../FormField';

describe('FormField Component', () => {
  describe('Rendering', () => {
    it('should render label with field name', () => {
      render(
        <FormField
          name="email"
          label="Email Address"
        />
      );

      const label = screen.getByText('Email Address');
      expect(label).toBeInTheDocument();
    });

    it('should render input field with correct name and type', () => {
      render(
        <FormField
          name="email"
          label="Email"
          type="email"
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      expect(input).toHaveAttribute('name', 'email');
      expect(input).toHaveAttribute('type', 'email');
    });

    it('should render placeholder text', () => {
      render(
        <FormField
          name="email"
          label="Email"
          placeholder="Enter your email"
        />
      );

      const input = screen.getByPlaceholderText('Enter your email');
      expect(input).toBeInTheDocument();
    });

    it('should render required indicator when required prop is true', () => {
      render(
        <FormField
          name="email"
          label="Email"
          required
        />
      );

      const requiredIndicator = screen.getByText('*');
      expect(requiredIndicator).toBeInTheDocument();
      expect(requiredIndicator).toHaveClass('text-red-500');
    });

    it('should not render required indicator when required prop is false', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          required={false}
        />
      );

      const requiredIndicators = container.querySelectorAll('.text-red-500');
      expect(requiredIndicators.length).toBe(0);
    });

    it('should render helper text when provided', () => {
      render(
        <FormField
          name="password"
          label="Password"
          helperText="Must be at least 8 characters"
        />
      );

      const helperText = screen.getByText('Must be at least 8 characters');
      expect(helperText).toBeInTheDocument();
    });
  });

  describe('Input Types', () => {
    it('should support text input type', () => {
      render(
        <FormField
          name="username"
          label="Username"
          type="text"
        />
      );

      const input = screen.getByRole('textbox', { name: /username/i });
      expect(input).toHaveAttribute('type', 'text');
    });

    it('should support email input type', () => {
      render(
        <FormField
          name="email"
          label="Email"
          type="email"
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      expect(input).toHaveAttribute('type', 'email');
    });

    it('should support password input type', () => {
      render(
        <FormField
          name="password"
          label="Password"
          type="password"
        />
      );

      const input = screen.getByLabelText(/password/i);
      expect(input).toHaveAttribute('type', 'password');
    });

    it('should support number input type', () => {
      render(
        <FormField
          name="quantity"
          label="Quantity"
          type="number"
        />
      );

      const input = screen.getByRole('spinbutton', { name: /quantity/i });
      expect(input).toHaveAttribute('type', 'number');
    });

    it('should support date input type', () => {
      render(
        <FormField
          name="dueDate"
          label="Due Date"
          type="date"
        />
      );

      const input = screen.getByLabelText(/due date/i);
      expect(input).toHaveAttribute('type', 'date');
    });
  });

  describe('Error Display', () => {
    it('should display error message when error and touched are provided', () => {
      render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email format"
          touched
        />
      );

      const errorMessage = screen.getByText('Invalid email format');
      expect(errorMessage).toBeInTheDocument();
    });

    it('should not display error message when touched is false', () => {
      render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email format"
          touched={false}
        />
      );

      const errorMessage = screen.queryByText('Invalid email format');
      expect(errorMessage).not.toBeInTheDocument();
    });

    it('should not display error message when error is not provided', () => {
      render(
        <FormField
          name="email"
          label="Email"
          touched
        />
      );

      const errorContainer = screen.queryByRole('alert');
      expect(errorContainer).not.toBeInTheDocument();
    });

    it('should display error icon when field has error', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched
        />
      );

      const errorIcon = container.querySelector('.text-red-600');
      expect(errorIcon).toBeInTheDocument();
      expect(errorIcon).toHaveTextContent('✕');
    });

    it('should highlight input with red border when error and touched', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched
        />
      );

      const input = container.querySelector('input');
      expect(input).toHaveClass('border-red-500');
    });

    it('should not highlight input with red border when no error', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          touched
        />
      );

      const input = container.querySelector('input');
      expect(input).toHaveClass('border-gray-300');
    });
  });

  describe('Event Handlers', () => {
    it('should call onChange handler when input value changes', async () => {
      const handleChange = jest.fn();
      const user = userEvent.setup();

      render(
        <FormField
          name="email"
          label="Email"
          onChange={handleChange}
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      await user.type(input, 'test@example.com');

      expect(handleChange).toHaveBeenCalled();
    });

    it('should call onBlur handler when input loses focus', async () => {
      const handleBlur = jest.fn();
      const user = userEvent.setup();

      render(
        <FormField
          name="email"
          label="Email"
          onBlur={handleBlur}
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      await user.click(input);
      await user.tab();

      expect(handleBlur).toHaveBeenCalled();
    });

    it('should update input value when value prop changes', () => {
      const { rerender } = render(
        <FormField
          name="email"
          label="Email"
          value="initial@example.com"
        />
      );

      let input = screen.getByRole('textbox', { name: /email/i }) as HTMLInputElement;
      expect(input.value).toBe('initial@example.com');

      rerender(
        <FormField
          name="email"
          label="Email"
          value="updated@example.com"
        />
      );

      input = screen.getByRole('textbox', { name: /email/i }) as HTMLInputElement;
      expect(input.value).toBe('updated@example.com');
    });
  });

  describe('Disabled State', () => {
    it('should disable input when disabled prop is true', () => {
      render(
        <FormField
          name="email"
          label="Email"
          disabled
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      expect(input).toBeDisabled();
    });

    it('should not disable input when disabled prop is false', () => {
      render(
        <FormField
          name="email"
          label="Email"
          disabled={false}
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      expect(input).not.toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper aria-invalid attribute when error exists', () => {
      render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    it('should have aria-invalid false when no error', () => {
      render(
        <FormField
          name="email"
          label="Email"
          touched
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      expect(input).toHaveAttribute('aria-invalid', 'false');
    });

    it('should have aria-describedby pointing to error message', () => {
      render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      expect(input).toHaveAttribute('aria-describedby', 'email-error');
    });

    it('should have aria-describedby pointing to helper text', () => {
      render(
        <FormField
          name="password"
          label="Password"
          helperText="Must be at least 8 characters"
        />
      );

      const input = screen.getByLabelText(/password/i);
      expect(input).toHaveAttribute('aria-describedby', 'password-helper');
    });

    it('should associate label with input using htmlFor', () => {
      render(
        <FormField
          name="email"
          label="Email Address"
        />
      );

      const label = screen.getByText('Email Address');
      expect(label).toHaveAttribute('for', 'email');
    });
  });

  describe('CSS Classes', () => {
    it('should apply custom container class', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          containerClassName="custom-container"
        />
      );

      const fieldContainer = container.querySelector('.custom-container');
      expect(fieldContainer).toBeInTheDocument();
    });

    it('should apply custom label class', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          labelClassName="custom-label"
        />
      );

      const label = container.querySelector('.custom-label');
      expect(label).toBeInTheDocument();
    });

    it('should apply custom input class', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          inputClassName="custom-input"
        />
      );

      const input = container.querySelector('.custom-input');
      expect(input).toBeInTheDocument();
    });

    it('should apply custom error class', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched
          errorClassName="custom-error"
        />
      );

      const errorContainer = container.querySelector('.custom-error');
      expect(errorContainer).toBeInTheDocument();
    });
  });

  describe('Integration with Form Validation', () => {
    it('should work with form validation flow', async () => {
      const handleChange = jest.fn();
      const handleBlur = jest.fn();
      const user = userEvent.setup();

      render(
        <FormField
          name="email"
          label="Email"
          type="email"
          error="Invalid email format"
          touched={false}
          onChange={handleChange}
          onBlur={handleBlur}
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });

      // Type in the field
      await user.type(input, 'test@example.com');
      expect(handleChange).toHaveBeenCalled();

      // Blur the field
      await user.click(input);
      await user.tab();
      expect(handleBlur).toHaveBeenCalled();
    });

    it('should display error only after field is touched', () => {
      const { rerender } = render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched={false}
        />
      );

      let errorMessage = screen.queryByText('Invalid email');
      expect(errorMessage).not.toBeInTheDocument();

      rerender(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched
        />
      );

      errorMessage = screen.getByText('Invalid email');
      expect(errorMessage).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty error string', () => {
      render(
        <FormField
          name="email"
          label="Email"
          error=""
          touched
        />
      );

      const errorContainer = screen.queryByRole('alert');
      expect(errorContainer).not.toBeInTheDocument();
    });

    it('should handle undefined error', () => {
      render(
        <FormField
          name="email"
          label="Email"
          error={undefined}
          touched
        />
      );

      const errorContainer = screen.queryByRole('alert');
      expect(errorContainer).not.toBeInTheDocument();
    });

    it('should handle very long error messages', () => {
      const longError = 'This is a very long error message that should still display correctly in the form field component';

      render(
        <FormField
          name="email"
          label="Email"
          error={longError}
          touched
        />
      );

      const errorMessage = screen.getByText(longError);
      expect(errorMessage).toBeInTheDocument();
    });

    it('should handle special characters in label', () => {
      render(
        <FormField
          name="email"
          label="Email & Contact Info"
        />
      );

      const label = screen.getByText('Email & Contact Info');
      expect(label).toBeInTheDocument();
    });

    it('should forward ref correctly', () => {
      const ref = React.createRef<HTMLInputElement>();

      render(
        <FormField
          ref={ref}
          name="email"
          label="Email"
        />
      );

      expect(ref.current).toBeInstanceOf(HTMLInputElement);
      expect(ref.current?.name).toBe('email');
    });
  });

  describe('Multiple Input Types', () => {
    const inputTypes = [
      { type: 'text', label: 'Text' },
      { type: 'email', label: 'Email' },
      { type: 'password', label: 'Password' },
      { type: 'number', label: 'Number' },
      { type: 'date', label: 'Date' },
      { type: 'tel', label: 'Telephone' },
      { type: 'url', label: 'URL' },
    ];

    inputTypes.forEach(({ type, label }) => {
      it(`should render ${label} input type correctly`, () => {
        const { container } = render(
          <FormField
            name={type}
            label={label}
            type={type}
          />
        );

        const input = container.querySelector('input');
        expect(input).toHaveAttribute('type', type);
      });
    });
  });

  describe('Focus and Blur Behavior', () => {
    it('should apply focus ring on focus', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FormField
          name="email"
          label="Email"
        />
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      await user.click(input);

      expect(input).toHaveFocus();
      expect(input).toHaveClass('focus:ring-2');
    });

    it('should have correct focus ring color for valid field', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
        />
      );

      const input = container.querySelector('input');
      expect(input).toHaveClass('focus:ring-dental-700');
    });

    it('should have correct focus ring color for invalid field', () => {
      const { container } = render(
        <FormField
          name="email"
          label="Email"
          error="Invalid email"
          touched
        />
      );

      const input = container.querySelector('input');
      expect(input).toHaveClass('focus:ring-red-500');
    });
  });
});
