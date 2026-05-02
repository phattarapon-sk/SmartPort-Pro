import { describe, it, expect } from 'vitest';
import { calculateWAC, calculateRealizedPnL, evaluateTrafficLight } from './calculator';
import type { Database } from '@/types/database.types';

type Transaction = Database['public']['Tables']['transactions']['Row'];

describe('Finance Calculator', () => {
  describe('calculateWAC', () => {
    it('should calculate correct Weighted Average Cost', () => {
      const transactions: Transaction[] = [
        { type: 'BUY', quantity: 100, price_per_unit: 10, total_amount: 1000 } as Transaction,
        { type: 'BUY', quantity: 50, price_per_unit: 12, total_amount: 600 } as Transaction,
        { type: 'SELL', quantity: 30, price_per_unit: 15, total_amount: 450 } as Transaction,
      ];
      
      const wac = calculateWAC(transactions);
      // ((100 * 10) + (50 * 12)) / 150 = 10.666...
      expect(wac.toNumber()).toBeCloseTo(10.666, 3);
    });

    it('should handle zero quantity', () => {
      const transactions: Transaction[] = [
        { type: 'BUY', quantity: 100, price_per_unit: 10, total_amount: 1000 } as Transaction,
        { type: 'SELL', quantity: 100, price_per_unit: 15, total_amount: 1500 } as Transaction,
      ];
      
      const wac = calculateWAC(transactions);
      expect(wac.toNumber()).toBe(0);
    });
  });

  describe('calculateRealizedPnL', () => {
    it('should correctly calculate FIFO Realized PnL', () => {
      const transactions: Transaction[] = [
        { type: 'BUY', quantity: 100, price_per_unit: 10, total_amount: 1000 } as Transaction,
        { type: 'SELL', quantity: 50, price_per_unit: 15, total_amount: 750 } as Transaction,
      ];
      
      const pnl = calculateRealizedPnL(transactions);
      // Sold 50 shares at $15. Cost basis for those 50 is $10.
      // Profit: (15 - 10) * 50 = $250
      expect(pnl.toNumber()).toBe(250);
    });
  });

  describe('evaluateTrafficLight', () => {
    it('should correctly identify GREEN score', () => {
      const metrics = { 'P/E Ratio': 10 };
      const rules = { 'P/E Ratio': { green: [0, 15], yellow: [15, 30], red: [30, Infinity] } };
      
      const score = evaluateTrafficLight(metrics, rules);
      expect(score).toBe(100);
    });

    it('should correctly calculate mixed scores', () => {
      const metrics = { 'P/E Ratio': 20, 'ROE': 0.05 };
      const rules = { 
        'P/E Ratio': { green: [0, 15], yellow: [15, 30], red: [30, Infinity] },
        'ROE': { green: [0.2, 100], yellow: [0.1, 0.2], red: [-Infinity, 0.1] }
      };
      
      const score = evaluateTrafficLight(metrics, rules);
      // P/E = Yellow (50), ROE = Red (0) -> Average = 25
      expect(score).toBe(25);
    });
  });
});
