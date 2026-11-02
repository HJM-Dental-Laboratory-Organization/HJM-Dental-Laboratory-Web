# HJM Dental Laboratory Management System - Frontend

A modern, production-ready React application for managing dental laboratory operations. Built with React 18, TypeScript, Vite, and Tailwind CSS, featuring a comprehensive feature-based architecture with authentication, clinic management, client management, job order tracking, dashboard analytics, and more.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Development](#development)
- [Testing](#testing)
- [Building](#building)
- [Deployment](#deployment)
- [Architecture](#architecture)
- [API Integration](#api-integration)
- [Code Standards](#code-standards)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Resources](#resources)

## Overview

The HJM Dental Laboratory Management System frontend is a comprehensive web application designed to streamline dental laboratory operations. It provides an intuitive interface for managing clinics, clients, job orders, payments, users, and invitations with real-time analytics and reporting capabilities.

### Key Highlights

- **Feature-Based Architecture**: Organized into self-contained feature modules for maintainability
- **Type-Safe**: Full TypeScript support for better code quality and IDE support
- **Responsive Design**: Mobile-first approach supporting all screen sizes
- **Comprehensive Testing**: Unit, integration, and E2E test coverage
- **Production-Ready**: Optimized builds, security best practices, and error handling
- **Accessible**: WCAG compliant with semantic HTML and ARIA labels
- **Performance**: Code splitting, lazy loading, and caching strategies

## Features

### Core Features

- **Authentication & Authorization**
  - Secure login with email and password
  - User registration with invitation codes
  - Password reset functionality
  - Role-based access control (Admin, Staff, Technician)
  - JWT token management with automatic refresh

- **Clinic Management**
  - Create, read, update, and delete clinics
  - Filter and sort clinics
  - Pagination support
  - Search functionality

- **Client Management**
  - Manage dental clinic clients
  - Associate clients with clinics
  - Track client contact information
  - Filter, sort, and search clients

- **Job Order Management**
  - Create and track job orders
  - Update job order status
  - Filter by status, client, and date range
  - View job order history and details
  - Pagination and search support

- **Dashboard Analytics**
  - Real-time statistics and metrics
  - Job order breakdown by status
  - Completion rate tracking
  - Date range filtering
  - Visual charts and graphs

- **User Management**
  - Create and manage user accounts
  - Assign roles and permissions
  - Manage user status (active, inactive, suspended)
  - Filter and sort users

- **Payment Management**
  - Record and track payments
  - Update payment status
  - Filter by status and date range
  - Associate payments with job orders

- **Invitation Management**
  - Create invitation codes for new users
  - Track invitation status
  - Copy invitation codes to clipboard
  - Manage invitation expiration

## Technology Stack

### Core Technologies

| Category          | Technology      | Version      |
| ----------------- | --------------- | ------------ |
| **Framework**     | React           | 18.2.0       |
| **Language**      | TypeScript      | 5.9.3        |
| **Build Tool**    | Vite            | 7.1.7        |
| **Routing**       | React Router    | 6.20.0       |
| **Styling**       | Tailwind CSS    | 3.3.0        |
| **UI Components** | Shadcn/ui       | Latest       |
| **HTTP Client**   | Axios           | 1.6.0        |
| **Forms**         | React Hook Form | 7.48.0       |
| **Validation**    | Zod             | 3.22.0       |
| **Charts**        | Recharts        | 2.10.0       |
| **Animations**    | Framer Motion   | 10.16.0      |
| **Notifications** | Sonner          | 1.2.0        |
| **Testing**       | Vitest/Jest     | 1.0.0/29.7.0 |
| **Linting**       | ESLint          | 9.36.0       |
| **Formatting**    | Prettier        | 3.1.1        |

### Key Dependencies

- **@tanstack/react-table**: Headless table component for data display
- **date-fns**: Date manipulation and formatting
- **lucide-react**: Icon library
- **react-icons**: Additional icon set
- **@radix-ui**: Headless UI components
- **@testing-library/react**: Component testing utilities

## Project Structure

```
frontend/
├── src/
│   ├── features/                    # Feature modules
│   │   ├── auth/                   # Authentication
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── services/
│   │   │   ├── hooks/
│   │   │   ├── types/
│   │   │   └── __tests__/
│   │   ├── clinics/                # Clinic management
│   │   ├── clients/                # Client management
│   │   ├── jobOrders/              # Job order management
│   │   ├── dashboard/              # Dashboard & analytics
│   │   ├── users/                  # User management
│   │   ├── payments/               # Payment management
│   │   └── invitations/            # Invitation management
│   │
│   ├── shared/                      # Shared utilities
│   │   ├── components/             # Reusable components
│   │   │   ├── ui/                # Shadcn/ui components
│   │   │   ├── Layout/            # Layout components
│   │   │   ├── Navigation/        # Navigation components
│   │   │   ├── Forms/             # Form components
│   │   │   ├── Tables/            # Table components
│   │   │   ├── Modals/            # Modal components
│   │   │   ├── Alerts/            # Alert components
│   │   │   └── Loading/           # Loading components
│   │   ├── services/              # API services
│   │   │   ├── apiClient.ts       # Axios instance
│   │   │   ├── errorHandler.ts    # Error handling
│   │   │   └── logger.ts          # Logging utility
│   │   ├── hooks/                 # Custom hooks
│   │   │   ├── useApi.ts          # API calls
│   │   │   ├── useForm.ts         # Form management
│   │   │   ├── usePagination.ts   # Pagination
│   │   │   └── useLocalStorage.ts # Local storage
│   │   ├── utils/                 # Utility functions
│   │   │   ├── validators.ts      # Form validators
│   │   │   ├── formatters.ts      # Data formatters
│   │   │   ├── constants.ts       # Constants
│   │   │   └── helpers.ts         # Helper functions
│   │   ├── types/                 # TypeScript types
│   │   └── tests/                 # Shared test utilities
│   │
│   ├── context/                    # React Context
│   │   ├── AuthContext.tsx         # Authentication state
│   │   ├── AppContext.tsx          # Application state
│   │   ├── NotificationContext.tsx # Notifications
│   │   └── ThemeContext.tsx        # Theme management
│   │
│   ├── styles/                     # Global styles
│   │   ├── globals.css            # Global styles
│   │   ├── variables.css          # CSS variables
│   │   ├── responsive.css         # Responsive styles
│   │   └── animations.css         # Animation styles
│   │
│   ├── constants/                  # Application constants
│   │   ├── api.ts                 # API endpoints
│   │   ├── navigation.ts          # Navigation routes
│   │   ├── validation.ts          # Validation rules
│   │   └── index.ts               # Exported constants
│   │
│   ├── types/                      # Global types
│   │   └── api.ts                 # API types
│   │
│   ├── utils/                      # Global utilities
│   │   ├── dateUtils.ts           # Date utilities
│   │   ├── validation.ts          # Validation utilities
│   │   └── arrayUtils.ts          # Array utilities
│   │
│   ├── App.tsx                     # Main app component
│   ├── main.tsx                    # Entry point
│   └── index.css                   # Entry styles
│
├── public/                         # Static assets
│   ├── index.html                 # HTML template
│   └── favicon.ico                # Favicon
│
├── .env.example                    # Environment variables template
├── .eslintrc.js                    # ESLint configuration
├── .prettierrc                     # Prettier configuration
├── eslint.config.js                # ESLint config (new format)
├── jest.config.cjs                 # Jest configuration
├── jest.setup.cjs                  # Jest setup
├── vite.config.ts                  # Vite configuration
├── tailwind.config.js              # Tailwind configuration
├── postcss.config.js               # PostCSS configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Dependencies
└── README.md                       # This file
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Backend API running at `http://localhost:3000/api`
- Git for version control

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your configuration:

   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   VITE_APP_NAME=HJM Dental Laboratory
   VITE_APP_VERSION=1.0.0
   VITE_LOG_LEVEL=debug
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:5173`

### First Login

Use the default admin credentials:

- **Email**: `admin@hjmclinic.com`
- **Password**: `admin123`

## Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server with hot reload

# Building
npm run build            # Build for production
npm run preview          # Preview production build locally

# Testing
npm run test             # Run tests in watch mode
npm run test:run         # Run tests once
npm run test:coverage    # Generate coverage report
npm run test:ui          # Run tests with UI

# Code Quality
npm run lint             # Check code with ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format code with Prettier
npm run format:check     # Check formatting without changes
```

### Development Workflow

1. **Create a feature branch**

   ```bash
   git checkout -b feature/feature-name
   ```

2. **Make your changes**
   - Follow the coding standards (see [Code Standards](#code-standards))
   - Write tests for new functionality
   - Keep commits atomic and descriptive

3. **Run tests and linting**

   ```bash
   npm run test:run
   npm run lint
   npm run format
   ```

4. **Commit your changes**

   ```bash
   git commit -m "feat: add new feature"
   ```

5. **Push and create a pull request**
   ```bash
   git push origin feature/feature-name
   ```

### Hot Module Replacement (HMR)

The development server supports HMR, so changes are reflected instantly without full page reload. This applies to:

- Component changes
- Style changes
- Hook changes
- Context changes

## Testing

### Test Structure

Tests are co-located with source files using the `.test.ts` or `.test.tsx` suffix:

```
src/
├── features/
│   └── auth/
│       ├── components/
│       │   ├── LoginForm.tsx
│       │   └── LoginForm.test.tsx
│       ├── services/
│       │   ├── authService.ts
│       │   └── authService.test.ts
│       └── hooks/
│           ├── useAuth.ts
│           └── useAuth.test.ts
```

### Running Tests

```bash
# Watch mode (recommended for development)
npm run test

# Single run
npm run test:run

# With coverage report
npm run test:coverage

# With UI
npm run test:ui
```

### Writing Tests

#### Component Tests

```typescript
import { render, screen } from '@testing-library/react';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  it('should render login form', () => {
    render(<LoginForm />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });
});
```

#### Service Tests

```typescript
import { authService } from './authService'

describe('authService', () => {
  it('should login user with valid credentials', async () => {
    const result = await authService.login('user@example.com', 'password')
    expect(result.token).toBeDefined()
  })
})
```

#### Hook Tests

```typescript
import { renderHook, act } from '@testing-library/react'
import { useAuth } from './useAuth'

describe('useAuth', () => {
  it('should provide auth state', () => {
    const { result } = renderHook(() => useAuth())
    expect(result.current.isAuthenticated).toBe(false)
  })
})
```

### Test Coverage

Target minimum 80% code coverage:

```bash
npm run test:coverage
```

Coverage reports are generated in `coverage/` directory.

## Building

### Production Build

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory with:

- Minified JavaScript and CSS
- Code splitting by feature
- Source maps for debugging
- Optimized images
- Tree-shaking of unused code

### Build Output

```
dist/
├── index.html
├── assets/
│   ├── index-*.js
│   ├── index-*.css
│   └── vendor-*.js
└── ...
```

### Preview Production Build

```bash
npm run preview
```

This starts a local server to preview the production build.

## Deployment

### Environment Configuration

Create environment-specific `.env` files:

```
.env.development    # Development environment
.env.staging        # Staging environment
.env.production     # Production environment
```

### Docker Deployment

A Dockerfile is included for containerization:

```bash
# Build Docker image
docker build -t hjm-frontend:latest .

# Run container
docker run -p 80:80 hjm-frontend:latest
```

### CI/CD Pipeline

The project includes GitHub Actions workflows for:

- Automated testing on push
- Linting and code quality checks
- Building and deploying to staging
- Production deployment with approval

See `.github/workflows/` for configuration.

### Deployment Checklist

- [ ] All tests passing
- [ ] Code coverage above 80%
- [ ] ESLint and Prettier checks passing
- [ ] Environment variables configured
- [ ] Build completes without errors
- [ ] Production build tested locally
- [ ] Security audit completed
- [ ] Performance metrics acceptable
- [ ] Documentation updated
- [ ] Release notes prepared

## Architecture

### Feature-Based Architecture

Each feature module is self-contained and includes:

```
feature/
├── components/          # Feature-specific components
├── pages/              # Feature pages/screens
├── services/           # API service layer
├── hooks/              # Custom hooks
├── types/              # TypeScript types
├── constants/          # Feature constants
└── __tests__/          # Feature tests
```

### State Management

The application uses React Context for state management:

- **AuthContext**: Authentication state and methods
- **AppContext**: Application-wide state
- **NotificationContext**: Toast notifications
- **ThemeContext**: Theme preferences

### API Integration

API communication follows a service-based pattern:

```typescript
// Service layer
export const clinicService = {
  getAll: (filters, pagination) =>
    apiClient.get('/clinics', { params: { ...filters, ...pagination } }),
  getById: (id) => apiClient.get(`/clinics/${id}`),
  create: (data) => apiClient.post('/clinics', data),
  update: (id, data) => apiClient.put(`/clinics/${id}`, data),
  delete: (id) => apiClient.delete(`/clinics/${id}`),
}

// Component usage
const { data, loading, error } = useApi(() => clinicService.getAll(filters, pagination))
```

### Error Handling

Comprehensive error handling with user-friendly messages:

```typescript
try {
  await clinicService.create(data)
  showSuccess('Clinic created successfully')
} catch (error) {
  if (error.response?.status === 400) {
    showError('Invalid clinic data')
  } else if (error.response?.status === 409) {
    showError('Clinic already exists')
  } else {
    showError('Failed to create clinic')
  }
}
```

### Form Validation

Forms use React Hook Form with Zod validation:

```typescript
const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password too short'),
})

const {
  register,
  handleSubmit,
  formState: { errors },
} = useForm({
  resolver: zodResolver(schema),
})
```

## Code Standards

### Naming Conventions

- **Components**: PascalCase (e.g., `LoginForm.tsx`)
- **Functions/Variables**: camelCase (e.g., `getUserData()`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)
- **Types/Interfaces**: PascalCase (e.g., `User`, `LoginRequest`)
- **Files**: kebab-case for utilities (e.g., `date-utils.ts`)

### Code Style

- Use TypeScript for type safety
- Follow ESLint and Prettier rules
- Use meaningful variable and function names
- Keep functions small and focused
- Avoid prop drilling (use Context)
- Use custom hooks for reusable logic
- Add comments for complex logic
- Use JSDoc for public functions

### Component Guidelines

```typescript
// Good: Focused, reusable component
interface LoginFormProps {
  onSubmit: (data: LoginData) => Promise<void>
  isLoading?: boolean
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, isLoading }) => {
  // Component implementation
}

// Avoid: Large, monolithic component
export const LoginPage = () => {
  // Too much logic in one component
}
```

### File Organization

```typescript
// 1. Imports
import React from 'react'
import { useForm } from 'react-hook-form'

// 2. Types
interface Props {
  onSubmit: () => void
}

// 3. Component
export const MyComponent: React.FC<Props> = ({ onSubmit }) => {
  // Implementation
}

// 4. Exports
export default MyComponent
```

## Troubleshooting

### Common Issues

#### Port Already in Use

If port 5173 is already in use:

```bash
npm run dev -- --port 3001
```

#### Module Not Found

Clear node_modules and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

#### Build Errors

Check TypeScript errors:

```bash
npx tsc --noEmit
```

#### Tests Failing

Clear Jest cache:

```bash
npm run test -- --clearCache
```

#### API Connection Issues

1. Verify backend is running: `http://localhost:3000`
2. Check `VITE_API_BASE_URL` in `.env`
3. Check browser console for CORS errors
4. Verify network tab in DevTools

#### Hot Reload Not Working

1. Check if file changes are detected
2. Restart dev server: `npm run dev`
3. Clear browser cache
4. Check Vite configuration

### Debug Mode

Enable debug logging:

```env
VITE_LOG_LEVEL=debug
```

Check browser console for detailed logs.

### Performance Issues

1. Check bundle size: `npm run build`
2. Use React DevTools Profiler
3. Check Network tab for slow API calls
4. Use Lighthouse for performance audit

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed contribution guidelines.

### Quick Start for Contributors

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Run linting and tests
6. Submit a pull request

## Resources

### Documentation

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev)
- [React Router Documentation](https://reactrouter.com)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Shadcn/ui Documentation](https://ui.shadcn.com)

### Libraries

- [React Hook Form](https://react-hook-form.com)
- [Zod Validation](https://zod.dev)
- [Axios Documentation](https://axios-http.com)
- [Recharts Documentation](https://recharts.org)
- [Framer Motion](https://www.framer.com/motion)
- [Sonner Toast](https://sonner.emilkowal.ski)

### Tools

- [ESLint](https://eslint.org)
- [Prettier](https://prettier.io)
- [Jest](https://jestjs.io)
- [React Testing Library](https://testing-library.com/react)
- [Vitest](https://vitest.dev)

### Learning Resources

- [React Best Practices](https://react.dev/learn)
- [TypeScript Best Practices](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html)
- [Web Accessibility](https://www.w3.org/WAI/)
- [Performance Optimization](https://web.dev/performance/)

## License

This project is proprietary and confidential.

## Support

For issues, questions, or suggestions:

1. Check existing documentation
2. Search GitHub issues
3. Create a new issue with detailed information
4. Contact the development team

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for version history and updates.

---

**Last Updated**: 2024
**Version**: 1.0.0
**Maintainers**: HJM Development Team
