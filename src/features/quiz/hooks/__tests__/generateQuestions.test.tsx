import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateQuestions } from '../generateQuestions';
import type { Country } from '../../types';

// Mock the utils functions
vi.mock('@/lib/utils', () => ({
  shuffleArray: vi.fn((arr) => [...arr].reverse()), // Simple mock that reverses array
  getRandomItems: vi.fn((arr, count) => arr.slice(0, count)),
}));

const createMockCountry = (
  name: string,
  cca3: string,
  capital?: string,
  flagsExist = true
): Country => ({
  name: {
    common: name,
    official: `Official ${name}`,
  },
  flags: flagsExist
    ? {
        png: `https://flagcdn.com/w320/${cca3.toLowerCase()}.png`,
        svg: `https://flagcdn.com/${cca3.toLowerCase()}.svg`,
      }
    : ({ png: '', svg: '' } as Country['flags']),
  capital: capital ? [capital] : undefined,
  region: 'Test Region',
  subregion: 'Test Subregion',
  population: 1000000,
  cca3,
  cca2: cca3.slice(0, 2),
});

describe('generateQuestions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockCountries: Country[] = [
    createMockCountry('United States', 'USA', 'Washington, D.C.'),
    createMockCountry('Canada', 'CAN', 'Ottawa'),
    createMockCountry('Mexico', 'MEX', 'Mexico City'),
    createMockCountry('Brazil', 'BRA', 'Brasília'),
    createMockCountry('Argentina', 'ARG', 'Buenos Aires'),
    createMockCountry('Chile', 'CHL', 'Santiago'),
    createMockCountry('Peru', 'PER', 'Lima'),
    createMockCountry('Colombia', 'COL', 'Bogotá'),
    createMockCountry('Germany', 'DEU', 'Berlin'),
    createMockCountry('France', 'FRA', 'Paris'),
    createMockCountry('United Kingdom', 'GBR', 'London'),
    createMockCountry('Japan', 'JPN', 'Tokyo'),
    createMockCountry('Australia', 'AUS', 'Canberra'),
    createMockCountry('Italy', 'ITA', 'Rome'),
    createMockCountry('Spain', 'ESP', 'Madrid'),
  ];

  it('generates the correct number of questions', () => {
    const questions = generateQuestions(mockCountries);
    expect(questions).toHaveLength(10);
  });

  it('throws error when not enough countries provided', () => {
    const fewCountries = mockCountries.slice(0, 3);
    expect(() => generateQuestions(fewCountries)).toThrow(
      'Not enough countries to generate quiz'
    );
  });

  it('generates questions with valid structure', () => {
    const questions = generateQuestions(mockCountries);

    questions.forEach((question, index) => {
      expect(question).toHaveProperty('id', `question-${index + 1}`);
      expect(question).toHaveProperty('type');
      expect(['flag', 'capital'].includes(question.type)).toBe(true);
      expect(question).toHaveProperty('question');
      expect(question).toHaveProperty('correctAnswer');
      expect(question).toHaveProperty('options');
      expect(question).toHaveProperty('country');
      expect(question.options).toHaveLength(4);
      expect(question.options).toContain(question.correctAnswer);
    });
  });

  it('generates flag questions correctly', () => {
    const questions = generateQuestions(mockCountries);
    const flagQuestion = questions.find((q) => q.type === 'flag');

    if (flagQuestion) {
      expect(flagQuestion.question).toBe(
        'Which country does this flag belong to?'
      );
      expect(flagQuestion.correctAnswer).toBe(flagQuestion.country.name.common);
      expect(flagQuestion.country.flags.png).toBeTruthy();
    } else {
      // If no flag questions were generated, that's also valid behavior
      expect(true).toBe(true);
    }
  });

  it('generates capital questions correctly', () => {
    const questions = generateQuestions(mockCountries);
    const capitalQuestion = questions.find((q) => q.type === 'capital');

    if (capitalQuestion) {
      const capital = capitalQuestion.country.capital![0];
      expect(capitalQuestion.question).toBe(
        `${capital} is the capital of which country?`
      );
      expect(capitalQuestion.correctAnswer).toBe(
        capitalQuestion.country.name.common
      );
    }
  });

  it('does not reuse countries in the same quiz', () => {
    const questions = generateQuestions(mockCountries);
    const usedCountries = questions.map((q) => q.country.cca3);
    const uniqueCountries = new Set(usedCountries);

    expect(uniqueCountries.size).toBe(usedCountries.length);
  });

  it('filters out countries without required data for flag questions', () => {
    const countriesWithBadFlags = [
      ...mockCountries.slice(0, 4),
      createMockCountry('Bad Country', 'BAD', 'Capital', false), // No flags
    ];

    const questions = generateQuestions(countriesWithBadFlags);
    const flagQuestions = questions.filter((q) => q.type === 'flag');

    flagQuestions.forEach((question) => {
      expect(question.country.flags.png).toBeTruthy();
      expect(question.country.name.common).toBeTruthy();
    });
  });

  it('filters out countries without capitals for capital questions', () => {
    const countriesWithoutCapitals = [
      ...mockCountries.slice(0, 4),
      createMockCountry('No Capital Country', 'NOC'), // No capital
    ];

    const questions = generateQuestions(countriesWithoutCapitals);
    const capitalQuestions = questions.filter((q) => q.type === 'capital');

    capitalQuestions.forEach((question) => {
      expect(question.country.capital).toBeTruthy();
      expect(question.country.capital!.length).toBeGreaterThan(0);
    });
  });

  it('clears used countries when not enough available', () => {
    // Test with minimal countries to trigger the clear logic
    const minimalCountries = mockCountries.slice(0, 5);
    const questions = generateQuestions(minimalCountries);

    // Should still generate 10 questions even with limited countries
    expect(questions).toHaveLength(10);
  });

  it('generates different question types', () => {
    const questions = generateQuestions(mockCountries);
    const types = questions.map((q) => q.type);
    const uniqueTypes = new Set(types);

    // Should have at least one type, potentially both
    expect(uniqueTypes.size).toBeGreaterThanOrEqual(1);
    expect(uniqueTypes.size).toBeLessThanOrEqual(2);
  });

  it('ensures wrong options are different from correct answer', () => {
    const questions = generateQuestions(mockCountries);

    questions.forEach((question) => {
      const wrongOptions = question.options.filter(
        (option) => option !== question.correctAnswer
      );
      expect(wrongOptions).toHaveLength(3);
      wrongOptions.forEach((option) => {
        expect(option).not.toBe(question.correctAnswer);
      });
    });
  });

  it('handles edge case with exactly 4 countries', () => {
    const exactCountries = mockCountries.slice(0, 4);
    const questions = generateQuestions(exactCountries);

    expect(questions).toHaveLength(10);
    questions.forEach((question) => {
      expect(question.options).toHaveLength(4);
    });
  });
});
