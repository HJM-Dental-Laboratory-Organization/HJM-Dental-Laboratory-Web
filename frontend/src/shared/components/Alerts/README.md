# Alerts Components

This directory contains reusable notification and alert components for displaying user feedback.

## Components

### Toast

Temporary notification messages that auto-dismiss after a specified duration.

**Features:**
- Auto-dismiss after 3 seconds (configurable)
- Manual dismiss button
- Smooth slide-in/out animations
- Support for success, error, warning, and info types
- Accessibility features (ARIA labels, role attributes)

**Usage:**
```tsx
import { Toast } from '@/shared/components';

<Toast
  id="notification-1"
  type="success"
  message="Operation completed successfully"
  duration={3000}
  onDismiss={() => console.log('dismissed')}
/>
```

**Props:**
- `id` (string): Unique identifier for the toast
- `type` ('success' | 'error' | 'warning' | 'info'): Notification type
- `message` (string): Notification message
- `duration` (number, optional): Auto-dismiss duration in ms (default: 3000)
- `onDismiss` (function, optional): Callback when dismissed

### Alert

Persistent alert messages that remain visible until manually dismissed.

**Features:**
- Persistent display until dismissed
- Optional title and message
- Dismissible or permanent alerts
- Support for success, error, warning, and info types
- Accessibility features

**Usage:**
```tsx
import { Alert } from '@/shared/components';

<Alert
  type="error"
  title="Error"
  message="Something went wrong"
  dismissible={true}
  onDismiss={() => console.log('dismissed')}
/>
```

**Props:**
- `id` (string, optional): Unique identifier
- `type` ('success' | 'error' | 'warning' | 'info'): Alert type
- `title` (string, optional): Alert title
- `message` (string): Alert message
- `dismissible` (boolean, optional): Show dismiss button (default: true)
- `onDismiss` (function, optional): Callback when dismissed
- `className` (string, optional): Custom CSS classes

### ToastContainer

Container component for displaying multiple toasts with positioning control.

**Features:**
- Displays multiple toasts with stacking
- Configurable position (top/bottom, left/center/right)
- Max toasts limit
- Integrates with NotificationContext

**Usage:**
```tsx
import { ToastContainer } from '@/shared/components';

<ToastContainer
  position="top-right"
  maxToasts={5}
/>
```

**Props:**
- `position` (string, optional): Toast position (default: 'top-right')
  - 'top-left', 'top-center', 'top-right'
  - 'bottom-left', 'bottom-center', 'bottom-right'
- `maxToasts` (number, optional): Maximum toasts to display (default: 5)

### ErrorBoundary

React error boundary component that catches and displays errors.

**Features:**
- Catches React component errors
- Displays user-friendly error message
- Recovery options (Try Again, Reload Page)
- Development mode error details
- Optional custom fallback UI

**Usage:**
```tsx
import { ErrorBoundary } from '@/shared/components';

<ErrorBoundary
  onError={(error, errorInfo) => console.log(error)}
  fallback={<CustomErrorUI />}
>
  <YourComponent />
</ErrorBoundary>
```

**Props:**
- `children` (ReactNode): Components to wrap
- `fallback` (ReactNode, optional): Custom error UI
- `onError` (function, optional): Error callback

## Integration with NotificationContext

The Toast and ToastContainer components integrate with the NotificationContext for centralized notification management.

**Setup:**
```tsx
import { NotificationProvider } from '@/context/NotificationContext';
import { ToastContainer } from '@/shared/components';

function App() {
  return (
    <NotificationProvider>
      <ToastContainer position="top-right" />
      <YourApp />
    </NotificationProvider>
  );
}
```

**Usage:**
```tsx
import { useNotification } from '@/context/NotificationContext';

function MyComponent() {
  const { addNotification } = useNotification();

  const handleSuccess = () => {
    addNotification('Operation successful!', 'success', 3000);
  };

  return <button onClick={handleSuccess}>Do Something</button>;
}
```

## Styling

All components use Tailwind CSS for styling with support for:
- Color-coded types (green for success, red for error, yellow for warning, blue for info)
- Smooth animations (slide-in/out, fade)
- Responsive design
- Dark mode support (can be extended)

## Accessibility

All components include:
- ARIA labels and roles
- Keyboard navigation support
- Focus indicators
- Screen reader support
- Semantic HTML

## Testing

Each component includes comprehensive tests covering:
- Rendering and display
- User interactions
- Accessibility features
- Edge cases
- Error handling

Run tests with:
```bash
npm test -- --testPathPatterns="Alerts"
```
