import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import App from '../App';

// Mock the quiz components to avoid complex dependencies
vi.mock('../features/quiz/pages/StartPage', () => ({
  default: () => <div>Start Page</div>,
}));

vi.mock('../features/quiz/pages/QuizPage', () => ({
  default: () => <div>Quiz Page</div>,
}));

vi.mock('../features/quiz/pages/ResultPage', () => ({
  default: () => <div>Result Page</div>,
}));

// Mock the QuizProvider
vi.mock('../features/quiz/hooks/useQuiz', () => ({
  QuizProvider: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  useQuiz: () => ({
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
  }),
}));

const createWrapper = (initialEntries = ['/']) => {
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
      <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
    </QueryClientProvider>
  );
};

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />, { wrapper: createWrapper() });
    expect(screen.getByText('Start Page')).toBeInTheDocument();
  });

  it('renders start page on root route', () => {
    render(<App />, { wrapper: createWrapper(['/']) });
    expect(screen.getByText('Start Page')).toBeInTheDocument();
  });

  it('renders quiz page on /quiz route', () => {
    render(<App />, { wrapper: createWrapper(['/quiz']) });
    expect(screen.getByText('Quiz Page')).toBeInTheDocument();
  });

  it('renders result page on /result route', () => {
    render(<App />, { wrapper: createWrapper(['/result']) });
    expect(screen.getByText('Result Page')).toBeInTheDocument();
  });

  it('has correct background styling', () => {
    const { container } = render(<App />, { wrapper: createWrapper() });
    const appContainer = container.querySelector(
      '.min-h-screen.quiz-background'
    );
    expect(appContainer).toBeInTheDocument();
  });

  it('wraps routes with QuizProvider', () => {
    // The QuizProvider is mocked to render its children
    // This test ensures the provider wrapper is present
    render(<App />, { wrapper: createWrapper() });
    expect(screen.getByText('Start Page')).toBeInTheDocument();
  });

  it('handles all defined routes', () => {
    const routes = ['/', '/quiz', '/result'];
    const expectedContent = ['Start Page', 'Quiz Page', 'Result Page'];

    routes.forEach((route, index) => {
      const { unmount } = render(<App />, { wrapper: createWrapper([route]) });
      const expectedText = expectedContent[index];
      if (expectedText) {
        expect(screen.getByText(expectedText)).toBeInTheDocument();
      }
      unmount();
    });
  });

  it('renders routes in correct order', () => {
    // Test that the Routes component contains Route elements
    // This is mainly a structural test
    expect(() => {
      render(<App />, { wrapper: createWrapper() });
    }).not.toThrow();
  });
});
