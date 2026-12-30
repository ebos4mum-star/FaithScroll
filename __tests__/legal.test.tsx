import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { contactConfig, LEGAL_APPROVED, LEGAL_DOCS, PRIVACY, SAFETY } from '../src/legal/content';
import { LegalScreen } from '../src/screens/LegalScreen';

describe('legal and safety surfaces (audit PR-11)', () => {
  it('stays marked as draft until a human approves it', () => { expect(LEGAL_APPROVED).toBe(false); });
  it.each(Object.keys(LEGAL_DOCS) as (keyof typeof LEGAL_DOCS)[])('%s renders with the draft banner', async (id) => {
    await render(<LegalScreen doc={id} />);
    expect(screen.getByText('Draft text')).toBeTruthy();
    expect(screen.getByText(LEGAL_DOCS[id].sections[0].title)).toBeTruthy();
  });
  it('privacy text discloses embeds, tombstones and the local-only boundary', () => {
    const all = PRIVACY.sections.map((s) => s.text).join(' ');
    expect(all).toMatch(/only on this device/); expect(all).toMatch(/YouTube, TikTok, Instagram or Facebook/); expect(all).toMatch(/hash of your email/);
  });
  it('crisis resources are present and flagged for owner confirmation', () => {
    const all = SAFETY.sections.map((s) => s.text).join(' ');
    expect(all).toMatch(/988/); expect(all).toMatch(/116 123/); expect(all).toMatch(/OWNER: confirm/);
  });
  it('contact config accepts only a plausible email and https URLs', () => {
    expect(contactConfig({ EXPO_PUBLIC_SUPPORT_EMAIL: 'help@example.org', EXPO_PUBLIC_PRIVACY_URL: 'https://example.org/p' })).toMatchObject({ email: 'help@example.org', privacyUrl: 'https://example.org/p' });
    expect(contactConfig({ EXPO_PUBLIC_SUPPORT_EMAIL: 'nope', EXPO_PUBLIC_PRIVACY_URL: 'http://x.org', EXPO_PUBLIC_TERMS_URL: 'javascript:alert(1)' })).toEqual({ email: null, privacyUrl: null, termsUrl: null, appealsUrl: null });
  });
});
