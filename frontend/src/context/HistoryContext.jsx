import React, { createContext, useContext, useState, useEffect } from 'react';
import { PATTERNS } from '../data/patterns';

const HistoryContext = createContext(null);

export function HistoryProvider({ children }) {
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('crochet-history') || '[]');
    } catch {
      return [];
    }
  });

  const [libraryPatterns, setLibraryPatterns] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('crochet-library-custom') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('crochet-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('crochet-library-custom', JSON.stringify(libraryPatterns));
  }, [libraryPatterns]);

  const addToHistory = (content) => {
    const titleMatch = content.match(/PATTERN:\s*(.+)/i);
    const title = titleMatch ? titleMatch[1].trim() : 'Crochet Pattern';
    const item = {
      id: Date.now(),
      title,
      content,
      createdAt: new Date().toISOString(),
    };
    setHistory(prev => [item, ...prev].slice(0, 50));
  };

  const removeFromHistory = (id) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const clearHistory = () => setHistory([]);

  // ─── Custom library patterns ─────────────────────────────────────────────────

  const addToLibrary = (content) => {
    const titleMatch = content.match(/PATTERN:\s*(.+)/i);
    const title = titleMatch ? titleMatch[1].trim() : 'AI Generated Pattern';
    const item = {
      id: `custom-${Date.now()}`,
      title,
      content,
      emoji: '✨',
      color: 'purple',
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    setLibraryPatterns(prev => [item, ...prev]);
  };

  const removeFromLibrary = (id) => {
    setLibraryPatterns(prev => prev.filter(item => item.id !== id));
  };

  const isInLibrary = (content) => {
    const titleMatch = content.match(/PATTERN:\s*(.+)/i);
    if (!titleMatch) return false;
    const title = titleMatch[1].trim().toLowerCase();
    const inStatic = PATTERNS.some(p => p.title.toLowerCase() === title);
    const inCustom = libraryPatterns.some(p => p.title.toLowerCase() === title);
    return inStatic || inCustom;
  };

  return (
    <HistoryContext.Provider value={{
      history, addToHistory, removeFromHistory, clearHistory,
      libraryPatterns, addToLibrary, removeFromLibrary, isInLibrary,
    }}>
      {children}
    </HistoryContext.Provider>
  );
}

export const useHistory = () => {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used within HistoryProvider');
  return ctx;
};
