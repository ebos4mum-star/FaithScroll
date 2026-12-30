/**
 * Video duration policy for the main feed.
 *  - preferred 30–90 s; recommended minimum 15 s; maximum 180 s.
 *  - Shorter-than-15 s videos are allowed only with a recorded manual approval (who, when, why).
 *  - Duration comes from official metadata where a provider supplies it (e.g. the player reports it), otherwise staff enter it.
 * Pure: never touches the network.
 */
export const DURATION = { preferredMin: 30, preferredMax: 90, recommendedMin: 15, max: 180 } as const;

export type DurationSource = 'official' | 'staff';
export interface DurationException { by: string; on: string; reason: string }
export interface DurationInfo { durationSec?: number; durationSource?: DurationSource; durationException?: DurationException }

export type DurationLevel = 'unknown' | 'preferred' | 'acceptable' | 'short' | 'long' | 'invalid';
export interface DurationAssessment {
  level: DurationLevel;
  /** May appear in the main feed under the policy (a recorded exception counts for short videos). */
  suitable: boolean;
  /** Short label for badges. */
  label: string;
  /** One sentence for the reviewer. */
  message: string;
}

export const fmtDuration = (s: number): string => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const exceptionComplete = (x?: DurationException): boolean => !!x && !!x.by?.trim() && !!x.reason?.trim() && /^\d{4}-\d{2}-\d{2}$/.test(x.on ?? '');

export function assessDuration(d: DurationInfo): DurationAssessment {
  const s = d.durationSec;
  if (s === undefined || s === null) return { level: 'unknown', suitable: false, label: 'duration unknown', message: 'Duration not recorded. Enter it from the player or the original post (or use the official value the player reports).' };
  if (!Number.isFinite(s) || s <= 0) return { level: 'invalid', suitable: false, label: 'invalid duration', message: 'Duration must be a positive number of seconds.' };
  const t = fmtDuration(s);
  if (s > DURATION.max) return { level: 'long', suitable: false, label: `${t} · too long`, message: `${t} is over the ${DURATION.max}-second main-feed maximum. Use a shorter video, or a different one.` };
  if (s < DURATION.recommendedMin) {
    return exceptionComplete(d.durationException)
      ? { level: 'short', suitable: true, label: `${t} · short, approved`, message: `${t} is under the ${DURATION.recommendedMin}-second recommended minimum; manually approved by ${d.durationException!.by}.` }
      : { level: 'short', suitable: false, label: `${t} · too short`, message: `${t} is under the ${DURATION.recommendedMin}-second recommended minimum. It needs a manual exception (name, date, reason) or a different video.` };
  }
  if (s >= DURATION.preferredMin && s <= DURATION.preferredMax) return { level: 'preferred', suitable: true, label: `${t} · preferred`, message: `${t} is within the preferred ${DURATION.preferredMin}–${DURATION.preferredMax} seconds.` };
  return { level: 'acceptable', suitable: true, label: `${t} · acceptable`, message: `${t} is allowed, though outside the preferred ${DURATION.preferredMin}–${DURATION.preferredMax} seconds.` };
}
