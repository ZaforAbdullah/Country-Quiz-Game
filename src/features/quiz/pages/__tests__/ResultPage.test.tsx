import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import ResultPage from '../ResultPage';
import { useQuiz } from '../../hooks/useQuiz';
import type { QuizStats } from '../../types';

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

const mockStats: QuizStats = {
  totalQuestions: 10,
  correctAnswers: 8,
  incorrectAnswers: 2,
  score: 8,
  percentage: 80,
  totalTime: 120000, // 2 minutes
  averageTimePerQuestion: 12000, // 12 seconds
};

describe('ResultPage', () => {
  const mockResetQuiz = vi.fn();
  const mockGetQuizStats = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mockGetQuizStats.mockReturnValue(mockStats);

    mockUseQuiz.mockReturnValue({
      state: {
        questions: [],
        currentQuestionIndex: 0,
        answers: [],
        score: 8,
        gameStatus: 'finished',
        startTime: 0,
        endTime: 120000,
      },
      initializeQuiz: vi.fn(),
      startQuiz: vi.fn(),
      answerQuestion: vi.fn(),
      nextQuestion: vi.fn(),
      finishQuiz: vi.fn(),
      resetQuiz: mockResetQuiz,
      getCurrentQuestion: vi.fn(),
      getQuizStats: mockGetQuizStats,
      isLastQuestion: vi.fn(),
    });
  });

  it('renders quiz completion message', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Quiz Complete!')).toBeInTheDocument();
  });

  it('displays final score', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('8/10')).toBeInTheDocument();
    expect(screen.getByText('Final Score')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('displays detailed stats', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('8')).toBeInTheDocument(); // Correct answers
    expect(screen.getByText('Correct')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument(); // Incorrect answers
    expect(screen.getByText('Incorrect')).toBeInTheDocument();
    expect(screen.getByText('2m 0s')).toBeInTheDocument(); // Total time
    expect(screen.getByText('Total Time')).toBeInTheDocument();
  });

  it('shows excellent performance message for 80%', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Excellent! 🌟')).toBeInTheDocument();
  });

  it('shows outstanding performance message for 90%+', () => {
    mockGetQuizStats.mockReturnValue({
      ...mockStats,
      percentage: 95,
      correctAnswers: 9,
      incorrectAnswers: 1,
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Outstanding! 🏆')).toBeInTheDocument();
  });

  it('shows great job performance message for 70%', () => {
    mockGetQuizStats.mockReturnValue({
      ...mockStats,
      percentage: 75,
      correctAnswers: 7,
      incorrectAnswers: 3,
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Great job! 👏')).toBeInTheDocument();
  });

  it('shows good effort performance message for 60%', () => {
    mockGetQuizStats.mockReturnValue({
      ...mockStats,
      percentage: 65,
      correctAnswers: 6,
      incorrectAnswers: 4,
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Good effort! 👍')).toBeInTheDocument();
  });

  it('shows not bad performance message for 50%', () => {
    mockGetQuizStats.mockReturnValue({
      ...mockStats,
      percentage: 55,
      correctAnswers: 5,
      incorrectAnswers: 5,
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Not bad! 🤔')).toBeInTheDocument();
  });

  it('shows keep trying performance message for below 50%', () => {
    mockGetQuizStats.mockReturnValue({
      ...mockStats,
      percentage: 40,
      correctAnswers: 4,
      incorrectAnswers: 6,
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Keep trying! 💪')).toBeInTheDocument();
  });

  it('formats time correctly for minutes and seconds', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('2m 0s')).toBeInTheDocument();
  });

  it('formats time correctly for seconds only', () => {
    mockGetQuizStats.mockReturnValue({
      ...mockStats,
      totalTime: 45000, // 45 seconds
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('45s')).toBeInTheDocument();
  });

  it('handles play again button click', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    const playAgainButton = screen.getByText('Play Again');
    fireEvent.click(playAgainButton);

    expect(mockResetQuiz).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('handles home button click', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    const homeButton = screen.getByText('Home');
    fireEvent.click(homeButton);

    expect(mockResetQuiz).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('renders action buttons', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Play Again')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
  });

  it('redirects when quiz is not finished', () => {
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
      getCurrentQuestion: vi.fn(),
      getQuizStats: vi.fn(),
      isLastQuestion: vi.fn(),
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('renders null when game status is not finished', () => {
    mockUseQuiz.mockReturnValue({
      state: {
        questions: [],
        currentQuestionIndex: 0,
        answers: [],
        score: 0,
        gameStatus: 'playing',
        startTime: 0,
        endTime: null,
      },
      initializeQuiz: vi.fn(),
      startQuiz: vi.fn(),
      answerQuestion: vi.fn(),
      nextQuestion: vi.fn(),
      finishQuiz: vi.fn(),
      resetQuiz: vi.fn(),
      getCurrentQuestion: vi.fn(),
      getQuizStats: vi.fn(),
      isLastQuestion: vi.fn(),
    });

    const { container } = render(<ResultPage />, { wrapper: createWrapper() });

    expect(container.firstChild).toBeNull();
  });

  it('handles image error fallback', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    const image = screen.getByAltText('Congratulations');
    expect(image).toHaveAttribute('src', '/src/resources/congrats.svg');

    // Simulate error and trigger onError
    fireEvent.error(image);

    expect(image).toHaveAttribute('src', '/src/resources/congrats.png');
  });

  it('formats time with minutes and remaining seconds correctly', () => {
    mockGetQuizStats.mockReturnValue({
      ...mockStats,
      totalTime: 90000, // 1 minute 30 seconds
    });

    render(<ResultPage />, { wrapper: createWrapper() });

    expect(screen.getByText('1m 30s')).toBeInTheDocument();
  });

  it('displays icons correctly', () => {
    render(<ResultPage />, { wrapper: createWrapper() });

    // Should have target, trending up, clock, rotate, and home icons
    const targetIcon = screen.getByTestId('target-icon');
    const trendingUpIcon = screen.getByTestId('trending-up-icon');
    const clockIcon = screen.getByTestId('clock-icon');
    const rotateIcon = screen.getByTestId('rotate-ccw-icon');
    const homeIcon = screen.getByTestId('home-icon');

    expect(targetIcon).toBeInTheDocument();
    expect(trendingUpIcon).toBeInTheDocument();
    expect(clockIcon).toBeInTheDocument();
    expect(rotateIcon).toBeInTheDocument();
    expect(homeIcon).toBeInTheDocument();
  });
});
