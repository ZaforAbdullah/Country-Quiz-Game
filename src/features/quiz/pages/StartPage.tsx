import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Play, Globe, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCountries } from '../hooks/useCountries';
import { useQuiz } from '../hooks/useQuiz';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const StartPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: countries, isLoading, error } = useCountries();
  const { initializeQuiz, startQuiz } = useQuiz();

  const handleStartQuiz = () => {
    if (!countries || countries.length === 0) {
      return;
    }

    initializeQuiz(countries);
    startQuiz();
    navigate('/quiz');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardContent className="p-8 text-center">
            <LoadingSpinner size="lg" className="mb-4" />
            <p className="text-lg text-gray-700">Loading countries data...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl max-w-md">
          <CardContent className="p-8 text-center">
            <div className="mb-4 text-red-500">
              <Globe
                className="w-12 h-12 mx-auto"
                data-testid="error-globe-icon"
              />
            </div>
            <p className="text-lg text-gray-700 mb-4">
              Failed to load countries data. Please check your internet
              connection and try again.
            </p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="text-center pb-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="mb-4 flex justify-center"
            >
              <div className="relative">
                <Globe
                  className="w-16 h-16 text-blue-600"
                  data-testid="main-globe-icon"
                />
                <Trophy
                  className="w-6 h-6 text-yellow-500 absolute -top-1 -right-1"
                  data-testid="main-trophy-icon"
                />
              </div>
            </motion.div>
            <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-800">
              Country Quiz
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-center mb-6"
            >
              <p className="text-gray-600 text-base leading-relaxed">
                Test your knowledge of world geography! Answer 10 questions
                about country flags and capitals.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-4 mb-6 text-sm text-gray-600"
            >
              <div className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3" />
                10 multiple choice questions
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-3" />
                Mix of flag and capital questions
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-3" />
                Track your score as you play
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Button
                onClick={handleStartQuiz}
                disabled={!countries || countries.length === 0}
                className="w-full h-12 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
              >
                <Play className="w-5 h-5 mr-2" data-testid="play-icon" />
                Start Quiz
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default StartPage;
