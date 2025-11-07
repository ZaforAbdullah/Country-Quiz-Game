import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import QuestionCard from '../QuestionCard';
import type { QuizQuestion, Country } from '../../types';

const mockCountry: Country = {
  name: {
    common: 'United States',
    official: 'United States of America',
  },
  flags: {
    png: 'https://flagcdn.com/w320/us.png',
    svg: 'https://flagcdn.com/us.svg',
    alt: 'The flag of the United States of America',
  },
  capital: ['Washington, D.C.'],
  region: 'Americas',
  subregion: 'North America',
  population: 331900000,
  cca3: 'USA',
  cca2: 'US',
};

const mockFlagQuestion: QuizQuestion = {
  id: 'question-1',
  type: 'flag',
  question: 'Which country does this flag belong to?',
  correctAnswer: 'United States',
  options: ['United States', 'Canada', 'Mexico', 'Brazil'],
  country: mockCountry,
};

const mockCapitalQuestion: QuizQuestion = {
  id: 'question-2',
  type: 'capital',
  question: 'Washington, D.C. is the capital of which country?',
  correctAnswer: 'United States',
  options: ['United States', 'Canada', 'Mexico', 'Brazil'],
  country: mockCountry,
};

describe('QuestionCard', () => {
  it('renders flag question correctly', () => {
    render(<QuestionCard question={mockFlagQuestion} />);

    expect(
      screen.getByText('Which country does this flag belong to?')
    ).toBeInTheDocument();

    const flagImage = screen.getByRole('img');
    expect(flagImage).toBeInTheDocument();
    expect(flagImage).toHaveAttribute('src', 'https://flagcdn.com/w320/us.png');
    expect(flagImage).toHaveAttribute(
      'alt',
      'The flag of the United States of America'
    );
  });

  it('renders capital question correctly', () => {
    render(<QuestionCard question={mockCapitalQuestion} />);

    expect(
      screen.getByText('Washington, D.C. is the capital of which country?')
    ).toBeInTheDocument();

    // Should not render flag image for capital questions
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('uses fallback alt text when flag alt is not provided', () => {
    const questionWithoutAlt: QuizQuestion = {
      ...mockFlagQuestion,
      country: {
        ...mockCountry,
        flags: {
          ...mockCountry.flags,
          alt: undefined,
        },
      },
    };

    render(<QuestionCard question={questionWithoutAlt} />);

    const flagImage = screen.getByRole('img');
    expect(flagImage).toHaveAttribute('alt', 'Flag of United States');
  });

  it('applies custom className', () => {
    const { container } = render(
      <QuestionCard question={mockFlagQuestion} className="custom-class" />
    );

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('custom-class');
  });

  it('has correct card styling classes', () => {
    const { container } = render(<QuestionCard question={mockFlagQuestion} />);

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass(
      'bg-white/95',
      'backdrop-blur-sm',
      'border-0',
      'shadow-lg'
    );
  });

  it('has correct content padding', () => {
    render(<QuestionCard question={mockFlagQuestion} />);

    const cardContent = screen
      .getByText('Which country does this flag belong to?')
      .closest('.p-6');
    expect(cardContent).toBeInTheDocument();
  });

  it('displays question with correct typography classes', () => {
    render(<QuestionCard question={mockFlagQuestion} />);

    const questionText = screen.getByText(
      'Which country does this flag belong to?'
    );
    expect(questionText).toHaveClass(
      'text-lg',
      'sm:text-xl',
      'font-semibold',
      'text-center',
      'text-gray-800',
      'mb-6'
    );
  });

  it('flag image has correct styling classes', () => {
    render(<QuestionCard question={mockFlagQuestion} />);

    const flagImage = screen.getByRole('img');
    expect(flagImage).toHaveClass(
      'w-24',
      'h-16',
      'sm:w-32',
      'sm:h-20',
      'object-cover'
    );
    expect(flagImage).toHaveAttribute('loading', 'lazy');
  });

  it('flag container has correct styling', () => {
    render(<QuestionCard question={mockFlagQuestion} />);

    const flagContainer = screen.getByRole('img').parentElement;
    expect(flagContainer).toHaveClass(
      'relative',
      'overflow-hidden',
      'rounded-lg',
      'shadow-md'
    );
  });

  it('flag section has correct layout classes', () => {
    const { container } = render(<QuestionCard question={mockFlagQuestion} />);

    const flagSection = container.querySelector('.mb-6.flex.justify-center');
    expect(flagSection).toBeInTheDocument();
  });

  it('renders without crashing for different question types', () => {
    expect(() => {
      render(<QuestionCard question={mockFlagQuestion} />);
    }).not.toThrow();

    expect(() => {
      render(<QuestionCard question={mockCapitalQuestion} />);
    }).not.toThrow();
  });

  it('handles missing flag data gracefully', () => {
    const questionWithoutFlag: QuizQuestion = {
      ...mockFlagQuestion,
      country: {
        ...mockCountry,
        flags: {
          png: '',
          svg: '',
        },
      },
    };

    render(<QuestionCard question={questionWithoutFlag} />);

    const flagImage = screen.getByRole('img');
    expect(flagImage).toHaveAttribute('src', '');
  });
});
