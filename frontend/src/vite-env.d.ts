/// <reference types="vite/client" />

// Ensure ImportMeta.env is defined for TypeScript by augmenting the global scope.
export {};

declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
    // add other VITE_ vars here as needed
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}
