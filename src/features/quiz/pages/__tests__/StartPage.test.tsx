import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import StartPage from '../StartPage';
import { useCountries } from '../../hooks/useCountries';
import { useQuiz } from '../../hooks/useQuiz';
import type { Country } from '../../types';

// Mock the hooks
vi.mock('../../hooks/useCountries');
vi.mock('../../hooks/useQuiz');
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockUseCountries = vi.mocked(useCountries);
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

describe('StartPage', () => {
  const mockInitializeQuiz = vi.fn();
  const mockStartQuiz = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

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
      initializeQuiz: mockInitializeQuiz,
      startQuiz: mockStartQuiz,
      answerQuestion: vi.fn(),
      nextQuestion: vi.fn(),
      finishQuiz: vi.fn(),
      resetQuiz: vi.fn(),
      getCurrentQuestion: vi.fn(),
      getQuizStats: vi.fn(),
      isLastQuestion: vi.fn(),
    });
  });

  it('renders loading state', () => {
    mockUseCountries.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      isSuccess: false,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Loading countries data...')).toBeInTheDocument();
  });

  it('renders error state', () => {
    mockUseCountries.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to load'),
      isSuccess: false,
      isError: true,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText(/Failed to load countries data/)
    ).toBeInTheDocument();
    expect(screen.getByText('Try Again')).toBeInTheDocument();

    // Check error globe icon
    const errorGlobeIcon = screen.getByTestId('error-globe-icon');
    expect(errorGlobeIcon).toBeInTheDocument();
    expect(errorGlobeIcon).toHaveClass('w-12', 'h-12');
  });

  it('renders successful state with start button', () => {
    mockUseCountries.mockReturnValue({
      data: [mockCountry],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Country Quiz')).toBeInTheDocument();
    expect(screen.getByText('Start Quiz')).toBeInTheDocument();
    expect(
      screen.getByText(/Test your knowledge of world geography/)
    ).toBeInTheDocument();
  });

  it('displays quiz features', () => {
    mockUseCountries.mockReturnValue({
      data: [mockCountry],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText('10 multiple choice questions')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Mix of flag and capital questions')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Track your score as you play')
    ).toBeInTheDocument();
  });

  it('disables start button when no countries available', () => {
    mockUseCountries.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    const startButton = screen.getByText('Start Quiz');
    expect(startButton).toBeDisabled();
  });

  it('enables start button when countries are available', () => {
    mockUseCountries.mockReturnValue({
      data: [mockCountry],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    const startButton = screen.getByText('Start Quiz');
    expect(startButton).not.toBeDisabled();
  });

  it('starts quiz when start button is clicked', async () => {
    const countries = [mockCountry];
    mockUseCountries.mockReturnValue({
      data: countries,
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    const startButton = screen.getByText('Start Quiz');
    fireEvent.click(startButton);

    expect(mockInitializeQuiz).toHaveBeenCalledWith(countries);
    expect(mockStartQuiz).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/quiz');
  });

  it('does not start quiz when no countries available', () => {
    mockUseCountries.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    const startButton = screen.getByText('Start Quiz');
    fireEvent.click(startButton);

    expect(mockInitializeQuiz).not.toHaveBeenCalled();
    expect(mockStartQuiz).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('reloads page when try again is clicked in error state', () => {
    const originalReload = window.location.reload;
    window.location.reload = vi.fn();

    mockUseCountries.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to load'),
      isSuccess: false,
      isError: true,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    const tryAgainButton = screen.getByText('Try Again');
    fireEvent.click(tryAgainButton);

    expect(window.location.reload).toHaveBeenCalled();

    window.location.reload = originalReload;
  });

  it('renders icons correctly', () => {
    mockUseCountries.mockReturnValue({
      data: [mockCountry],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    // Should have globe, trophy, and play icons
    const globeIcon = screen.getByTestId('main-globe-icon');
    const trophyIcon = screen.getByTestId('main-trophy-icon');
    const playIcon = screen.getByTestId('play-icon');

    expect(globeIcon).toBeInTheDocument();
    expect(trophyIcon).toBeInTheDocument();
    expect(playIcon).toBeInTheDocument();
  });

  it('has correct styling classes', () => {
    mockUseCountries.mockReturnValue({
      data: [mockCountry],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    const { container } = render(<StartPage />, { wrapper: createWrapper() });

    const mainContainer = container.querySelector('.min-h-screen');
    expect(mainContainer).toBeInTheDocument();
  });

  it('handles undefined countries data', () => {
    mockUseCountries.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    const startButton = screen.getByText('Start Quiz');
    expect(startButton).toBeDisabled();
  });

  it('renders correct quiz description', () => {
    mockUseCountries.mockReturnValue({
      data: [mockCountry],
      isLoading: false,
      error: null,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useCountries>);

    render(<StartPage />, { wrapper: createWrapper() });

    expect(
      screen.getByText(
        /Test your knowledge of world geography! Answer 10 questions/
      )
    ).toBeInTheDocument();
  });
});
