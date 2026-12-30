/** A personal Bible note. Snapshot fields are copied from the post at creation so the note stays meaningful
 *  even if the embedded media is removed, the post leaves the catalog, or the provider blocks it. */
export interface NoteRecord {
  /** Globally unique, stable id (survives export/import across devices). */
  uid: string;
  /** Catalog id of the referenced post. */
  postId: string;
  /** "provider:id" of the media, a second stable reference if the catalog id ever changes. */
  mediaKey: string;
  postTitle: string;
  mediaProvider: string;
  mediaFormat: string;
  mediaUrl: string;
  creatorName: string;
  creatorUrl: string | null;
  biblicalLocation: string | null;
  scripture: string[];
  topics: string[];
  body: string;
  createdAt: number;
  updatedAt: number;
}

/** Fields captured automatically from a post when a note is created. */
export type PostSnapshot = Pick<
  NoteRecord,
  'postId' | 'mediaKey' | 'postTitle' | 'mediaProvider' | 'mediaFormat' | 'mediaUrl' | 'creatorName' | 'creatorUrl' | 'biblicalLocation' | 'scripture' | 'topics'
>;

export interface NoteQuery {
  text?: string;
  scripture?: string | null;
  location?: string | null;
  topic?: string | null;
}

export interface NoteFacets {
  scripture: { value: string; count: number }[];
  locations: { value: string; count: number }[];
  topics: { value: string; count: number }[];
}
