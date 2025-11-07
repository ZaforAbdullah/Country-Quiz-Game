import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ReactNode } from 'react';
import { QuizProvider, useQuiz } from '../useQuiz';
import type { Country, QuizQuestion } from '../../types';

// Mock generateQuestions
vi.mock('../generateQuestions', () => ({
  generateQuestions: vi.fn(),
}));

import { generateQuestions } from '../generateQuestions';
const mockGenerateQuestions = vi.mocked(generateQuestions);

const mockCountry: Country = {
  name: {
    common: 'United States',
    official: 'United States of America',
  },
  flags: {
    png: 'https://flagcdn.com/w320/us.png',
    svg: 'https://flagcdn.com/us.svg',
  },
  capital: ['Washington, D.C.'],
  region: 'Americas',
  subregion: 'North America',
  population: 331900000,
  cca3: 'USA',
  cca2: 'US',
};

const mockQuestions: QuizQuestion[] = [
  {
    id: 'question-1',
    type: 'flag',
    question: 'Which country does this flag belong to?',
    correctAnswer: 'United States',
    options: ['United States', 'Canada', 'Mexico', 'Brazil'],
    country: mockCountry,
  },
  {
    id: 'question-2',
    type: 'capital',
    question: 'Washington, D.C. is the capital of which country?',
    correctAnswer: 'United States',
    options: ['United States', 'Canada', 'Mexico', 'Brazil'],
    country: mockCountry,
  },
];

const wrapper = ({ children }: { children: ReactNode }) => (
  <QuizProvider>{children}</QuizProvider>
);

describe('useQuiz', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGenerateQuestions.mockReturnValue(mockQuestions);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('throws error when used outside QuizProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      renderHook(() => useQuiz());
    }).toThrow('useQuiz must be used within a QuizProvider');

    consoleSpy.mockRestore();
  });

  it('provides initial state', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    expect(result.current.state).toEqual({
      questions: [],
      currentQuestionIndex: 0,
      answers: [],
      score: 0,
      gameStatus: 'idle',
      startTime: 0,
      endTime: null,
    });
  });

  it('initializes quiz with countries', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });
    const mockCountries = [mockCountry];

    act(() => {
      result.current.initializeQuiz(mockCountries);
    });

    expect(mockGenerateQuestions).toHaveBeenCalledWith(mockCountries);
    expect(result.current.state.questions).toEqual(mockQuestions);
    expect(result.current.state.gameStatus).toBe('idle');
  });

  it('starts quiz correctly', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });
    const startTime = 1000;
    vi.setSystemTime(startTime);

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
    });

    expect(result.current.state.gameStatus).toBe('playing');
    expect(result.current.state.startTime).toBe(startTime);
    expect(result.current.state.currentQuestionIndex).toBe(0);
    expect(result.current.state.answers).toEqual([]);
    expect(result.current.state.score).toBe(0);
    expect(result.current.state.endTime).toBeNull();
  });

  it('handles correct answer', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
    });

    const correctAnswer = {
      questionId: 'question-1',
      selectedAnswer: 'United States',
      isCorrect: true,
      timeSpent: 1000,
    };

    act(() => {
      result.current.answerQuestion(correctAnswer);
    });

    expect(result.current.state.answers).toHaveLength(1);
    expect(result.current.state.answers[0]).toEqual(correctAnswer);
    expect(result.current.state.score).toBe(1);
  });

  it('handles incorrect answer', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
    });

    const incorrectAnswer = {
      questionId: 'question-1',
      selectedAnswer: 'Canada',
      isCorrect: false,
      timeSpent: 1000,
    };

    act(() => {
      result.current.answerQuestion(incorrectAnswer);
    });

    expect(result.current.state.answers).toHaveLength(1);
    expect(result.current.state.answers[0]).toEqual(incorrectAnswer);
    expect(result.current.state.score).toBe(0);
  });

  it('moves to next question', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
    });

    act(() => {
      result.current.nextQuestion();
    });

    expect(result.current.state.currentQuestionIndex).toBe(1);
  });

  it('finishes quiz when reaching last question', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });
    const endTime = 2000;

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
    });

    // Move to last question
    act(() => {
      result.current.nextQuestion();
    });

    vi.setSystemTime(endTime);

    // Next question from last question should finish quiz
    act(() => {
      result.current.nextQuestion();
    });

    expect(result.current.state.gameStatus).toBe('finished');
    expect(result.current.state.endTime).toBe(endTime);
  });

  it('finishes quiz manually', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });
    const endTime = 2000;
    vi.setSystemTime(endTime);

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
      result.current.finishQuiz();
    });

    expect(result.current.state.gameStatus).toBe('finished');
    expect(result.current.state.endTime).toBe(endTime);
  });

  it('resets quiz to initial state', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
      result.current.answerQuestion({
        questionId: 'question-1',
        selectedAnswer: 'United States',
        isCorrect: true,
        timeSpent: 1000,
      });
      result.current.resetQuiz();
    });

    expect(result.current.state).toEqual({
      questions: [],
      currentQuestionIndex: 0,
      answers: [],
      score: 0,
      gameStatus: 'idle',
      startTime: 0,
      endTime: null,
    });
  });

  it('gets current question correctly', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    act(() => {
      result.current.initializeQuiz([mockCountry]);
    });

    expect(result.current.getCurrentQuestion()).toEqual(mockQuestions[0]);

    act(() => {
      result.current.nextQuestion();
    });

    expect(result.current.getCurrentQuestion()).toEqual(mockQuestions[1]);
  });

  it('returns null for current question when index is out of bounds', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    expect(result.current.getCurrentQuestion()).toBeNull();

    act(() => {
      result.current.initializeQuiz([mockCountry]);
    });

    // Move beyond available questions
    act(() => {
      result.current.nextQuestion();
      result.current.nextQuestion();
    });

    expect(result.current.getCurrentQuestion()).toBeNull();
  });

  it('identifies last question correctly', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    act(() => {
      result.current.initializeQuiz([mockCountry]);
    });

    expect(result.current.isLastQuestion()).toBe(false);

    act(() => {
      result.current.nextQuestion();
    });

    expect(result.current.isLastQuestion()).toBe(true);
  });

  it('calculates quiz stats correctly', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });
    const startTime = 1000;
    const endTime = 3000;

    vi.setSystemTime(startTime);

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
    });

    act(() => {
      result.current.answerQuestion({
        questionId: 'question-1',
        selectedAnswer: 'United States',
        isCorrect: true,
        timeSpent: 1000,
      });
    });

    vi.setSystemTime(endTime);

    act(() => {
      result.current.finishQuiz();
    });

    const stats = result.current.getQuizStats();

    expect(stats).toEqual({
      totalQuestions: 2,
      correctAnswers: 1,
      incorrectAnswers: 1,
      score: 1,
      percentage: 50,
      totalTime: 2000,
      averageTimePerQuestion: 1000,
    });
  });

  it('calculates stats with zero questions', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    const stats = result.current.getQuizStats();

    expect(stats).toEqual({
      totalQuestions: 0,
      correctAnswers: 0,
      incorrectAnswers: 0,
      score: 0,
      percentage: 0,
      totalTime: 0,
      averageTimePerQuestion: 0,
    });
  });

  it('handles multiple correct and incorrect answers', () => {
    const { result } = renderHook(() => useQuiz(), { wrapper });

    act(() => {
      result.current.initializeQuiz([mockCountry]);
      result.current.startQuiz();
    });

    act(() => {
      result.current.answerQuestion({
        questionId: 'question-1',
        selectedAnswer: 'United States',
        isCorrect: true,
        timeSpent: 1000,
      });
      result.current.answerQuestion({
        questionId: 'question-2',
        selectedAnswer: 'Canada',
        isCorrect: false,
        timeSpent: 1500,
      });
    });

    expect(result.current.state.score).toBe(1);
    expect(result.current.state.answers).toHaveLength(2);
  });
});
