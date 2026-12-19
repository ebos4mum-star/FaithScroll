/** Counts a view only after the post has been on screen at least `minMs` (so fast scrolling is not "watched"). */
export class ViewTracker {
  private current: { id: string; since: number; counted: boolean } | null = null;
  constructor(private readonly sink: { record(id: string, now: number): void; dwell(id: string, ms: number): void }, private readonly minMs = 1500) {}
  enter(id: string, now: number) {
    this.leave(now);
    this.current = { id, since: now, counted: false };
  }
  /** Call on a timer / when leaving. */
  tick(now: number) {
    const c = this.current;
    if (c && !c.counted && now - c.since >= this.minMs) { c.counted = true; this.sink.record(c.id, now); }
  }
  leave(now: number) {
    const c = this.current;
    if (!c) return;
    this.tick(now);
    if (c.counted) this.sink.dwell(c.id, now - c.since);
    this.current = null;
  }
}
