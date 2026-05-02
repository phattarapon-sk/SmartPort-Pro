// ============================================================
// Finance Calculator — Deterministic monetary arithmetic
// Uses decimal.js to avoid IEEE 754 floating-point errors
// ============================================================

import Decimal from 'decimal.js';
import type { FMPKeyMetrics } from '@/types/api.types';
import type { PortfolioSummary } from '@/types/finance.types';

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_EVEN });

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Transaction {
  id: string;
  ticker: string;
  type: 'BUY' | 'SELL' | 'DIVIDEND';
  quantity: number;
  price_per_unit: number;
  total_amount: number;
  executed_at: string;
}

export interface PortfolioPosition {
  ticker: string;
  totalShares: number;
  totalCost: number;
  wac: number;
  realizedPnl: number;
}

export interface PnLResult {
  ticker: string;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  realizedPnl: number;
  totalReturn: number;
  totalReturnPct: number;
  currentValue: number;
  totalShares: number;
  wac: number;
  totalCost: number;
}

export interface ReinvestmentSuggestion {
  sourceTicker: string;
  sourceGainPct: number;
  targetTicker: string;
  targetScore: number;
  suggestedAmount: number;
  reasonThai: string;
  reasonLines: string[];
}

// ─── Lot for FIFO tracking ─────────────────────────────────────────────────────
interface BuyLot {
  quantity: Decimal;
  price: Decimal;
  date: string;
}

// ─── calculateWAC ─────────────────────────────────────────────────────────────

/**
 * Calculate WAC (Weighted Average Cost) and realized P&L per ticker.
 *
 * Rules:
 * - BUY increases position and updates running WAC.
 * - SELL reduces share count (WAC stays fixed); realized P&L accrues via FIFO.
 * - DIVIDEND is ignored for cost basis.
 * - Edge cases: zero transactions → returns empty array.
 *
 * @param transactions - Flat list of all user transactions (any ticker mix)
 * @returns One PortfolioPosition per ticker that still has shares > 0
 */
export function calculateWAC(transactions: Transaction[]): PortfolioPosition[] {
  if (transactions.length === 0) return [];

  // Group by ticker
  const byTicker = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    if (!byTicker.has(tx.ticker)) byTicker.set(tx.ticker, []);
    byTicker.get(tx.ticker)!.push(tx);
  }

  const positions: PortfolioPosition[] = [];

  for (const [ticker, txs] of byTicker) {
    const sorted = [...txs].sort(
      (a, b) => new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime(),
    );

    let totalShares = new Decimal(0);
    let totalCost = new Decimal(0);
    let wac = new Decimal(0);
    let realizedPnl = new Decimal(0);
    const buyLots: BuyLot[] = [];

    for (const tx of sorted) {
      if (tx.type === 'BUY') {
        const qty = new Decimal(tx.quantity);
        const price = new Decimal(tx.price_per_unit);
        totalCost = totalCost.plus(qty.times(price));
        totalShares = totalShares.plus(qty);
        wac = totalShares.gt(0) ? totalCost.div(totalShares) : new Decimal(0);
        buyLots.push({ quantity: qty, price, date: tx.executed_at });
      } else if (tx.type === 'SELL') {
        let remaining = new Decimal(tx.quantity);
        const sellPrice = new Decimal(tx.price_per_unit);

        // FIFO: consume earliest lots first
        while (remaining.gt(0) && buyLots.length > 0) {
          const lot = buyLots[0];
          const matched = Decimal.min(remaining, lot.quantity);
          realizedPnl = realizedPnl.plus(matched.times(sellPrice.minus(lot.price)));
          lot.quantity = lot.quantity.minus(matched);
          if (lot.quantity.lte(0)) buyLots.shift();
          remaining = remaining.minus(matched);
        }

        totalShares = totalShares.minus(new Decimal(tx.quantity));
        // Reduce cost proportionally
        if (totalShares.gt(0) && totalCost.gt(0)) {
          totalCost = wac.times(totalShares);
        } else {
          totalCost = new Decimal(0);
        }
      }
      // DIVIDEND: no cost basis impact
    }

    if (totalShares.gt(0)) {
      positions.push({
        ticker,
        totalShares: totalShares.toNumber(),
        totalCost: totalCost.toNumber(),
        wac: wac.toNumber(),
        realizedPnl: realizedPnl.toNumber(),
      });
    }
  }

  return positions;
}

// ─── calculatePnL ─────────────────────────────────────────────────────────────

/**
 * Calculate unrealized and total P&L for a position.
 *
 * @param position - Output from calculateWAC
 * @param currentPrice - Current market price per share
 */
export function calculatePnL(position: PortfolioPosition, currentPrice: number): PnLResult {
  const shares = new Decimal(position.totalShares);
  const price = new Decimal(currentPrice);
  const wac = new Decimal(position.wac);
  const cost = new Decimal(position.totalCost);
  const realized = new Decimal(position.realizedPnl);

  const currentValue = shares.times(price);
  const unrealizedPnl = currentValue.minus(cost);
  const unrealizedPnlPct = cost.gt(0) ? unrealizedPnl.div(cost).times(100) : new Decimal(0);
  const totalReturn = unrealizedPnl.plus(realized);
  const totalCostBase = cost.plus(realized.lt(0) ? realized.abs() : new Decimal(0));
  const totalReturnPct = cost.gt(0) ? totalReturn.div(cost).times(100) : new Decimal(0);

  return {
    ticker: position.ticker,
    unrealizedPnl: unrealizedPnl.toNumber(),
    unrealizedPnlPct: unrealizedPnlPct.toNumber(),
    realizedPnl: realized.toNumber(),
    totalReturn: totalReturn.toNumber(),
    totalReturnPct: totalReturnPct.toNumber(),
    currentValue: currentValue.toNumber(),
    totalShares: position.totalShares,
    wac: position.wac,
    totalCost: position.totalCost,
  };
}

// ─── calculateReinvestmentOpportunities ───────────────────────────────────────

/**
 * Identify tickers with gain > 30% and suggest moving 50% of unrealized gain
 * into top-scored watchlist items.
 *
 * Score algorithm (0-100):
 *   - Sentiment score from Typhoon: 40% weight
 *   - Technical momentum (price vs SMA50 & SMA200): 30% weight
 *   - Fundamental P/E below 20: 30% weight
 */
export function calculateReinvestmentOpportunities(
  positions: PnLResult[],
  watchlist: Array<{
    ticker: string;
    sentimentScore: number;
    keyMetrics: FMPKeyMetrics;
    currentPrice: number;
    sma50: number;
  }>,
): ReinvestmentSuggestion[] {
  const suggestions: ReinvestmentSuggestion[] = [];
  const highGain = positions.filter((p) => p.unrealizedPnlPct > 30);

  for (const pos of highGain) {
    const suggestedAmount = new Decimal(pos.unrealizedPnl).times(0.5).toNumber();

    // Score each watchlist item
    const scored = watchlist
      .filter((w) => w.ticker !== pos.ticker)
      .map((w) => {
        const sentimentScore = (w.sentimentScore / 100) * 40;

        const aboveSma50 = w.currentPrice > w.sma50 ? 15 : 0;
        const momentumScore = aboveSma50;

        const peScore =
          w.keyMetrics.peRatio > 0 && w.keyMetrics.peRatio < 15
            ? 30
            : w.keyMetrics.peRatio < 25
            ? 20
            : w.keyMetrics.peRatio < 35
            ? 10
            : 0;

        const totalScore = sentimentScore + momentumScore + peScore;

        return {
          ticker: w.ticker,
          score: Math.min(100, Math.round(totalScore)),
          pe: w.keyMetrics.peRatio,
        };
      })
      .sort((a, b) => b.score - a.score);

    const top = scored[0];
    if (!top) continue;

    suggestions.push({
      sourceTicker: pos.ticker,
      sourceGainPct: pos.unrealizedPnlPct,
      targetTicker: top.ticker,
      targetScore: top.score,
      suggestedAmount,
      reasonThai: `${pos.ticker} กำไรแล้ว ${pos.unrealizedPnlPct.toFixed(1)}% — แนะนำขยับกำไร 50% (≈$${suggestedAmount.toFixed(0)}) ไป ${top.ticker} ซึ่งมี P/E ${top.pe.toFixed(1)} และได้คะแนนรวม ${top.score}/100`,
      reasonLines: [
        `${pos.ticker} กำไรแล้ว ${pos.unrealizedPnlPct.toFixed(1)}%`,
        `แนะนำขยับกำไร 50% (≈$${suggestedAmount.toFixed(0)})`,
        `ไป ${top.ticker} ซึ่งมี P/E ${top.pe.toFixed(1)}`,
        `ได้คะแนนรวม ${top.score}/100`,
      ],
    });
  }

  return suggestions;
}

// ─── aggregatePortfolio ───────────────────────────────────────────────────────

/**
 * Aggregate all positions into a portfolio-level summary.
 *
 * @param positions - Array of PortfolioPosition (from calculateWAC)
 * @param currentPrices - Map of ticker → current price
 * @param previousClosePrices - Map of ticker → previous close (for day P&L)
 */
export function aggregatePortfolio(
  positions: PortfolioPosition[],
  currentPrices: Record<string, number>,
  previousClosePrices: Record<string, number>,
): PortfolioSummary {
  let totalValue = new Decimal(0);
  let totalCost = new Decimal(0);
  let totalUnrealized = new Decimal(0);
  let totalRealized = new Decimal(0);
  let dayPnl = new Decimal(0);

  const allocation: PortfolioSummary['allocation'] = [];

  for (const pos of positions) {
    const price = new Decimal(currentPrices[pos.ticker] ?? 0);
    const prevClose = new Decimal(previousClosePrices[pos.ticker] ?? price.toNumber());
    const shares = new Decimal(pos.totalShares);
    const cost = new Decimal(pos.totalCost);

    const value = shares.times(price);
    const unrealized = value.minus(cost);
    const dayChange = shares.times(price.minus(prevClose));

    totalValue = totalValue.plus(value);
    totalCost = totalCost.plus(cost);
    totalUnrealized = totalUnrealized.plus(unrealized);
    totalRealized = totalRealized.plus(pos.realizedPnl);
    dayPnl = dayPnl.plus(dayChange);

    allocation.push({
      ticker: pos.ticker,
      value: value.toNumber(),
      pct: 0, // calculated below
    });
  }

  // Compute allocation percentages
  const totalValueNum = totalValue.toNumber();
  for (const item of allocation) {
    item.pct = totalValueNum > 0 ? (item.value / totalValueNum) * 100 : 0;
  }

  const totalCostNum = totalCost.toNumber();
  const totalUnrealizedNum = totalUnrealized.toNumber();

  return {
    totalValueUsd: totalValueNum,
    totalCostUsd: totalCostNum,
    totalUnrealizedPnl: totalUnrealizedNum,
    totalUnrealizedPnlPct: totalCostNum > 0 ? (totalUnrealizedNum / totalCostNum) * 100 : 0,
    totalRealizedPnl: totalRealized.toNumber(),
    dayPnl: dayPnl.toNumber(),
    dayPnlPct: totalValueNum > 0 ? (dayPnl.toNumber() / (totalValueNum - dayPnl.toNumber())) * 100 : 0,
    allocation,
  };
}

/**
 * Calculate realized P&L, Cost, and Equity per month from transactions.
 */
export function calculateMonthlyPnL(
  transactions: Transaction[], 
  currentValue?: number
): Array<{ month: string; profit: number; cost: number; equity: number }> {
  const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const results = new Map<string, { profit: Decimal; cost: Decimal }>();

  if (transactions.length === 0) return [];

  const sortedTxs = [...transactions].sort((a, b) => new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime());
  const firstTxDate = new Date(sortedTxs[0].executed_at);
  const now = new Date();

  let current = new Date(firstTxDate.getFullYear(), firstTxDate.getMonth(), 1);
  while (current <= now) {
    const key = `${current.getFullYear()}-${current.getMonth()}`;
    results.set(key, { profit: new Decimal(0), cost: new Decimal(0) });
    current = new Date(current.getFullYear(), current.getMonth() + 1, 1);
  }

  const byTicker = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    if (!byTicker.has(tx.ticker)) byTicker.set(tx.ticker, []);
    byTicker.get(tx.ticker)!.push(tx);
  }

  let runningTotalCost = new Decimal(0);

  for (const [, txs] of byTicker) {
    const sorted = [...txs].sort((a, b) => new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime());
    const buyLots: Array<{ qty: Decimal; price: Decimal }> = [];

    for (const tx of sorted) {
      const txDate = new Date(tx.executed_at);
      const monthKey = `${txDate.getFullYear()}-${txDate.getMonth()}`;
      
      if (tx.type === 'BUY') {
        const amount = new Decimal(tx.quantity).times(tx.price_per_unit);
        buyLots.push({ qty: new Decimal(tx.quantity), price: new Decimal(tx.price_per_unit) });
        
        // Add to the monthly cost (and all subsequent months)
        for (const [key, val] of results.entries()) {
          const [y, m] = key.split('-').map(Number);
          const d = new Date(y, m, 1);
          if (d >= new Date(txDate.getFullYear(), txDate.getMonth(), 1)) {
            val.cost = val.cost.plus(amount);
          }
        }
      } else if (tx.type === 'SELL') {
        let remaining = new Decimal(tx.quantity);
        const sellPrice = new Decimal(tx.price_per_unit);
        const sellAmount = remaining.times(sellPrice);

        while (remaining.gt(0) && buyLots.length > 0) {
          const lot = buyLots[0];
          const matched = Decimal.min(remaining, lot.qty);
          const pnl = matched.times(sellPrice.minus(lot.price));
          const costReleased = matched.times(lot.price);
          
          // Add profit to the month and subtract cost from subsequent months
          for (const [key, val] of results.entries()) {
            const [y, m] = key.split('-').map(Number);
            const d = new Date(y, m, 1);
            const txMonth = new Date(txDate.getFullYear(), txDate.getMonth(), 1);
            
            if (d >= txMonth) {
              val.profit = val.profit.plus(pnl);
              val.cost = val.cost.minus(costReleased);
            }
          }
          
          lot.qty = lot.qty.minus(matched);
          if (lot.qty.lte(0)) buyLots.shift();
          remaining = remaining.minus(matched);
        }
      }
    }
  }

  // Calculate Unrealized gain ratio to distribute current gain across history
  // If we don't have historical prices, we scale the current unrealized gain by cost
  const finalCost = Array.from(results.values()).pop()?.cost.toNumber() || 0;
  const unrealizedGain = currentValue ? (currentValue - finalCost) : 0;

  return Array.from(results.entries())
    .map(([key, val]) => {
      const [, monthIdx] = key.split('-').map(Number);
      const cost = val.cost.toNumber();
      // Estimate equity as Cost + Cumulative Realized Profit + Proportional Unrealized Gain
      const costRatio = finalCost > 0 ? cost / finalCost : 1;
      const equity = cost + val.profit.toNumber() + (unrealizedGain * costRatio);

      return {
        month: months[monthIdx],
        profit: val.profit.toNumber(),
        cost: cost,
        equity: equity
      };
    });
}



