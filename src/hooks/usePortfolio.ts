'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { calculateWAC, calculatePnL, aggregatePortfolio, calculateMonthlyPnL } from '@/lib/finance/calculator';
import type { Database } from '@/types/database.types';

type DBTransaction = Database['public']['Tables']['transactions']['Row'];

function dbToCalc(tx: DBTransaction) {
  if (!tx.ticker || !tx.quantity || !tx.price_per_unit) return null;
  if (tx.type !== 'BUY' && tx.type !== 'SELL' && tx.type !== 'DIVIDEND') return null;
  return {
    id: tx.id,
    ticker: tx.ticker,
    type: tx.type as 'BUY' | 'SELL' | 'DIVIDEND',
    quantity: Number(tx.quantity),
    price_per_unit: Number(tx.price_per_unit),
    total_amount: Number(tx.total_amount),
    executed_at: tx.executed_at,
  };
}

export function usePortfolio() {
  const { data: transactions, isLoading, error } = useQuery<DBTransaction[]>({
    queryKey: ['transactions'],
    queryFn: async () => {
      const res = await fetch('/api/transactions');
      if (!res.ok) throw new Error('Failed to fetch transactions');
      const json = await res.json();
      return Array.isArray(json) ? json : (json.data ?? []);
    },
    staleTime: 60 * 1000,
  });

  const calcTxs = useMemo(
    () => (transactions ?? []).map(dbToCalc).filter(Boolean) as ReturnType<typeof dbToCalc>[],
    [transactions],
  );

  const positions = useMemo(
    () => calculateWAC(calcTxs as Parameters<typeof calculateWAC>[0]),
    [calcTxs],
  );

  const tickers = useMemo(() => positions.map((p) => p.ticker), [positions]);

  const { data: priceData } = useQuery<{ current: Record<string, number>, prev: Record<string, number> }>({
    queryKey: ['prices', tickers],
    queryFn: async () => {
      if (tickers.length === 0) return { current: {}, prev: {} };
      const current: Record<string, number> = {};
      const prev: Record<string, number> = {};
      await Promise.all(
        tickers.map(async (t) => {
          const res = await fetch(`/api/stock/${t}?range=1D`);
          if (res.ok) {
            const d = await res.json();
            current[t] = d.currentPrice ?? 0;
            prev[t] = d.previousClose ?? d.currentPrice ?? 0;
          }
        }),
      );
      return { current, prev };
    },
    enabled: tickers.length > 0,
    staleTime: 30 * 1000,
  });

  const pnlResults = useMemo(() => {
    if (!priceData) return [];
    return positions.map((pos) => calculatePnL(pos, priceData.current[pos.ticker] ?? pos.wac));
  }, [positions, priceData]);

  const summary = useMemo(() => {
    if (!priceData) return null;
    return aggregatePortfolio(positions, priceData.current, priceData.prev);
  }, [positions, priceData]);

  const monthlyPnL = useMemo(() => {
    return calculateMonthlyPnL(
      calcTxs as Parameters<typeof calculateMonthlyPnL>[0],
      summary?.totalValueUsd
    );
  }, [calcTxs, summary]);

  return { positions, pnlResults, summary, monthlyPnL, isLoading, error };
}
