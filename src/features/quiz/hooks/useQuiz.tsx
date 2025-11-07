// src/features/useQuiz.tsx
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import type {
  Country,
  QuizQuestion,
  QuizAnswer,
  QuizState,
  QuizStats,
} from '../types';
import { generateQuestions } from './generateQuestions';

type QuizAction =
  | { type: 'INITIALIZE_QUIZ'; payload: { questions: QuizQuestion[] } }
  | { type: 'START_QUIZ' }
  | { type: 'ANSWER_QUESTION'; payload: QuizAnswer }
  | { type: 'NEXT_QUESTION' }
  | { type: 'FINISH_QUIZ' }
  | { type: 'RESET_QUIZ' };

const initialState: QuizState = {
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  score: 0,
  gameStatus: 'idle',
  startTime: 0,
  endTime: null,
};

const quizReducer = (state: QuizState, action: QuizAction): QuizState => {
  switch (action.type) {
    case 'INITIALIZE_QUIZ':
      return {
        ...state,
        questions: action.payload.questions,
        gameStatus: 'idle',
      };

    case 'START_QUIZ':
      return {
        ...state,
        gameStatus: 'playing',
        startTime: Date.now(),
        currentQuestionIndex: 0,
        answers: [],
        score: 0,
        endTime: null,
      };

    case 'ANSWER_QUESTION': {
      const newAnswers = [...state.answers, action.payload];
      const newScore = action.payload.isCorrect ? state.score + 1 : state.score;

      return {
        ...state,
        answers: newAnswers,
        score: newScore,
      };
    }

    case 'NEXT_QUESTION':
      return {
        ...state,
        currentQuestionIndex: state.currentQuestionIndex + 1,
      };

    case 'FINISH_QUIZ':
      return {
        ...state,
        gameStatus: 'finished',
        endTime: Date.now(),
      };

    case 'RESET_QUIZ':
      return initialState;

    default:
      return state;
  }
};

interface QuizContextType {
  state: QuizState;
  initializeQuiz: (countries: Country[]) => void;
  startQuiz: () => void;
  answerQuestion: (answer: QuizAnswer) => void;
  nextQuestion: () => void;
  finishQuiz: () => void;
  resetQuiz: () => void;
  getCurrentQuestion: () => QuizQuestion | null;
  getQuizStats: () => QuizStats;
  isLastQuestion: () => boolean;
}

const QuizContext = createContext<QuizContextType | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};

interface QuizProviderProps {
  children: ReactNode;
}

export const QuizProvider: React.FC<QuizProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  const initializeQuiz = (countries: Country[]) => {
    const questions = generateQuestions(countries);
    dispatch({ type: 'INITIALIZE_QUIZ', payload: { questions } });
  };

  const startQuiz = () => {
    dispatch({ type: 'START_QUIZ' });
  };

  const answerQuestion = (answer: QuizAnswer) => {
    dispatch({ type: 'ANSWER_QUESTION', payload: answer });
  };

  const nextQuestion = () => {
    if (state.currentQuestionIndex < state.questions.length - 1) {
      dispatch({ type: 'NEXT_QUESTION' });
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    dispatch({ type: 'FINISH_QUIZ' });
  };

  const resetQuiz = () => {
    dispatch({ type: 'RESET_QUIZ' });
  };

  const getCurrentQuestion = (): QuizQuestion | null => {
    if (
      state.currentQuestionIndex >= 0 &&
      state.currentQuestionIndex < state.questions.length
    ) {
      return state.questions[state.currentQuestionIndex] ?? null;
    }
    return null;
  };

  const isLastQuestion = () => {
    return state.currentQuestionIndex === state.questions.length - 1;
  };

  const getQuizStats = (): QuizStats => {
    const totalTime = state.endTime ? state.endTime - state.startTime : 0;
    const totalQuestions = state.questions.length;
    const correctAnswers = state.score;
    const incorrectAnswers = totalQuestions - correctAnswers;
    const percentage =
      totalQuestions > 0
        ? Math.round((correctAnswers / totalQuestions) * 100)
        : 0;
    const averageTimePerQuestion =
      totalQuestions > 0 ? totalTime / totalQuestions : 0;

    return {
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      score: correctAnswers,
      percentage,
      totalTime,
      averageTimePerQuestion,
    };
  };

  const value: QuizContextType = {
    state,
    initializeQuiz,
    startQuiz,
    answerQuestion,
    nextQuestion,
    finishQuiz,
    resetQuiz,
    getCurrentQuestion,
    getQuizStats,
    isLastQuestion,
  };

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
};
