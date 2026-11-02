# Frontend Tech Stack - HJM Dental Laboratory

## Overview

The frontend is built with a modern, professional tech stack optimized for a dental laboratory management system. It follows a feature-based architecture mirroring the backend structure.

## Core Technologies

### Framework & Build

- **React 18.2.0** - UI library for building components
- **Vite 7.1.7** - Fast build tool and dev server
- **TypeScript 5.9.3** - Type-safe JavaScript
- **React Router v6.20.0** - Client-side routing

### Styling & UI

- **Tailwind CSS 3.3.0** - Utility-first CSS framework
- **Shadcn/ui** - Pre-built, accessible components
- **Radix UI** - Headless component library
- **Framer Motion 10.16.0** - Animation library
- **Lucide React 0.553.0** - Icon library
- **React Icons 4.12.0** - Additional icons

### State Management

- **React Context API** - Built-in state management
- **Custom Hooks** - Reusable logic encapsulation

### HTTP & API

- **Axios 1.6.0** - HTTP client with interceptors
- Request/response interceptors for auth
- Automatic error handling
- Request timeout and retry logic

### Forms & Validation

- **React Hook Form 7.48.0** - Efficient form state management
- **Zod 3.22.0** - TypeScript-first schema validation
- **@hookform/resolvers 3.3.0** - Zod resolver integration

### Data & Visualization

- **Recharts 2.10.0** - React charting library
- **@tanstack/react-table 8.10.0** - Headless table component
- **date-fns 2.30.0** - Date utility library

### Notifications & Feedback

- **Sonner 1.2.0** - Toast notifications
- **React Hot Toast** - Alternative notification system

### Testing

- **Vitest 1.0.0** - Unit testing framework
- **Jest 29.7.0** - Testing framework
- **@testing-library/react 14.1.0** - Component testing
- **@testing-library/jest-dom 6.1.5** - DOM matchers

### Code Quality

- **ESLint 9.36.0** - Code linting
- **Prettier 3.1.1** - Code formatting
- **TypeScript ESLint** - TypeScript linting

### Development

- **@vitejs/plugin-react 5.0.4** - React plugin for Vite
- **Tailwind CSS Animate** - Animation utilities
- **Class Variance Authority** - Component variant management
- **clsx & tailwind-merge** - Utility merging

## Dental-Themed Color Palette

```
Primary: #0066CC (Dental Blue)
Accent: #00A8A8 (Teal)
Success: #10B981 (Green)
Warning: #F59E0B (Orange)
Error: #EF4444 (Red)
```

## Architecture

```
Frontend Stack:
├── Build: Vite + React + TypeScript
├── Routing: React Router v6
├── State: React Context + Custom Hooks
├── HTTP: Axios with interceptors
├── Forms: React Hook Form + Zod
├── Styling: Tailwind CSS + Shadcn/ui
├── Charts: Recharts
├── Animations: Framer Motion
├── Notifications: Sonner
├── Testing: Vitest + React Testing Library
└── Code Quality: ESLint + Prettier
```

## Feature-Based Structure

```
src/
├── features/
│   ├── auth/              # Authentication
│   ├── clinics/           # Clinic management
│   ├── clients/           # Client management
│   ├── jobOrders/         # Job order management
│   ├── dashboard/         # Dashboard & analytics
│   ├── users/             # User management
│   ├── payments/          # Payment management
│   └── invitations/       # Invitation management
├── shared/
│   ├── components/        # Reusable components
│   ├── services/          # API services
│   ├── hooks/             # Custom hooks
│   ├── utils/             # Utilities
│   └── types/             # TypeScript types
├── context/               # React Context
├── styles/                # Global styles
└── App.tsx                # Main component
```

## Key Features

### 1. Component System

- Pre-built Shadcn/ui components
- Customizable with Tailwind CSS
- Accessible (WCAG compliant)
- Responsive design

### 2. Form Handling

- React Hook Form for state management
- Zod for schema validation
- Real-time validation feedback
- Error display

### 3. API Integration

- Axios HTTP client
- Request/response interceptors
- JWT token management
- Error handling

### 4. State Management

- React Context for global state
- Custom hooks for logic reuse
- localStorage persistence
- Atomic state updates

### 5. Styling

- Tailwind CSS utilities
- Dental-themed colors
- Dark mode support
- Responsive breakpoints

### 6. Data Visualization

- Recharts for charts/graphs
- React Table for data tables
- Pagination support
- Sorting and filtering

### 7. Testing

- Unit tests with Vitest
- Component tests with React Testing Library
- Integration tests
- E2E test support

## Installation & Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Run linter
npm run lint
```

## Environment Variables

```
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_NAME=HJM Dental Laboratory
VITE_APP_VERSION=1.0.0
VITE_LOG_LEVEL=debug
```

## Performance Optimizations

- Code splitting by feature
- Lazy loading for pages
- Image optimization
- CSS minification
- JavaScript minification
- API response caching
- Memoization for expensive computations
- Debouncing for search inputs

## Security Features

- Input validation and sanitization
- XSS prevention
- CSRF protection
- Secure token storage
- HTTPS in production
- Secure headers
- Proper error handling

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Color contrast compliance
- Screen reader support
- Focus indicators

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Development Workflow

1. Feature-based development
2. Component-driven design
3. Test-driven development
4. Code review process
5. Continuous integration
6. Automated testing
7. Performance monitoring

## Next Steps

1. Install dependencies: `npm install`
2. Configure environment variables
3. Start development server: `npm run dev`
4. Begin implementing features
5. Follow coding guidelines
6. Write tests for components
7. Maintain code quality

## Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Shadcn/ui](https://ui.shadcn.com)
- [React Hook Form](https://react-hook-form.com)
- [Zod](https://zod.dev)
- [Recharts](https://recharts.org)
- [Framer Motion](https://www.framer.com/motion)
