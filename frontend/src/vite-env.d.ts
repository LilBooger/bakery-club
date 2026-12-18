/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_DEMO?: string;
}

declare module '@catalog' {
  const value: unknown;
  export default value;
}
