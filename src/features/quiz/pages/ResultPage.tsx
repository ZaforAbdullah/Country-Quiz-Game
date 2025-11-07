// src/features/quiz/pages/ResultPage.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RotateCcw, Home, Clock, Target, TrendingUp } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';

const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, getQuizStats, resetQuiz } = useQuiz();

  // Redirect if no quiz completed
  React.useEffect(() => {
    if (state.gameStatus !== 'finished') {
      navigate('/');
      return;
    }
  }, [state.gameStatus, navigate]);

  if (state.gameStatus !== 'finished') {
    return null;
  }

  const stats = getQuizStats();

  const getPerformanceMessage = () => {
    const percentage = stats.percentage;

    if (percentage >= 90)
      return { message: 'Outstanding! 🏆', color: 'text-yellow-600' };
    if (percentage >= 80)
      return { message: 'Excellent! 🌟', color: 'text-green-600' };
    if (percentage >= 70)
      return { message: 'Great job! 👏', color: 'text-blue-600' };
    if (percentage >= 60)
      return { message: 'Good effort! 👍', color: 'text-purple-600' };
    if (percentage >= 50)
      return { message: 'Not bad! 🤔', color: 'text-orange-600' };
    return { message: 'Keep trying! 💪', color: 'text-red-600' };
  };

  const performance = getPerformanceMessage();

  const handlePlayAgain = () => {
    resetQuiz();
    navigate('/');
  };

  const handleGoHome = () => {
    resetQuiz();
    navigate('/');
  };

  const formatTime = (ms: number) => {
    const seconds = Math.round(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${remainingSeconds}s`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="text-center pb-4">
            {/* Congrats Image */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="mb-4 flex justify-center"
            >
              <img
                src="/src/resources/congrats.svg"
                alt="Congratulations"
                className="w-24 h-24"
                onError={(e) => {
                  // Fallback to PNG if SVG fails
                  const target = e.target as HTMLImageElement;
                  target.src = '/src/resources/congrats.png';
                }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <CardTitle className="text-2xl font-bold text-gray-800 mb-2">
                Quiz Complete!
              </CardTitle>
              <p className={`text-lg font-semibold ${performance.color}`}>
                {performance.message}
              </p>
            </motion.div>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            {/* Score Summary */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-6"
            >
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div
                  data-testid="final-score"
                  className="text-3xl font-bold text-gray-800 mb-1"
                >
                  {stats.score}/{stats.totalQuestions}
                </div>
                <div className="text-sm text-gray-600">Final Score</div>
                <div className="text-lg font-semibold text-blue-600 mt-1">
                  {stats.percentage}%
                </div>
              </div>
            </motion.div>

            {/* Detailed Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 gap-4 mb-6"
            >
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <Target
                  className="w-5 h-5 text-green-600 mx-auto mb-1"
                  data-testid="target-icon"
                />
                <div className="text-lg font-semibold text-green-800">
                  {stats.correctAnswers}
                </div>
                <div className="text-xs text-green-600">Correct</div>
              </div>

              <div className="bg-red-50 rounded-lg p-3 text-center">
                <TrendingUp
                  className="w-5 h-5 text-red-600 mx-auto mb-1"
                  data-testid="trending-up-icon"
                />
                <div className="text-lg font-semibold text-red-800">
                  {stats.incorrectAnswers}
                </div>
                <div className="text-xs text-red-600">Incorrect</div>
              </div>

              <div className="bg-blue-50 rounded-lg p-3 text-center col-span-2">
                <Clock
                  className="w-5 h-5 text-blue-600 mx-auto mb-1"
                  data-testid="clock-icon"
                />
                <div className="text-lg font-semibold text-blue-800">
                  {formatTime(stats.totalTime)}
                </div>
                <div className="text-xs text-blue-600">Total Time</div>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="space-y-3"
            >
              <Button
                onClick={handlePlayAgain}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                size="lg"
              >
                <RotateCcw
                  className="w-5 h-5 mr-2"
                  data-testid="rotate-ccw-icon"
                />
                Play Again
              </Button>

              <Button
                onClick={handleGoHome}
                variant="outline"
                className="w-full h-12 font-semibold"
                size="lg"
              >
                <Home className="w-5 h-5 mr-2" data-testid="home-icon" />
                Home
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ResultPage;
