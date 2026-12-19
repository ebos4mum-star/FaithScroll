/**
 * Private-preview build flag. Set only by `npm run preview:build` (EXPO_PUBLIC_PREVIEW=1).
 * The preview is a normal web build adapted to run inside a locked-down viewer frame (no service worker, no
 * IndexedDB/localStorage guarantee, no cross-site iframes, no pop-ups) and wired to an in-page DEMO community.
 * Production builds never set it, so none of the preview behaviour ships.
 */
export const IS_PREVIEW = process.env.EXPO_PUBLIC_PREVIEW === '1';
