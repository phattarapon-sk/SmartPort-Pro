'use client';

import { useState } from 'react';
import { TrendingUp, Info, Newspaper, Star, RotateCcw } from 'lucide-react';
import type { TyphoonAnalysisResponse } from '@/types/api.types';

interface WeeklyInsightCardProps {
  analysis?: TyphoonAnalysisResponse;
  isLoading?: boolean;
}

export function WeeklyInsightCard({ analysis, isLoading }: WeeklyInsightCardProps) {
  const [timeRange, setTimeRange] = useState<'1w' | '2w' | '1m' | '3m' | '6m'>('1w');

  if (isLoading) {
    return (
      <div className="card animate-pulse mb-8">
        <div className="h-8 w-48 bg-[var(--bg-tertiary)] rounded-lg mb-6"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 bg-[var(--bg-tertiary)] rounded-2xl"></div>
          <div className="h-64 bg-[var(--bg-tertiary)] rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  // Calculate Attractiveness Score (0-100)
  const signalBoost = analysis.technicalSignal === 'BULLISH' ? 30 : analysis.technicalSignal === 'NEUTRAL' ? 15 : 0;
  const confidenceMultiplier = analysis.confidence === 'HIGH' ? 1.1 : analysis.confidence === 'MEDIUM' ? 1.0 : 0.9;
  const rawScore = (analysis.sentimentScore + signalBoost) * confidenceMultiplier;
  const buyabilityScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  const getAttractivenessLabel = (score: number) => {
    if (score >= 80) return { text: 'น่าซื้อมาก (Strong Buy)', color: 'var(--accent-green)', bg: 'bg-[var(--accent-green)]/10' };
    if (score >= 60) return { text: 'น่าสนใจ (Buy)', color: 'var(--accent-blue)', bg: 'bg-[var(--accent-blue)]/10' };
    if (score >= 40) return { text: 'ถือ/รอดู (Hold)', color: 'var(--accent-yellow)', bg: 'bg-[var(--accent-yellow)]/10' };
    return { text: 'ยังไม่น่าสนใจ (Avoid)', color: 'var(--accent-red)', bg: 'bg-[var(--accent-red)]/10' };
  };

  const label = getAttractivenessLabel(buyabilityScore);
  
  // Safely get news for current range
  const newsByRange = analysis.newsSummariesByRange;
  const currentNews = newsByRange?.[timeRange] || (timeRange === '1w' ? analysis.newsSummary : []);

  const ranges = [
    { id: '1w', label: '1 สัปดาห์' },
    { id: '2w', label: '2 สัปดาห์' },
    { id: '1m', label: '1 เดือน' },
    { id: '3m', label: '3 เดือน' },
    { id: '6m', label: '6 เดือน' },
  ] as const;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-4">
      {/* ── Column 1 & 2: News Summary ── */}
      <div className="lg:col-span-2 card !p-6 flex flex-col">
        <div className="flex flex-col gap-3 mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2.5 bg-[var(--accent-blue)]/10 text-[var(--accent-blue)] rounded-xl shrink-0">
              <Newspaper size={20} />
            </div>
            <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">สรุปวิเคราะห์ตามช่วงเวลา</h3>
          </div>

          
          <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl border border-[var(--border)] overflow-x-auto">
            {ranges.map((r) => (
              <button
                key={r.id}
                onClick={() => setTimeRange(r.id)}
                className={`flex-1 min-w-max px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  timeRange === r.id
                    ? 'bg-[var(--accent-blue)] text-white shadow-lg'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          <div className="space-y-4">
            {currentNews && Array.isArray(currentNews) && currentNews.length > 0 ? (
              currentNews.slice(0, 5).map((news: any, i: number) => (
                <div key={i} className="news-summary-item border-l-2 border-[var(--border)] pl-4 py-2 hover:border-[var(--accent-blue)] transition-colors animate-in fade-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="flex items-start gap-3">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 shadow-sm ${
                      news.impact === 'POSITIVE' ? 'bg-[var(--accent-green)] shadow-[var(--accent-green)]/20' : 
                      news.impact === 'NEGATIVE' ? 'bg-[var(--accent-red)] shadow-[var(--accent-red)]/20' : 'bg-[var(--text-muted)]'
                    }`} />
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-[var(--text-primary)] leading-tight mb-1">{news.title}</h4>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{news.summary}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center animate-in fade-in duration-500">
                <div className="p-4 bg-[var(--bg-tertiary)] rounded-full mb-4 text-[var(--text-muted)] opacity-30">
                  <TrendingUp size={48} />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)] mb-2">ยังไม่มีข้อมูลสำหรับช่วง {ranges.find(r => r.id === timeRange)?.label}</h4>
                <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto mb-6">
                  ข้อมูลเก่าในระบบอาจยังไม่มีการแยกช่วงเวลา กรุณากดปุ่ม "วิเคราะห์ใหม่" ด้านบนเพื่อให้อัปเดตข้อมูลล่าสุดครับ
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Column 3: Buyability Score ── */}
      <div className="card p-6 flex flex-col items-center justify-center text-center">
        <div className="flex items-center gap-2 mb-6 self-start">
          <Star size={18} className="text-[var(--accent-gold)] fill-[var(--accent-gold)]" />
          <span className="text-sm font-bold uppercase tracking-widest text-[var(--text-muted)]">คะแนนความน่าซื้อ</span>
        </div>

        <div className="relative w-32 h-32 flex items-center justify-center mb-4">
          <svg className="w-full h-full -rotate-90 overflow-visible">
            <circle
              cx="64" cy="64" r="54"
              fill="none" stroke="var(--border)" strokeWidth="8"
            />
            <circle
              cx="64" cy="64" r="54"
              fill="none"
              stroke={label.color}
              strokeWidth="8"
              strokeDasharray={339}
              strokeDashoffset={339 - (339 * buyabilityScore) / 100}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-black text-[var(--text-primary)]">{buyabilityScore}</span>
            <span className="text-[10px] text-[var(--text-muted)] font-bold uppercase">Points</span>
          </div>
        </div>

        <div className={`px-4 py-2 rounded-full ${label.bg} mb-6`}>
          <span className="text-sm font-bold" style={{ color: label.color }}>{label.text}</span>
        </div>

        <div className="flex items-start gap-2 bg-[var(--bg-tertiary)] p-3 rounded-xl text-left border border-[var(--border)] w-full">
          <Info size={14} className="shrink-0 mt-0.5 text-[var(--accent-blue)]" />
          <p className="text-[10px] leading-relaxed text-[var(--text-muted)]">
            วิเคราะห์จาก Sentiment ข่าวล่าสุด, สัญญาณ Technical (EMA/RSI) และความเชื่อมั่นของ AI
          </p>
        </div>
      </div>
    </div>
  );
}
