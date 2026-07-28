import {
  DEFAULT_BAR_WEIGHT,
  calculatePlates,
  expandPlates,
  formatPlateSummary
} from '../plates';

describe('calculatePlates', () => {
  it('solves a standard kg loading', () => {
    // 100 kg = 20 kg bar + 40 kg per side = 25 + 15.
    const solution = calculatePlates(100);

    expect(solution.perSide).toEqual([
      { plate: 25, count: 1 },
      { plate: 15, count: 1 }
    ]);
    expect(solution.achievableWeight).toBe(100);
    expect(solution.isExact).toBe(true);
    expect(solution.remainder).toBe(0);
  });

  it('uses multiples of the heaviest plate first', () => {
    // 160 kg = 20 bar + 70 per side = 2x25 + 20.
    expect(calculatePlates(160).perSide).toEqual([
      { plate: 25, count: 2 },
      { plate: 20, count: 1 }
    ]);
  });

  it('returns an empty bar when the target is the bar weight', () => {
    const solution = calculatePlates(20);

    expect(solution.perSide).toEqual([]);
    expect(solution.isExact).toBe(true);
    expect(solution.isBelowBar).toBe(false);
    expect(formatPlateSummary(solution)).toBe('Empty bar');
  });

  it('flags targets lighter than the empty bar', () => {
    const solution = calculatePlates(15);

    expect(solution.isBelowBar).toBe(true);
    expect(solution.perSide).toEqual([]);
    expect(solution.achievableWeight).toBe(DEFAULT_BAR_WEIGHT.kg);
    expect(solution.isExact).toBe(false);
    expect(formatPlateSummary(solution)).toBe('Below the 20 kg bar');
  });

  it('handles fractional plates without floating-point drift', () => {
    // 46.25 kg = 20 bar + 13.125 per side... not reachable; 45 kg is.
    // 45 kg = 20 bar + 12.5 per side = 10 + 2.5.
    const solution = calculatePlates(45);

    expect(solution.perSide).toEqual([
      { plate: 10, count: 1 },
      { plate: 2.5, count: 1 }
    ]);
    expect(solution.isExact).toBe(true);
    expect(solution.remainder).toBe(0);
  });

  it('reaches an odd total using the smallest pair', () => {
    // 22.5 kg = 20 bar + 1.25 per side.
    const solution = calculatePlates(22.5);

    expect(solution.perSide).toEqual([{ plate: 1.25, count: 1 }]);
    expect(solution.isExact).toBe(true);
  });

  it('reports the shortfall when a target is not loadable', () => {
    // 21 kg needs 0.5 per side; the smallest plate is 1.25.
    const solution = calculatePlates(21);

    expect(solution.perSide).toEqual([]);
    expect(solution.achievableWeight).toBe(20);
    expect(solution.remainder).toBe(1);
    expect(solution.isExact).toBe(false);
  });

  it('never overshoots the target', () => {
    for (const target of [21, 23, 47, 63.3, 101, 138.7]) {
      const solution = calculatePlates(target);
      expect(solution.achievableWeight).toBeLessThanOrEqual(target);
    }
  });

  it('solves pound loadings with the pound bar and plates', () => {
    // 225 lb = 45 bar + 90 per side = 2x45.
    const solution = calculatePlates(225, { unit: 'lb' });

    expect(solution.barWeight).toBe(45);
    expect(solution.perSide).toEqual([{ plate: 45, count: 2 }]);
    expect(solution.isExact).toBe(true);
  });

  it('accepts a custom bar weight', () => {
    // 60 kg on a 15 kg bar = 22.5 per side = 20 + 2.5.
    const solution = calculatePlates(60, { barWeight: 15 });

    expect(solution.barWeight).toBe(15);
    expect(solution.perSide).toEqual([
      { plate: 20, count: 1 },
      { plate: 2.5, count: 1 }
    ]);
    expect(solution.isExact).toBe(true);
  });

  it('restricts itself to the denominations supplied', () => {
    const solution = calculatePlates(100, { plates: [20, 10] });

    expect(solution.perSide).toEqual([{ plate: 20, count: 2 }]);
    expect(solution.achievableWeight).toBe(100);
  });

  it('reports a shortfall when the available plates cannot finish the job', () => {
    // 40 per side from 20s only -> reachable; from 15s only -> 30, short 10.
    const solution = calculatePlates(100, { plates: [15] });

    expect(solution.perSide).toEqual([{ plate: 15, count: 2 }]);
    expect(solution.achievableWeight).toBe(80);
    expect(solution.remainder).toBe(20);
    expect(solution.isExact).toBe(false);
  });

  it('ignores non-finite targets rather than producing NaN', () => {
    const solution = calculatePlates(Number.NaN);

    expect(solution.isBelowBar).toBe(true);
    expect(Number.isNaN(solution.achievableWeight)).toBe(false);
  });

  it('sorts unsorted plate input before solving', () => {
    const solution = calculatePlates(100, { plates: [15, 25, 5] });

    expect(solution.perSide).toEqual([
      { plate: 25, count: 1 },
      { plate: 15, count: 1 }
    ]);
  });
});

describe('expandPlates', () => {
  it('flattens counts into one entry per physical plate, heaviest first', () => {
    expect(expandPlates(calculatePlates(160))).toEqual([25, 25, 20]);
  });

  it('returns nothing for an empty bar', () => {
    expect(expandPlates(calculatePlates(20))).toEqual([]);
  });
});

describe('formatPlateSummary', () => {
  it('summarizes a multi-plate loading', () => {
    expect(formatPlateSummary(calculatePlates(160))).toBe('2 × 25 + 1 × 20 per side');
  });
});
