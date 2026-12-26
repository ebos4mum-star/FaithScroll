import type { MediaRef } from '../types';
import { adapterFor } from './registry';

/**
 * What the app can honestly do for a given post, taken from the provider adapter's documented capabilities.
 * The UI uses this so it never offers a control that does nothing (for example a mute button for an embed with no mute API).
 */
export interface PlaybackSupport {
  /** The active video starts by itself (muted), where the provider documents it. */
  autoplay: boolean;
  /** The app can pause an inactive video without unmounting it. */
  remotePause: boolean;
  /** The app's mute button reaches the player. */
  remoteMute: boolean;
  /** One sentence for the viewer when something is the player's job rather than the app's; null when everything is supported. */
  note: string | null;
}

export function playbackSupport(media: MediaRef): PlaybackSupport {
  if (media.provider === 'authorized') return { autoplay: false, remotePause: false, remoteMute: false, note: null };
  const c = adapterFor(media).capabilities;
  const name = adapterFor(media).displayName;
  const autoplay = c.autoplay !== 'none';
  const note = !c.remoteMute || !autoplay
    ? `${name} does not let apps start or silence its player, so press play and use the sound control inside the video. Leaving this page stops it.`
    : null;
  return { autoplay, remotePause: c.remotePlayPause, remoteMute: c.remoteMute, note };
}

/** Hosts worth warming a connection to before the viewer swipes to the next post. Only ever used after the viewer has consented to that provider. */
export function preconnectHosts(media: MediaRef): string[] {
  switch (media.provider) {
    case 'youtube': return ['https://www.youtube-nocookie.com'];
    case 'tiktok': return ['https://www.tiktok.com'];
    case 'instagram': return ['https://www.instagram.com'];
    case 'facebook': return ['https://www.facebook.com', 'https://connect.facebook.net'];
    default: return [];
  }
}
