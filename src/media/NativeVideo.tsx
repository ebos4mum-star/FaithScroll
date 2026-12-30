import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import type { AuthorizedVideo } from '../types';
import type { PlayerMetric } from './EmbedPlayer';
import type { PlayerStatus } from './playerState';
import { videoGaps } from '../content/coverImage';
import { MediaCard } from './MediaCard';
import { colors } from '../theme';

interface Props {
  video: AuthorizedVideo;
  width: number;
  height: number;
  /** True only for the post that is >50% visible. Inactive videos are paused, not unmounted (we own this player). */
  active: boolean;
  muted: boolean;
  loop?: boolean;
  onMutedChange?: (muted: boolean) => void;
  onStatus?: (s: PlayerStatus) => void;
  onMetric?: (m: PlayerMetric) => void;
  onProgress?: (fraction: number) => void;
}

/**
 * FaithScroll's own native player for authorized video it owns or has explicit permission to play \u2014 the
 * reference case for the Immersive Reel Video Standard. Unlike every third-party provider in `providers/*.ts`,
 * nothing here is constrained by an embedding plugin: autoplay, mute, loop and edge-to-edge cropping are all
 * fully ours, which is exactly what this player exists to demonstrate.
 */
export function NativeVideo({ video, width, height, active, muted, loop = true, onMutedChange, onStatus, onMetric, onProgress }: Props) {
  // Playback-time rights enforcement (Immersive Reel Video Standard): re-checked here, not trusted from the
  // caller, exactly like `Slideshow` re-checks `slideshowGaps` before showing a single photo. An incomplete
  // record (missing credit, licence or a confirming person) never plays, no matter how it reached this component.
  const gaps = videoGaps(video);
  const player = useVideoPlayer(gaps.length ? null : video.url, (p) => {
    p.loop = loop;
    p.muted = muted;
  });
  const t0 = useRef(Date.now());
  const reportedReady = useRef(false);

  useEffect(() => {
    if (gaps.length) { onStatus?.('error'); return; }
    t0.current = Date.now();
    reportedReady.current = false;
    onMetric?.({ kind: 'mount', provider: 'authorized', id: video.url });
    onStatus?.('loading');
    return () => onMetric?.({ kind: 'unmount', provider: 'authorized', id: video.url, ms: Date.now() - t0.current });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.url, gaps.length]);

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status, error }) => {
      if (status === 'readyToPlay' && !reportedReady.current) {
        reportedReady.current = true;
        onMetric?.({ kind: 'ready', provider: 'authorized', id: video.url, ms: Date.now() - t0.current });
        onStatus?.('ready');
        if (active) player.play();
      } else if (status === 'error') {
        onMetric?.({ kind: 'error', provider: 'authorized', id: video.url, detail: error?.message });
        onStatus?.('error');
      }
    });
    return () => sub.remove();
  }, [player, video.url, active, onMetric, onStatus]);

  useEffect(() => {
    const sub = player.addListener('playingChange', ({ isPlaying }) => onStatus?.(isPlaying ? 'playing' : 'paused'));
    return () => sub.remove();
  }, [player, onStatus]);

  useEffect(() => {
    // Only the active (>50% visible, actually playing) instance needs its progress polled. Without this
    // guard, every other mounted-but-paused reel in the feed (this player is paused, not unmounted, while
    // off-screen) kept ticking a 500ms `setInterval` forever just to report a progress fraction nothing was
    // reading, for as long as the post stayed in the virtualized window.
    if (!onProgress || !active) return;
    const id = setInterval(() => {
      const d = player.duration;
      if (d > 0) onProgress(Math.max(0, Math.min(1, player.currentTime / d)));
    }, 500);
    return () => clearInterval(id);
  }, [player, onProgress, active]);

  useEffect(() => {
    if (active) player.play();
    else player.pause();
  }, [player, active]);

  useEffect(() => {
    player.muted = muted;
    onMutedChange?.(muted);
  }, [player, muted]); // eslint-disable-line react-hooks/exhaustive-deps

  if (gaps.length) {
    return <MediaCard width={width} height={height} icon="help" eyebrow="Unavailable" title="This video is not available" body="Its credit or rights confirmation is incomplete, so it is not shown." testID="native-video-withheld" />;
  }
  return (
    <View style={{ width, height, backgroundColor: colors.mediaBg }}>
      <VideoView
        player={player}
        style={{ width, height }}
        contentFit="cover"
        nativeControls={false}
        accessibilityLabel={video.alt}
      />
    </View>
  );
}
