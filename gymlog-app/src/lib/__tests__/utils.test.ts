import { cn } from '../utils';

describe('utils library', () => {
  describe('cn (className merger)', () => {
    it('should merge class names correctly', () => {
      const result = cn('bg-red-500', 'text-white');
      expect(result).toContain('bg-red-500');
      expect(result).toContain('text-white');
    });

    it('should handle conditional classes properly', () => {
      const isTrue = true;
      const isFalse = false;
      const result = cn('base-class', isTrue && 'active', isFalse && 'disabled');
      expect(result).toContain('base-class');
      expect(result).toContain('active');
      expect(result).not.toContain('disabled');
    });
  });
});