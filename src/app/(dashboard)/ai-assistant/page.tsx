'use client';

import { AIChatPanel } from '@/components/dashboard/AIChatPanel';
import { useUIStore } from '@/stores/uiStore';
import { useStockData } from '@/hooks/useStockData';

export default function AIAssistantPage() {
  const { chatTicker, chatKey } = useUIStore();
  
  // For the main AI Assistant page, if no ticker is set, we default to MARKET analysis
  const { data: stockData, isLoading: isLoadingData } = useStockData(chatTicker || 'MARKET');

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col">
      <div className="flex-1 min-h-0">
        <AIChatPanel
          key={`${chatTicker}-${chatKey}`}
          ticker={chatTicker || 'Market'}
          stockData={stockData || { currentPrice: 0, keyMetrics: {}, news: [], technicals: {} }}
          isFullScreen={true}
          isLoadingData={isLoadingData}
        />
      </div>
    </div>
  );
}
