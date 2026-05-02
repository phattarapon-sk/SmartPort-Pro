import { z } from 'zod';

export const transactionTypeSchema = z.enum(['BUY', 'SELL', 'DEPOSIT', 'WITHDRAW', 'DIVIDEND']);

// Base schema without refinement
const baseTransactionSchema = z.object({
  ticker: z.string().regex(/^[A-Z0-9.-]{1,10}$/).optional().nullable(),
  type: transactionTypeSchema,
  quantity: z.number().positive().optional().nullable(),
  price_per_unit: z.number().positive().optional().nullable(),
  total_amount: z.number().positive(),
  currency: z.string().length(3).default('USD'),
  exchange_rate_to_usd: z.number().positive().default(1.0),
  fee: z.number().min(0).default(0),
  notes: z.string().max(500).optional().nullable(),
  executed_at: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid datetime' }),
});

// Create schema with refinement for new transactions
export const createTransactionSchema = baseTransactionSchema.refine((data) => {
  // BUY/SELL require ticker, quantity, price_per_unit
  if (['BUY', 'SELL', 'DIVIDEND'].includes(data.type)) {
    return !!(data.ticker && data.quantity && data.price_per_unit);
  }
  return true;
}, { message: 'BUY/SELL/DIVIDEND transactions require ticker, quantity, and price_per_unit' });

// Update schema without refinement (for partial updates)
export const updateTransactionSchema = baseTransactionSchema.partial();

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;

export const transactionFilterSchema = z.object({
  ticker: z.string().regex(/^[A-Z0-9.-]{1,10}$/).optional(),
  type: transactionTypeSchema.optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(2000).default(50),
});

export type TransactionFilterInput = z.infer<typeof transactionFilterSchema>;
