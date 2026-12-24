/** Core domain types for FaithScroll Phase 1. */

export type ProviderId = 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'authorized';

export type MediaFormat = 'video' | 'short' | 'reel' | 'photo' | 'carousel';

/**
 * Immersive Reel Video Standard: what kind of footage a post actually is, so Home can decide how to present it
 * (full-viewport Reel vs. a conventional, letterboxed player) and so the recommender can prioritize accordingly.
 * - `original-vertical-reel`: shot or produced by FaithScroll specifically for the vertical Reel feed.
 * - `authorized-vertical-adaptation`: someone else's footage, cropped/reframed to vertical with their permission
 *   (see `permittedTransformations` below — never assume a transformation is allowed just because the clip exists).
 * - `embedded-third-party`: a provider's own embed (YouTube/TikTok/Instagram/Facebook), governed entirely by that
 *   provider's embedding terms; FaithScroll never crops or stretches it (src/feed/layout.ts `pageLayout`).
 * - `supplementary-documentary`: longer-form landscape documentary footage; supplementary, not primary-feed content.
 * - `talking-head-educational`: a landscape talking-head teaching video; supplementary, not primary-feed content.
 */
export type VideoClassification =
  | 'original-vertical-reel'
  | 'authorized-vertical-adaptation'
  | 'embedded-third-party'
  | 'supplementary-documentary'
  | 'talking-head-educational';

export type VideoOrientation = 'vertical' | 'square' | 'landscape';

/** What the rights holder actually permits FaithScroll to do with this specific clip. Never inferred — recorded
 *  by a named person, the same discipline as `MediaReview`/`ReviewSignoff` elsewhere in this file. */
export interface VideoRights {
  source: string;
  rightsHolder: string;
  licence: string;
  attribution: string;
  /** e.g. "crop-to-vertical", "burn-in-captions", "add-branding", "trim". Anything not listed here is not permitted. */
  permittedTransformations: string[];
  confirmedBy: string;
  /** YYYY-MM-DD */
  confirmedOn: string;
}

/** Editorial classification of a post's video, extending `MediaRef`/`Post` without touching provider parsing. */
export interface VideoClassificationMeta {
  classification: VideoClassification;
  orientation: VideoOrientation;
  dimensions: { width: number; height: number };
  durationSec?: number;
  rights: VideoRights;
}

/** A parsed, provider-specific reference to third-party media. Never contains media bytes. */
export interface MediaRef {
  provider: ProviderId;
  format: MediaFormat;
  /** Provider-native identifier (YouTube video id, TikTok post id, IG shortcode, FB canonical URL). */
  id: string;
  /** Original public URL. Always retained for attribution and "open on provider" links. */
  url: string;
}

/** How a statement in the educational content is grounded. Shown to the user as a badge. */
/**
 * account = what the biblical text itself says · evidence = supported by archaeology or ancient sources ·
 * tradition = held by church tradition, not independently verified · disputed = an identification or interpretation scholars disagree about
 * (never to be presented as confirmed fact) · application = a spiritual application or reflection, not a historical claim.
 */
export type ClaimBasis = 'account' | 'tradition' | 'evidence' | 'disputed' | 'application';

export interface Claim {
  basis: ClaimBasis;
  text: string;
}

/** Short quotation shown with a post. Only licensed text is allowed (see src/scripture/license.ts); never bulk Bible text. */
export interface LicensedPassage { text: string; translation: string; license: 'public-domain' | 'permission'; attribution: string }

/** An editor-defined link between a post and a passage, beyond the passages listed in the post's pack. */
export interface ScriptureLink { reference: string; relation: 'direct' | 'thematic'; /** Why it is connected (shown for thematic links). */ note?: string }

export interface ScriptureRef {
  /** Optional licensed quotation for this reference. */
  passage?: LicensedPassage;
  /** e.g. "Mark 1:21-28" */
  reference: string;
  /** Original one-line summary (not a quotation of any translation). */
  summary: string;
  /**
   * A durable, semantic canonical-event id (e.g. "capernaum.paralytic"), stable even if this location's scripture
   * entries are reordered or one is inserted — unlike the positional id src/pilgrimage/events.ts falls back to
   * (`${locationId}#${index}`) when this is absent. Never set on the pack's first scripture entry: that entry's
   * event id is always the bare location id itself (e.g. "capernaum"), for backward compatibility with progress
   * already stored by bare location id and with every stop that has no explicit eventId.
   */
  eventId?: string;
}

/** A named human's attestation, recorded by the owner. Never filled in by software or inferred. */
export interface ReviewSignoff { by: string; /** YYYY-MM-DD */ on: string }
/** Editorial review of a pack's teaching text by qualified people. Absent = not reviewed ("development content"). */
export interface PackReview { biblical?: ReviewSignoff; historical?: ReviewSignoff; theological?: ReviewSignoff }
/** Editorial review of one For Your Heart encouragement card. Absent = draft, not reviewed. */
export interface CardReview { biblical?: ReviewSignoff; theological?: ReviewSignoff }
/** Editorial review of one Walk Through the Bible canonical event/lesson. Absent = draft, not reviewed. */
export interface EventReview { biblical?: ReviewSignoff; historical?: ReviewSignoff; theological?: ReviewSignoff }
/** Attestation about the third-party media of one post. */
export interface MediaReview { watchedBy: string; watchedOn: string; attributionConfirmed: boolean; embeddingRightsConfirmed: boolean; /** Where the creator's permission or the embed terms were checked (link, e-mail date, licence name). Free text for the owner's records (AD-05). */ evidence?: string }

/**
 * An optional cover photograph for a story. It is shown ONLY when every rights field is recorded and `rightsConfirmed` is true (a named person
 * checked the licence or permission). The app never fetches, copies or re-hosts third-party images on its own: the owner supplies an https URL
 * to an image they are entitled to use, plus the credit line that is shown with it.
 */
export interface CoverImage {
  url: string;
  /** Describes the picture for screen readers (not decoration). */
  alt: string;
  /** Credit line displayed on the image, e.g. "Photo: Name / Source". */
  credit: string;
  /** Licence or permission, e.g. "CC BY 4.0", "Public domain", "Licensed from X (receipt 123)". */
  licence: string;
  /** Link where the licence/permission can be checked (optional but recommended). */
  sourceUrl?: string;
  rightsConfirmed: boolean;
  confirmedBy: string;
  /** YYYY-MM-DD */
  confirmedOn: string;
}

/**
 * An optional authorized native 9:16 video FaithScroll owns or has explicit permission to play, rendered by our
 * own player (never a third-party embed), the reference case for the Immersive Reel Video Standard: full control
 * over autoplay, mute, loop and cropping, since no provider's embedding terms constrain it. Same rights-gap
 * pattern as CoverImage \u2014 shown only once every field is recorded and `rightsConfirmed` is true.
 */
export interface AuthorizedVideo {
  url: string;
  /** Describes the video for screen readers (not decoration). */
  alt: string;
  /** Attribution line, e.g. the creator's name or handle as they want to be credited. */
  credit: string;
  licence: string;
  sourceUrl?: string;
  rightsConfirmed: boolean;
  confirmedBy: string;
  /** YYYY-MM-DD */
  confirmedOn: string;
  /** What the creator permits FaithScroll to change, e.g. "cropping and colour grading only" or "none". Required so
   *  staff never guess at a creator's intent (creator-authorized footage workflow, item 4). */
  permittedModifications: string;
  /** The creator has explicitly granted commercial use, not only non-commercial display. Required for the same reason. */
  commercialUseConfirmed: boolean;
}

export interface LocationPack {
  id: string;
  name: string;
  region: string;
  /** Modern-day setting, so users can find it on a map. */
  modernSetting: string;
  /** Original narrative retelling of the biblical story (paragraphs). */
  story: string[];
  heritage: Claim[];
  historicalContext: Claim[];
  spiritual: string;
  /** Concrete ways to live the story in everyday life. */
  application: string[];
  /** Searchable themes, e.g. "Healing". Pre-filled into notes. */
  topics: string[];
  /** Broad browse category, e.g. "Miracles". */
  category: string;
  /** Biblical people featured in the story. */
  characters: string[];
  /** Named miracles/signs in the story (may be empty). */
  miracles: string[];
  /** Named biblical/historical events. */
  events: string[];
  /** Language of all teaching text (BCP-47). Only "en" ships today. */
  language: string;
  /** Phrases the prayer must echo; each must also appear in this pack's teaching text (enforced by tests). */
  prayerAnchors: string[];
  scripture: ScriptureRef[];
  prayer: string;
  reflection?: string;
  /** Optional extra questions for personal reflection (Daily Faith and the Heritage panel). */
  reflectionQuestions?: string[];
  /** Human review sign-offs (CT-01). Without all three the pack is shown as pending review and cannot enter a production catalog. */
  review?: PackReview;
  /** Optional authorized cover photograph (see CoverImage). Absent = original tonal cover art. */
  coverImage?: CoverImage;
  /** Country or territory of the place, shown beside the location name (e.g. "Israel"; use neutral wording for disputed territories). */
  country?: string;
  /** Short, checkable facts about the place. */
  interestingFacts?: string[];
  /**
   * How confidently the modern site named in `modernSetting` is identified with the place Scripture names. Never shown as
   * more certain than this: `documented` = the identification is essentially uncontested; `traditional` = a long church
   * or pilgrim tradition names this site, not independently provable; `disputed` = scholars propose more than one site;
   * `unknown` = no specific modern site is identified. Absent = not yet assessed (treat as unknown).
   */
  identificationStatus?: 'documented' | 'traditional' | 'disputed' | 'unknown';
  /** Present-day place name, when it differs from the biblical name in `name` (e.g. name "Capernaum", modernName "Kfar Nahum"). */
  modernName?: string;
  /** Verified coordinates of the modern site, for an external map link. Absent when no specific site is confidently located. */
  coordinates?: { lat: number; lng: number };
  /** Other LOCATIONS ids for nearby or narratively related places (same region, route or story). */
  relatedLocationIds?: string[];
}

export type VerificationStatus =
  | 'oembed-verified' // provider's official oEmbed endpoint returned 200 for this URL on `checkedOn`
  | 'unverified'; // URL found publicly but embeddability not confirmed

export interface Post {
  id: string;
  title: string;
  media: MediaRef;
  /** Authorized photo slideshow (provider 'authorized'): 2–12 images, each with its own credit and recorded rights. Never fetched or re-hosted by us. */
  slides?: CoverImage[];
  /** Authorized native video (provider 'authorized', format 'video'): played by our own player, not a slideshow. Never fetched or re-hosted by us. */
  video?: AuthorizedVideo;
  creator: { name: string; profileUrl?: string };
  sourcePlatform: string;
  verification: { status: VerificationStatus; checkedOn: string; method: string };
  biblicalLocation: string | null;
  pack: LocationPack;
  /** Extra passage connections defined by the editor (multiple books, chapters, verses and ranges). */
  scriptureLinks?: ScriptureLink[];
  /** A person watched the actual media and confirmed attribution and embedding rights (CT-01). Absent = development content. */
  mediaReview?: MediaReview;
  /** Development content: shown in the dev feed only, never written to a published catalog, until reviewed and permitted. */
  devOnly?: boolean;
  /** Editorial: featured posts get a ranking boost. */
  featured?: boolean;
  /** Editorial order (lower = earlier) carried from the dashboard into the catalog. */
  rank?: number;
  /** Video length in seconds (official player metadata, or entered by staff). See src/content/duration.ts. */
  durationSec?: number;
  durationSource?: 'official' | 'staff';
  /** Manual approval of a video shorter than the recommended minimum. */
  durationException?: { by: string; on: string; reason: string };
  /** Staff marked this video unsuitable (e.g. embedding restricted). It is never shown; staff replace it. */
  unsuitable?: string;
  /** Immersive Reel Video Standard classification (orientation, rights, permitted transformations). Absent on
   *  older posts: `src/media/classification.ts` falls back to a conservative default derived from `media.provider`
   *  and `media.format`, so every post is still well-defined without requiring a bulk one-time migration. */
  videoClassification?: VideoClassificationMeta;
}

/** Normalised events every provider adapter must emit. */
export type PlayerEvent =
  | { type: 'ready' }
  | { type: 'state'; state: 'playing' | 'paused' | 'buffering' | 'ended' }
  | { type: 'muted'; muted: boolean }
  | { type: 'imageIndex'; index: number }
  | { type: 'error'; code: string; unavailable: boolean; message?: string }
  /** Playback position as a 0..1 fraction of duration. Only emitted by a provider whose embed actually reports
   *  position (currently YouTube); a provider that never sends this event simply never shows a progress indicator. */
  | { type: 'progress'; fraction: number };

export type PlayerCommand = 'play' | 'pause' | 'mute' | 'unmute';

export interface ProviderCapabilities {
  /** Provider documents a way to start playback without a tap. */
  autoplay: 'documented' | 'muted-only' | 'none';
  /** Host can pause/play after load through a documented API. */
  remotePlayPause: boolean;
  remoteMute: boolean;
  loop: 'param' | 'none';
  /** Embed reports ready/state/error back to the host. */
  events: boolean;
  carousel: boolean;
  /** Provider's terms forbid covering any part of the embed. */
  noOverlay: boolean;
  /** Minimum rendered size in dp the provider documents (0 = none documented). */
  minSize: { width: number; height: number };
}

export interface WebViewSourceSpec {
  html?: string;
  uri?: string;
  /** Origin sent as Referer; required by YouTube (error 153 otherwise). */
  baseUrl: string;
}

export interface BuildOptions {
  autoplay: boolean;
  muted: boolean;
  loop: boolean;
}

export interface ProviderAdapter {
  id: ProviderId;
  displayName: string;
  capabilities: ProviderCapabilities;
  parse(url: string): MediaRef | null;
  /** Width / height of the media area for this reference. */
  aspectRatio(ref: MediaRef): number;
  buildSource(ref: MediaRef, opts: BuildOptions): WebViewSourceSpec;
  /** JS to inject for a command, or null if unsupported by the provider. */
  commandScript(cmd: PlayerCommand): string | null;
  /** Translate a raw WebView message into a normalised event. */
  parseMessage(raw: string): PlayerEvent | null;
  /** Hosts the WebView may navigate to in-frame; everything else opens externally. */
  allowedHosts: string[];
  /**
   * The provider's own official thumbnail for this reference, if the provider publishes a stable, predictable
   * one (never fetched, downloaded or re-hosted by FaithScroll \u2014 always a URL on the provider's own CDN).
   * When present, EmbedPlayer shows a branded tap-to-play preview over it instead of loading the embed
   * immediately, so the provider's own pre-playback UI (e.g. YouTube's red play button, shown whenever
   * autoplay is not granted) is never what the viewer actually sees. Absent for a provider without one: that
   * provider's embed behaves exactly as before (loads immediately, autoplay host-driven as today).
   */
  thumbnailUrl?(ref: MediaRef): string | null;
}

/**
 * A rights-cleared historical image (photograph, artifact, manuscript, map, archaeological photo) sourced from
 * an open-access institutional collection for "Footprints of History" (docs/32, Phase 1). One canonical record
 * per physical item/photograph, referenced (not duplicated) by Interactive Bible Geography, Life in Bible Times,
 * journeys and Heritage. Every field reflects what the source institution actually publishes: never invent a
 * missing value -- use `undefined` for "not known" (rendered as "unknown"/"undated" etc. in the UI) rather than
 * guessing a date, location or attribution.
 */
export interface HistoricalAsset {
  /** Stable id, e.g. "hist-met-1234567". Prefixed by source so two institutions' numeric ids never collide. */
  id: string;
  title: string;
  description: string;
  /** Broad browse category for Footprints of History. */
  category: 'photograph' | 'artifact' | 'manuscript' | 'inscription' | 'coin' | 'pottery' | 'map' | 'archaeological-photograph' | 'architecture';
  /** Historical date/period exactly as the institution states it (e.g. "ca. 700\u2013681 BCE"). Undefined = not dated by the source. */
  period?: string;
  /** Present-day country/region, when the source or well-established geography makes this clear. */
  modernLocation?: string;
  /** Ancient region/polity, when known (e.g. "Assyria", "Judea", "Roman Egypt"). */
  ancientRegion?: string;
  institution: string;
  /** Named creator/photographer, when the source credits one. Undefined, never "Unknown" as a literal guess. */
  creator?: string;
  /** The institution's own public page for this object. */
  collectionUrl: string;
  /** The institution's own accession/object number, when published. */
  accessionId?: string;
  /** Direct URL to the full-resolution (or highest available) image as published by the institution. */
  originalAssetUrl: string;
  /**
   * Exact rights statement as published (e.g. "CC0", "Public Domain", "CC BY 4.0"). Never paraphrased --
   * "No Known Restrictions" is its own value (not folded into "Public Domain") because that is the Library of
   * Congress's own deliberately-worded statement: it means LOC found no evidence of a restriction, not that it
   * has made a public-domain determination (LOC does not do the latter for material in its collections).
   */
  license: 'CC0' | 'Public Domain' | 'No Known Restrictions' | 'CC BY 4.0' | 'CC BY 3.0' | 'CC BY 2.0' | 'CC BY-SA 4.0' | 'CC BY-SA 3.0' | 'CC BY-SA 2.0';
  /** Attribution text required by the license, ready to render verbatim. Empty string only where CC0/PD genuinely requires none. */
  attribution: string;
  /** ISO date this record's license was checked against the institution's own current listing. */
  licenseVerifiedOn: string;
  /** Why this item matters to the biblical story/history FaithScroll tells. Original text, not copied from the source. */
  relevance: string;
  /** Scripture this item illuminates, when applicable. */
  relatedScripture?: string[];
  /** LOCATIONS/devLocations pack ids this item relates to, when applicable \u2014 the cross-feature link, not a duplicate record. */
  relatedLocationIds?: string[];
  /** Supporting historical/scholarly references beyond the source institution's own page. */
  references?: string[];
  /** Documented uncertainty (disputed dating, disputed attribution, disputed identification). Undefined = none noted. */
  uncertainties?: string;
  /** Accessibility description of the image's visual content (distinct from `description`'s historical framing). */
  imageAlt: string;
  /**
   * Path to a locally optimized copy of the image, once the asset pipeline (compression/thumbnailing, docs/32
   * Phase 1 "Performance") has processed it. Undefined during initial sourcing: `originalAssetUrl` is loaded
   * remotely (lazy, on demand) until then -- never bundled unoptimized, per the plan's performance constraints.
   */
  optimizedAssetPath?: string;
  /** SHA-256 of the optimized file at `optimizedAssetPath`, once it exists. */
  checksum?: string;
}
