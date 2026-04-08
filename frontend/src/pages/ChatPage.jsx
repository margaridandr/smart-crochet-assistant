import React from 'react';
import { useLocation } from 'react-router-dom';
import ChatInterface from '../components/ChatInterface';

export default function ChatPage() {
  const location = useLocation();
  const initialPrompt = location.state?.palettePrompt || null;
  return <ChatInterface initialPrompt={initialPrompt} />;
}
