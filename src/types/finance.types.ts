// ============================================================
// Finance-domain TypeScript types
// ============================================================

export interface PortfolioSummary {
  totalValueUsd: number;
  totalCostUsd: number;
  totalUnrealizedPnl: number;
  totalUnrealizedPnlPct: number;
  totalRealizedPnl: number;
  dayPnl: number;
  dayPnlPct: number;
  allocation: Array<{
    ticker: string;
    value: number;
    pct: number;
  }>;
}

export type TransactionType = 'BUY' | 'SELL' | 'DEPOSIT' | 'WITHDRAW' | 'DIVIDEND';

export type RiskProfile = 'conservative' | 'moderate' | 'aggressive';

export type TrafficLightColor = 'green' | 'yellow' | 'red';

export interface TrafficLightRule {
  green: [number, number];
  yellow: [number, number];
  red: [number, number];
}

export type TrafficLightRules = Record<string, TrafficLightRule>;
