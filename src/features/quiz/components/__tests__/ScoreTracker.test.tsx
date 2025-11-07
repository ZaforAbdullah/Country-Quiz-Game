import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ScoreTracker from '../ScoreTracker';

describe('ScoreTracker', () => {
  const defaultProps = {
    currentScore: 5,
    totalQuestions: 10,
    currentQuestionIndex: 4,
  };

  it('renders score correctly', () => {
    render(<ScoreTracker {...defaultProps} />);

    expect(screen.getByText('5/10 Points')).toBeInTheDocument();
  });

  it('renders question progress correctly', () => {
    render(<ScoreTracker {...defaultProps} />);

    expect(screen.getByText('Question 5 of 10')).toBeInTheDocument();
  });

  it('displays trophy icon', () => {
    render(<ScoreTracker {...defaultProps} />);

    const trophyIcon = screen.getByTestId('trophy-icon');
    expect(trophyIcon).toBeInTheDocument();
    expect(trophyIcon).toHaveClass('w-5', 'h-5', 'text-yellow-600');
  });

  it('handles zero score', () => {
    render(
      <ScoreTracker
        currentScore={0}
        totalQuestions={10}
        currentQuestionIndex={0}
      />
    );

    expect(screen.getByText('0/10 Points')).toBeInTheDocument();
    expect(screen.getByText('Question 1 of 10')).toBeInTheDocument();
  });

  it('handles perfect score', () => {
    render(
      <ScoreTracker
        currentScore={10}
        totalQuestions={10}
        currentQuestionIndex={9}
      />
    );

    expect(screen.getByText('10/10 Points')).toBeInTheDocument();
    expect(screen.getByText('Question 10 of 10')).toBeInTheDocument();
  });

  it('handles first question', () => {
    render(
      <ScoreTracker
        currentScore={0}
        totalQuestions={5}
        currentQuestionIndex={0}
      />
    );

    expect(screen.getByText('Question 1 of 5')).toBeInTheDocument();
  });

  it('handles last question', () => {
    render(
      <ScoreTracker
        currentScore={3}
        totalQuestions={5}
        currentQuestionIndex={4}
      />
    );

    expect(screen.getByText('Question 5 of 5')).toBeInTheDocument();
  });

  it('applies custom className to wrapper', () => {
    const { container } = render(
      <ScoreTracker {...defaultProps} className="custom-class" />
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveClass('custom-class');
  });

  it('has correct wrapper styling', () => {
    const { container } = render(<ScoreTracker {...defaultProps} />);

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveClass('flex', 'items-center', 'justify-center');
  });

  it('has correct score container styling', () => {
    const { container } = render(<ScoreTracker {...defaultProps} />);

    const scoreContainer = container.querySelector('.bg-white\\/90');
    expect(scoreContainer).toHaveClass(
      'bg-white/90',
      'backdrop-blur-sm',
      'rounded-lg',
      'px-4',
      'py-2',
      'shadow-md'
    );
  });

  it('has correct score display styling', () => {
    render(<ScoreTracker {...defaultProps} />);

    const scoreText = screen.getByText('5/10 Points');
    expect(scoreText).toHaveClass('text-lg', 'font-semibold', 'text-gray-800');
  });

  it('has correct question progress styling', () => {
    render(<ScoreTracker {...defaultProps} />);

    const progressText = screen.getByText('Question 5 of 10');
    expect(progressText).toHaveClass(
      'mt-1',
      'text-sm',
      'text-gray-600',
      'text-center'
    );
  });

  it('has correct icon and score layout', () => {
    const { container } = render(<ScoreTracker {...defaultProps} />);

    const iconScoreContainer = container.querySelector(
      '.flex.items-center.space-x-3'
    );
    expect(iconScoreContainer).toBeInTheDocument();
  });

  it('works with different score combinations', () => {
    const testCases = [
      {
        score: 1,
        total: 3,
        index: 2,
        expectedScore: '1/3 Points',
        expectedProgress: 'Question 3 of 3',
      },
      {
        score: 0,
        total: 1,
        index: 0,
        expectedScore: '0/1 Points',
        expectedProgress: 'Question 1 of 1',
      },
      {
        score: 7,
        total: 15,
        index: 10,
        expectedScore: '7/15 Points',
        expectedProgress: 'Question 11 of 15',
      },
    ];

    testCases.forEach(
      ({ score, total, index, expectedScore, expectedProgress }) => {
        const { unmount } = render(
          <ScoreTracker
            currentScore={score}
            totalQuestions={total}
            currentQuestionIndex={index}
          />
        );

        expect(screen.getByText(expectedScore)).toBeInTheDocument();
        expect(screen.getByText(expectedProgress)).toBeInTheDocument();

        unmount();
      }
    );
  });

  it('renders without custom className', () => {
    const { container } = render(<ScoreTracker {...defaultProps} />);

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveClass('flex', 'items-center', 'justify-center');
  });

  it('has accessible content structure', () => {
    render(<ScoreTracker {...defaultProps} />);

    // Should have meaningful text that screen readers can announce
    expect(screen.getByText('5/10 Points')).toBeInTheDocument();
    expect(screen.getByText('Question 5 of 10')).toBeInTheDocument();
  });
});
