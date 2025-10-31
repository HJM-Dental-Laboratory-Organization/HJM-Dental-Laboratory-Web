# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## How to run (developer)

This project is a Vite + React (TypeScript) frontend that talks to the Express API running in `../server`.

1. Start the backend API (make sure it's running on port 3000):

```powershell
cd ..\server
npm install   # only if you haven't installed server deps yet
npm start
```

2. Start the frontend dev server (Vite):

```powershell
cd ..\client-react
npm install   # only if you haven't installed frontend deps yet
npm run dev
```

3. Open the app in your browser:

 - Frontend (Vite): http://localhost:5173/
 - Backend API (Express): http://localhost:3000/api/

Notes
 - The frontend expects the API at `http://localhost:3000/api`. If your backend is on another host/port, update `src/services/api.ts` (the `baseURL`).
 - If you run into CORS errors during dev, update the server CORS settings in `server/index.js` (or allow origin `http://localhost:5173`). I can update the server to whitelist the Vite origin if you want.

Optional: run both servers concurrently

You can add `concurrently` and a root-level `dev` script to run both frontend and backend with one command. Example (execute in repo root):

```powershell
npm install -g concurrently   # or install as devDependency
concurrently "npm:start --prefix server" "npm:dev --prefix client-react"
```

That's it — the frontend is configured to call the Express API and includes pages for Clients, Clinics, and Job Orders.
