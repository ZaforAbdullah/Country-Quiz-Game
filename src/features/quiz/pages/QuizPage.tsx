// src/features/quiz/pages/QuizPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { ArrowRight } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import QuestionCard from '../components/QuestionCard';
import AnswerOption from '../components/AnswerOption';
import ScoreTracker from '../components/ScoreTracker';
import type { QuizAnswer } from '../types';

const QuizPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    answerQuestion,
    nextQuestion,
    getCurrentQuestion,
    isLastQuestion,
  } = useQuiz();

  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState<number>(
    Date.now()
  );

  const currentQuestion = getCurrentQuestion();

  // Redirect if no quiz is active
  useEffect(() => {
    if (state.gameStatus === 'idle' || !currentQuestion) {
      navigate('/');
      return;
    }
  }, [state.gameStatus, currentQuestion, navigate]);

  // Reset state when question changes
  useEffect(() => {
    setSelectedAnswer('');
    setIsRevealed(false);
    setQuestionStartTime(Date.now());
  }, [state.currentQuestionIndex]);

  // Auto-navigate to results when quiz is finished
  useEffect(() => {
    if (state.gameStatus === 'finished') {
      navigate('/result');
    }
  }, [state.gameStatus, navigate]);

  if (!currentQuestion) {
    return null;
  }

  const handleAnswerSelect = (answer: string) => {
    if (isRevealed) return;

    setSelectedAnswer(answer);
    setIsRevealed(true);

    const timeSpent = Date.now() - questionStartTime;
    const isCorrect = answer === currentQuestion.correctAnswer;

    const quizAnswer: QuizAnswer = {
      questionId: currentQuestion.id,
      selectedAnswer: answer,
      isCorrect,
      timeSpent,
    };

    answerQuestion(quizAnswer);
  };

  const handleNextQuestion = () => {
    nextQuestion();
  };

  const getResultMessage = () => {
    if (!isRevealed) return '';

    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    return isCorrect ? 'Correct! 🎉' : 'Incorrect! 😔';
  };

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* Header with score tracker */}
      <div className="w-full max-w-2xl mx-auto mb-6">
        <ScoreTracker
          currentScore={state.score}
          totalQuestions={state.questions.length}
          currentQuestionIndex={state.currentQuestionIndex}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              {/* Question Card */}
              <QuestionCard question={currentQuestion} className="mb-6" />

              {/* Answer Options */}
              <div className="space-y-3 mb-6">
                {currentQuestion.options.map((option, index) => (
                  <motion.div
                    key={option}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <AnswerOption
                      option={option}
                      index={index}
                      isSelected={selectedAnswer === option}
                      isCorrect={option === currentQuestion.correctAnswer}
                      isRevealed={isRevealed}
                      isDisabled={isRevealed}
                      onClick={() => handleAnswerSelect(option)}
                    />
                  </motion.div>
                ))}
              </div>

              {/* Result message and next button */}
              <AnimatePresence>
                {isRevealed && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-center"
                  >
                    <div className="mb-4">
                      <p className="text-lg font-semibold text-white bg-black/70 rounded-lg px-4 py-2 mb-2 shadow-lg backdrop-blur-sm">
                        {getResultMessage()}
                      </p>
                      {selectedAnswer !== currentQuestion.correctAnswer && (
                        <p className="text-sm text-white bg-blue-900/80 rounded-lg px-3 py-2 backdrop-blur-sm">
                          The correct answer is{' '}
                          <strong className="text-yellow-300">
                            {currentQuestion.correctAnswer}
                          </strong>
                        </p>
                      )}
                    </div>

                    <Button
                      onClick={handleNextQuestion}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2"
                    >
                      {isLastQuestion() ? 'View Results' : 'Next Question'}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
