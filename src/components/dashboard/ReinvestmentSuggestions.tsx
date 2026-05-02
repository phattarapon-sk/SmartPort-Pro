'use client';

import { useRouter } from 'next/navigation';
import type { ReinvestmentSuggestion } from '@/lib/finance/calculator';
import { Sparkles, TrendingUp, ArrowRight, Target, DollarSign, ChevronRight } from 'lucide-react';

interface ReinvestmentSuggestionsProps {
  suggestions: ReinvestmentSuggestion[];
}

export function ReinvestmentSuggestions({ suggestions }: ReinvestmentSuggestionsProps) {
  const router = useRouter();

  if (suggestions.length === 0) return null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-[var(--accent-gold)]/10 to-transparent border border-[var(--accent-gold)]/20">
        <div className="p-2 rounded-lg bg-[var(--accent-gold)]/20 shrink-0">
          <Sparkles size={18} className="text-[var(--accent-gold)]" />
        </div>
        <div>
          <h3 className="font-bold text-[var(--accent-gold)] flex items-center gap-2">
            แนะนำย้ายกำไร
            <span className="px-2 py-0.5 rounded-full bg-[var(--accent-gold)]/20 text-[10px] font-bold">
              AI
            </span>
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
            พอร์ตของคุณมีหุ้นที่กำไรเกิน 30% — นี่คือโอกาสในการย้ายกำไรไปลงทุนต่อ
          </p>
        </div>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {suggestions.map((s, i) => (
          <div 
            key={i} 
            className="group rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-tertiary)]/50 overflow-hidden hover:border-[var(--accent-gold)]/30 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            {/* Flow Section */}
            <div className="p-5 border-b border-[var(--border)]/50">
              <div className="flex items-center justify-between">
                {/* Source */}
                <div className="flex flex-col items-center gap-2">
                  <div className="px-4 py-2 rounded-xl bg-[var(--accent-green)]/10 border-2 border-[var(--accent-green)]/20">
                    <span className="font-bold text-lg text-[var(--accent-green)]">{s.sourceTicker}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[var(--accent-green)]">
                    <TrendingUp size={12} />
                    +{s.sourceGainPct.toFixed(1)}%
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex flex-col items-center gap-1 px-4">
                  <div className="p-2 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border)] group-hover:bg-[var(--accent-gold)]/10 group-hover:border-[var(--accent-gold)]/30 transition-colors">
                    <ArrowRight size={18} className="text-[var(--text-muted)] group-hover:text-[var(--accent-gold)] transition-colors" />
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-medium">ย้ายไป</span>
                </div>

                {/* Target */}
                <div className="flex flex-col items-center gap-2">
                  <div className="px-4 py-2 rounded-xl bg-[var(--accent-gold)]/10 border-2 border-[var(--accent-gold)]/20">
                    <span className="font-bold text-lg text-[var(--accent-gold)]">{s.targetTicker}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[var(--accent-gold)]">
                    <Target size={12} />
                    {s.targetScore}/100
                  </div>
                </div>
              </div>
            </div>

            {/* Reasons */}
            <div className="p-4 bg-[var(--bg-tertiary)]/30">
              <ul className="space-y-2">
                {s.reasonLines.map((line, li) => (
                  <li key={li} className="flex items-start gap-2 text-sm text-[var(--text-primary)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-gold)] mt-2 shrink-0" />
                    <span className="leading-relaxed">{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-[var(--border)]/50 flex items-center justify-between bg-[var(--bg-tertiary)]/20">
              <div className="flex items-center gap-2">
                <DollarSign size={14} className="text-[var(--accent-gold)]" />
                <span className="text-sm text-[var(--text-muted)]">แนะนำย้าย:</span>
                <span className="font-bold text-lg text-[var(--accent-gold)] font-display">
                  ${s.suggestedAmount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </span>
              </div>
              <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--bg-tertiary)] hover:bg-[var(--accent-gold)]/10 border border-[var(--border)] hover:border-[var(--accent-gold)]/30 text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-all duration-200 text-sm font-medium group/btn"
                onClick={() => router.push(`/stock/${s.targetTicker}`)}
              >
                ดูวิเคราะห์
                <ChevronRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
