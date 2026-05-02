'use client';

import { MarketMoodGauge } from './MarketMoodGauge';
import { LoadingSkeleton } from '@/components/shared/LoadingSkeleton';
import { Sparkles, TrendingUp, TrendingDown, Minus, CheckCircle2, HelpCircle, AlertTriangle } from 'lucide-react';
import type { TyphoonAnalysisResponse } from '@/types/api.types';

interface AIAnalysisPanelProps {
  analysis?: TyphoonAnalysisResponse;
  isLoading?: boolean;
  hasPosition?: boolean;
  onChatClick?: () => void;
}

const CONFIDENCE_CONFIG: Record<string, { label: string; icon: any; className: string }> = {
  HIGH:   { label: 'ความมั่นใจสูง',     icon: CheckCircle2,    className: 'bg-[var(--accent-green)]/10 text-[var(--accent-green)] border border-[var(--accent-green)]/30' },
  MEDIUM: { label: 'ความมั่นใจปานกลาง', icon: HelpCircle,       className: 'bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] border border-[var(--accent-gold)]/30' },
  LOW:    { label: 'ความมั่นใจต่ำ',     icon: AlertTriangle,    className: 'bg-[var(--accent-red)]/10 text-[var(--accent-red)] border border-[var(--accent-red)]/30' },
};

const SIGNAL_CONFIG: Record<string, { label: string; icon: any; className: string }> = {
  BULLISH: { label: 'สัญญาณซื้อ', icon: TrendingUp,   className: 'bg-[var(--accent-green)] text-white' },
  NEUTRAL: { label: 'เป็นกลาง',   icon: Minus,         className: 'bg-[var(--bg-tertiary)] text-[var(--text-muted)] border border-[var(--border)]' },
  BEARISH: { label: 'สัญญาณขาย', icon: TrendingDown,  className: 'bg-[var(--accent-red)] text-white' },
};

export function AIAnalysisPanel({ analysis, isLoading, hasPosition, onChatClick }: AIAnalysisPanelProps) {
  if (isLoading) {
    return (
      <div className="ai-panel card p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[var(--border)]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0">
            <span className="text-lg">🤖</span>
          </div>
          <span className="font-bold text-[var(--text-primary)]">วิเคราะห์โดย Typhoon AI</span>
        </div>
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  if (!analysis) return null;

  const conf = CONFIDENCE_CONFIG[analysis.confidence] ?? CONFIDENCE_CONFIG.MEDIUM;
  const sig  = SIGNAL_CONFIG[analysis.technicalSignal] ?? SIGNAL_CONFIG.NEUTRAL;
  const ConfIcon = conf.icon;
  const SigIcon  = sig.icon;

  return (
    <div className="ai-panel card !p-6 md:!p-8">
      {/* ── Header ── */}
      <div className="flex flex-col gap-5 mb-8 pb-6 border-b border-[var(--border)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-purple-500/20">
              <span className="text-xl">🤖</span>
            </div>
            <div>
              <h3 className="font-bold text-[var(--text-primary)] text-lg leading-tight">วิเคราะห์โดย Typhoon AI</h3>
              <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.1em] mt-1">Advanced Neural Analysis</p>
            </div>
          </div>
          
          {onChatClick && (
            <button
              onClick={onChatClick}
              className="ai-chat-btn-premium self-start sm:self-center"
            >
              <Sparkles size={16} />
              <span>ปรึกษา AI Insight</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${conf.className}`}>
            <ConfIcon size={14} />
            <span>{conf.label}</span>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${sig.className}`}>
            <SigIcon size={14} />
            <span>{sig.label}</span>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        {/* Gauge Container */}
        <div className="flex flex-col items-center justify-center p-8 bg-[var(--bg-tertiary)] rounded-3xl border border-[var(--border)] md:min-w-[240px] w-full max-w-[320px] mx-auto md:max-w-none md:w-auto shadow-inner">
          <MarketMoodGauge score={analysis.sentimentScore} size={160} />
          <p className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em] mt-4">Market Sentiment</p>
        </div>

        {/* Summary Content */}
        <div className="flex-1 flex flex-col gap-6 px-1">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-4 bg-[var(--accent-blue)] rounded-full" />
              <span className="text-[11px] font-bold text-[var(--accent-blue)] uppercase tracking-wider">สถานะปัจจุบัน</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-primary)] opacity-90">{analysis.executiveSummary.currentState}</p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-4 bg-[var(--accent-red)] rounded-full" />
              <span className="text-[11px] font-bold text-[var(--accent-red)] uppercase tracking-wider">ความเสี่ยงหลัก</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-primary)] opacity-90">{analysis.executiveSummary.majorRisks}</p>
          </div>

          <div className="flex flex-col gap-3 p-5 bg-gradient-to-br from-[var(--accent-blue)]/10 to-indigo-500/5 border border-[var(--accent-blue)]/20 rounded-2xl">
            <div className="flex items-center gap-2">
              <span className="text-lg">💡</span>
              <span className="text-[11px] font-bold text-[var(--accent-blue)] uppercase tracking-wider">คำแนะนำ Typhoon Verdict</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-primary)] font-bold">{analysis.executiveSummary.actionableVerdict}</p>
          </div>
        </div>
      </div>

      {/* Key Factors Section */}
      {analysis.keyFactors.length > 0 && (
        <div className="mt-8 pt-8 border-t border-[var(--border)]">
          <h4 className="text-xs font-bold text-[var(--text-primary)] mb-5 uppercase tracking-widest flex items-center gap-2">
            <span className="w-1 h-3.5 bg-[var(--accent-gold)] rounded-full" />
            ปัจจัยประกอบการตัดสินใจ
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
            {analysis.keyFactors.map((factor, i) => (
              <div key={i} className="flex gap-3 items-start group">
                <span className="text-[var(--accent-gold)] mt-1 font-bold group-hover:translate-x-0.5 transition-transform">▶</span>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed opacity-85 group-hover:opacity-100 transition-opacity">{factor}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasPosition && analysis.personalizedAdvice && (
        <div className="mt-8 p-6 rounded-3xl bg-[var(--accent-gold)]/5 border border-[var(--accent-gold)]/20">
          <h4 className="text-[11px] font-bold text-[var(--accent-gold)] mb-3 uppercase tracking-widest flex items-center gap-2">
            <Star className="w-3.5 h-3.5 fill-[var(--accent-gold)]" />
            คำแนะนำสำหรับพอร์ตของคุณ
          </h4>
          <p className="text-sm leading-relaxed text-[var(--text-primary)] italic opacity-90">{analysis.personalizedAdvice}</p>
        </div>
      )}
    </div>
  );
}

import { Star } from 'lucide-react';
