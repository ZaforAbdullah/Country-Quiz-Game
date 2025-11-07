import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import type { QuizQuestion } from '../types';

interface QuestionCardProps {
  question: QuizQuestion;
  className?: string;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, className }) => {
  return (
    <Card
      data-testid="question-card"
      className={cn(
        'bg-white/95 backdrop-blur-sm border-0 shadow-lg',
        className
      )}
    >
      <CardContent className="p-6">
        {question.type === 'flag' && (
          <div className="mb-6 flex justify-center">
            <div className="relative overflow-hidden rounded-lg shadow-md">
              <img
                src={question.country.flags.png}
                alt={
                  question.country.flags.alt ||
                  `Flag of ${question.country.name.common}`
                }
                className="w-24 h-16 sm:w-32 sm:h-20 object-cover"
                loading="lazy"
              />
            </div>
          </div>
        )}
        <h2 className="text-lg sm:text-xl font-semibold text-center text-gray-800 mb-6">
          {question.question}
        </h2>
      </CardContent>
    </Card>
  );
};

export default QuestionCard;
