import React, { useCallback, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomePage } from './pages/HomePage';
import { DictoscopePage } from './pages/DictoscopePage';
import { TopicPlaceholderPage } from './pages/TopicPlaceholderPage';
import { ProgressPage } from './pages/ProgressPage';
import { SpellingBeePage } from './pages/SpellingBeePage';
import { MetaphorPage } from './pages/MetaphorPage';
import { SimilePage } from './pages/SimilePage';
import { PersonificationPage } from './pages/PersonificationPage';
import { SentencesPage } from './pages/SentencesPage';
import { DescriptiveCauldronPage } from './pages/DescriptiveCauldronPage';
import { PracticeHubPage } from './pages/PracticeHubPage';
import { CheckpointSelectPage } from './pages/CheckpointSelectPage';
import { CheckpointTestPage } from './pages/CheckpointTestPage';
import {
  loadProgress,
  markTopicSeen,
  recordSentencePractised,
  recordSpellingGameComplete,
  recordSpellingGameStart,
  recordWordSeen,
  toggleSavedWord,
  updateTopicStatus,
} from './services/storage';
import { MasteryStatus, SpellMode } from './types';

export const App: React.FC = () => {
  // Left nav is collapsed by default (icons only), expands on hamburger click
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [progress, setProgress] = useState(() => loadProgress());

  const handleWordSeen = useCallback((word: string) => {
    setProgress(recordWordSeen(word));
  }, []);

  const handleToggleSave = useCallback((word: string) => {
    const result = toggleSavedWord(word);
    setProgress(result.progress);
    return result.saved;
  }, []);

  const handleSentencePractised = useCallback((word: string) => {
    setProgress(recordSentencePractised(word));
  }, []);

  const handleMarkTopicSeen = useCallback((topicId: string, label: string, path: string) => {
    setProgress(markTopicSeen(topicId, label, path));
  }, []);

  const handleUpdateTopicStatus = useCallback(
    (topicId: string, status: MasteryStatus, label?: string, path?: string) => {
      setProgress(updateTopicStatus(topicId, status, label, path));
    },
    []
  );

  const handleSpellingGameStart = useCallback(
    (levelId: string, levelTitle: string, mode: SpellMode) => {
      setProgress(recordSpellingGameStart(levelId, levelTitle, mode));
    },
    []
  );

  const handleSpellingGameComplete = useCallback(
    (params: {
      levelId: string;
      levelTitle: string;
      mode: SpellMode;
      score: number;
      correctWords: string[];
    }) => {
      setProgress(recordSpellingGameComplete(params));
    },
    []
  );

  return (
    <BrowserRouter>
      <div className={`app-shell ${sidebarExpanded ? 'sidebar-expanded' : ''}`}>
        <Sidebar
          expanded={sidebarExpanded}
          onToggleExpand={() => setSidebarExpanded((prev) => !prev)}
          streakDays={progress.streakDays}
        />

        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage progress={progress} />} />
            <Route
              path="/dictoscope"
              element={
                <DictoscopePage
                  progress={progress}
                  onWordSeen={handleWordSeen}
                  onToggleSave={handleToggleSave}
                  onSentencePractised={handleSentencePractised}
                />
              }
            />
            <Route
              path="/spelling-bee"
              element={
                <SpellingBeePage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onToggleSaveWord={handleToggleSave}
                  onGameStart={handleSpellingGameStart}
                  onGameComplete={handleSpellingGameComplete}
                />
              }
            />
            <Route path="/progress" element={<ProgressPage progress={progress} />} />
            <Route
              path="/language-devices/metaphor"
              element={
                <MetaphorPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/metaphor"
              element={
                <MetaphorPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/language-devices/simile"
              element={
                <SimilePage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/simile"
              element={
                <SimilePage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/language-devices/personification"
              element={
                <PersonificationPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/personification"
              element={
                <PersonificationPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/grammatical-techniques/sentences"
              element={
                <SentencesPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/sentences"
              element={
                <SentencesPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/cauldron"
              element={
                <DescriptiveCauldronPage
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/descriptive-cauldron"
              element={
                <DescriptiveCauldronPage
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/grammatical-techniques/sentences/cauldron"
              element={
                <DescriptiveCauldronPage
                  onMarkSeen={handleMarkTopicSeen}
                  onUpdateTopicStatus={handleUpdateTopicStatus}
                />
              }
            />
            <Route
              path="/practice-questions"
              element={
                <PracticeHubPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                />
              }
            />
            <Route
              path="/practice-questions/checkpoint"
              element={<CheckpointSelectPage />}
            />
            <Route
              path="/practice-questions/checkpoint/:paperId"
              element={<CheckpointTestPage />}
            />
            <Route
              path="*"
              element={
                <TopicPlaceholderPage
                  progress={progress}
                  onMarkSeen={handleMarkTopicSeen}
                />
              }
            />
          </Routes>
        </main>

        <MobileBottomNav />
      </div>
    </BrowserRouter>
  );
};

export default App;
