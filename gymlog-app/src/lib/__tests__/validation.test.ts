import { validateSetInput, validateRegisterInput, validateLoginInput } from '../validation';

describe('Validation library', () => {
  describe('validateSetInput', () => {
    it('should approve valid set inputs', () => {
      const result = validateSetInput({ weight: 80, reps: 10, unit: 'kg' });
      expect(result.valid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should reject invalid weight or reps', () => {
      const result = validateSetInput({ weight: -10, reps: 0, unit: 'kg' });
      expect(result.valid).toBe(false);
      expect(result.errors.weight).toBeDefined();
      expect(result.errors.reps).toBeDefined();
    });

    it('should reject invalid unit', () => {
      // @ts-expect-error testing invalid unit input
      const result = validateSetInput({ weight: 50, reps: 10, unit: 'lbs' });
      expect(result.valid).toBe(false);
      expect(result.errors.unit).toBeDefined();
    });
  });

  describe('validateRegisterInput', () => {
    it('should validate valid user registration details', () => {
      const result = validateRegisterInput({
        email: 'test@example.com',
        password: 'password123',
        name: 'Alex Developer',
      });
      expect(result.valid).toBe(true);
    });

    it('should reject invalid email and short password', () => {
      const result = validateRegisterInput({
        email: 'invalid-email',
        password: '123',
        name: 'A',
      });
      expect(result.valid).toBe(false);
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
      expect(result.errors.name).toBeDefined();
    });
  });

  describe('validateLoginInput', () => {
    it('should validate complete login input', () => {
      const result = validateLoginInput({
        email: 'user@gymlog.app',
        password: 'secretPassword',
      });
      expect(result.valid).toBe(true);
    });
  });
});