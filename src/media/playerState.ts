import type { PlayerEvent } from '../types';

export type PlayerStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'ended'
  | 'error'
  | 'unavailable';

export interface PlayerState {
  status: PlayerStatus;
  muted: boolean;
  imageIndex: number;
  errorCode?: string;
  errorMessage?: string;
}

export type PlayerAction =
  | { type: 'LOAD' }
  | { type: 'EVENT'; event: PlayerEvent }
  | { type: 'TIMEOUT' }
  | { type: 'SET_MUTED'; muted: boolean };

export const initialPlayerState = (muted: boolean): PlayerState => ({
  status: 'idle',
  muted,
  imageIndex: 0,
});

export function playerReducer(s: PlayerState, a: PlayerAction): PlayerState {
  switch (a.type) {
    case 'LOAD':
      return { ...s, status: 'loading', errorCode: undefined, errorMessage: undefined };
    case 'SET_MUTED':
      return { ...s, muted: a.muted };
    case 'TIMEOUT':
      // A timeout never overrides a player that already reported progress.
      return s.status === 'loading' || s.status === 'idle'
        ? { ...s, status: 'error', errorCode: 'timeout', errorMessage: 'Player did not become ready in time' }
        : s;
    case 'EVENT': {
      const e = a.event;
      switch (e.type) {
        case 'ready':
          return s.status === 'loading' || s.status === 'idle' ? { ...s, status: 'ready' } : s;
        case 'state':
          return { ...s, status: e.state };
        case 'muted':
          return { ...s, muted: e.muted };
        case 'imageIndex':
          return { ...s, imageIndex: e.index };
        case 'progress':
          return s; // forwarded directly to the caller by EmbedPlayer; not part of player status
        case 'error':
          return {
            ...s,
            status: e.unavailable ? 'unavailable' : 'error',
            errorCode: e.code,
            errorMessage: e.message,
          };
      }
    }
  }
}

/** True once the provider UI is on screen and may be revealed. */
export const isRevealed = (st: PlayerStatus) =>
  st !== 'idle' && st !== 'loading' && st !== 'error' && st !== 'unavailable';
