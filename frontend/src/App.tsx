import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { SurveyPage } from './pages/SurveyPage';
import { ExamPage } from './pages/ExamPage';
import { ResultPage } from './pages/ResultPage';
import { HistoryPage } from './pages/HistoryPage';
import type { ExamSession } from './types';

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'survey' | 'exam' | 'history' | 'result'>('home');
  const [selectedLevel, setSelectedLevel] = useState<string>('IL-IM');
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [completedSession, setCompletedSession] = useState<ExamSession | null>(null);

  const handleStartExamFromHome = (level: string) => {
    setSelectedLevel(level);
    setActiveTab('survey');
  };

  const handleExamCreated = (sessionId: string) => {
    setCurrentSessionId(sessionId);
    setActiveTab('exam');
  };

  const handleExamCompleted = (session: ExamSession) => {
    setCompletedSession(session);
    setActiveTab('result');
  };

  const handleSelectHistorySession = (session: ExamSession) => {
    setCompletedSession(session);
    setActiveTab('result');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab === 'result' ? 'history' : (activeTab as any)}
        setActiveTab={(tab) => {
          if (tab === 'home') setActiveTab('home');
          else if (tab === 'survey') setActiveTab('survey');
          else if (tab === 'history') setActiveTab('history');
        }}
        selectedLevel={selectedLevel}
      />

      {/* Main Content Router */}
      <main style={{ flex: 1 }}>
        {activeTab === 'home' && (
          <HomePage
            onStartExam={handleStartExamFromHome}
            onNavigateSurvey={() => setActiveTab('survey')}
          />
        )}

        {activeTab === 'survey' && (
          <SurveyPage
            initialLevel={selectedLevel}
            onExamCreated={handleExamCreated}
            onBackHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'exam' && currentSessionId && (
          <ExamPage
            sessionId={currentSessionId}
            onExamCompleted={handleExamCompleted}
          />
        )}

        {activeTab === 'result' && completedSession && (
          <ResultPage
            session={completedSession}
            onRestart={() => setActiveTab('survey')}
            onViewHistory={() => setActiveTab('history')}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage
            onSelectSession={handleSelectHistorySession}
            onNewExam={() => setActiveTab('survey')}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

    </div>
  );
}

export default App;
