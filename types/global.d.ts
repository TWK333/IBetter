declare namespace NodeJS {
  interface ProcessEnv {
    readonly NODE_ENV: 'development' | 'test' | 'production';
    /** Optional — leaving it empty triggers the in-memory mock db fallback. */
    readonly DATABASE_URL?: string;
    /** OpenAI API key for AI-assisted features (Phase 7). */
    readonly OPENAI_API_KEY?: string;
    /** NextAuth.js secret for JWT signing. */
    readonly AUTH_SECRET?: string;
    /** NextAuth.js canonical URL. */
    readonly AUTH_URL?: string;
    /** Google OAuth credentials. */
    readonly GOOGLE_CLIENT_ID?: string;
    readonly GOOGLE_CLIENT_SECRET?: string;
    readonly NEXT_PUBLIC_ANALYTICS_ENABLED?: 'true' | 'false';
    readonly NEXT_PUBLIC_APP_NAME?: string;
    readonly NEXT_PUBLIC_APP_LOCALE?: string;
  }
}

/** Allow importing raw SVG strings if ever needed. */
declare module '*.svg?raw' {
  const content: string;
  export default content;
}
