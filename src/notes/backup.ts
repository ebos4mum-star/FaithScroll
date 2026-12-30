import type { NoteRecord } from './types';

export const BACKUP_FORMAT = 'faithscroll-notes';
export const BACKUP_VERSION = 1;

export class BackupError extends Error {}

/** Full-fidelity JSON backup. Contains only the user's own notes plus the references saved with them. */
export function buildBackup(notes: NoteRecord[], now = Date.now()): string {
  return JSON.stringify({ format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now, count: notes.length, notes }, null, 2);
}

const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.slice(0, max) : '');
const strOrNull = (v: unknown, max: number): string | null => (typeof v === 'string' && v ? v.slice(0, max) : null);
const strList = (v: unknown, maxItems: number, maxLen: number): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, maxLen)).slice(0, maxItems) : [];
const ts = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** Parses and sanitises a backup. Throws BackupError with a user-readable message on anything unusable. */
export function parseBackup(text: string): NoteRecord[] {
  let data: unknown;
  try {
    data = JSON.parse(text.trim());
  } catch {
    throw new BackupError('That text is not valid JSON. Paste the full backup exactly as it was exported.');
  }
  const d = data as { format?: unknown; version?: unknown; notes?: unknown };
  if (!d || d.format !== BACKUP_FORMAT) throw new BackupError('This is not a FaithScroll notes backup.');
  if (typeof d.version !== 'number' || d.version > BACKUP_VERSION) throw new BackupError('This backup was made by a newer version of the app.');
  if (!Array.isArray(d.notes)) throw new BackupError('The backup contains no notes list.');
  const out: NoteRecord[] = [];
  for (const raw of d.notes as Record<string, unknown>[]) {
    if (!raw || typeof raw !== 'object') continue;
    const uid = str(raw.uid, 80);
    const body = str(raw.body, 20000);
    if (!uid || !body.trim()) continue;
    const created = ts(raw.createdAt) || Date.now();
    out.push({
      uid,
      postId: str(raw.postId, 120),
      mediaKey: str(raw.mediaKey, 200),
      postTitle: str(raw.postTitle, 300),
      mediaProvider: str(raw.mediaProvider, 40),
      mediaFormat: str(raw.mediaFormat, 40),
      mediaUrl: str(raw.mediaUrl, 2000),
      creatorName: str(raw.creatorName, 200),
      creatorUrl: strOrNull(raw.creatorUrl, 2000),
      biblicalLocation: strOrNull(raw.biblicalLocation, 200),
      scripture: strList(raw.scripture, 40, 80),
      topics: strList(raw.topics, 12, 40),
      body,
      createdAt: created,
      updatedAt: ts(raw.updatedAt) || created,
    });
  }
  return out;
}

const fmt = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Human-readable export (Markdown) for reading or printing outside the app. */
export function notesToMarkdown(notes: NoteRecord[], now = Date.now()): string {
  const lines = [`# My Bible Notes`, `Exported ${fmt(now)} · ${notes.length} note${notes.length === 1 ? '' : 's'}`, ''];
  for (const n of notes) {
    lines.push(`## ${n.postTitle || 'Untitled'}`);
    if (n.biblicalLocation) lines.push(`**Location:** ${n.biblicalLocation}`);
    if (n.scripture.length) lines.push(`**Scripture:** ${n.scripture.join('; ')}`);
    if (n.topics.length) lines.push(`**Topics:** ${n.topics.join(', ')}`);
    lines.push(n.mediaProvider === 'scripture' ? '**Source:** a Bible passage (no media attached)' : `**Source:** ${n.creatorName} on ${n.mediaProvider} · ${n.mediaUrl}`);
    lines.push(`**Written:** ${fmt(n.createdAt)}${n.updatedAt !== n.createdAt ? ` · edited ${fmt(n.updatedAt)}` : ''}`);
    lines.push('', n.body.trim(), '', '---', '');
  }
  return lines.join('\n');
}
