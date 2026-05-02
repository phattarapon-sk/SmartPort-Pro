import { z } from 'zod';

export const tickerSchema = z
  .string()
  .regex(/^[A-Z]{1,5}$/, 'Ticker must be 1-5 uppercase letters');

export const stockRangeSchema = z.enum(['1D', '1W', '1M', '3M', '1Y', '5Y']).default('1M');

export const stockQuerySchema = z.object({
  ticker: tickerSchema,
  range: stockRangeSchema.optional(),
  userId: z.string().uuid().optional(),
  forceRefresh: z.coerce.boolean().optional(),
});

export type StockQueryInput = z.infer<typeof stockQuerySchema>;
export type StockRange = z.infer<typeof stockRangeSchema>;
