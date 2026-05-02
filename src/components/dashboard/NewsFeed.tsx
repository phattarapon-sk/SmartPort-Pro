'use client';

import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { ExternalLink, MessageSquare, TrendingUp, TrendingDown, Minus, Sparkles } from 'lucide-react';
import type { AVNewsItem } from '@/types/api.types';
import { SentimentBadge } from '../shared/SentimentBadge';
import { useUIStore } from '@/stores/uiStore';

interface NewsFeedProps {
  news: AVNewsItem[];
  translatedNews?: Array<{
    title: string;
    summary: string;
    impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
    url: string;
  }>;
  ticker: string;
}

export function NewsFeed({ news, translatedNews, ticker }: NewsFeedProps) {
  const { toggleAiChat, setPendingMessage, setChatTicker } = useUIStore();

  const displayNews = translatedNews && translatedNews.length > 0 
    ? translatedNews.map(item => {
        const raw = news.find(n => n.url === item.url);
        return {
          ...item,
          isAI: true,
          time: raw?.time_published,
          source: raw?.source,
          image: raw?.banner_image
        };
      })
    : news.map(item => ({
        title: item.title,
        summary: item.summary,
        impact: item.overall_sentiment_label.includes('Bullish') ? 'POSITIVE' : 
                item.overall_sentiment_label.includes('Bearish') ? 'NEGATIVE' : 'NEUTRAL' as const,
        url: item.url,
        source: item.source,
        time: item.time_published,
        image: item.banner_image,
        isAI: false
      }));

  const handleSummarize = (e: React.MouseEvent, item: any) => {
    e.preventDefault();
    e.stopPropagation();
    
    const prompt = `🔍 **สรุปข่าว:** ${item.title}\n\nช่วยสรุปเนื้อหาและวิเคราะห์ผลกระทบของข่าวนี้จากลิงก์ให้หน่อยครับ:\n${item.url}`;
    
    setChatTicker(ticker);
    setPendingMessage(prompt);
    toggleAiChat(true);
  };
  return (
    <div className="card news-card-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h3 className="text-xl font-display font-bold text-[var(--text-primary)] flex items-center gap-2">
          📰 ข่าวล่าสุด <span className="text-[var(--accent-blue)]">{ticker}</span>
        </h3>
        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1"><TrendingUp size={13} className="text-[var(--accent-green)]" /> บวก</span>
          <span className="flex items-center gap-1"><Minus size={13} className="text-[var(--text-muted)]" /> เป็นกลาง</span>
          <span className="flex items-center gap-1"><TrendingDown size={13} className="text-[var(--accent-red)]" /> ลบ</span>
        </div>
      </div>

      <div className="space-y-1">
        {displayNews.map((item, i) => {
          const isPositive = item.impact === 'POSITIVE';
          const isNegative = item.impact === 'NEGATIVE';
          
          return (
            <a 
              key={i} 
              href={item.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="news-feed-item group block p-6 hover:bg-[var(--bg-tertiary)] transition-all border-b border-[var(--border)] last:border-0"
            >
              <div className="flex flex-col md:flex-row gap-6">
                <div className="hidden md:block w-32 h-20 bg-[var(--bg-tertiary)] rounded-lg overflow-hidden shrink-0 border border-[var(--border)] group-hover:border-[var(--accent-blue)] transition-colors relative">
                  {item.image ? (
                    <img src={item.image} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[var(--text-muted)] opacity-20 group-hover:opacity-50 transition-opacity">
                      <NewspaperIcon size={32} />
                    </div>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-blue)] bg-[var(--accent-blue)]/10 px-2 py-0.5 rounded">
                        {item.isAI ? 'AI วิเคราะห์' : (item.source || 'ข่าวสาร')}
                      </span>
                      {item.time && typeof item.time === 'string' && (
                        <span className="text-[10px] text-[var(--text-muted)] font-medium">
                          📅 {(() => {
                            const dStr = item.time as string;
                            let date: Date;
                            
                            const avMatch = dStr.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})$/);
                            if (avMatch) {
                              date = new Date(parseInt(avMatch[1]), parseInt(avMatch[2]) - 1, parseInt(avMatch[3]), parseInt(avMatch[4]), parseInt(avMatch[5]), parseInt(avMatch[6]));
                            } else {
                              date = new Date(dStr);
                            }

                            if (isNaN(date.getTime())) return 'ไม่ทราบวันที่';

                            return new Intl.DateTimeFormat('th-TH', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false
                            }).format(date) + ' น.';
                          })()}
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)] transition-colors mb-2 leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-sm text-[var(--text-muted)] line-clamp-2 leading-relaxed mb-4">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <SentimentBadge 
                        sentiment={item.impact === 'POSITIVE' ? 'Bullish' : item.impact === 'NEGATIVE' ? 'Bearish' : 'Neutral'} 
                        score={item.impact === 'POSITIVE' ? 0.8 : item.impact === 'NEGATIVE' ? 0.2 : 0.5} 
                      />
                      <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] font-bold">
                        <MessageSquare size={12} />
                        <span>วิเคราะห์แล้ว</span>
                      </div>
                    </div>
                    <button 
                      onClick={(e) => handleSummarize(e, item)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[var(--accent-blue)]/10 to-indigo-500/10 hover:from-[var(--accent-blue)] hover:to-indigo-600 hover:text-white text-[var(--accent-blue)] text-[10px] font-bold border border-[var(--accent-blue)]/20 transition-all shadow-sm shrink-0"
                      title="สรุปข่าวนี้ด้วย AI"
                    >
                      <Sparkles size={11} />
                      สรุปข่าวนี้
                    </button>
                  </div>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function NewspaperIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
      <path d="M18 14h-8" /><path d="M15 18h-5" /><path d="M10 6h8v4h-8V6Z" />
    </svg>
  );
}
