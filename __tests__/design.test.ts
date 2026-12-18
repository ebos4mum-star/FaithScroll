import { PALETTES, contrast, colors, setScheme, lazyStyles, type Palette } from '../src/theme';
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

describe('design system', () => {
  it.each(['dark', 'light'] as const)('%s palette meets WCAG AA for text and accent', (scheme) => {
    const p = PALETTES[scheme];
    expect(contrast(p.text, p.bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(p.text, p.surface)).toBeGreaterThanOrEqual(7);
    expect(contrast(p.textDim, p.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.textDim, p.surface)).toBeGreaterThanOrEqual(4.5);
    for (const bg of [p.bg, p.surface, p.surfaceHi]) expect(contrast(p.textFaint, bg)).toBeGreaterThanOrEqual(4.5); // audit UX-02: placeholders, counts and metadata use it
    expect(contrast(p.gold, p.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.gold, p.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.onGold, p.gold)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.danger, p.bg)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(['dark', 'light'] as const)('%s: composed banner text and all claim-basis colours are readable (audit UX-01/02)', (scheme) => {
    const p = PALETTES[scheme];
    expect(contrast(p.text, p.bannerBg)).toBeGreaterThanOrEqual(7);
    expect(contrast(p.dawn, p.bannerBg)).toBeGreaterThanOrEqual(4.5);
    for (const c of [p.account, p.tradition, p.evidence, p.disputed, p.application]) for (const bg of [p.bg, p.surface, p.surfaceHi]) expect(contrast(c, bg)).toBeGreaterThanOrEqual(4.5);
  });
  it('no component hard-codes a banner background (it must come from the palette)', () => {
    expect(readFileSync('src/ui/kit.tsx', 'utf8')).not.toMatch(/banner:\s*\{[^}]*#[0-9A-Fa-f]{6}/);
  });
  it('both palettes define the same keys', () => {
    expect(Object.keys(PALETTES.light).sort()).toEqual(Object.keys(PALETTES.dark).sort());
  });
  it('colors and lazy styles follow the active scheme', () => {
    const st = lazyStyles(() => ({ a: { color: colors.text } }));
    setScheme('light');
    expect(colors.bg).toBe(PALETTES.light.bg);
    expect(st.a.color).toBe(PALETTES.light.text);
    setScheme('dark');
    expect(st.a.color).toBe(PALETTES.dark.text);
    const keys: (keyof Palette)[] = ['bg', 'gold'];
    keys.forEach((k) => expect(colors[k]).toBe(PALETTES.dark[k]));
  });
  it('Home keeps the original warm ivory safe areas: only the reel viewport itself is pure black', () => {
    const app = readFileSync('App.tsx', 'utf8');
    // The outer root, the bottom tab bar and the status bar must not special-case Home to a hardcoded black —
    // they keep `colors.bg`/`colors.surface` (warm ivory in light mode) like every other tab. Only the player
    // components (mediaBg/stage.bg) may paint pure black, for the immersive reel viewport.
    expect(app).not.toMatch(/rootOnHome|barOnHome|labelOnHome/);
    expect(app).not.toMatch(/tab === 'home'[^\n]*#000000|#000000[^\n]*tab === 'home'/);
    expect(app).not.toMatch(/barStyle=\{tab === 'home'/);
  });
  it('UI source contains no emoji (icons come from one family)', () => {
    const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2764}]/u;
    const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
    const files = [...walk('src/feed'), ...walk('src/screens'), ...walk('src/ui'), ...walk('src/notes'), 'App.tsx'].filter((f) => /\.tsx$/.test(f));
    const offenders = files.filter((f) => emoji.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});

import * as tokens from '../src/theme';

describe('layout and typography tokens (UX-07)', () => {
  it('scales are strictly increasing', () => {
    for (const scale of [tokens.space, tokens.radius, tokens.type]) { const v = Object.values(scale) as number[]; expect(v).toEqual([...v].sort((a, b) => a - b)); expect(new Set(v).size).toBe(v.length); }
  });
  it('shared UI and screens use the tokens instead of repeating on-scale numbers', () => {
    const files: string[] = [];
    const walk = (d: string) => readdirSync(d).forEach((n) => { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : p.endsWith('.tsx') && files.push(p); });
    walk(join(__dirname, '..', 'src'));
    const raw = /\b(fontSize|borderRadius|padding|paddingHorizontal|paddingVertical|margin|marginTop|marginBottom|gap)\s*:\s*(4|8|12|13|14|16|18|24|30|32)\b(?!\.)/;
    const offenders = files.filter((f) => raw.test(readFileSync(f, 'utf8')) && !/theme\.ts/.test(f));
    expect(offenders).toEqual([]);
  });
});
