import { create } from 'zustand';
import type { PortfolioPosition, PnLResult } from '@/lib/finance/calculator';
import type { PortfolioSummary } from '@/types/finance.types';

interface PortfolioState {
  positions: PortfolioPosition[];
  pnlResults: PnLResult[];
  summary: PortfolioSummary | null;
  selectedTicker: string | null;
  setPositions: (positions: PortfolioPosition[]) => void;
  setPnlResults: (results: PnLResult[]) => void;
  setSummary: (summary: PortfolioSummary) => void;
  setSelectedTicker: (ticker: string | null) => void;
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  positions: [],
  pnlResults: [],
  summary: null,
  selectedTicker: null,
  setPositions: (positions) => set({ positions }),
  setPnlResults: (pnlResults) => set({ pnlResults }),
  setSummary: (summary) => set({ summary }),
  setSelectedTicker: (selectedTicker) => set({ selectedTicker }),
}));
