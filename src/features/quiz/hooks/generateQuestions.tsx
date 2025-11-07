import { shuffleArray, getRandomItems } from '@/lib/utils';
import type { Country, QuizQuestion } from '../types';

const TOTAL_QUESTIONS = 10;

const pickQuestionTypes = (): Array<'flag' | 'capital'> => {
  const questionTypes: Array<'flag' | 'capital'> = [
    ...Array(Math.ceil(TOTAL_QUESTIONS / 2)).fill('flag'),
    ...Array(Math.floor(TOTAL_QUESTIONS / 2)).fill('capital'),
  ];
  return shuffleArray(questionTypes).slice(0, TOTAL_QUESTIONS);
};

const getAvailableCountries = (
  countries: Country[],
  usedCountries: Set<string>,
  type: 'flag' | 'capital'
): Country[] => {
  return countries.filter((country) => {
    if (usedCountries.has(country.cca3)) return false;

    if (type === 'flag') {
      return country.flags?.png && country.name?.common;
    }
    return (
      country.capital && country.capital.length > 0 && country.name?.common
    );
  });
};

const pickCorrectCountry = (
  availableCountries: Country[],
  usedCountries: Set<string>
): Country => {
  const correct = getRandomItems(availableCountries, 1)[0];
  if (!correct) {
    throw new Error('No available countries to pick from');
  }
  usedCountries.add(correct.cca3);
  return correct;
};

const pickWrongOptions = (
  countries: Country[],
  correct: Country,
  type: 'flag' | 'capital'
): Country[] => {
  const wrongCountries = countries.filter(
    (c) =>
      c.cca3 !== correct.cca3 &&
      c.name?.common &&
      (type === 'capital' ? c.capital && c.capital.length > 0 : true)
  );
  return getRandomItems(wrongCountries, 3);
};

const buildQuestion = (
  type: 'flag' | 'capital',
  correct: Country,
  wrongOptions: Country[],
  index: number
): QuizQuestion => {
  let question: string;
  let correctAnswer: string;
  let options: string[];

  if (type === 'flag') {
    question = `Which country does this flag belong to?`;
    correctAnswer = correct.name.common;
  } else {
    const capital = correct.capital![0];
    question = `${capital} is the capital of which country?`;
    correctAnswer = correct.name.common;
  }

  options = shuffleArray([
    correctAnswer,
    ...wrongOptions.map((c) => c.name.common),
  ]);

  return {
    id: `question-${index + 1}`,
    type,
    question,
    correctAnswer,
    options,
    country: correct,
  };
};

export const generateQuestions = (countries: Country[]): QuizQuestion[] => {
  if (countries.length < 4) {
    throw new Error('Not enough countries to generate quiz');
  }

  const usedCountries = new Set<string>();
  const questionTypes = pickQuestionTypes();

  return questionTypes.map((type, i) => {
    let available = getAvailableCountries(countries, usedCountries, type);

    if (available.length < 4) {
      usedCountries.clear();
      available = getAvailableCountries(countries, usedCountries, type);
    }

    const correct = pickCorrectCountry(available, usedCountries);
    const wrongOptions = pickWrongOptions(countries, correct, type);

    return buildQuestion(type, correct, wrongOptions, i);
  });
};
