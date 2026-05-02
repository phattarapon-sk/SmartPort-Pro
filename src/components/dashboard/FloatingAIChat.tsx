'use client';

import { MessageSquare, X, Sparkles } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';
import { AIChatPanel } from './AIChatPanel';
import { useStockData } from '@/hooks/useStockData';

import { usePathname } from 'next/navigation';

export function FloatingAIChat() {
  const pathname = usePathname();
  const isAiAssistantPage = pathname === '/ai-assistant';

  const { 
    aiChatOpen, toggleAiChat, 
    aiChatFullScreen, setAiChatFullScreen,
    chatTicker, chatKey
  } = useUIStore();

  // If a specific ticker is set, use its data. Otherwise, use a default/general context.
  // We call this BEFORE the conditional return to satisfy Rules of Hooks.
  const { data: stockData, isLoading: isLoadingData } = useStockData(
    chatTicker || 'MARKET',
    '1M'
  );

  // If we are on the AI Assistant page, we don't need the floating chat
  if (isAiAssistantPage) return null;

  if (!aiChatOpen) {
    return (
      <button
        onClick={() => toggleAiChat(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-[var(--accent-blue)] to-blue-600 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all z-50 group"
        title="AI Market Assistant"
      >
        <MessageSquare size={24} className="group-hover:rotate-12 transition-transform" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
      </button>
    );
  }

  return (
    <div className={`fixed z-[500] transition-all duration-300 ${
      aiChatFullScreen 
        ? 'inset-0' 
        : 'bottom-0 right-0 left-0 top-0 md:bottom-6 md:right-6 md:left-auto md:top-auto md:w-[450px] md:max-w-[calc(100vw-48px)] md:h-[650px] md:max-h-[calc(100vh-120px)]'
    } flex flex-col bg-[var(--bg-secondary)] md:rounded-2xl overflow-hidden pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0`}>
      <AIChatPanel
        key={`${chatTicker}-${chatKey}`}
        ticker={chatTicker || 'Market'}
        stockData={stockData || { currentPrice: 0, keyMetrics: {}, news: [], technicals: {} }}
        isFullScreen={aiChatFullScreen}
        onToggleFullScreen={() => setAiChatFullScreen(!aiChatFullScreen)}
        onClose={() => toggleAiChat(false)}
        isLoadingData={isLoadingData}
      />
    </div>
  );
}


