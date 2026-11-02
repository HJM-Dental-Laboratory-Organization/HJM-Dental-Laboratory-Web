# Loading Components

Loading components for displaying loading states and skeleton placeholders.

## Components

### Spinner

A rotating spinner component for displaying loading indicators.

#### Features

- Multiple size options (small, medium, large)
- Overlay mode for full-screen loading
- Inline mode for inline loading indicators
- Smooth rotation animation
- Accessibility features (ARIA labels)
- Custom styling with Tailwind CSS

#### Props

| Prop        | Type                             | Default     | Description                               |
| ----------- | -------------------------------- | ----------- | ----------------------------------------- |
| `size`      | `'small' \| 'medium' \| 'large'` | `'medium'`  | Size of the spinner                       |
| `overlay`   | `boolean`                        | `false`     | Whether to display as full-screen overlay |
| `className` | `string`                         | `''`        | Custom CSS classes                        |
| `message`   | `string`                         | `undefined` | Loading message to display                |
| `ariaLabel` | `string`                         | `'Loading'` | ARIA label for accessibility              |

#### Usage Examples

**Inline Spinner**

```tsx
import { Spinner } from '@/shared/components'

export function MyComponent() {
  const [isLoading, setIsLoading] = useState(false)

  return (
    <div>{isLoading ? <Spinner size="medium" message="Loading..." /> : <div>Content</div>}</div>
  )
}
```

**Full-Screen Overlay**

```tsx
import { Spinner } from '@/shared/components'

export function MyComponent() {
  const [isLoading, setIsLoading] = useState(false)

  return (
    <>
      {isLoading && <Spinner overlay size="large" message="Processing..." />}
      <div>Content</div>
    </>
  )
}
```

**Different Sizes**

```tsx
<Spinner size="small" message="Small" />
<Spinner size="medium" message="Medium" />
<Spinner size="large" message="Large" />
```

### Skeleton

A skeleton loading component for displaying placeholder content while data is loading.

#### Features

- Multiple variant types (text, circular, rectangular)
- Customizable dimensions
- Shimmer animation
- Multiple lines support for text skeleton
- Accessibility features
- Custom styling with Tailwind CSS

#### Props

| Prop           | Type                                       | Default         | Description                                    |
| -------------- | ------------------------------------------ | --------------- | ---------------------------------------------- |
| `width`        | `string \| number`                         | `'100%'`        | Width of the skeleton                          |
| `height`       | `string \| number`                         | `'1rem'`        | Height of the skeleton                         |
| `borderRadius` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'full'` | `'md'`          | Border radius                                  |
| `className`    | `string`                                   | `''`            | Custom CSS classes                             |
| `lines`        | `number`                                   | `1`             | Number of lines to display (for text skeleton) |
| `variant`      | `'text' \| 'circular' \| 'rectangular'`    | `'rectangular'` | Variant type                                   |

#### Usage Examples

**Text Skeleton**

```tsx
import { Skeleton } from '@/shared/components'

export function MyComponent() {
  return (
    <div>
      <Skeleton variant="text" width="100%" height="1rem" />
      <Skeleton variant="text" width="100%" height="1rem" />
    </div>
  )
}
```

**Circular Skeleton (Avatar)**

```tsx
import { Skeleton } from '@/shared/components'

export function MyComponent() {
  return <Skeleton variant="circular" width={48} height={48} />
}
```

**Multiple Lines**

```tsx
import { Skeleton } from '@/shared/components'

export function MyComponent() {
  return <Skeleton variant="text" width="100%" height="1rem" lines={3} />
}
```

**Card Skeleton**

```tsx
import { Skeleton } from '@/shared/components'

export function CardSkeleton() {
  return (
    <div className="space-y-4 p-4 border rounded-lg">
      <Skeleton variant="rectangular" width="100%" height={200} />
      <Skeleton variant="text" width="100%" height="1.5rem" />
      <Skeleton variant="text" width="80%" height="1rem" />
    </div>
  )
}
```

## Accessibility

Both components include proper accessibility features:

- **Spinner**: Uses `role="status"` and `aria-label` for screen readers
- **Skeleton**: Uses `role="status"` and `aria-label` for screen readers

## Styling

Both components use Tailwind CSS for styling and support custom classes:

```tsx
<Spinner className="my-custom-class" />
<Skeleton className="my-custom-class" />
```

## Animation

- **Spinner**: Uses `animate-spin` for continuous rotation
- **Skeleton**: Uses `animate-pulse` for shimmer effect

## Testing

Both components include comprehensive test suites:

- `Spinner.test.tsx`: Tests for Spinner component
- `Skeleton.test.tsx`: Tests for Skeleton component

Run tests with:

```bash
npm test -- Spinner.test.tsx
npm test -- Skeleton.test.tsx
```

## Related Components

- [Alert](../Alerts/README.md) - For displaying alerts and notifications
- [Toast](../Alerts/README.md) - For displaying toast notifications
- [Modal](../Modals/README.md) - For displaying modal dialogs

## Requirements

Validates: Requirements 13 (Error Handling and User Feedback)

- THE System SHALL display loading indicators during API calls
- THE System SHALL display "No data" message when list is empty
