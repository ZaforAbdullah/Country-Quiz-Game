// src/features/quiz/types/index.ts
export interface Country {
  name: {
    common: string;
    official: string;
  };
  flags: {
    png: string;
    svg: string;
    alt?: string;
  };
  capital?: string[];
  region: string;
  subregion?: string;
  population: number;
  cca3: string;
  cca2: string;
}

export interface QuizQuestion {
  id: string;
  type: 'flag' | 'capital';
  question: string;
  correctAnswer: string;
  options: string[];
  country: Country;
}

export interface QuizAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
}

export interface QuizState {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  answers: QuizAnswer[];
  score: number;
  gameStatus: 'idle' | 'playing' | 'finished';
  startTime: number;
  endTime: number | null;
}

export interface QuizStats {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  score: number;
  percentage: number;
  totalTime: number;
  averageTimePerQuestion: number;
}
