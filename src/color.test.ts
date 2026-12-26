import { describe, expect, it } from 'vitest';
import { hsvToHex, inkOn, matchScore } from './color';

describe('hsvToHex', () => {
  it.each([
    [{ h: 0, s: 1, v: 1 }, '#FF0000'],
    [{ h: 120, s: 1, v: 1 }, '#00FF00'],
    [{ h: 240, s: 1, v: 1 }, '#0000FF'],
    [{ h: 200, s: 0, v: 1 }, '#FFFFFF'],
    [{ h: 200, s: 1, v: 0 }, '#000000'],
  ])('converts %o to %s', (hsv, hex) => {
    expect(hsvToHex(hsv)).toBe(hex);
  });
});

describe('matchScore', () => {
  it('gives 100 to the exact colour', () => {
    expect(matchScore('#1ED760', '#1ED760')).toBe(100);
  });

  it('does not depend on the order of the colours', () => {
    expect(matchScore('#1ED760', '#25D366')).toBe(matchScore('#25D366', '#1ED760'));
  });

  it('barely punishes a difference nobody would notice', () => {
    expect(matchScore('#1ED760', '#20D463')).toBeGreaterThanOrEqual(90);
  });

  it('gives a low score to another hue', () => {
    expect(matchScore('#1ED760', '#E50914')).toBeLessThan(20);
  });
});

describe('inkOn', () => {
  it('picks white on dark colours and dark on light ones', () => {
    expect(inkOn('#006241')).toBe('#FFFFFF');
    expect(inkOn('#FBC817')).toBe('#140F2D');
  });
});
