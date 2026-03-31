import React, { createContext, useContext, useState, useEffect } from 'react';

const HistoryContext = createContext(null);

export function HistoryProvider({ children }) {
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('crochet-history') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('crochet-history', JSON.stringify(history));
  }, [history]);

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

  return (
    <HistoryContext.Provider value={{ history, addToHistory, removeFromHistory, clearHistory }}>
      {children}
    </HistoryContext.Provider>
  );
}

export const useHistory = () => {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used within HistoryProvider');
  return ctx;
};
