import { describe, it, expect } from 'vitest';
import {
  shuffleArray,
  getRandomItems,
  formatScore,
  getScorePercentage,
} from '@/lib/utils';

describe('Utils', () => {
  describe('shuffleArray', () => {
    it('should return an array with the same length', () => {
      const original = [1, 2, 3, 4, 5];
      const shuffled = shuffleArray(original);
      expect(shuffled).toHaveLength(original.length);
    });

    it('should return an array with the same elements', () => {
      const original = [1, 2, 3, 4, 5];
      const shuffled = shuffleArray(original);
      expect(shuffled.sort()).toEqual(original.sort());
    });

    it('should not modify the original array', () => {
      const original = [1, 2, 3, 4, 5];
      const originalCopy = [...original];
      shuffleArray(original);
      expect(original).toEqual(originalCopy);
    });
  });

  describe('getRandomItems', () => {
    it('should return the requested number of items', () => {
      const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const result = getRandomItems(array, 3);
      expect(result).toHaveLength(3);
    });

    it('should return items from the original array', () => {
      const array = [1, 2, 3, 4, 5];
      const result = getRandomItems(array, 3);
      result.forEach((item) => {
        expect(array).toContain(item);
      });
    });

    it('should handle requesting more items than available', () => {
      const array = [1, 2, 3];
      const result = getRandomItems(array, 5);
      expect(result).toHaveLength(3);
    });
  });

  describe('formatScore', () => {
    it('should format score correctly', () => {
      expect(formatScore(7, 10)).toBe('7/10');
      expect(formatScore(0, 5)).toBe('0/5');
      expect(formatScore(10, 10)).toBe('10/10');
    });
  });

  describe('getScorePercentage', () => {
    it('should calculate percentage correctly', () => {
      expect(getScorePercentage(8, 10)).toBe(80);
      expect(getScorePercentage(3, 4)).toBe(75);
      expect(getScorePercentage(0, 10)).toBe(0);
      expect(getScorePercentage(10, 10)).toBe(100);
    });

    it('should round to nearest integer', () => {
      expect(getScorePercentage(1, 3)).toBe(33); // 33.33... rounded to 33
      expect(getScorePercentage(2, 3)).toBe(67); // 66.66... rounded to 67
    });
  });
});
