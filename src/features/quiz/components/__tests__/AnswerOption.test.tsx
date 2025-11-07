import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AnswerOption from '../AnswerOption';

describe('AnswerOption', () => {
  const defaultProps = {
    option: 'United States',
    index: 0,
    isSelected: false,
    isCorrect: false,
    isRevealed: false,
    isDisabled: false,
    onClick: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders option text correctly', () => {
    render(<AnswerOption {...defaultProps} />);
    expect(screen.getByText('United States')).toBeInTheDocument();
  });

  it('displays correct letter based on index', () => {
    const { rerender } = render(<AnswerOption {...defaultProps} index={0} />);
    expect(screen.getByText('A')).toBeInTheDocument();

    rerender(<AnswerOption {...defaultProps} index={1} />);
    expect(screen.getByText('B')).toBeInTheDocument();

    rerender(<AnswerOption {...defaultProps} index={2} />);
    expect(screen.getByText('C')).toBeInTheDocument();

    rerender(<AnswerOption {...defaultProps} index={3} />);
    expect(screen.getByText('D')).toBeInTheDocument();
  });

  it('handles click events when not disabled', () => {
    const mockClick = vi.fn();
    render(<AnswerOption {...defaultProps} onClick={mockClick} />);

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(mockClick).toHaveBeenCalledTimes(1);
  });

  it('does not handle click events when disabled', () => {
    const mockClick = vi.fn();
    render(
      <AnswerOption {...defaultProps} isDisabled={true} onClick={mockClick} />
    );

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(mockClick).not.toHaveBeenCalled();
  });

  it('applies disabled styling when disabled', () => {
    render(<AnswerOption {...defaultProps} isDisabled={true} />);

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass('cursor-not-allowed');
  });

  describe('when not revealed', () => {
    it('uses quiz variant and hover effect', () => {
      render(<AnswerOption {...defaultProps} isRevealed={false} />);

      const button = screen.getByRole('button');
      expect(button).toHaveClass(
        'answer-option',
        'hover:scale-105',
        'transition-transform'
      );
    });
  });

  describe('when revealed', () => {
    it('shows check icon for correct answer', () => {
      render(
        <AnswerOption {...defaultProps} isRevealed={true} isCorrect={true} />
      );

      const button = screen.getByRole('button');
      expect(button).toHaveClass(
        'bg-green-500',
        'hover:bg-green-500',
        'text-white',
        'border-green-500'
      );

      // Check icon should be present
      const checkIcon = screen.getByTestId('correct-answer-icon');
      expect(checkIcon).toBeInTheDocument();
    });

    it('applies opacity for unselected incorrect answers', () => {
      render(
        <AnswerOption
          {...defaultProps}
          isRevealed={true}
          isSelected={false}
          isCorrect={false}
        />
      );

      const button = screen.getByRole('button');
      expect(button).toHaveClass('opacity-60');
    });

    it('does not show icon for unselected incorrect answers', () => {
      render(
        <AnswerOption
          {...defaultProps}
          isRevealed={true}
          isSelected={false}
          isCorrect={false}
        />
      );

      const correctIcon = screen.queryByTestId('correct-answer-icon');
      const incorrectIcon = screen.queryByTestId('incorrect-answer-icon');
      expect(correctIcon).not.toBeInTheDocument();
      expect(incorrectIcon).not.toBeInTheDocument();
    });
  });

  describe('button styling', () => {
    it('has correct base classes', () => {
      render(<AnswerOption {...defaultProps} />);

      const button = screen.getByRole('button');
      expect(button).toHaveClass(
        'w-full',
        'justify-start',
        'text-left',
        'h-auto',
        'min-h-[56px]',
        'p-4',
        'relative',
        'group'
      );
    });

    it('has correct letter badge styling', () => {
      render(<AnswerOption {...defaultProps} />);

      const letterBadge = screen.getByText('A');
      expect(letterBadge).toHaveClass(
        'flex-shrink-0',
        'w-8',
        'h-8',
        'rounded-full',
        'bg-blue-100',
        'text-blue-800',
        'flex',
        'items-center',
        'justify-center',
        'font-semibold',
        'text-sm',
        'mr-4'
      );
    });

    it('has correct option text styling', () => {
      render(<AnswerOption {...defaultProps} />);

      const optionText = screen.getByText('United States');
      expect(optionText).toHaveClass(
        'flex-1',
        'font-medium',
        'text-sm',
        'sm:text-base'
      );
    });
  });

  describe('icon styling when revealed', () => {
    it('correct answer icon has correct classes', () => {
      render(
        <AnswerOption {...defaultProps} isRevealed={true} isCorrect={true} />
      );

      const correctIcon = screen.getByTestId('correct-answer-icon');
      expect(correctIcon).toHaveClass('w-5', 'h-5', 'text-green-600');
    });

    it('incorrect selected answer icon has correct classes', () => {
      render(
        <AnswerOption
          {...defaultProps}
          isRevealed={true}
          isSelected={true}
          isCorrect={false}
        />
      );

      const incorrectIcon = screen.getByTestId('incorrect-answer-icon');
      expect(incorrectIcon).toHaveClass('w-5', 'h-5', 'text-red-600');
    });
  });

  describe('button variants', () => {
    it('uses quiz variant when not revealed', () => {
      render(<AnswerOption {...defaultProps} isRevealed={false} />);

      // This tests the getButtonVariant logic indirectly through the button behavior
      const button = screen.getByRole('button');
      expect(button).not.toHaveClass('bg-green-500', 'bg-red-500');
    });

    it('uses correct styling for revealed correct answer', () => {
      render(
        <AnswerOption {...defaultProps} isRevealed={true} isCorrect={true} />
      );

      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-green-500');
    });

    it('uses correct styling for revealed selected incorrect answer', () => {
      render(
        <AnswerOption
          {...defaultProps}
          isRevealed={true}
          isSelected={true}
          isCorrect={false}
        />
      );

      const button = screen.getByRole('button');
      expect(button).toHaveClass('bg-red-500');
    });
  });

  describe('accessibility', () => {
    it('is focusable when not disabled', () => {
      render(<AnswerOption {...defaultProps} />);

      const button = screen.getByRole('button');
      expect(button).not.toBeDisabled();
    });

    it('is not focusable when disabled', () => {
      render(<AnswerOption {...defaultProps} isDisabled={true} />);

      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    it('has button role', () => {
      render(<AnswerOption {...defaultProps} />);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });
  });
});
