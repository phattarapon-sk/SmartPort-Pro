'use client';

type Sentiment = 'BULLISH' | 'NEUTRAL' | 'BEARISH';

interface SentimentBadgeProps {
  sentiment: Sentiment | string;
  score?: number;
}

const SENTIMENT_MAP: Record<string, { label: string; cls: string; emoji: string }> = {
  BULLISH: { label: 'Bullish', cls: 'badge-bullish', emoji: '🟢' },
  NEUTRAL: { label: 'Neutral', cls: 'badge-neutral', emoji: '🟡' },
  BEARISH: { label: 'Bearish', cls: 'badge-bearish', emoji: '🔴' },
  Bullish: { label: 'Bullish', cls: 'badge-bullish', emoji: '🟢' },
  Neutral: { label: 'Neutral', cls: 'badge-neutral', emoji: '🟡' },
  Bearish: { label: 'Bearish', cls: 'badge-bearish', emoji: '🔴' },
  'Somewhat-Bullish': { label: 'Bullish', cls: 'badge-bullish', emoji: '🟢' },
  'Somewhat-Bearish': { label: 'Bearish', cls: 'badge-bearish', emoji: '🔴' },
};

export function SentimentBadge({ sentiment, score }: SentimentBadgeProps) {
  const cfg = SENTIMENT_MAP[sentiment] ?? SENTIMENT_MAP['NEUTRAL'];
  return (
    <span className={`sentiment-badge ${cfg.cls}`}>
      {cfg.emoji} {cfg.label}
      {score !== undefined && <span className="badge-score">{score.toFixed(2)}</span>}
    </span>
  );
}
