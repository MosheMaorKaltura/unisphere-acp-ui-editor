/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_PARTNER_ID: string
  readonly VITE_ADMIN_SECRET: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
