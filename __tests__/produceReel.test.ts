/**
 * The Original Reel production pipeline (scripts/produce-reel.mjs) is a local dev tool, not shipped app code, so
 * it lives outside src/ \u2014 but its command-building logic is still worth testing without ffmpeg installed.
 */
// eslint-disable-next-line @typescript-eslint/no-var-requires
const core: {
  buildClipFilter: (clip: any, width: number, height: number, labelIn: string, labelOut: string) => string;
  buildFfmpegArgs: (recipe: any, outFile: string) => string[];
  buildOverlayFilters: (recipe: any) => string[];
  RECIPE_EXAMPLE: any;
  validateOutput: (outFile: string, w: number, h: number, probe?: () => any) => { ok: boolean; problems: string[]; info: any };
} = require('../scripts/produce-reel.core.cjs');
const { buildClipFilter, buildFfmpegArgs, buildOverlayFilters, RECIPE_EXAMPLE, validateOutput } = core;

describe('Immersive Reel Video Standard: Original Reel production pipeline', () => {
  it('builds a 1080x1920 crop/scale filter for a clip, anchored by the requested crop position', () => {
    const f = buildClipFilter({ path: 'a.mov', inPoint: 2, outPoint: 10, crop: { x: 'left', y: 'top' } }, 1080, 1920, '0:v', 'c0');
    expect(f).toContain('trim=start=2:end=10');
    expect(f).toContain('scale=w=1080:h=1920:force_original_aspect_ratio=increase');
    expect(f).toContain('crop=1080:1920:(iw-1080)*0:(ih-1920)*0');
    expect(f).toContain('[c0]');
  });

  it('center anchoring (the default) crops symmetrically', () => {
    const f = buildClipFilter({ path: 'a.mov', outPoint: 10 }, 1080, 1920, '0:v', 'c0');
    expect(f).toContain('(iw-1080)*0.5');
    expect(f).toContain('(ih-1920)*0.5');
  });

  it('accepts a numeric fraction for manual, configurable crop positioning beyond the named anchors', () => {
    const f = buildClipFilter({ path: 'a.mov', outPoint: 10, crop: { x: 0.25, y: 0.75 } }, 1080, 1920, '0:v', 'c0');
    expect(f).toContain('(iw-1080)*0.25');
    expect(f).toContain('(ih-1920)*0.75');
  });

  it('builds the Scripture overlay, branding slogan and attribution drawtext filters', () => {
    const filters = buildOverlayFilters(RECIPE_EXAMPLE);
    expect(filters.some((f) => f.includes('Mark 2'))).toBe(true);
    expect(filters.some((f) => f.includes("You\\'ll never walk alone"))).toBe(true);
    expect(filters.some((f) => f.includes('FaithScroll field team'))).toBe(true);
  });

  it('omits overlay filters that were not requested', () => {
    const filters = buildOverlayFilters({});
    expect(filters).toHaveLength(0);
  });

  it('assembles multiple clips with a concat filter, in order \u2014 "multiple clip assembly"', () => {
    const recipe = { ...RECIPE_EXAMPLE, clips: [{ path: 'a.mov', outPoint: 5 }, { path: 'b.mov', outPoint: 8 }], subtitles: undefined, scriptureOverlay: undefined, branding: undefined, attribution: undefined, narration: undefined };
    const args = buildFfmpegArgs(recipe, 'out.mp4');
    const fc = args[args.indexOf('-filter_complex') + 1];
    expect(fc).toContain('concat=n=2:v=1:a=0');
    expect(args).toContain('a.mov');
    expect(args).toContain('b.mov');
  });

  it('routes narration audio in "replace" mode by mapping only the narration input\'s audio stream', () => {
    const recipe = { ...RECIPE_EXAMPLE, subtitles: undefined, scriptureOverlay: undefined, branding: undefined, attribution: undefined };
    const args = buildFfmpegArgs(recipe, 'out.mp4');
    const mapIdx = args.map((a, i) => (a === '-map' ? i : -1)).filter((i) => i >= 0);
    const mapped = mapIdx.map((i) => args[i + 1]);
    expect(mapped).toContain('1:a'); // narration is the 2nd input (index 1)
  });

  it('burns in captions via the subtitles filter when subtitles.burnIn is true', () => {
    const recipe = { ...RECIPE_EXAMPLE, narration: undefined, scriptureOverlay: undefined, branding: undefined, attribution: undefined };
    const args = buildFfmpegArgs(recipe, 'out.mp4');
    const fc = args[args.indexOf('-filter_complex') + 1];
    expect(fc).toContain('subtitles=captions/example.srt');
  });

  it('mounts subtitles as a soft (non-burned-in) track when burnIn is false', () => {
    const recipe = { ...RECIPE_EXAMPLE, narration: undefined, scriptureOverlay: undefined, branding: undefined, attribution: undefined, subtitles: { path: 'c.srt', burnIn: false } };
    const args = buildFfmpegArgs(recipe, 'out.mp4');
    expect(args).toContain('-c:s');
    expect(args).toContain('mov_text');
    const fc = args[args.indexOf('-filter_complex') + 1];
    expect(fc).not.toContain('subtitles=');
  });

  it('always encodes to libx264/yuv420p with faststart, for consistent, compressed, streamable output', () => {
    const args = buildFfmpegArgs(RECIPE_EXAMPLE, 'out.mp4');
    expect(args).toEqual(expect.arrayContaining(['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']));
  });

  it('quality validation passes only when resolution matches and audio is present, within a sane bitrate', () => {
    const okProbe = () => ({ width: 1080, height: 1920, durationSec: 12, bitrate: 3_000_000, hasAudio: true });
    expect(validateOutput('out.mp4', 1080, 1920, okProbe).ok).toBe(true);
  });

  it('quality validation fails on a resolution mismatch, missing audio, or an excessive bitrate', () => {
    const wrongRes = () => ({ width: 1920, height: 1080, durationSec: 12, bitrate: 3_000_000, hasAudio: true });
    const noAudio = () => ({ width: 1080, height: 1920, durationSec: 12, bitrate: 3_000_000, hasAudio: false });
    const tooBig = () => ({ width: 1080, height: 1920, durationSec: 12, bitrate: 20_000_000, hasAudio: true });
    expect(validateOutput('out.mp4', 1080, 1920, wrongRes).ok).toBe(false);
    expect(validateOutput('out.mp4', 1080, 1920, noAudio).ok).toBe(false);
    expect(validateOutput('out.mp4', 1080, 1920, tooBig).ok).toBe(false);
  });
});
