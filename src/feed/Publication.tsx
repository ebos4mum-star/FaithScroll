import { PassageReader } from '../scripture/PassageReader';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Claim } from '../types';
import { BASIS_LABEL, colors, lazyStyles, radius, reading, serif, space, type } from '../theme';
import { Eyebrow } from '../ui/kit';
import { Icon } from '../ui/Icon';

/**
 * Editorial building blocks for stories, Scripture and prayer ("digital publication" look).
 * One reading column (reading.measure), serif body text, generous paragraph spacing, quiet section headings.
 */
export function Column({ children }: { children: React.ReactNode }) {
  return <View style={pub.column}>{children}</View>;
}

export function PubHeader({ eyebrow, title, place, note }: { eyebrow?: string; title: string; place?: string; note?: string }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Text style={pub.h1} accessibilityRole="header">{title}</Text>
      {place ? <View style={pub.placeRow}><Icon name="pin" size={13} color={colors.olive} /><Text style={pub.place}>{place}</Text></View> : null}
      {note ? <Text style={pub.note}>{note}</Text> : null}
    </View>
  );
}

export function PubSection({ title, children, first }: { title: string; children: React.ReactNode; first?: boolean }) {
  return (
    <View style={[pub.section, first && { marginTop: space.md }]}>
      <Text style={pub.h2} accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}

/** Body paragraph. `lede` sets the opening paragraph slightly larger. */
export function Para({ children, lede, italic }: { children: React.ReactNode; lede?: boolean; italic?: boolean }) {
  return <Text style={[pub.para, lede && pub.lede, italic && { fontStyle: 'italic' }]}>{children}</Text>;
}

/** A claim with its basis (what the Bible says, tradition, evidence, disputed, application): colour rule plus a plain-text label. */
export function ClaimBlock({ claims }: { claims: Claim[] }) {
  return (
    <>
      {claims.map((c, i) => (
        <View key={i} style={[pub.claim, { borderLeftColor: colors[c.basis] }]}>
          <Text style={[pub.basis, { color: colors[c.basis] }]}>{BASIS_LABEL[c.basis]}</Text>
          <Text style={pub.claimText}>{c.text}</Text>
        </View>
      ))}
    </>
  );
}

/** Reflection questions: their own quiet olive panel with numbered questions. */
export function ReflectionPanel({ intro, questions }: { intro?: string; questions?: string[] }) {
  return (
    <View style={pub.reflect} accessibilityLabel="Reflection">
      <Eyebrow tone="olive">Pause and reflect</Eyebrow>
      {intro ? <Text style={[pub.reflectText, { marginTop: space.sm }]}>{intro}</Text> : null}
      {questions?.map((q, i) => (
        <View key={i} style={pub.qRow}>
          <Text style={pub.qNum}>{i + 1}</Text>
          <Text style={[pub.reflectText, { flex: 1 }]}>{q}</Text>
        </View>
      ))}
    </View>
  );
}

/** A prayer set apart: centred, italic serif, thin gold rules, space to breathe. */
export function PrayerBlock({ title, text, anchors }: { title: string; text: string; anchors?: string[] }) {
  return (
    <View style={pub.prayer}>
      <Eyebrow>{title}</Eyebrow>
      <View style={pub.rule} />
      <Text style={pub.prayerText}>{text}</Text>
      <View style={pub.rule} />
      {anchors?.length ? <Text style={pub.anchors}>Draws on {anchors.join(' · ')}</Text> : null}
    </View>
  );
}

/** A Scripture reference with its paraphrased summary and optional licensed quotation. */
export function ScriptureEntry({ reference, summary, passage }: { reference: string; summary: string; passage?: { text: string; translation: string; attribution: string } }) {
  return (
    <View style={pub.ref}>
      <Text style={pub.refTitle}>{reference}</Text>
      <Text style={pub.refSummary}>{summary}</Text>
      {passage ? (
        <View style={pub.quote} accessible accessibilityLabel={`Quoted passage, ${passage.translation}. ${passage.text}`}>
          <Text style={pub.quoteText}>{passage.text}</Text>
          <Text style={pub.quoteSrc}>{passage.translation} · {passage.attribution}</Text>
        </View>
      ) : <PassageReader reference={reference} />}
    </View>
  );
}

export const Footnote = ({ children }: { children: React.ReactNode }) => <Text style={pub.footnote}>{children}</Text>;

export const pub = lazyStyles(() => StyleSheet.create({
  column: { width: '100%', maxWidth: reading.measure, alignSelf: 'center' },
  h1: { color: colors.text, fontFamily: serif, fontSize: type.display, lineHeight: 38, fontWeight: '600', letterSpacing: -0.3, marginTop: space.xs },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.sm },
  place: { color: colors.textDim, fontSize: type.small, flexShrink: 1 },
  note: { color: colors.olive, fontSize: type.caption, marginTop: space.sm, lineHeight: 17 },
  section: { marginTop: space.xl },
  h2: { color: colors.text, fontFamily: serif, fontSize: type.title, lineHeight: 28, fontWeight: '600', marginBottom: space.md },
  para: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 27, marginBottom: space.lg },
  lede: { fontSize: reading.size, lineHeight: reading.line },
  claim: { borderLeftWidth: 2, paddingLeft: space.md, marginBottom: space.lg },
  basis: { fontSize: type.caption, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: space.xs },
  claimText: { color: colors.text, fontSize: type.bodyLg, lineHeight: 25 },
  reflect: { backgroundColor: colors.oliveSoft, borderRadius: radius.lg, padding: space.xl, marginTop: space.xl },
  reflectText: { color: colors.text, fontFamily: serif, fontStyle: 'italic', fontSize: type.bodyLg, lineHeight: 26 },
  qRow: { flexDirection: 'row', gap: space.md, marginTop: space.md, alignItems: 'flex-start' },
  qNum: { color: colors.olive, fontFamily: serif, fontSize: type.title, lineHeight: 26, width: 20 },
  prayer: { alignItems: 'center', paddingVertical: space.xl, paddingHorizontal: space.lg },
  rule: { width: 48, height: 1, backgroundColor: colors.goldDim, marginVertical: space.lg },
  prayerText: { color: colors.text, fontFamily: serif, fontStyle: 'italic', fontSize: type.title, lineHeight: 34, textAlign: 'center' },
  anchors: { color: colors.textDim, fontSize: type.caption, textAlign: 'center', lineHeight: 18 },
  ref: { marginBottom: space.xl },
  refTitle: { color: colors.gold, fontFamily: serif, fontWeight: '600', fontSize: type.title, marginBottom: space.xs },
  refSummary: { color: colors.text, fontSize: type.bodyLg, lineHeight: 25 },
  quote: { marginTop: space.md, paddingLeft: space.lg, borderLeftWidth: 2, borderLeftColor: colors.goldDim },
  quoteText: { color: colors.text, fontFamily: serif, fontStyle: 'italic', fontSize: reading.size, lineHeight: reading.line },
  quoteSrc: { color: colors.textDim, fontSize: type.caption, marginTop: space.sm },
  footnote: { color: colors.textDim, fontSize: type.caption, lineHeight: 18, marginTop: space.xl },
}));
