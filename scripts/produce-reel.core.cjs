// Pure, dependency-free logic for the Original Reel production pipeline (scripts/produce-reel.mjs). Kept in a
// separate CommonJS module so it can be unit-tested directly under Jest (which does not transform .mjs files)
// without needing ffmpeg installed or any real media on disk; the CLI wrapper imports this and adds I/O.
'use strict';

const { execFileSync } = require('node:child_process');

const RECIPE_EXAMPLE = {
  outDir: 'build/reels',
  name: 'example-reel',
  width: 1080, height: 1920, crf: 20,
  rights: { source: 'FaithScroll field shoot', rightsHolder: 'FaithScroll', licence: 'Owned', attribution: 'FaithScroll', permittedTransformations: ['crop-to-vertical', 'trim', 'burn-in-captions', 'add-branding'], confirmedBy: 'Editor Name', confirmedOn: '2026-01-01' },
  clips: [{ path: 'raw/example-a.mov', inPoint: 0, outPoint: 12, crop: { x: 'center', y: 'center' } }],
  narration: { path: 'audio/example-narration.wav', mode: 'replace' },
  subtitles: { path: 'captions/example.srt', burnIn: true },
  scriptureOverlay: { reference: 'Mark 2:1-12', text: 'Jesus heals the paralyzed man lowered through the roof.', startSec: 1, durationSec: 5 },
  branding: { logo: 'assets/brand/mark.png', position: 'top-right', slogan: "You'll never walk alone." },
  attribution: 'Footage: FaithScroll field team',
  thumbnail: { atSec: 1.5 },
};

function anchorFraction(v) {
  if (typeof v === 'number') return Math.max(0, Math.min(1, v));
  return { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 }[v] ?? 0.5;
}

/** Builds the ffmpeg filter_complex graph for one clip: scale-to-cover, then crop to the target box at the
 *  requested anchor ("manual and configurable crop positioning"). */
function buildClipFilter(clip, width, height, labelIn, labelOut) {
  const x = anchorFraction(clip.crop?.x ?? 'center');
  const y = anchorFraction(clip.crop?.y ?? 'center');
  const cropX = `(iw-${width})*${x}`;
  const cropY = `(ih-${height})*${y}`;
  return `[${labelIn}]trim=start=${clip.inPoint ?? 0}:end=${clip.outPoint},setpts=PTS-STARTPTS,` +
    `scale=w=${width}:h=${height}:force_original_aspect_ratio=increase,crop=${width}:${height}:${cropX}:${cropY}[${labelOut}]`;
}

/** Builds the drawtext filters for the Scripture overlay, branding slogan and attribution line. */
function buildOverlayFilters({ scriptureOverlay, branding, attribution } = {}) {
  const filters = [];
  const esc = (s) => String(s).replace(/:/g, '\\:').replace(/'/g, "\\'");
  if (scriptureOverlay) {
    const t0 = scriptureOverlay.startSec ?? 0;
    const t1 = t0 + (scriptureOverlay.durationSec ?? 5);
    filters.push(`drawtext=text='${esc(scriptureOverlay.reference)}\\n${esc(scriptureOverlay.text)}':fontcolor=white:fontsize=42:box=1:boxcolor=black@0.55:boxborderw=20:x=(w-text_w)/2:y=h*0.72:enable='between(t,${t0},${t1})'`);
  }
  if (branding?.slogan) {
    filters.push(`drawtext=text='${esc(branding.slogan)}':fontcolor=white@0.9:fontsize=30:x=(w-text_w)/2:y=h*0.06:enable='lt(t,4)'`);
  }
  if (attribution) {
    filters.push(`drawtext=text='${esc(attribution)}':fontcolor=white@0.75:fontsize=22:x=(w-text_w)/2:y=h-60`);
  }
  return filters;
}

/** Builds the full ffmpeg argv for one recipe. Pure — makes the tool testable without ffmpeg or real media. */
function buildFfmpegArgs(recipe, outFile) {
  const width = recipe.width ?? 1080, height = recipe.height ?? 1920, crf = recipe.crf ?? 20;
  const inputs = [];
  const clipLabels = [];
  recipe.clips.forEach((clip, i) => { inputs.push('-i', clip.path); clipLabels.push(`c${i}`); });
  const narrationInputIndex = recipe.narration ? inputs.length / 2 : null;
  if (recipe.narration) inputs.push('-i', recipe.narration.path);

  const filters = recipe.clips.map((clip, i) => buildClipFilter(clip, width, height, `${i}:v`, clipLabels[i]));
  const concatIn = clipLabels.map((l) => `[${l}]`).join('');
  filters.push(`${concatIn}concat=n=${clipLabels.length}:v=1:a=0[vcat]`);
  const overlays = buildOverlayFilters(recipe);
  let lastLabel = 'vcat';
  overlays.forEach((f, i) => { const next = `vout${i}`; filters.push(`[${lastLabel}]${f}[${next}]`); lastLabel = next; });
  if (recipe.subtitles?.burnIn) {
    const next = 'vsub';
    filters.push(`[${lastLabel}]subtitles=${JSON.stringify(recipe.subtitles.path).slice(1, -1)}[${next}]`);
    lastLabel = next;
  }

  const args = ['-y', ...inputs, '-filter_complex', filters.join(';'), '-map', `[${lastLabel}]`];
  if (recipe.narration) {
    args.push('-map', `${narrationInputIndex}:a`);
    if (recipe.narration.mode === 'mix') args.push('-filter_complex:a', 'amix=inputs=2:duration=first');
  } else if (recipe.clips.length === 1) {
    args.push('-map', '0:a?');
  }
  if (recipe.subtitles && !recipe.subtitles.burnIn) args.push('-i', recipe.subtitles.path, '-c:s', 'mov_text');
  args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', outFile);
  return args;
}

function validateRecipe(recipe) {
  const errors = [];
  if (!recipe.name) errors.push('recipe.name is required');
  if (!recipe.outDir) errors.push('recipe.outDir is required');
  if (!recipe.clips?.length) errors.push('recipe.clips must have at least one clip');
  const r = recipe.rights;
  if (!r) errors.push('recipe.rights is required \u2014 never produce footage without a recorded rights block (Immersive Reel Video Standard: never purchase/modify footage without authorization)');
  else for (const f of ['source', 'rightsHolder', 'licence', 'attribution', 'permittedTransformations', 'confirmedBy', 'confirmedOn']) {
    if (r[f] === undefined) errors.push(`recipe.rights.${f} is required`);
  }
  if (r?.permittedTransformations && !r.permittedTransformations.includes('crop-to-vertical') && recipe.clips?.some((c) => c.crop)) {
    errors.push('a clip requests crop positioning but "crop-to-vertical" is not in rights.permittedTransformations \u2014 add it only if the rights holder actually authorized cropping');
  }
  if (recipe.subtitles?.burnIn && r?.permittedTransformations && !r.permittedTransformations.includes('burn-in-captions')) {
    errors.push('subtitles.burnIn is set but "burn-in-captions" is not in rights.permittedTransformations');
  }
  if (recipe.branding && r?.permittedTransformations && !r.permittedTransformations.includes('add-branding')) {
    errors.push('branding is set but "add-branding" is not in rights.permittedTransformations');
  }
  return errors;
}

function defaultProbe(outFile) {
  const json = execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', outFile], { encoding: 'utf8' });
  const data = JSON.parse(json);
  const v = data.streams.find((s) => s.codec_type === 'video');
  const hasAudio = data.streams.some((s) => s.codec_type === 'audio');
  return { width: v?.width, height: v?.height, durationSec: Number(data.format?.duration), bitrate: Number(data.format?.bit_rate), hasAudio };
}

/** Runs ffprobe (or an injected stub, for tests) and checks the output against the expected resolution \u2014
 *  "Compression and quality validation." */
function validateOutput(outFile, expectedWidth, expectedHeight, probe = defaultProbe) {
  const info = probe(outFile);
  const problems = [];
  if (info.width !== expectedWidth || info.height !== expectedHeight) problems.push(`resolution ${info.width}x${info.height} does not match expected ${expectedWidth}x${expectedHeight}`);
  if (!info.hasAudio) problems.push('output has no audio stream');
  if (info.bitrate && info.bitrate > 8_000_000) problems.push(`bitrate ${(info.bitrate / 1e6).toFixed(1)} Mbps is unusually high for a vertical Reel \u2014 check the CRF/preset`);
  return { ok: problems.length === 0, problems, info };
}

module.exports = { RECIPE_EXAMPLE, buildClipFilter, buildOverlayFilters, buildFfmpegArgs, validateRecipe, validateOutput, defaultProbe };
