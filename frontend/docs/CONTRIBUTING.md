# Contributing to HJM Dental Laboratory Management System

Thank you for your interest in contributing to the HJM Dental Laboratory Management System! This document provides guidelines and instructions for contributing to the frontend project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Code Review](#code-review)
- [Reporting Issues](#reporting-issues)
- [Feature Requests](#feature-requests)
- [Documentation](#documentation)
- [Performance Guidelines](#performance-guidelines)
- [Security Guidelines](#security-guidelines)
- [Accessibility Guidelines](#accessibility-guidelines)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors. We pledge to:

- Be respectful and professional in all interactions
- Welcome diverse perspectives and experiences
- Focus on constructive feedback
- Respect confidentiality and intellectual property
- Maintain a harassment-free environment

### Expected Behavior

- Use inclusive language
- Be respectful of differing opinions
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

### Unacceptable Behavior

- Harassment, discrimination, or intimidation
- Offensive comments or personal attacks
- Trolling or inflammatory behavior
- Sharing others' private information
- Any form of abuse

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Git
- A GitHub account
- Familiarity with React and TypeScript
- Understanding of the project architecture

### Fork and Clone

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/hjm-frontend.git
   cd frontend
   ```
3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_REPO/hjm-frontend.git
   ```

## Development Setup

### Install Dependencies

```bash
npm install
```

### Configure Environment

```bash
cp .env.example .env
```

Update `.env` with your local configuration:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_NAME=HJM Dental Laboratory
VITE_LOG_LEVEL=debug
```

### Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Verify Setup

Run tests to verify everything is working:

```bash
npm run test:run
npm run lint
```

## Making Changes

### Create a Feature Branch

Always create a new branch for your changes:

```bash
git checkout -b feature/your-feature-name
```

Branch naming conventions:

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions
- `perf/description` - Performance improvements
- `chore/description` - Maintenance tasks

### Keep Your Branch Updated

Before starting work, ensure your branch is up to date:

```bash
git fetch upstream
git rebase upstream/main
```

During development, periodically sync with upstream:

```bash
git fetch upstream
git rebase upstream/main
```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Avoid `any` type; use proper typing
- Define interfaces for props and data structures
- Use strict mode in tsconfig.json

```typescript
// Good
interface UserProps {
  id: number;
  name: string;
  email: string;
}

const User: React.FC<UserProps> = ({ id, name, email }) => {
  return <div>{name}</div>;
};

// Avoid
const User = (props: any) => {
  return <div>{props.name}</div>;
};
```

### React Best Practices

- Use functional components with hooks
- Keep components small and focused
- Use custom hooks for reusable logic
- Avoid prop drilling (use Context)
- Memoize expensive computations
- Use React.memo for pure components

```typescript
// Good: Small, focused component
interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ onClick, children }) => {
  return <button onClick={onClick}>{children}</button>;
};

// Avoid: Large, monolithic component
export const Page = () => {
  // Too much logic
};
```

### Naming Conventions

| Type              | Convention                | Example                 |
| ----------------- | ------------------------- | ----------------------- |
| Components        | PascalCase                | `LoginForm.tsx`         |
| Functions         | camelCase                 | `getUserData()`         |
| Constants         | UPPER_SNAKE_CASE          | `API_BASE_URL`          |
| Types/Interfaces  | PascalCase                | `User`, `LoginRequest`  |
| Files             | kebab-case                | `date-utils.ts`         |
| Folders           | kebab-case                | `shared-components/`    |
| Boolean variables | `is`, `has`, `can` prefix | `isLoading`, `hasError` |

### File Organization

```typescript
// 1. Imports (external, then internal)
import React from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/components'

// 2. Types and Interfaces
interface Props {
  onSubmit: (data: FormData) => Promise<void>
}

interface FormData {
  email: string
  password: string
}

// 3. Constants
const VALIDATION_RULES = {
  email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
}

// 4. Component
export const LoginForm: React.FC<Props> = ({ onSubmit }) => {
  // Implementation
}

// 5. Exports
export default LoginForm
```

### Code Style

- Use ESLint and Prettier for consistency
- Run `npm run lint:fix` before committing
- Run `npm run format` to format code
- Keep lines under 100 characters
- Use meaningful variable names
- Add comments for complex logic

```typescript
// Good: Clear and descriptive
const calculateCompletionRate = (completed: number, total: number): number => {
  if (total === 0) return 0
  return (completed / total) * 100
}

// Avoid: Unclear naming
const calc = (a: number, b: number) => (a / b) * 100
```

### Comments and Documentation

- Use JSDoc for public functions
- Add comments for complex logic
- Keep comments up-to-date
- Avoid obvious comments

```typescript
/**
 * Calculates the completion rate for job orders
 * @param completed - Number of completed job orders
 * @param total - Total number of job orders
 * @returns Completion rate as percentage (0-100)
 */
export const calculateCompletionRate = (completed: number, total: number): number => {
  if (total === 0) return 0
  return (completed / total) * 100
}
```

## Testing

### Test Requirements

- Write tests for all new features
- Maintain minimum 80% code coverage
- Test both happy path and error cases
- Use descriptive test names

### Test Structure

Tests should be co-located with source files:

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

### Writing Tests

#### Component Tests

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { LoginForm } from './LoginForm';

describe('LoginForm', () => {
  it('should render login form with email and password fields', () => {
    render(<LoginForm onSubmit={jest.fn()} />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it('should call onSubmit with form data when submitted', async () => {
    const onSubmit = jest.fn();
    render(<LoginForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
    });
  });

  it('should display validation error for invalid email', async () => {
    render(<LoginForm onSubmit={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'invalid-email' },
    });
    fireEvent.blur(screen.getByLabelText(/email/i));

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });
  });
});
```

#### Service Tests

```typescript
import { authService } from './authService'
import { apiClient } from '@/shared/services'

jest.mock('@/shared/services')

describe('authService', () => {
  it('should login user with valid credentials', async () => {
    const mockResponse = { token: 'jwt-token', user: { id: 1, email: 'test@example.com' } }
    ;(apiClient.post as jest.Mock).mockResolvedValue(mockResponse)

    const result = await authService.login('test@example.com', 'password123')

    expect(result).toEqual(mockResponse)
    expect(apiClient.post).toHaveBeenCalledWith('/auth/login', {
      email: 'test@example.com',
      password: 'password123',
    })
  })

  it('should handle login error', async () => {
    const error = new Error('Invalid credentials')
    ;(apiClient.post as jest.Mock).mockRejectedValue(error)

    await expect(authService.login('test@example.com', 'wrong')).rejects.toThrow(
      'Invalid credentials',
    )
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
    expect(result.current.user).toBeNull()
  })

  it('should update auth state after login', async () => {
    const { result } = renderHook(() => useAuth())

    await act(async () => {
      await result.current.login('test@example.com', 'password123')
    })

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user).toBeDefined()
  })
})
```

### Running Tests

```bash
# Watch mode (recommended for development)
npm run test

# Single run
npm run test:run

# With coverage
npm run test:coverage

# With UI
npm run test:ui
```

## Commit Guidelines

### Commit Message Format

Follow the Conventional Commits format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that don't affect code meaning (formatting, etc.)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: Code change that improves performance
- `test`: Adding or updating tests
- `chore`: Changes to build process, dependencies, etc.

### Scope

Optional scope for the change (e.g., `auth`, `clinics`, `dashboard`).

### Subject

- Use imperative mood ("add" not "added" or "adds")
- Don't capitalize first letter
- No period (.) at the end
- Limit to 50 characters

### Body

- Explain what and why, not how
- Wrap at 72 characters
- Separate from subject with blank line

### Footer

- Reference issues: `Fixes #123`
- Breaking changes: `BREAKING CHANGE: description`

### Examples

```
feat(auth): add password reset functionality

Add password reset flow with email verification.
Users can now reset their password through the forgot password page.

Fixes #456
```

```
fix(clinics): prevent duplicate clinic creation

Add unique constraint check before creating clinic.
Prevents race condition when creating clinics with same name.
```

```
docs(readme): update installation instructions

Update Node.js version requirement to 18+.
```

## Pull Request Process

### Before Submitting

1. **Update your branch**

   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run tests**

   ```bash
   npm run test:run
   ```

3. **Check linting**

   ```bash
   npm run lint
   npm run format:check
   ```

4. **Build the project**

   ```bash
   npm run build
   ```

5. **Test the build**
   ```bash
   npm run preview
   ```

### Creating a Pull Request

1. **Push your branch**

   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create PR on GitHub**
   - Use a clear, descriptive title
   - Reference related issues
   - Describe changes and motivation
   - Include screenshots for UI changes

### PR Title Format

```
[Type] Brief description

Examples:
[Feature] Add password reset functionality
[Fix] Prevent duplicate clinic creation
[Docs] Update installation instructions
```

### PR Description Template

```markdown
## Description

Brief description of changes.

## Related Issues

Fixes #123
Related to #456

## Type of Change

- [ ] New feature
- [ ] Bug fix
- [ ] Breaking change
- [ ] Documentation update

## Changes Made

- Change 1
- Change 2
- Change 3

## Testing

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Screenshots (if applicable)

Add screenshots for UI changes.

## Checklist

- [ ] Code follows style guidelines
- [ ] Tests pass locally
- [ ] No new warnings generated
- [ ] Documentation updated
- [ ] No breaking changes
```

## Code Review

### Review Process

1. **Automated checks**
   - Tests must pass
   - Linting must pass
   - Coverage must be maintained

2. **Code review**
   - At least one approval required
   - Address all comments
   - Request re-review after changes

3. **Merge**
   - Squash commits if needed
   - Delete branch after merge

### Review Guidelines

When reviewing code:

- Check for code quality and standards
- Verify tests are adequate
- Look for performance issues
- Check for security concerns
- Ensure documentation is updated
- Be respectful and constructive

### Responding to Reviews

- Address all comments
- Ask for clarification if needed
- Explain your reasoning
- Make requested changes
- Request re-review

## Reporting Issues

### Issue Template

```markdown
## Description

Clear description of the issue.

## Steps to Reproduce

1. Step 1
2. Step 2
3. Step 3

## Expected Behavior

What should happen.

## Actual Behavior

What actually happens.

## Environment

- OS: [e.g., macOS, Windows, Linux]
- Node version: [e.g., 18.0.0]
- npm version: [e.g., 9.0.0]
- Browser: [e.g., Chrome, Firefox]

## Screenshots

Add screenshots if applicable.

## Additional Context

Any other relevant information.
```

### Issue Labels

- `bug`: Something isn't working
- `enhancement`: New feature or request
- `documentation`: Improvements or additions to documentation
- `good first issue`: Good for newcomers
- `help wanted`: Extra attention is needed
- `question`: Further information is requested
- `wontfix`: This will not be worked on

## Feature Requests

### Feature Request Template

```markdown
## Description

Clear description of the feature.

## Motivation

Why is this feature needed?

## Proposed Solution

How should this feature work?

## Alternatives

Any alternative approaches?

## Additional Context

Any other relevant information.
```

## Documentation

### Documentation Standards

- Keep documentation up-to-date
- Use clear, concise language
- Include code examples
- Add comments for complex logic
- Update README for major changes

### Types of Documentation

1. **README**: Project overview and setup
2. **CONTRIBUTING**: Contribution guidelines
3. **Code Comments**: Inline documentation
4. **JSDoc**: Function documentation
5. **Architecture Docs**: System design
6. **API Docs**: API integration guide

### Documentation Checklist

- [ ] README updated if needed
- [ ] Code comments added for complex logic
- [ ] JSDoc added for public functions
- [ ] Examples provided for new features
- [ ] Breaking changes documented
- [ ] Migration guide provided if needed

## Performance Guidelines

### Performance Checklist

- [ ] No unnecessary re-renders
- [ ] Memoization used for expensive computations
- [ ] Code splitting implemented
- [ ] Lazy loading used for routes
- [ ] Images optimized
- [ ] Bundle size acceptable
- [ ] API calls optimized
- [ ] Debouncing used for search/input

### Performance Best Practices

```typescript
// Good: Memoized component
const UserCard = React.memo(({ user }: { user: User }) => {
  return <div>{user.name}</div>;
});

// Good: Lazy loading
const Dashboard = lazy(() => import('./Dashboard'));

// Good: Debounced search
const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useDebounce(searchTerm, 300);

// Avoid: Unnecessary re-renders
const UserCard = ({ user }: { user: User }) => {
  return <div>{user.name}</div>;
};
```

## Security Guidelines

### Security Checklist

- [ ] No hardcoded secrets
- [ ] Input validation implemented
- [ ] XSS prevention measures taken
- [ ] CSRF protection implemented
- [ ] Secure token storage
- [ ] No sensitive data in logs
- [ ] Dependencies up-to-date
- [ ] Security audit completed

### Security Best Practices

```typescript
// Good: Input validation
const email = z.string().email().parse(userInput)

// Good: Sanitized output
const sanitizedHTML = DOMPurify.sanitize(userHTML)

// Avoid: Hardcoded secrets
const API_KEY = 'secret-key-123'

// Avoid: Storing sensitive data
localStorage.setItem('password', password)
```

## Accessibility Guidelines

### Accessibility Checklist

- [ ] Semantic HTML used
- [ ] ARIA labels added
- [ ] Keyboard navigation supported
- [ ] Color contrast sufficient
- [ ] Focus indicators visible
- [ ] Alt text for images
- [ ] Form labels associated
- [ ] Error messages clear

### Accessibility Best Practices

```typescript
// Good: Semantic HTML
<button onClick={handleClick}>Submit</button>

// Good: ARIA labels
<input aria-label="Search clinics" type="text" />

// Good: Keyboard navigation
<div role="button" tabIndex={0} onKeyDown={handleKeyDown}>
  Click me
</div>

// Avoid: Non-semantic elements
<div onClick={handleClick}>Submit</div>

// Avoid: Missing labels
<input type="text" />
```

## Getting Help

- Check existing documentation
- Search GitHub issues
- Ask in discussions
- Contact maintainers
- Check project wiki

## Recognition

Contributors will be recognized in:

- CONTRIBUTORS.md file
- Release notes
- Project documentation

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

---

Thank you for contributing to HJM Dental Laboratory Management System! Your efforts help make this project better for everyone.

**Last Updated**: 2024
**Version**: 1.0.0
