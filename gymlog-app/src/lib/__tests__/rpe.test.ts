import {
  RIR_OPTIONS,
  RPE_MAX,
  RPE_MIN,
  RPE_OPTIONS,
  clampRpe,
  describeEffort,
  formatEffort,
  fromStoredRpe,
  rirFromRpe,
  rpeFromRir,
  scaleLabel,
  toStoredRpe
} from '../rpe';
import { validateSetInput } from '../validation';

describe('RPE / RIR conversion', () => {
  it('treats the two scales as inverses of each other', () => {
    expect(rpeFromRir(0)).toBe(10);
    expect(rpeFromRir(2)).toBe(8);
    expect(rirFromRpe(8)).toBe(2);
    expect(rirFromRpe(10)).toBe(0);
  });

  it('preserves half-steps', () => {
    expect(rpeFromRir(0.5)).toBe(9.5);
    expect(rirFromRpe(8.5)).toBe(1.5);
  });

  it('round-trips every selectable value', () => {
    for (const rpe of RPE_OPTIONS) {
      expect(rpeFromRir(rirFromRpe(rpe))).toBe(rpe);
    }
    for (const rir of RIR_OPTIONS) {
      expect(rirFromRpe(rpeFromRir(rir))).toBe(rir);
    }
  });

  it('never reports negative reps in reserve', () => {
    expect(rirFromRpe(11)).toBe(0);
  });
});

describe('clampRpe', () => {
  it('holds values inside the persisted range', () => {
    expect(clampRpe(7.5)).toBe(7.5);
    expect(clampRpe(0)).toBe(RPE_MIN);
    expect(clampRpe(99)).toBe(RPE_MAX);
  });
});

describe('scale conversion helpers', () => {
  it('stores RIR input as its RPE equivalent', () => {
    expect(toStoredRpe(2, 'rir')).toBe(8);
    expect(toStoredRpe(8, 'rpe')).toBe(8);
  });

  it('displays a stored RPE on whichever scale is active', () => {
    expect(fromStoredRpe(8, 'rpe')).toBe(8);
    expect(fromStoredRpe(8, 'rir')).toBe(2);
  });

  it('round-trips a stored value through either scale', () => {
    for (const scale of ['rpe', 'rir'] as const) {
      for (const rpe of RPE_OPTIONS) {
        expect(toStoredRpe(fromStoredRpe(rpe, scale), scale)).toBe(rpe);
      }
    }
  });

  it('clamps out-of-range RIR input', () => {
    // 12 reps in reserve would be RPE -2; the floor is the persisted minimum.
    expect(toStoredRpe(12, 'rir')).toBe(RPE_MIN);
  });
});

describe('describeEffort', () => {
  it('describes a maximal set', () => {
    expect(describeEffort(10)).toContain('Maximal');
  });

  it('describes near-maximal and submaximal sets distinctly', () => {
    expect(describeEffort(9.5)).toContain('half a rep');
    expect(describeEffort(9)).toContain('1 rep left');
    expect(describeEffort(8)).toContain('2 reps left');
  });

  it('describes easy sets as having spare capacity', () => {
    expect(describeEffort(6)).toContain('4');
    expect(describeEffort(6)).toMatch(/easy/i);
  });

  it('produces a description for every selectable value', () => {
    for (const rpe of RPE_OPTIONS) {
      expect(describeEffort(rpe)).not.toBe('');
    }
  });
});

describe('labels', () => {
  it('names each scale', () => {
    expect(scaleLabel('rpe')).toBe('RPE');
    expect(scaleLabel('rir')).toBe('RIR');
  });

  it('formats a stored value on either scale', () => {
    expect(formatEffort(8)).toBe('RPE 8');
    expect(formatEffort(8, 'rir')).toBe('2 RIR');
  });
});

describe('integration with the shared set validator', () => {
  it('accepts every value the picker can emit, on both scales', () => {
    const emitted = [
      ...RPE_OPTIONS.map((rpe) => toStoredRpe(rpe, 'rpe')),
      ...RIR_OPTIONS.map((rir) => toStoredRpe(rir, 'rir'))
    ];

    for (const rpe of emitted) {
      const result = validateSetInput({ reps: 5, weight: 100, unit: 'kg', rpe });
      expect(result.valid).toBe(true);
    }
  });

  it('still accepts an ungraded set', () => {
    expect(validateSetInput({ reps: 5, weight: 100, unit: 'kg', rpe: null }).valid).toBe(true);
    expect(validateSetInput({ reps: 5, weight: 100, unit: 'kg', rpe: '' }).valid).toBe(true);
  });
});
