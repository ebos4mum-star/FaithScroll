import { readdirSync, readFileSync, statSync, existsSync } from 'fs';
import { join } from 'path';
import { platformNotes } from '../src/legal/platform';

const walk = (d: string, out: string[] = []) => { readdirSync(d).forEach((n) => { const p = join(d, n); statSync(p).isDirectory() ? walk(p, out) : out.push(p); }); return out; };
const exportsOf = (f: string) => new Set([...readFileSync(f, 'utf8').matchAll(/export\s+(?:async\s+)?(?:function|const|class|interface|type)\s+(\w+)/g)].map((m) => m[1]));
const src = walk(join(__dirname, '..', 'src'));

describe('cross-platform consistency', () => {
  it('every platform-specific module (*.web.*) has a native twin exporting the same names', () => {
    const webFiles = src.filter((f) => /\.web\.tsx?$/.test(f));
    expect(webFiles.length).toBeGreaterThan(0);
    for (const w of webFiles) {
      const native = ['.ts', '.tsx'].map((e) => w.replace(/\.web\.tsx?$/, e)).find((p) => existsSync(p) && p !== w);
      expect(native).toBeTruthy();
      const a = exportsOf(w), b = exportsOf(native!);
      // functions/consts must match; web-only helpers (extra exports) are allowed, missing ones are not
      for (const name of b) if (!/^(Props)$/.test(name)) expect([w, name, a.has(name)]).toEqual([w, name, true]);
    }
  });
  it('the five approved destinations exist on every platform (no per-platform tab list)', () => {
    const app = readFileSync(join(__dirname, '..', 'App.tsx'), 'utf8');
    expect([...app.matchAll(/\{ id: '(\w+)', label: '[^']+', icon:/g)].map((m) => m[1])).toEqual(['home', 'discover', 'prayer', 'daily', 'profile']);
    expect(app).not.toMatch(/Platform\.OS\s*[!=]==?\s*'(ios|android)'.*TABS/);
  });
  it('every platform tells the user what differs; web and native lists are non-empty and share the common notes', () => {
    const w = platformNotes('web'), i = platformNotes('ios'), a = platformNotes('android');
    expect(w.length).toBeGreaterThan(3); expect(i).toEqual(a);
    expect(w.slice(0, 3)).toEqual(i.slice(0, 3));
    expect(w.some((n) => /Reminders/.test(n.title))).toBe(true);
  });
  it('there is no Bible text, reader, or Bible API dependency (CT-10)', () => {
    const pkg = readFileSync(join(__dirname, '..', 'package.json'), 'utf8');
    expect(pkg).not.toMatch(/bible|scripture-api|api\.bible/i);
  });
});
