/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_REACT_APP_API_BASE: string;
  readonly VITE_REACT_APP_NAME: string;
  readonly VITE_API_ENCRYPTION_KEY?: string;
  readonly VITE_REACT_APP_API_ENCRYPTION_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
