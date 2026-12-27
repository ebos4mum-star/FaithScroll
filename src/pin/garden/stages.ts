/**
 * Pure mapping from "how many digits have been entered" to "how far the storybook has progressed" — kept
 * free of React/Animated so it is trivially unit-tested (__tests__/gardenStages.test.ts) and so the invariant
 * the brief requires is checked directly: progress depends ONLY on the count of digits entered, never on
 * their values. Every caller passes `digits.length`, never the digits themselves.
 */
export function stageProgress(enteredCount: number, totalLength: number): number {
  if (totalLength <= 0) return 0;
  return Math.max(0, Math.min(1, enteredCount / totalLength));
}

/** Which of `stageCount` discrete storybook beats (dove hops, flowers bloom, lantern lights, …) should be
 *  "on" right now. Stages light up one at a time as digits are entered and turn back off one at a time as
 *  digits are deleted — monotonic in `enteredCount`, so there is nothing to animate out of order. */
export function activeStageCount(enteredCount: number, totalLength: number, stageCount: number): number {
  if (totalLength <= 0 || stageCount <= 0) return 0;
  const p = stageProgress(enteredCount, totalLength);
  return Math.min(stageCount, Math.round(p * stageCount));
}
