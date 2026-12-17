import type { Repository } from '../db/repository';
import { isPinEnabled, markPrivacyInviteShown, privacyInviteShown } from './settings';
import { pinSupported } from './secureStore';

type Listener = () => void;
let listeners: Listener[] = [];

/** App.tsx subscribes once; any save point below calls offerPrivacyInvite after a successful save. */
export function onPrivacyInviteOffered(cb: Listener): () => void {
  listeners.push(cb);
  return () => { listeners = listeners.filter((l) => l !== cb); };
}

/**
 * Call right after a private prayer, reflection or Scripture note is successfully saved. Shows the invitation at
 * most once ever, never if PIN protection is already on, and never on a platform without secure storage.
 */
export async function offerPrivacyInvite(repo: Repository): Promise<void> {
  if (!pinSupported()) return;
  if (await privacyInviteShown(repo)) return;
  if (await isPinEnabled(repo)) return;
  await markPrivacyInviteShown(repo);
  listeners.forEach((l) => l());
}
