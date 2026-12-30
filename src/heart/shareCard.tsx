import React, { forwardRef } from 'react';
import { Platform } from 'react-native';
import Svg, { Rect, Text as SvgText, TSpan } from 'react-native-svg';
import { colors } from '../theme';
import { WEB_ATTRIBUTION } from '../scripture/bible';

/**
 * Original, locally-rendered shareable Scripture image cards (FaithScroll V1 Phase 2).
 * Rendered entirely with react-native-svg (already a dependency; no new SDK) and exported to a PNG via
 * the Svg component's own native toDataURL, then handed to the existing expo-file-system/expo-sharing
 * pipeline (see shareScriptureCard below) \u2014 the same pattern src/web/download.ts already uses for backups.
 *
 * Never includes a personal prayer or private reflection unless the person is looking straight at that
 * text on screen and explicitly chooses to add it to THIS card; nothing is read from storage behind their back.
 */

export type CardFormat = 'scripture' | 'scripture-encouragement' | 'scripture-prayer';
export type CardShape = 'portrait' | 'square';

/** The card's fixed design resolution (and the PNG's exported pixel size) for each shape \u2014 independent of how large it is shown on screen. */
export const cardSize = (shape: CardShape): { w: number; h: number } => ({ w: 1000, h: shape === 'square' ? 1000 : 1250 });

/** Greedy word-wrap by character budget. Approximate (no text measurement), which is fine here: we choose the font size and card width, so a conservative chars-per-line budget reliably avoids overflow. */
export function wrapLines(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) { lines.push(cur); cur = w; } else { cur = next; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Caps very long user text (a prayer) to a sane display length for a single card, with a plain ellipsis marker. */
export function capText(text: string, maxChars: number): string {
  const t = text.trim();
  return t.length <= maxChars ? t : `${t.slice(0, maxChars).replace(/\s+\S*$/, '')}\u2026`;
}

const serifFamily = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }) as string;

export interface ScriptureCardProps {
  shape: CardShape;
  format: CardFormat;
  reference: string;
  scripture: string;
  /** Required only for format === 'scripture-encouragement'. */
  encouragement?: string;
  /** Required only for format === 'scripture-prayer'. The text the person is actively looking at \u2014 never pulled from storage. */
  prayer?: string;
}

/** The card as SVG, forwarding a ref so the caller can call `.toDataURL()` on it (react-native-svg's own export, no extra library). */
export const ScriptureCard = forwardRef<Svg, ScriptureCardProps>(function ScriptureCard(
  { shape, format, reference, scripture, encouragement, prayer },
  ref
) {
  const { w: W, h: H } = cardSize(shape);
  const pad = 80;
  const scriptureLines = wrapLines(scripture, 34);
  const extra = format === 'scripture-encouragement' ? capText(encouragement ?? '', 260) : format === 'scripture-prayer' ? capText(prayer ?? '', 260) : '';
  const extraLabel = format === 'scripture-encouragement' ? 'A WORD OF ENCOURAGEMENT' : format === 'scripture-prayer' ? 'MY PRAYER' : '';
  const extraLines = extra ? wrapLines(extra, 46) : [];
  const attrLines = wrapLines(WEB_ATTRIBUTION, 70);

  const scriptureFontSize = scriptureLines.length > 6 ? 34 : 40;
  const scriptureLineH = scriptureFontSize * 1.42;
  const scriptureBlockH = scriptureLines.length * scriptureLineH;
  const topY = 220;
  const centerY = extra ? topY + 40 : H / 2 - 60;
  const scriptureStartY = Math.max(topY + 60, centerY - scriptureBlockH / 2);
  const refY = scriptureStartY + scriptureBlockH + 56;
  const extraStartY = refY + 90;

  return (
    <Svg ref={ref} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Rect x={0} y={0} width={W} height={H} fill={colors.bg} />
      <Rect x={28} y={28} width={W - 56} height={H - 56} rx={18} fill="none" stroke={colors.line} strokeWidth={2} />
      <SvgText x={W / 2} y={120} fontSize={30} fontWeight="700" letterSpacing={6} fill={colors.gold} textAnchor="middle">FAITHSCROLL</SvgText>

      <SvgText x={W / 2} y={scriptureStartY} fontSize={scriptureFontSize} fontFamily={serifFamily} fill={colors.text} textAnchor="middle">
        {scriptureLines.map((line, i) => <TSpan key={i} x={W / 2} dy={i === 0 ? 0 : scriptureLineH}>{i === 0 ? `\u201C${line}` : line}{i === scriptureLines.length - 1 ? '\u201D' : ''}</TSpan>)}
      </SvgText>

      <SvgText x={W / 2} y={refY} fontSize={28} fontWeight="600" fill={colors.gold} textAnchor="middle">{reference}</SvgText>

      {extra ? (
        <>
          <SvgText x={W / 2} y={extraStartY} fontSize={20} fontWeight="700" letterSpacing={2} fill={colors.olive} textAnchor="middle">{extraLabel}</SvgText>
          <SvgText x={W / 2} y={extraStartY + 46} fontSize={26} fill={colors.textDim} textAnchor="middle">
            {extraLines.map((line, i) => <TSpan key={i} x={W / 2} dy={i === 0 ? 0 : 36}>{line}</TSpan>)}
          </SvgText>
        </>
      ) : null}

      <SvgText x={W / 2} y={H - 60} fontSize={16} fill={colors.textFaint} textAnchor="middle">
        {attrLines.map((line, i) => <TSpan key={i} x={W / 2} dy={i === 0 ? 0 : 20}>{line}</TSpan>)}
      </SvgText>
    </Svg>
  );
});

/** Minimal surface needed to export and share a rendered card (injectable for tests). */
export interface CardExporter {
  writeTempPng(base64: string): Promise<string>;
  shareFile(uri: string): Promise<void>;
}

export function expoCardExporter(): CardExporter {
  return {
    async writeTempPng(base64) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { File, Paths } = require('expo-file-system') as typeof import('expo-file-system');
      const f = new File(Paths.cache, `faithscroll-card-${Date.now()}.png`);
      if (f.exists) f.delete();
      f.create();
      await f.write(base64, { encoding: 'base64' as never });
      return f.uri;
    },
    async shareFile(uri) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      await (require('expo-sharing') as typeof import('expo-sharing')).shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
    },
  };
}

/** Renders the given Svg ref to a PNG and opens the system share sheet. Native only (Platform.OS !== 'web'); the share button is hidden on web. */
export function exportAndShareCard(svgRef: React.RefObject<Svg | null>, exporter: CardExporter = expoCardExporter()): Promise<void> {
  return new Promise((resolve, reject) => {
    const node = svgRef.current;
    if (!node) { reject(new Error('Card is not ready yet.')); return; }
    node.toDataURL(async (base64: string) => {
      try {
        const uri = await exporter.writeTempPng(base64);
        await exporter.shareFile(uri);
        resolve();
      } catch (e) { reject(e); }
    });
  });
}
