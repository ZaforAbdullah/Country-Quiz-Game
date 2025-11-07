import React from 'react';
import { Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatScore } from '@/lib/utils';

interface ScoreTrackerProps {
  currentScore: number;
  totalQuestions: number;
  currentQuestionIndex: number;
  className?: string;
}

const ScoreTracker: React.FC<ScoreTrackerProps> = ({
  currentScore,
  totalQuestions,
  currentQuestionIndex,
  className,
}) => {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div
        data-testid="score-tracker"
        className="bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-md"
      >
        <div className="flex items-center space-x-3">
          <Trophy
            className="w-5 h-5 text-yellow-600"
            data-testid="trophy-icon"
          />
          <span className="text-lg font-semibold text-gray-800">
            {formatScore(currentScore, totalQuestions)} Points
          </span>
        </div>
        <div className="mt-1 text-sm text-gray-600 text-center">
          Question {currentQuestionIndex + 1} of {totalQuestions}
        </div>
      </div>
    </div>
  );
};

export default ScoreTracker;
