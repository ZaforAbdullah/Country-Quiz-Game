import { Routes, Route } from 'react-router-dom';
import { QuizProvider } from '@/features/quiz/hooks/useQuiz';
import StartPage from '@/features/quiz/pages/StartPage';
import QuizPage from '@/features/quiz/pages/QuizPage';
import ResultPage from '@/features/quiz/pages/ResultPage';

function App() {
  return (
    <div className="min-h-screen quiz-background">
      <QuizProvider>
        <Routes>
          <Route path="/" element={<StartPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/result" element={<ResultPage />} />
        </Routes>
      </QuizProvider>
    </div>
  );
}

export default App;
