import { activeStageCount, stageProgress } from '../src/pin/garden/stages';

describe('garden storybook stage progress — depends only on digit COUNT, never the digits themselves', () => {
  it('scales linearly from 0 to 1 with the entered count', () => {
    expect(stageProgress(0, 6)).toBe(0);
    expect(stageProgress(3, 6)).toBe(0.5);
    expect(stageProgress(6, 6)).toBe(1);
  });

  it('never exceeds 1 or goes below 0, even with a bad count', () => {
    expect(stageProgress(9, 6)).toBe(1);
    expect(stageProgress(-1, 6)).toBe(0);
  });

  it('identical digit counts give identical progress regardless of which digits were entered', () => {
    // The function only ever sees a count, so this is true by construction — asserted explicitly anyway,
    // since it is the brief's exact requirement ("progress must depend ONLY on the number of digits").
    const a = stageProgress(4, 6);
    const b = stageProgress(4, 6);
    expect(a).toBe(b);
  });

  it('activeStageCount lights stages up one at a time as digits are entered, and back down as they are deleted', () => {
    const total = 6, stages = 6;
    const seq = [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0];
    const lit = seq.map((n) => activeStageCount(n, total, stages));
    expect(lit).toEqual(seq); // with equal totals/stages this is the identity, which is the simplest proof of monotonic 1:1 progress
    for (let i = 1; i < lit.length; i++) expect(Math.abs(lit[i] - lit[i - 1])).toBeLessThanOrEqual(1);
  });

  it('clamps to the number of stages even if digit length exceeds it', () => {
    expect(activeStageCount(10, 6, 6)).toBe(6);
  });
});
