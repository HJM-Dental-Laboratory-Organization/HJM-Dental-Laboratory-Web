# Tailwind CSS Configuration Guide

## Overview

This document describes the Tailwind CSS configuration for the HJM Dental Laboratory Management System frontend. The configuration is optimized for responsive design, accessibility, and the dental theme.

## Configuration Files

### 1. `tailwind.config.js`
Main Tailwind CSS configuration file that defines:
- Content paths for component scanning
- Theme customization (colors, spacing, typography, etc.)
- Responsive breakpoints
- Custom animations and keyframes
- Plugins

### 2. `postcss.config.js`
PostCSS configuration that processes Tailwind directives:
- Tailwind CSS plugin
- Autoprefixer for vendor prefixes

### 3. `src/styles/globals.css`
Global CSS file that:
- Imports Tailwind directives (@tailwind base, components, utilities)
- Defines CSS custom properties (variables)
- Implements responsive utility classes
- Provides dental theme-specific styles

### 4. `vite.config.ts`
Vite configuration that:
- Integrates React plugin
- Configures development server
- Sets up API proxy for backend

## Responsive Breakpoints

The configuration uses a mobile-first approach with the following breakpoints:

```
sm:  640px   - Small devices (landscape phones)
md:  768px   - Tablet devices (768px - 1023px)
lg:  1024px  - Desktop devices (1024px+)
xl:  1280px  - Large desktop
2xl: 1536px  - Extra large desktop
```

### Mobile-First Design Approach

1. **Base styles** are for mobile (320px - 767px)
2. **sm:** prefix for small devices (640px+)
3. **md:** prefix for tablets (768px+)
4. **lg:** prefix for desktops (1024px+)

Example:
```html
<!-- Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <!-- content -->
</div>
```

## Theme Customization

### Colors

#### Dental Theme Colors
- **dental-700**: Primary dental blue (#0066cc)
- **teal-700**: Accent teal (#00a8a8)
- **success**: Green (#10b981)
- **warning**: Amber (#f59e0b)
- **error**: Red (#ef4444)
- **info**: Blue (#3b82f6)

#### Usage
```html
<!-- Using dental colors -->
<button class="bg-dental-700 text-white hover:bg-dental-800">
  Primary Button
</button>

<!-- Using semantic colors -->
<div class="bg-success text-white">Success Message</div>
<div class="bg-warning text-white">Warning Message</div>
<div class="bg-error text-white">Error Message</div>
```

### Spacing

Consistent spacing scale:
```
xs: 0.25rem (4px)
sm: 0.5rem  (8px)
md: 1rem    (16px)
lg: 1.5rem  (24px)
xl: 2rem    (32px)
2xl: 3rem   (48px)
3xl: 4rem   (64px)
```

### Typography

#### Font Sizes
```
xs:  0.75rem   (12px)
sm:  0.875rem  (14px)
base: 1rem     (16px)
lg:  1.125rem  (18px)
xl:  1.25rem   (20px)
2xl: 1.5rem    (24px)
3xl: 1.875rem  (30px)
4xl: 2.25rem   (36px)
```

#### Font Weights
```
light:     300
normal:    400
medium:    500
semibold:  600
bold:      700
```

#### Line Heights
```
tight:    1.25
normal:   1.5
relaxed:  1.75
```

### Border Radius

```
sm:   0.25rem
md:   0.5rem
lg:   0.75rem
xl:   1rem
2xl:  1.5rem
full: 9999px
```

### Shadows

```
sm:  0 1px 2px 0 rgba(0, 0, 0, 0.05)
md:  0 4px 6px -1px rgba(0, 0, 0, 0.1)
lg:  0 10px 15px -3px rgba(0, 0, 0, 0.1)
xl:  0 20px 25px -5px rgba(0, 0, 0, 0.1)
2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25)
```

## Responsive Utility Classes

### Container Utilities

```html
<!-- Responsive container with max-width -->
<div class="container-responsive">
  <!-- Content -->
</div>

<!-- Specific max-width containers -->
<div class="container-lg"><!-- max-width: 32rem --></div>
<div class="container-xl"><!-- max-width: 36rem --></div>
<div class="container-2xl"><!-- max-width: 42rem --></div>
```

### Grid Utilities

```html
<!-- Responsive grid: 1 col mobile, 2 cols tablet, 3 cols desktop -->
<div class="grid-responsive">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</div>

<!-- 2-column responsive grid -->
<div class="grid-responsive-2">
  <div>Item 1</div>
  <div>Item 2</div>
</div>

<!-- 3-column responsive grid -->
<div class="grid-responsive-3">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</div>
```

### Flex Utilities

```html
<!-- Responsive flex: column on mobile, row on tablet+ -->
<div class="flex-responsive">
  <div>Item 1</div>
  <div>Item 2</div>
</div>
```

### Text Utilities

```html
<!-- Responsive text sizes -->
<p class="text-responsive-sm">Small responsive text</p>
<p class="text-responsive-base">Base responsive text</p>
<p class="text-responsive-lg">Large responsive text</p>

<!-- Responsive headings -->
<h1 class="heading-responsive-sm">Small heading</h1>
<h1 class="heading-responsive-md">Medium heading</h1>
<h1 class="heading-responsive-lg">Large heading</h1>
```

### Padding & Margin Utilities

```html
<!-- Responsive padding -->
<div class="p-responsive">Responsive padding</div>
<div class="px-responsive">Responsive horizontal padding</div>
<div class="py-responsive">Responsive vertical padding</div>

<!-- Responsive margin -->
<div class="m-responsive">Responsive margin</div>
<div class="mx-responsive">Responsive horizontal margin</div>
<div class="my-responsive">Responsive vertical margin</div>
```

### Visibility Utilities

```html
<!-- Hidden on mobile, visible on tablet+ -->
<div class="hidden-mobile">Visible on tablet and desktop</div>

<!-- Visible on mobile, hidden on tablet+ -->
<div class="visible-mobile">Only visible on mobile</div>

<!-- Hidden on tablet, visible on desktop -->
<div class="hidden-tablet">Visible on desktop</div>

<!-- Hidden on desktop, visible on mobile/tablet -->
<div class="visible-desktop">Only visible on mobile/tablet</div>
```

### Touch-Friendly Utilities

```html
<!-- Minimum 44x44px touch target -->
<button class="btn-touch">Touch-friendly button</button>
```

## Component Utilities

### Card Component

```html
<div class="card-responsive">
  <h2 class="heading-responsive-md">Card Title</h2>
  <p>Card content</p>
</div>
```

### Table Component

```html
<div class="table-responsive">
  <table>
    <thead>
      <tr>
        <th>Header 1</th>
        <th>Header 2</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Data 1</td>
        <td>Data 2</td>
      </tr>
    </tbody>
  </table>
</div>
```

### Form Component

```html
<form class="form-responsive">
  <input type="text" placeholder="Field 1" />
  <input type="text" placeholder="Field 2" />
  <input type="text" placeholder="Full width field" class="form-responsive-full" />
</form>
```

### Modal Component

```html
<div class="modal-responsive">
  <div class="modal-content-responsive">
    <h2>Modal Title</h2>
    <p>Modal content</p>
  </div>
</div>
```

### Button Group

```html
<div class="button-group-responsive">
  <button>Button 1</button>
  <button>Button 2</button>
  <button>Button 3</button>
</div>
```

## Animations

### Available Animations

```
fade-in       - Fade in animation
fade-out      - Fade out animation
slide-in-up   - Slide in from bottom
slide-in-down - Slide in from top
slide-in-left - Slide in from left
slide-in-right - Slide in from right
scale-in      - Scale in animation
scale-out     - Scale out animation
accordion-down - Accordion expand
accordion-up  - Accordion collapse
```

### Usage

```html
<!-- Apply animation -->
<div class="animate-fade-in">Fading in</div>
<div class="animate-slide-in-up">Sliding in from bottom</div>
<div class="animate-scale-in">Scaling in</div>
```

## Hover Effects

### Available Hover Effects

```html
<!-- Scale on hover -->
<button class="hover-scale">Hover to scale</button>

<!-- Shadow on hover -->
<div class="hover-shadow">Hover for shadow</div>

<!-- Lift on hover (scale + shadow) -->
<div class="hover-lift">Hover to lift</div>

<!-- Opacity on hover -->
<div class="hover-opacity">Hover for opacity</div>

<!-- Color change on hover -->
<div class="hover-color">Hover for color change</div>

<!-- Background color change on hover -->
<div class="hover-bg">Hover for background change</div>

<!-- Border color change on hover -->
<div class="hover-border">Hover for border change</div>
```

## State Utilities

### Disabled State

```html
<button class="disabled-state">Disabled button</button>
```

### Loading State

```html
<div class="loading-state">Loading...</div>
```

### Error State

```html
<input class="error-state" />
```

### Success State

```html
<div class="success-state">Success!</div>
```

### Warning State

```html
<div class="warning-state">Warning!</div>
```

### Info State

```html
<div class="info-state">Info</div>
```

## Accessibility Features

### Focus Styles

All interactive elements have focus styles for keyboard navigation:

```html
<button>Keyboard accessible button</button>
```

### Touch-Friendly Sizes

All buttons and links have minimum 44x44px touch targets:

```html
<button class="btn-touch">Touch-friendly</button>
```

### Color Contrast

All color combinations meet WCAG AA standards for color contrast.

### Semantic HTML

Use semantic HTML elements for better accessibility:

```html
<header>Header content</header>
<nav>Navigation</nav>
<main>Main content</main>
<aside>Sidebar</aside>
<footer>Footer</footer>
```

## Dark Mode

Dark mode is supported using the `dark` class:

```html
<!-- Enable dark mode -->
<html class="dark">
  <!-- Content -->
</html>
```

### Dark Mode Colors

Dark mode colors are automatically applied when the `dark` class is present:

```html
<!-- Light mode -->
<div class="bg-white text-black">Light mode</div>

<!-- Dark mode -->
<div class="dark:bg-gray-900 dark:text-white">Dark mode</div>
```

## Best Practices

### 1. Mobile-First Approach

Always start with mobile styles and add responsive prefixes for larger screens:

```html
<!-- Good: Mobile-first -->
<div class="text-sm md:text-base lg:text-lg">
  Responsive text
</div>

<!-- Avoid: Desktop-first -->
<div class="text-lg md:text-base sm:text-sm">
  Not mobile-first
</div>
```

### 2. Use Responsive Utilities

Use responsive utility classes instead of custom media queries:

```html
<!-- Good: Using Tailwind utilities -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  <!-- content -->
</div>

<!-- Avoid: Custom CSS -->
<div class="custom-grid">
  <!-- content -->
</div>
```

### 3. Consistent Spacing

Use the spacing scale consistently:

```html
<!-- Good: Using spacing scale -->
<div class="p-4 md:p-6 lg:p-8">
  Content with consistent spacing
</div>

<!-- Avoid: Arbitrary values -->
<div style="padding: 17px;">
  Inconsistent spacing
</div>
```

### 4. Semantic Colors

Use semantic color names instead of arbitrary colors:

```html
<!-- Good: Semantic colors -->
<button class="bg-dental-700 text-white">Primary</button>
<div class="bg-success text-white">Success</div>
<div class="bg-error text-white">Error</div>

<!-- Avoid: Arbitrary colors -->
<button class="bg-blue-500">Button</button>
```

### 5. Accessibility

Always consider accessibility:

```html
<!-- Good: Accessible button -->
<button class="btn-touch focus:ring-2 focus:ring-dental-700">
  Accessible button
</button>

<!-- Avoid: Small, inaccessible button -->
<button class="px-2 py-1">Small button</button>
```

## Troubleshooting

### Styles Not Applied

1. Check that the file is in the `content` paths in `tailwind.config.js`
2. Verify the class name is correct
3. Check for conflicting CSS
4. Clear the build cache: `rm -rf dist/` and rebuild

### Responsive Classes Not Working

1. Verify the breakpoint prefix is correct (sm, md, lg, xl, 2xl)
2. Check that the base style is defined
3. Ensure mobile-first approach is used

### Colors Not Showing

1. Check that the color is defined in the theme
2. Verify the color name is correct
3. Check for conflicting CSS

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Tailwind CSS Configuration](https://tailwindcss.com/docs/configuration)
- [Responsive Design](https://tailwindcss.com/docs/responsive-design)
- [Dark Mode](https://tailwindcss.com/docs/dark-mode)
- [Accessibility](https://tailwindcss.com/docs/accessibility)
