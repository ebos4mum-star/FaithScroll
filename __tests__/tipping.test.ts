import { readFileSync } from 'fs';
import { getTipProvider, NullTipProvider, TIP_TIERS } from '../src/tipping';

describe('voluntary tipping (inactive)', () => {
  it('is inactive by default and refuses to start a purchase', async () => {
    expect(getTipProvider()).toBe(NullTipProvider);
    expect(NullTipProvider.status).toBe('inactive');
    expect(await NullTipProvider.loadPrices()).toEqual({});
    expect((await NullTipProvider.tip(TIP_TIERS[0].id)).status).toBe('unavailable');
  });
  it('has no entitlement, subscription or paywall concept anywhere in the app source', () => {
    const files = ['src/tipping/index.ts', 'src/state/prefs.ts', 'src/db/schema.ts', 'src/db/repository.ts'];
    for (const f of files) {
      const code = readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
      expect(code).not.toMatch(/entitlement|isPremium|isSubscribed|paywall|unlock\w*\(/i);
    }
  });
  it('installs no payment SDK and holds no payment credentials', () => {
    const pkg = readFileSync('package.json', 'utf8');
    expect(pkg).not.toMatch(/stripe|revenuecat|react-native-iap|expo-in-app|billing|storekit/i);
    const env = ['.env', '.env.local', 'app.json', 'eas.json'].map((f) => { try { return readFileSync(f, 'utf8'); } catch { return ''; } }).join('\n');
    expect(env).not.toMatch(/sk_live|sk_test|pk_live|STRIPE_|merchant/i);
  });
  it('offers one-time tiers only, with sensible ascending amounts', () => {
    expect(TIP_TIERS.length).toBeGreaterThan(0);
    expect([...TIP_TIERS].sort((a, b) => a.approxCents - b.approxCents)).toEqual(TIP_TIERS);
    expect(TIP_TIERS.every((t) => /^tip_/.test(t.id))).toBe(true);
  });
});
