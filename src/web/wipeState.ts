/**
 * Set the moment "Clear data" starts. Everything that would write personal data back (the database snapshot taken when the page hides,
 * the saved feed position, remembered video choices) checks it, so deleted information cannot be restored by the page that is closing.
 * A fresh page load starts with it off.
 */
let wiping = false;
export const beginWipe = (): void => { wiping = true; };
export const isWiping = (): boolean => wiping;
/** Tests only. */
export const resetWipeForTests = (): void => { wiping = false; };
