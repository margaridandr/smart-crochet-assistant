import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HistoryProvider } from './context/HistoryContext';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import PatternLibraryPage from './pages/PatternLibraryPage';
import PatternDetailPage from './pages/PatternDetailPage';
import HistoryPage from './pages/HistoryPage';
import ColorPalettesPage from './pages/ColorPalettesPage';
import StitchGlossaryPage from './pages/StitchGlossaryPage';
import LoginScreen from './components/LoginScreen';

export default function App() {
  const [authenticated, setAuthenticated] = useState(
    () => sessionStorage.getItem('sc_auth') === '1'
  );

  if (!authenticated) {
    return <LoginScreen onSuccess={() => setAuthenticated(true)} />;
  }

  return (
    <HistoryProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="library" element={<PatternLibraryPage />} />
            <Route path="library/:id" element={<PatternDetailPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="palettes" element={<ColorPalettesPage />} />
            <Route path="glossary" element={<StitchGlossaryPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HistoryProvider>
  );
}
