import { Alert } from '../ui/alert';

/** Community guidelines shown in Settings and before a person's first public post, comment or response. Bump VERSION to ask everyone to re-read. */
export const GUIDELINES_VERSION = 1;
export const GUIDELINES: { title: string; text: string }[] = [
  { title: 'Be kind and truthful', text: 'Encourage one another. No harassment, bullying, hate, or mocking someone’s faith or struggles.' },
  { title: 'Protect privacy', text: 'Do not share phone numbers, addresses, medical records or other personal details, yours or anyone else’s. Anonymous posts hide your name from other members; they are still tied to your account so abuse can be stopped.' },
  { title: 'No spam, scams or solicitation', text: 'No links, ads, requests for money, gift cards or contact details. Such posts are rejected or held for review.' },
  { title: 'Pray and respond with care', text: 'Offer encouragement and Scripture gently. Do not give medical, legal or crisis advice. If someone may be in danger, encourage them to contact local emergency services or a trusted person right away.' },
  { title: 'Keep it real', text: 'Share your own requests and experiences. Do not post other people’s stories without permission, and do not pose as someone else.' },
  { title: 'Moderation and appeals', text: 'Moderators can hide or remove content, warn, mute or ban accounts that break these guidelines, always with a recorded reason. You can report or block anyone at any time, and you can delete your community data in Settings → Community settings.' },
];

/**
 * Gate for a tap that would participate (pray, post, respond, report, block, like, comment, follow). If the
 * guidelines have already been accepted, runs `proceed` immediately; otherwise shows them first and only
 * runs `proceed` if the person agrees. This is the "necessary guidelines acknowledgment" that comes before
 * FaithScroll establishes a person's anonymous identity — never a registration form.
 */
export function confirmGuidelines(accepted: boolean, accept: () => Promise<void>, proceed: () => void): void {
  if (accepted) { proceed(); return; }
  const body = GUIDELINES.map((g) => `${g.title} — ${g.text}`).join('\n\n');
  Alert.alert('Before you participate', body, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'I agree', onPress: () => { void accept(); proceed(); } },
  ]);
}
