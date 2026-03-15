# Modal/Dialog Components

This directory contains reusable modal and dialog components for displaying content in modal overlays.

## Components

### Modal

A generic modal component for displaying custom content in a modal overlay.

**Features:**
- Customizable title and content
- Optional footer for actions/buttons
- Close on backdrop click (optional)
- Close on escape key (optional)
- Smooth animations
- Multiple size options (sm, md, lg, xl)
- Prevents body scroll when open
- Focus management and accessibility
- Keyboard support (Escape to close)

**Usage:**
```tsx
import { Modal } from '@/shared/components';
import { useState } from 'react';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Modal Title"
        size="md"
        footer={
          <>
            <button onClick={() => setIsOpen(false)}>Cancel</button>
            <button onClick={handleAction}>Action</button>
          </>
        }
      >
        <p>Modal content goes here</p>
      </Modal>
    </>
  );
}
```

**Props:**
- `isOpen` (boolean): Whether the modal is open
- `onClose` (function): Callback when modal should close
- `title` (string, optional): Modal title
- `children` (ReactNode): Modal content
- `closeOnBackdropClick` (boolean, optional): Close on backdrop click (default: true)
- `closeOnEscape` (boolean, optional): Close on escape key (default: true)
- `className` (string, optional): Custom CSS classes for modal container
- `contentClassName` (string, optional): Custom CSS classes for modal content
- `size` ('sm' | 'md' | 'lg' | 'xl', optional): Modal size (default: 'md')
- `footer` (ReactNode, optional): Footer content (typically buttons)
- `showCloseButton` (boolean, optional): Show close button (default: true)

### ConfirmDialog

A specialized confirmation dialog for delete/confirm operations.

**Features:**
- Pre-built confirmation and cancel buttons
- Loading state support
- Destructive action styling
- Optional description text
- Keyboard support (Enter to confirm, Escape to cancel)
- Prevents interaction during loading
- Accessibility features

**Usage:**
```tsx
import { ConfirmDialog } from '@/shared/components';
import { useState } from 'react';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteItem();
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Delete Item</button>
      
      <ConfirmDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Delete Item"
        message="Are you sure you want to delete this item?"
        description="This action cannot be undone."
        confirmText="Delete"
        confirmVariant="destructive"
        isLoading={isLoading}
        onConfirm={handleDelete}
      />
    </>
  );
}
```

**Props:**
- `isOpen` (boolean): Whether the dialog is open
- `onClose` (function): Callback when dialog should close
- `title` (string, optional): Dialog title (default: 'Confirm')
- `message` (string): Dialog message/content
- `confirmText` (string, optional): Confirmation button text (default: 'Confirm')
- `cancelText` (string, optional): Cancel button text (default: 'Cancel')
- `confirmVariant` ('default' | 'destructive', optional): Button variant (default: 'default')
- `onConfirm` (function): Callback when confirmed
- `onCancel` (function, optional): Callback when cancelled
- `isLoading` (boolean, optional): Whether confirmation is loading (default: false)
- `description` (string, optional): Optional description text
- `size` ('sm' | 'md' | 'lg' | 'xl', optional): Dialog size (default: 'md')

## Styling

All components use Tailwind CSS for styling with support for:
- Responsive design
- Smooth animations (fade-in, zoom-in)
- Color-coded variants (default, destructive)
- Focus indicators
- Disabled states

## Accessibility

All components include:
- ARIA labels and roles
- Keyboard navigation support (Escape to close)
- Focus management (focus trap, restore focus on close)
- Screen reader support
- Semantic HTML
- Proper button semantics

## Integration

### With Button Component

The ConfirmDialog uses the Button component for consistent styling:

```tsx
import { Button } from '@/shared/components/ui/button';

// Buttons are automatically styled based on variant
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
```

### With Notification Context

You can combine modals with notifications for better UX:

```tsx
import { useNotification } from '@/context/NotificationContext';

function MyComponent() {
  const { addNotification } = useNotification();
  const [isOpen, setIsOpen] = useState(false);

  const handleConfirm = async () => {
    try {
      await deleteItem();
      addNotification('Item deleted successfully', 'success');
      setIsOpen(false);
    } catch (error) {
      addNotification('Failed to delete item', 'error');
    }
  };

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="Delete Item"
      message="Are you sure?"
      onConfirm={handleConfirm}
    />
  );
}
```

## Testing

Each component includes comprehensive tests covering:
- Rendering and display
- User interactions (click, keyboard)
- State management
- Accessibility features
- Loading states
- Edge cases

Run tests with:
```bash
npm test -- --testPathPatterns="Modals"
```

## Examples

### Simple Confirmation

```tsx
<ConfirmDialog
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirm Action"
  message="Do you want to proceed?"
  onConfirm={() => console.log('Confirmed')}
/>
```

### Delete with Loading

```tsx
<ConfirmDialog
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Delete Item"
  message="This item will be permanently deleted."
  confirmText="Delete"
  confirmVariant="destructive"
  isLoading={isDeleting}
  onConfirm={handleDelete}
/>
```

### Custom Modal Content

```tsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Settings"
  size="lg"
  footer={
    <>
      <Button variant="outline" onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleSave}>Save</Button>
    </>
  }
>
  <form className="space-y-4">
    <FormField name="setting1" label="Setting 1" />
    <FormField name="setting2" label="Setting 2" />
  </form>
</Modal>
```

### Modal with Description

```tsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Information"
  size="md"
>
  <div className="space-y-4">
    <h3 className="font-semibold">Important Information</h3>
    <p>This is important information that the user should know.</p>
  </div>
</Modal>
```
