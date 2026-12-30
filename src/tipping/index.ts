/**
 * Voluntary support ("tips"). INACTIVE in V1: no payment SDK is installed, no merchant account is configured, no credentials exist.
 *
 * Rules enforced by tests (see __tests__/tipping.test.ts):
 *  - A tip never unlocks, removes or changes anything. There are no entitlements, subscriptions, paywalls or gated spiritual content.
 *  - Tips are one-time and optional; nothing in the app nags, counts or ranks supporters.
 *  - The interface is provider-neutral so the compliant mechanism per platform can be plugged in later:
 *      iOS      → StoreKit consumable in-app purchases (App Store Review Guideline 3.1.1 requires IAP for digital tips/donations to the developer;
 *                 donations to a registered non-profit are a separate, approval-based path under 3.2.1).
 *      Android  → Google Play Billing one-time consumable products (Play Payments policy).
 *      Web/other→ a hosted checkout (e.g. Stripe Payment Links) opened in the browser, allowed only where store rules permit it.
 *    The chosen path needs owner decisions (legal entity, tax, store agreements) and is deliberately NOT started here.
 */
export interface TipTier { id: string; label: string; /** minor currency units; display only, the store price is authoritative */ approxCents: number }
export const TIP_TIERS: TipTier[] = [
  { id: 'tip_small', label: 'A small thank-you', approxCents: 300 },
  { id: 'tip_medium', label: 'A generous thank-you', approxCents: 800 },
  { id: 'tip_large', label: 'A heartfelt thank-you', approxCents: 2000 },
];

export type TipStatus = 'inactive' | 'ready';
export type TipOutcome = { status: 'thanked' } | { status: 'cancelled' } | { status: 'unavailable'; reason: string };

export interface TipProvider {
  readonly id: string;
  readonly status: TipStatus;
  /** Localised prices from the store; empty when inactive. */
  loadPrices(): Promise<Record<string, string>>;
  /** Starts a one-time purchase. Must finish the transaction as consumed so it can never act as an entitlement. */
  tip(tierId: string): Promise<TipOutcome>;
}

export const NullTipProvider: TipProvider = {
  id: 'none', status: 'inactive',
  async loadPrices() { return {}; },
  async tip() { return { status: 'unavailable', reason: 'Support is not switched on in this build.' }; },
};

/** Single place the app asks. Replace with a store-specific provider once the owner activates payments. */
export function getTipProvider(): TipProvider { return NullTipProvider; }
