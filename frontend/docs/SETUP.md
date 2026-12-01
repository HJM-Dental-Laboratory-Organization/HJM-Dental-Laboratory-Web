# Frontend Setup Guide

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **Shadcn/ui** - Pre-built components
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Axios** - HTTP client
- **React Router v6** - Routing
- **Recharts** - Charts and graphs
- **Framer Motion** - Animations
- **Sonner** - Toast notifications

## Installation

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
frontend/
├── src/
│   ├── features/              # Feature modules
│   │   ├── auth/             # Authentication feature
│   │   ├── clinics/          # Clinic management
│   │   ├── clients/          # Client management
│   │   ├── jobOrders/        # Job order management
│   │   ├── dashboard/        # Dashboard
│   │   ├── users/            # User management
│   │   ├── payments/         # Payment management
│   │   └── invitations/      # Invitation management
│   ├── shared/               # Shared utilities
│   │   ├── components/       # Reusable components
│   │   │   └── ui/          # Shadcn/ui components
│   │   ├── services/         # API services
│   │   ├── hooks/            # Custom hooks
│   │   ├── utils/            # Utility functions
│   │   └── types/            # TypeScript types
│   ├── context/              # React Context
│   ├── styles/               # Global styles
│   ├── App.tsx               # Main app component
│   └── main.tsx              # Entry point
├── public/                   # Static assets
├── tailwind.config.js        # Tailwind configuration
├── postcss.config.js         # PostCSS configuration
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript configuration
└── package.json              # Dependencies
```

## Available Scripts

```bash
# Development
npm run dev              # Start dev server

# Build
npm run build            # Build for production

# Testing
npm run test             # Run tests
npm run test:ui          # Run tests with UI
npm run test:coverage    # Generate coverage report

# Code Quality
npm run lint             # Run ESLint
```

## Dental Theme Colors

The application uses a professional dental-themed color palette:

- **Primary Blue**: `#0066CC` - Trust and cleanliness
- **Accent Teal**: `#00A8A8` - Healthcare and calm
- **Success Green**: `#10B981` - Completed jobs
- **Warning Orange**: `#F59E0B` - Pending jobs
- **Error Red**: `#EF4444` - Cancelled/issues

## Shadcn/ui Components

Pre-built components are available in `src/shared/components/ui/`:

- Button
- Card
- Input
- Label
- Dialog
- Dropdown Menu
- Select
- Tabs
- Toast
- And more...

To add more components:

```bash
npx shadcn-ui@latest add [component-name]
```

## API Integration

The frontend communicates with the backend API at `http://localhost:3000/api`.

### Authentication

1. Login with admin credentials:
   - Email: `admin@hjmclinic.com`
   - Password: `admin123`

2. JWT token is stored in localStorage
3. Token is automatically included in all API requests

### API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/clinics` - List clinics
- `GET /api/clients` - List clients
- `GET /api/jobOrders` - List job orders
- `GET /api/dashboard/stats` - Dashboard statistics
- And more...

## Development Workflow

1. Create feature branch: `git checkout -b feature/feature-name`
2. Make changes following coding guidelines
3. Run tests: `npm run test`
4. Run linter: `npm run lint`
5. Commit changes: `git commit -m "feat: description"`
6. Push to remote: `git push origin feature/feature-name`
7. Create pull request

## Coding Guidelines

- Use TypeScript for type safety
- Follow React best practices
- Use custom hooks for reusable logic
- Avoid prop drilling (use Context)
- Keep components small and focused
- Write tests for components and services
- Use meaningful variable and function names
- Add comments for complex logic

## Troubleshooting

### Port Already in Use

If port 5173 is already in use:

```bash
npm run dev -- --port 3001
```

### Module Not Found

Clear node_modules and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

### Build Errors

Check TypeScript errors:

```bash
npx tsc --noEmit
```

## Next Steps

1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Begin implementing features from `tasks.md`
4. Follow the feature-based architecture
5. Maintain coding guidelines and best practices

## Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Shadcn/ui Documentation](https://ui.shadcn.com)
- [React Hook Form Documentation](https://react-hook-form.com)
- [Zod Documentation](https://zod.dev)
