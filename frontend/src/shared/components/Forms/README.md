# Form Components

This directory contains reusable form components for the HJM Dental Laboratory Management System frontend.

## Components

### FormField

A reusable form field component that wraps input fields with label and error display.

**Features:**

- Renders input field with label
- Displays validation errors below field
- Highlights invalid fields with red border
- Supports different input types (text, email, password, number, date, etc.)
- Shows error icon when field has errors
- Supports required field indicator
- Integrates with form validation system
- Full accessibility support (ARIA labels, descriptions)
- Customizable styling with Tailwind CSS

**Props:**

- `name` (string, required): Field name for form integration
- `label` (string, required): Label text displayed above the field
- `type` (string, default: 'text'): Input type (text, email, password, number, date, etc.)
- `value` (string | number): Current field value
- `error` (string): Error message to display below the field
- `touched` (boolean, default: false): Whether the field has been touched by the user
- `onChange` (function): Change event handler
- `onBlur` (function): Blur event handler
- `required` (boolean, default: false): Whether the field is required
- `placeholder` (string): Placeholder text
- `disabled` (boolean, default: false): Whether the field is disabled
- `helperText` (string): Helper text displayed below the field
- `containerClassName` (string): Additional CSS classes for the container
- `labelClassName` (string): Additional CSS classes for the label
- `inputClassName` (string): Additional CSS classes for the input
- `errorClassName` (string): Additional CSS classes for the error message

**Usage Example:**

```tsx
import { FormField } from '@/shared/components'
import { useForm } from '@/shared/hooks'
import { validateEmail, validatePassword } from '@/shared/utils/validators'

function LoginForm() {
  const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useForm({
    initialValues: { email: '', password: '' },
    validators: {
      email: (value) => validateEmail(value).error,
      password: (value) => validatePassword(value).error,
    },
    onSubmit: async (values) => {
      await api.post('/auth/login', values)
    },
  })

  return (
    <form onSubmit={handleSubmit}>
      <FormField
        name="email"
        label="Email Address"
        type="email"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.email}
        touched={touched.email}
        required
        placeholder="Enter your email"
      />

      <FormField
        name="password"
        label="Password"
        type="password"
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.password}
        touched={touched.password}
        required
        placeholder="Enter your password"
        helperText="Must be at least 8 characters"
      />

      <button type="submit">Login</button>
    </form>
  )
}
```

**Validation Integration:**

The FormField component works seamlessly with the `useForm` hook and validator functions:

```tsx
import { validateEmail, validatePassword, validateRequired } from '@/shared/utils/validators'

const { values, errors, touched, handleChange, handleBlur } = useForm({
  initialValues: { email: '', password: '' },
  validators: {
    email: (value) => validateEmail(value).error,
    password: (value) => validatePassword(value).error,
  },
})
```

**Styling:**

The component uses Tailwind CSS for styling and supports:

- Red border for invalid fields
- Red focus ring for invalid fields
- Green/blue focus ring for valid fields
- Error icon (✕) next to error messages
- Required field indicator (\*)
- Helper text below the field

**Accessibility:**

The component includes full accessibility support:

- Proper `aria-invalid` attribute
- `aria-describedby` for error messages and helper text
- Label associated with input using `htmlFor`
- Semantic HTML structure
- Keyboard navigation support

**Testing:**

The component includes comprehensive tests covering:

- Rendering (label, input, placeholder, required indicator)
- Input types (text, email, password, number, date, tel, url)
- Error display (error message, error icon, red border)
- Event handlers (onChange, onBlur)
- Disabled state
- Accessibility (aria-invalid, aria-describedby, label association)
- CSS classes (custom styling)
- Form validation integration
- Edge cases (empty error, undefined error, long messages)
- Focus and blur behavior

Run tests with:

```bash
npm test -- FormField.test.tsx
```

## Requirements

This component validates the following requirements:

- **Requirement 12: Form Validation**
  - Display validation errors below each field
  - Highlight invalid fields with red border
  - Show validation errors in real-time as user types
  - Support different field types

## Future Components

Planned form components:

- `FormError`: Standalone error message display
- `FormSubmitButton`: Submit button with loading state
- `Form`: Form wrapper with validation
- `FormGroup`: Group related form fields
- `FormCheckbox`: Checkbox input
- `FormRadio`: Radio button input
- `FormSelect`: Select dropdown
- `FormTextarea`: Textarea input
