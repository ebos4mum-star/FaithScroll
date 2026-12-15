import React from 'react';
import { Platform } from 'react-native';
import { Footnote, Para, PubSection } from '../feed/Publication';
import { platformNotes, type PlatformId } from '../legal/platform';

/** Honest list of what differs on this platform (web vs iOS/Android), so limitations are never a surprise. */
export function AboutScreen({ os = Platform.OS as PlatformId }: { os?: PlatformId }) {
  return (
    <>
      {platformNotes(os).map((n, i) => <PubSection key={n.title} title={n.title} first={i === 0}><Para>{n.text}</Para></PubSection>)}
      <Footnote>FaithScroll helps you discover the Bible through places, stories and short videos. It is not a Bible reader, and teaching text is original to FaithScroll.</Footnote>
    </>
  );
}
