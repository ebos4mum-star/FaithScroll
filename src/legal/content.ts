/**
 * In-app legal, safety and support text (audit PR-11).
 *
 * EVERYTHING HERE IS A DRAFT written by an engineer, not by a lawyer. It describes what the software actually does today so that the
 * owner and counsel have an accurate starting point. It must be reviewed, edited and approved by the owner/legal counsel before release.
 * `LEGAL_APPROVED` stays false until a human sets it; while false every legal screen shows a visible "Draft" banner.
 */
import { buildEnv } from '../config/buildEnv';
export const LEGAL_APPROVED = false;
export const LEGAL_DRAFT_NOTICE = 'Draft: this text has not yet been approved by the FaithScroll owner or legal counsel. It describes how the app works today and may change before release.';

export interface LegalSection { title: string; text: string }
export interface LegalDoc { id: 'privacy' | 'terms' | 'safety' | 'contact'; title: string; sections: LegalSection[] }

/** Owner-supplied values come from build-time config; nothing is invented. */
export function contactConfig(env: Record<string, string | undefined> = buildEnv()) {
  const ok = (u?: string) => (u && /^https:\/\//i.test(u.trim()) ? u.trim() : null);
  const email = env.EXPO_PUBLIC_SUPPORT_EMAIL?.trim();
  return {
    email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
    privacyUrl: ok(env.EXPO_PUBLIC_PRIVACY_URL), termsUrl: ok(env.EXPO_PUBLIC_TERMS_URL), appealsUrl: ok(env.EXPO_PUBLIC_APPEALS_URL),
  };
}

export const PRIVACY: LegalDoc = {
  id: 'privacy', title: 'Privacy',
  sections: [
    { title: 'What stays on your device', text: 'Your notes, reflections, saved posts, saved prayers, viewing history, Daily Faith history and personal settings are stored only on this device. They are never uploaded. Suggestions are computed on your device from that local history. Backups you export are files you choose where to keep.' },
    { title: 'No account needed', text: 'Watching, exploring, praying, notes and trivia all work without an account. An optional community account is only needed for the Prayer Wall, comments, following and reports.' },
    { title: 'If you create a community account', text: 'We store your email address (for sign-in), your handle and optional display name and bio, and what you choose to post: prayer requests, encouragements, comments, likes, follows, reports and blocks. Posts you mark anonymous are not shown with your name to other people; only a designated admin can see who wrote one, for safety reasons, and each such access is recorded. Private prayer-list items stay on your device. You can delete your account in the app; this removes your profile and content. If your account had an active ban or mute, we keep a one-way hash of your email for up to one year so the restriction cannot be avoided by signing up again.' },
    { title: 'Videos come from other companies', text: 'Videos play inside the app using YouTube, TikTok, Instagram or Facebook players. When a video loads, that company may receive your IP address, device details and playback information, and is governed by its own privacy policy. YouTube videos use YouTube’s privacy-enhanced domain. FaithScroll does not add advertising or analytics, and does not sell data.' },
    { title: 'In a web browser', text: 'On the website your private data (notes, reflections, saved items, history, preferences) is kept in this browser’s own storage, on this device, and is not uploaded. Clearing site data for this website erases it, so export a backup first. Videos from YouTube, TikTok, Instagram and Facebook are not loaded until you tap Play; your choice is remembered per provider in this browser and you can reset it in Privacy. The site works offline for content already on your device by saving its own pages in your browser cache. FaithScroll sets no advertising or analytics cookies.' },
    { title: 'Catalog updates', text: 'If a content catalog address is configured, the app fetches signed catalog files from that host. The host can see your IP address and that you fetched the catalog; no personal data is sent.' },
    { title: 'Community counts', text: 'When the community service is on, the app asks it for like and comment counts for the posts near the one you are watching, so it can see which catalog posts those are (no account is needed for this). Counts are cached for a few minutes.' },
    { title: 'Reports and safety', text: 'If you report content, the report and the reported item are visible to moderators, who can hide content, warn, mute or ban accounts. Moderators cannot see who wrote an anonymous request.' },
    { title: 'Children', text: 'The community features are not for children. [OWNER TO DECIDE minimum age — a draft default of 13+ is assumed, 16+ in some regions. Requires legal advice.]' },
    { title: 'Your choices', text: 'You can export or delete local data from Settings, delete your community account in Account, and uninstall the app to remove everything stored on the device. [OWNER/LEGAL: add the controller name, contact address and regional rights text (GDPR/UK GDPR/CCPA).]' },
  ],
};

export const TERMS: LegalDoc = {
  id: 'terms', title: 'Terms of use',
  sections: [
    { title: 'About FaithScroll', text: 'FaithScroll brings Scripture and the biblical world together: a complete offline Bible, short videos made by others about the places, people and stories of the Bible, short educational notes, prayers and reflections. It does not replace your church or professional advice, and its own teaching text is not a substitute for Scripture itself.' },
    { title: 'Content from others', text: 'Videos belong to their creators and are shown through the platforms’ own embed players, with credit. Educational notes marked “Pending expert review” have not yet been checked by named scholars or clergy; verify important details with trustworthy sources. Creators can ask for their videos to be removed.' },
    { title: 'Community rules', text: 'If you use community features you agree to follow the community guidelines. We may hide content and restrict accounts that break them. You are responsible for what you post. Do not post anything unlawful, abusive, deceptive, or that targets a person.' },
    { title: 'Not emergency or professional help', text: 'Prayer and encouragement are not a substitute for medical, mental-health, legal or emergency services. If you or someone else is in danger, contact your local emergency number.' },
    { title: 'Changes and liability', text: '[OWNER/LEGAL: governing law, warranty disclaimer, limitation of liability, termination, and dispute terms go here.]' },
  ],
};

export const SAFETY: LegalDoc = {
  id: 'safety', title: 'Help & safety',
  sections: [
    { title: 'If you are in immediate danger', text: 'Call your local emergency number now (for example 911 in the United States and Canada, 999 in the United Kingdom, 112 in the European Union).' },
    { title: 'If you are thinking about harming yourself', text: 'You are not alone, and help is available at any hour. In the United States, call or text 988 (Suicide & Crisis Lifeline). In the United Kingdom and Ireland, call Samaritans on 116 123. Elsewhere, findahelpline.com lists free services by country. Please also tell someone you trust. [OWNER: confirm this list for your intended regions before release.]' },
    { title: 'Prayer Wall safety', text: 'Prayer requests are visible to other people. Do not post phone numbers, addresses or details that could identify you or others. You can post anonymously, block people, and report anything that worries you. Moderators review reports. FaithScroll does not provide counselling or crisis support.' },
    { title: 'Reporting a concern about a video', text: 'Use Report on any post. If you are a creator and want a video removed, contact us using the details under Contact & appeals.' },
  ],
};

export const CONTACT: LegalDoc = {
  id: 'contact', title: 'Contact & appeals',
  sections: [
    { title: 'Contact', text: 'For questions, privacy requests, creator removal requests and safety concerns, use the address shown below.' },
    { title: 'Appeals', text: 'If a moderator hid your content or restricted your account and you think that was a mistake, contact us with your handle and what happened. A different moderator or admin will review it. [OWNER: define the appeal process and response time.]' },
  ],
};
export const LEGAL_DOCS: Record<LegalDoc['id'], LegalDoc> = { privacy: PRIVACY, terms: TERMS, safety: SAFETY, contact: CONTACT };
