import type { LicensedPassage } from '../types';
import { parseRef } from './ref';

/**
 * FaithScroll never bundles a Bible. A post may carry a SHORT licensed quotation for one of its own references, and only when:
 *  - the translation is on this allow-list of public-domain texts, or the owner records written permission, and
 *  - attribution is present, and the quotation is short (one passage, not a chapter).
 */
export const PUBLIC_DOMAIN_TRANSLATIONS = ['World English Bible (WEB)', 'King James Version (KJV)', 'American Standard Version (ASV)'];
export const MAX_PASSAGE_CHARS = 1200;

export function validatePassage(reference: string, p: LicensedPassage | undefined): string[] {
  if (!p) return [];
  const out: string[] = [];
  const r = parseRef(reference);
  if (!r || r.chapter === undefined || r.verse === undefined) out.push('a quoted passage needs a verse or verse range reference (not a whole chapter)');
  if (!p.text?.trim()) out.push('passage text is empty');
  else if (p.text.length > MAX_PASSAGE_CHARS) out.push(`quoted text is longer than ${MAX_PASSAGE_CHARS} characters; quote only the relevant verses`);
  if (p.license === 'public-domain' && !PUBLIC_DOMAIN_TRANSLATIONS.includes(p.translation)) out.push(`"${p.translation}" is not on the public-domain allow-list (${PUBLIC_DOMAIN_TRANSLATIONS.join(', ')})`);
  else if (p.license !== 'public-domain' && p.license !== 'permission') out.push('license must be public-domain or permission');
  if (!p.attribution?.trim()) out.push('attribution is required');
  if (p.license === 'permission' && (p.attribution?.trim().length ?? 0) < 20) out.push('permission quotations need the full attribution/permission statement from the rights holder');
  return out;
}
