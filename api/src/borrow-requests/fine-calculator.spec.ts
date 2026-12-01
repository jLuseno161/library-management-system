import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const due = new Date('2026-12-10T12:00:00Z');

  it('returns 0 for an on-time return', () => {
    expect(calculateFine(due, new Date('2026-12-08T09:00:00Z'), 10)).toBe(0);
  });

  it('returns 0 when returned on the due date, even later in the day', () => {
    expect(calculateFine(due, new Date('2026-12-10T23:30:00Z'), 10)).toBe(0);
  });

  it('charges one day when returned the day after the due date', () => {
    expect(calculateFine(due, new Date('2026-12-11T08:00:00Z'), 10)).toBe(10);
  });

  it('charges per day for a late return', () => {
    expect(calculateFine(due, new Date('2026-12-13T08:00:00Z'), 10)).toBe(30);
  });

  it('rejects a negative rate', () => {
    expect(() => calculateFine(due, due, -1)).toThrow(RangeError);
  });
});