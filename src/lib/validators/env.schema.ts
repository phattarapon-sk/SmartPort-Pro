import { z } from 'zod';

const envSchema = z.object({
  // Supabase — public (client + server)
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('NEXT_PUBLIC_SUPABASE_URL must be a valid URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'NEXT_PUBLIC_SUPABASE_ANON_KEY is required'),

  // Supabase — server only
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),

  // Financial APIs — server only (no NEXT_PUBLIC_ prefix)
  POLYGON_API_KEY: z.string().min(1, 'POLYGON_API_KEY is required'),
  FMP_API_KEY: z.string().min(1, 'FMP_API_KEY is required'),
  ALPHA_VANTAGE_API_KEY: z.string().min(1, 'ALPHA_VANTAGE_API_KEY is required'),

  // AI Engine — server only
  TYPHOON_API_KEY: z.string().min(1, 'TYPHOON_API_KEY is required'),

  // App config
  NEXT_PUBLIC_APP_URL: z.string().url('NEXT_PUBLIC_APP_URL must be a valid URL').default('http://localhost:3000'),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validate server-side environment variables.
 * Called once at module load — throws if any required vars are missing.
 */
function validateServerEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('❌ Invalid environment variables:', result.error.flatten().fieldErrors);
    throw new Error('Invalid environment variables. Check server logs for details.');
  }
  return result.data;
}

/**
 * Validated server-side env.
 * Import this instead of `process.env` in Route Handlers and server functions.
 */
export const env: Env = validateServerEnv();
