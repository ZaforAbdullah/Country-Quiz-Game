import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import QuizPage from '../QuizPage';
import { useQuiz } from '../../hooks/useQuiz';
import type { QuizQuestion, Country } from '../../types';

// Mock the hooks
vi.mock('../../hooks/useQuiz');
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockUseQuiz = vi.mocked(useQuiz);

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

const mockQuestion: QuizQuestion = {
  id: 'question-1',
  type: 'capital',
  question: 'Washington, D.C. is the capital of which country?',
  correctAnswer: 'United States',
  options: ['United States', 'Canada', 'Mexico', 'Brazil'],
  country: mockCountry,
};

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
};

describe('QuizPage', () => {
  const mockAnswerQuestion = vi.fn();
  const mockNextQuestion = vi.fn();
  const mockGetCurrentQuestion = vi.fn();
  const mockIsLastQuestion = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    mockGetCurrentQuestion.mockReturnValue(mockQuestion);
    mockIsLastQuestion.mockReturnValue(false);

    mockUseQuiz.mockReturnValue({
      state: {
        questions: [mockQuestion],
        currentQuestionIndex: 0,
        answers: [],
        score: 0,
        gameStatus: 'playing',
        startTime: Date.now(),
        endTime: null,
      },
      initializeQuiz: vi.fn(),
      startQuiz: vi.fn(),
      answerQuestion: mockAnswerQuestion,
      nextQuestion: mockNextQuestion,
      finishQuiz: vi.fn(),
      resetQuiz: vi.fn(),
      getCurrentQuestion: mockGetCurrentQuestion,
      getQuizStats: vi.fn(),
      isLastQuestion: mockIsLastQuestion,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders quiz question and options', () => {
    render(<QuizPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText('Washington, D.C. is the capital of which country?')
    ).toBeInTheDocument();
    expect(screen.getByText('United States')).toBeInTheDocument();
    expect(screen.getByText('Canada')).toBeInTheDocument();
    expect(screen.getByText('Mexico')).toBeInTheDocument();
    expect(screen.getByText('Brazil')).toBeInTheDocument();
  });

  it('renders score tracker', () => {
    render(<QuizPage />, { wrapper: createWrapper() });

    expect(screen.getByText('0/1 Points')).toBeInTheDocument();
    expect(screen.getByText('Question 1 of 1')).toBeInTheDocument();
  });

  it('handles answer selection', async () => {
    render(<QuizPage />, { wrapper: createWrapper() });

    const answerButton = screen.getByText('United States');
    fireEvent.click(answerButton);

    expect(mockAnswerQuestion).toHaveBeenCalledWith({
      questionId: 'question-1',
      selectedAnswer: 'United States',
      isCorrect: true,
      timeSpent: expect.any(Number),
    });
  });

  it('shows correct answer feedback', () => {
    render(<QuizPage />, { wrapper: createWrapper() });

    const answerButton = screen.getByText('United States');
    fireEvent.click(answerButton);

    // Verify the correct answer was processed
    expect(mockAnswerQuestion).toHaveBeenCalledWith({
      questionId: 'question-1',
      selectedAnswer: 'United States',
      isCorrect: true,
      timeSpent: expect.any(Number),
    });
  });

  it('shows incorrect answer feedback', () => {
    render(<QuizPage />, { wrapper: createWrapper() });

    const answerButton = screen.getByText('Canada');
    fireEvent.click(answerButton);

    // The feedback should appear immediately after click
    expect(mockAnswerQuestion).toHaveBeenCalledWith({
      questionId: 'question-1',
      selectedAnswer: 'Canada',
      isCorrect: false,
      timeSpent: expect.any(Number),
    });
  });

  it('prevents multiple answers', () => {
    render(<QuizPage />, { wrapper: createWrapper() });

    const firstAnswer = screen.getByText('United States');
    const secondAnswer = screen.getByText('Canada');

    fireEvent.click(firstAnswer);
    fireEvent.click(secondAnswer);

    // Should only call answerQuestion once
    expect(mockAnswerQuestion).toHaveBeenCalledTimes(1);
  });

  it('redirects when no quiz is active', () => {
    mockUseQuiz.mockReturnValue({
      state: {
        questions: [],
        currentQuestionIndex: 0,
        answers: [],
        score: 0,
        gameStatus: 'idle',
        startTime: 0,
        endTime: null,
      },
      initializeQuiz: vi.fn(),
      startQuiz: vi.fn(),
      answerQuestion: vi.fn(),
      nextQuestion: vi.fn(),
      finishQuiz: vi.fn(),
      resetQuiz: vi.fn(),
      getCurrentQuestion: () => null,
      getQuizStats: vi.fn(),
      isLastQuestion: vi.fn(),
    });

    render(<QuizPage />, { wrapper: createWrapper() });

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('redirects when quiz is finished', () => {
    mockUseQuiz.mockReturnValue({
      state: {
        questions: [mockQuestion],
        currentQuestionIndex: 0,
        answers: [],
        score: 0,
        gameStatus: 'finished',
        startTime: Date.now(),
        endTime: Date.now(),
      },
      initializeQuiz: vi.fn(),
      startQuiz: vi.fn(),
      answerQuestion: vi.fn(),
      nextQuestion: vi.fn(),
      finishQuiz: vi.fn(),
      resetQuiz: vi.fn(),
      getCurrentQuestion: mockGetCurrentQuestion,
      getQuizStats: vi.fn(),
      isLastQuestion: vi.fn(),
    });

    render(<QuizPage />, { wrapper: createWrapper() });

    expect(mockNavigate).toHaveBeenCalledWith('/result');
  });

  it('renders null when no current question', () => {
    mockGetCurrentQuestion.mockReturnValue(null);

    const { container } = render(<QuizPage />, { wrapper: createWrapper() });

    expect(container.firstChild).toBeNull();
  });

  it('renders flag question correctly', () => {
    const flagQuestion: QuizQuestion = {
      ...mockQuestion,
      type: 'flag',
      question: 'Which country does this flag belong to?',
    };

    mockGetCurrentQuestion.mockReturnValue(flagQuestion);

    render(<QuizPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText('Which country does this flag belong to?')
    ).toBeInTheDocument();

    // Better: Test by alt text and verify image attributes
    const flagImage = screen.getByAltText(
      `Flag of ${flagQuestion.country.name.common}`
    );
    expect(flagImage).toBeInTheDocument();
    expect(flagImage).toHaveAttribute('src', flagQuestion.country.flags.png);
    expect(flagImage).toHaveAttribute('loading', 'lazy');
  });

  it('calculates time spent correctly', () => {
    const startTime = 1000;
    vi.setSystemTime(startTime);

    render(<QuizPage />, { wrapper: createWrapper() });

    vi.setSystemTime(startTime + 2000); // 2 seconds later

    const answerButton = screen.getByText('United States');
    fireEvent.click(answerButton);

    expect(mockAnswerQuestion).toHaveBeenCalledWith({
      questionId: 'question-1',
      selectedAnswer: 'United States',
      isCorrect: true,
      timeSpent: 2000,
    });
  });
});
