# Frontend Installation Guide

## Quick Start

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

This will install all required packages including:

- React 18
- Vite
- Tailwind CSS
- Shadcn/ui components
- React Hook Form
- Zod validation
- Axios
- And more...

### Step 2: Environment Setup

The `.env` file is already configured for local development:

```bash
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_NAME=HJM Dental Laboratory
VITE_APP_VERSION=1.0.0
VITE_LOG_LEVEL=debug
```

### Step 3: Start Development Server

```bash
npm run dev
```

The application will be available at: **http://localhost:5173**

## Verify Installation

### Check Node Version

```bash
node --version  # Should be v18 or higher
npm --version   # Should be v9 or higher
```

### Verify Dependencies

```bash
npm list react react-dom react-router-dom
```

### Test Build

```bash
npm run build
```

## Troubleshooting

### Issue: Port 5173 Already in Use

**Solution:**

```bash
npm run dev -- --port 3001
```

### Issue: Module Not Found Errors

**Solution:**

```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: TypeScript Errors

**Solution:**

```bash
npx tsc --noEmit
```

### Issue: Tailwind CSS Not Working

**Solution:**

1. Verify `tailwind.config.js` exists
2. Verify `postcss.config.js` exists
3. Verify `src/styles/globals.css` is imported in `main.tsx`
4. Restart dev server

## Next Steps

1. ✅ Install dependencies
2. ✅ Start dev server
3. 📖 Read `SETUP.md` for project structure
4. 📖 Read `TECH_STACK.md` for technology details
5. 🚀 Begin implementing features from `tasks.md`

## Backend Connection

Make sure the backend is running:

```bash
# In another terminal
cd backend
npm run migrate
make seed-admin
make seed-fakes
npm run start
# or
make air  # with hot reload
```

Backend will be available at: **http://localhost:3000**

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage

# Run linter
npm run lint
```

## Project Structure

```
frontend/
├── src/
│   ├── features/          # Feature modules
│   ├── shared/            # Shared utilities
│   ├── context/           # React Context
│   ├── styles/            # Global styles
│   ├── App.tsx            # Main component
│   └── main.tsx           # Entry point
├── public/                # Static assets
├── .env                   # Environment variables
├── tailwind.config.js     # Tailwind config
├── vite.config.ts         # Vite config
└── package.json           # Dependencies
```

## Useful Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Shadcn/ui Documentation](https://ui.shadcn.com)

## Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the error message carefully
3. Check `SETUP.md` for more details
4. Check `TECH_STACK.md` for technology information

Happy coding! 🚀
