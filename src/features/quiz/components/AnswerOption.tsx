import React from 'react';
import { Button } from '@/components/ui/Button';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AnswerOptionProps {
  option: string;
  index: number;
  isSelected: boolean;
  isCorrect: boolean;
  isRevealed: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

const AnswerOption: React.FC<AnswerOptionProps> = ({
  option,
  index,
  isSelected,
  isCorrect,
  isRevealed,
  isDisabled,
  onClick,
}) => {
  const getLetter = (index: number) => String.fromCharCode(65 + index); // A, B, C, D

  const getButtonVariant = () => {
    if (!isRevealed) return 'quiz';

    if (isSelected) {
      return isCorrect ? 'default' : 'destructive';
    }

    if (isCorrect) {
      return 'default';
    }

    return 'quiz';
  };

  const getButtonClasses = () => {
    if (!isRevealed) {
      return 'answer-option hover:scale-105 transition-transform';
    }

    if (isCorrect) {
      return 'bg-green-500 hover:bg-green-500 text-white border-green-500';
    }

    if (isSelected && !isCorrect) {
      return 'bg-red-500 hover:bg-red-500 text-white border-red-500';
    }

    return 'opacity-60';
  };

  return (
    <Button
      data-testid="answer-option"
      variant={getButtonVariant()}
      size="quiz"
      onClick={onClick}
      disabled={isDisabled}
      className={cn(
        'w-full justify-start text-left h-auto min-h-[56px] p-4 relative group',
        getButtonClasses(),
        isDisabled && 'cursor-not-allowed'
      )}
    >
      <div className="flex items-center w-full">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-semibold text-sm mr-4">
          {getLetter(index)}
        </span>
        <span className="flex-1 font-medium text-sm sm:text-base">
          {option}
        </span>
        {isRevealed && (
          <span className="flex-shrink-0 ml-2">
            {isCorrect ? (
              <Check
                className="w-5 h-5 text-green-600"
                data-testid="correct-answer-icon"
              />
            ) : isSelected ? (
              <X
                className="w-5 h-5 text-red-600"
                data-testid="incorrect-answer-icon"
              />
            ) : null}
          </span>
        )}
      </div>
    </Button>
  );
};

export default AnswerOption;
