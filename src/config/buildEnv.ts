/**
 * Build-time public settings (EXPO_PUBLIC_*). Expo inlines ONLY static `process.env.EXPO_PUBLIC_NAME` expressions into a bundle, so reading
 * `process.env` as a whole object finds nothing in a production build. Every setting is therefore spelled out here, once.
 * These values are public by design; secrets must never be given an EXPO_PUBLIC_ name.
 */
export type BuildEnv = Record<string, string | undefined>;
export function buildEnv(): BuildEnv {
  return {
    EXPO_PUBLIC_CATALOG_URL: process.env.EXPO_PUBLIC_CATALOG_URL,
    EXPO_PUBLIC_CATALOG_PUBLIC_KEYS: process.env.EXPO_PUBLIC_CATALOG_PUBLIC_KEYS,
    EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED: process.env.EXPO_PUBLIC_CATALOG_ALLOW_UNSIGNED,
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    EXPO_PUBLIC_SUPPORT_EMAIL: process.env.EXPO_PUBLIC_SUPPORT_EMAIL,
    EXPO_PUBLIC_PRIVACY_URL: process.env.EXPO_PUBLIC_PRIVACY_URL,
    EXPO_PUBLIC_TERMS_URL: process.env.EXPO_PUBLIC_TERMS_URL,
    EXPO_PUBLIC_APPEALS_URL: process.env.EXPO_PUBLIC_APPEALS_URL,
  };
}
