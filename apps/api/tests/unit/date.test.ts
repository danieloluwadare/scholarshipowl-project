import { describe, expect, it } from 'vitest';
import { compareIsoDate, subtractDays } from '../../src/util/date.js';

describe('subtractDays', () => {
  it('subtracts whole days in UTC without month-boundary bugs', () => {
    expect(subtractDays('2027-01-15', 0)).toBe('2027-01-15');
    expect(subtractDays('2027-01-15', 1)).toBe('2027-01-14');
    expect(subtractDays('2027-01-15', 14)).toBe('2027-01-01');
    expect(subtractDays('2027-03-01', 60)).toBe('2026-12-31');
  });

  it('handles year rollover', () => {
    expect(subtractDays('2027-01-05', 10)).toBe('2026-12-26');
  });
});

describe('compareIsoDate', () => {
  it('orders YYYY-MM-DD strings lexicographically', () => {
    expect(compareIsoDate('2026-01-01', '2027-01-01')).toBe(-1);
    expect(compareIsoDate('2027-01-01', '2027-01-01')).toBe(0);
    expect(compareIsoDate('2027-02-01', '2027-01-01')).toBe(1);
  });
});
