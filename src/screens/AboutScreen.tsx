import React from 'react';
import { Platform, View } from 'react-native';
import { Footnote, Para, PubSection } from '../feed/Publication';
import { platformNotes, type PlatformId } from '../legal/platform';
import { Button } from '../ui/kit';
import { space } from '../theme';

/** Honest list of what differs on this platform (web vs iOS/Android), so limitations are never a surprise. */
export function AboutScreen({ os = Platform.OS as PlatformId, onReplayOnboarding }: { os?: PlatformId; onReplayOnboarding?: () => void }) {
  return (
    <>
      {platformNotes(os).map((n, i) => <PubSection key={n.title} title={n.title} first={i === 0}><Para>{n.text}</Para></PubSection>)}
      <Footnote>FaithScroll brings Scripture and the biblical world together through authentic geographical Reels, a complete offline Bible, immersive Scripture scrolling, historical context, guided journeys and daily spiritual encouragement.{'\n\n'}The Bible beyond the pages.{'\n\n'}Watch. Read. Grow.</Footnote>
      {onReplayOnboarding && (
        <>
          <Button label="Watch the introduction again" kind="ghost" onPress={onReplayOnboarding} />
          {/* Settings screens render above the app's own tab bar, which this Page's standard bottom padding doesn't
              account for; without this the button sits right behind it instead of clearing it. */}
          <View style={{ height: space.xxl * 2 }} />
        </>
      )}
    </>
  );
}
