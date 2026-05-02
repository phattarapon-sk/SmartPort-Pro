'use client';

import { useQuery } from '@tanstack/react-query';
import type { StockData } from '@/types/api.types';

type StockRange = '1D' | '1W' | '1M' | '3M' | '1Y' | '5Y';

export function useStockData(ticker: string, range: StockRange = '1M', userId?: string) {
  return useQuery<StockData, Error>({
    queryKey: ['stock', ticker, range],
    queryFn: async () => {
      const params = new URLSearchParams({ range });
      if (userId) params.set('userId', userId);
      const res = await fetch(`/api/stock/${ticker}?${params.toString()}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }
      return res.json() as Promise<StockData>;
    },
    staleTime: 5 * 60 * 1000,    // 5 min
    gcTime: 15 * 60 * 1000,      // 15 min garbage collection
    enabled: Boolean(ticker) && /^[A-Z]{1,5}$/.test(ticker),
    retry: 2,
  });
}
