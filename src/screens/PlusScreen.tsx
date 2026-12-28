import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Banner } from '../ui/kit';
import { FeaturePreviewCard, MembershipCard, PlusHero, PricingOption, plusPalette } from '../plus/PlusArt';
import { lazyStyles, serif, space, type } from '../theme';

type TierId = 'monthly' | 'annual' | 'lifetime';
const TIERS: { id: TierId; label: string; price: string; period: string; badge?: string }[] = [
  { id: 'monthly', label: 'Monthly', price: '$4.99', period: 'billed monthly' },
  { id: 'annual', label: 'Annual', price: '$19.99', period: 'billed yearly', badge: 'Best value' },
  { id: 'lifetime', label: 'Lifetime', price: '$29.99', period: 'one time, forever' },
];

const FEATURES: { id: string; icon: 'scripture' | 'mail' | 'library' | 'pin'; title: string; blurb: string; detail: string }[] = [
  { id: 'bible', icon: 'scripture', title: 'The whole Bible, beautifully', blurb: 'Reading, highlights, bookmarks and notes.', detail: 'Already here today: the full Bible reader with your own highlights, bookmarks and study notes, kept only on your device.' },
  { id: 'capsule', icon: 'mail', title: 'Your Spiritual Time Capsule', blurb: 'Write today. Open it when it is time.', detail: 'Already here today: write a letter to your future self, seal it with a date of your choosing, and rediscover it when that day comes.' },
  { id: 'library', icon: 'library', title: 'A record that is all yours', blurb: 'Saved stories, prayers, journeys and reflections.', detail: 'Already here today: your Personal Library, Biblical Journeys, Passport and Achievements, and your private reflections -- gathered in one place.' },
  { id: 'journeys', icon: 'pin', title: 'Every journey, open', blurb: 'Biblical Journeys and Interactive Bible Geography.', detail: 'Already here today: every published journey and geography experience, free to explore at your own pace.' },
];

/** FaithScroll Plus -- a design-only visual preview (Batch 8, brief §1). There is no subscription or
 *  entitlement system in this app yet (see src/screens/SupportScreen.tsx, which still correctly tells
 *  everyone FaithScroll is free with no paywalls); this screen exists only to explore what a premium,
 *  aspirational membership identity could look like, and is reached only through the same developer-tools
 *  gate as ProbeScreen/DiagnosticsPanel -- never from the regular Settings menu a production user sees,
 *  per the brief's "a design-only preview may be implemented in development isolation." Nothing here can
 *  be purchased: there is deliberately no purchase button, only a selectable (but inert) price preview. */
export function PlusScreen() {
  const [tier, setTier] = useState<TierId>('annual');
  const [expanded, setExpanded] = useState<string | null>(null);
  const pal = plusPalette();
  return (
    <View>
      <Banner title="Design preview -- not for sale" text="FaithScroll remains completely free. This is an unfinished visual preview of a possible future membership; nothing on this screen can be bought, and no entitlement or purchase exists in this build." />
      <View style={{ marginTop: space.md, marginBottom: space.lg }}>
        <PlusHero />
      </View>
      <View style={{ marginBottom: space.lg }}>
        <MembershipCard />
      </View>
      <Text style={[st.section, { color: pal.text }]}>A closer look</Text>
      <Text style={[st.sectionSub, { color: pal.textDim }]}>What FaithScroll Plus would highlight -- all of it already free today.</Text>
      <View style={{ marginTop: space.sm, marginBottom: space.lg }}>
        {FEATURES.map((f) => (
          <FeaturePreviewCard key={f.id} icon={f.icon} title={f.title} blurb={f.blurb} detail={f.detail} expanded={expanded === f.id} onToggle={() => setExpanded((e) => (e === f.id ? null : f.id))} />
        ))}
      </View>
      <Text style={[st.section, { color: pal.text }]}>Future pricing (not yet available)</Text>
      <Text style={[st.sectionSub, { color: pal.textDim }]}>Approved for a later phase, shown here only as a preview. Selecting one does nothing yet.</Text>
      <View style={{ marginTop: space.sm }}>
        {TIERS.map((t) => (
          <PricingOption key={t.id} label={t.label} price={t.price} period={t.period} badge={t.badge} selected={tier === t.id} onPress={() => setTier(t.id)} />
        ))}
      </View>
      <Text style={[st.foot, { color: pal.textDim }]}>No billing is connected. Selecting a price above is a design interaction only and never starts a purchase, trial or subscription.</Text>
    </View>
  );
}

const st = lazyStyles(() => ({
  section: { fontFamily: serif, fontSize: type.title, fontWeight: '600' as const },
  sectionSub: { fontSize: type.small, marginTop: 2, marginBottom: space.xs, lineHeight: 18 },
  foot: { fontSize: type.caption, lineHeight: 17, marginTop: space.md, textAlign: 'center' as const },
}));
