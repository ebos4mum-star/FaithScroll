import React from 'react';
import { Platform } from 'react-native';
import { Footnote, Para, PubSection } from '../feed/Publication';
import { platformNotes, type PlatformId } from '../legal/platform';
import { Button } from '../ui/kit';

/** Honest list of what differs on this platform (web vs iOS/Android), so limitations are never a surprise. */
export function AboutScreen({ os = Platform.OS as PlatformId, onReplayOnboarding }: { os?: PlatformId; onReplayOnboarding?: () => void }) {
  return (
    <>
      {platformNotes(os).map((n, i) => <PubSection key={n.title} title={n.title} first={i === 0}><Para>{n.text}</Para></PubSection>)}
      <Footnote>FaithScroll helps you discover the Bible through places, stories and short videos. It is not a Bible reader, and teaching text is original to FaithScroll.</Footnote>
      {onReplayOnboarding && <Button label="Watch the introduction again" kind="ghost" onPress={onReplayOnboarding} />}
    </>
  );
}
