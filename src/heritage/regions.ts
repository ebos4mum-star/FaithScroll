/**
 * Christianity Around the World (docs/32 Phase 5): the five owner-named world regions (owner's own words:
 * "Africa/Middle East/Europe/Asia/Americas coverage, no denominational bias"). A region groups
 * `HeritageSite` entries (sites.ts); it carries no theological ranking of one tradition over another --
 * every site's claims use the same account/tradition/evidence/disputed basis system as
 * `LocationPack.heritage` (src/types.ts `Claim`), and Catholic, Orthodox, Oriental Orthodox, Church of the
 * East and Protestant history are each described as what happened, not which is "most correct".
 */
export type HeritageRegionId = 'middle-east' | 'europe' | 'africa' | 'asia' | 'americas';

export interface HeritageRegion {
  id: HeritageRegionId;
  name: string;
  summary: string;
}

export const HERITAGE_REGIONS: HeritageRegion[] = [
  { id: 'middle-east', name: 'Middle East', summary: 'Where the church began: Jerusalem, Antioch and Damascus, and the earliest Christian communities outside Judea.' },
  { id: 'europe', name: 'Europe', summary: "Paul's first European converts, the seven churches of Revelation, and the councils that shaped the church's shared creeds." },
  { id: 'africa', name: 'Africa', summary: 'Among the oldest continuous Christian traditions anywhere -- Egypt, Ethiopia and North Africa, centuries before most of Europe.' },
  { id: 'asia', name: 'Asia', summary: 'Christian communities in India and China, some tracing their own origin to the first centuries after the apostles.' },
  { id: 'americas', name: 'Americas', summary: 'A newer chapter: missions, migration and now some of the fastest-growing churches anywhere in the world.' },
];
