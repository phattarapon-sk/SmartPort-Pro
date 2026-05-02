// ============================================================
// TypeScript types for Supabase Database
// ============================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          base_currency: string;
          risk_profile: 'conservative' | 'moderate' | 'aggressive';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          base_currency?: string;
          risk_profile?: 'conservative' | 'moderate' | 'aggressive';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          avatar_url?: string | null;
          base_currency?: string;
          risk_profile?: 'conservative' | 'moderate' | 'aggressive';
          updated_at?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          ticker: string | null;
          type: 'BUY' | 'SELL' | 'DEPOSIT' | 'WITHDRAW' | 'DIVIDEND';
          quantity: number | null;
          price_per_unit: number | null;
          total_amount: number;
          currency: string;
          exchange_rate_to_usd: number;
          notes: string | null;
          executed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          ticker?: string | null;
          type: 'BUY' | 'SELL' | 'DEPOSIT' | 'WITHDRAW' | 'DIVIDEND';
          quantity?: number | null;
          price_per_unit?: number | null;
          total_amount: number;
          currency?: string;
          exchange_rate_to_usd?: number;
          notes?: string | null;
          executed_at: string;
          created_at?: string;
        };
        Update: {
          ticker?: string | null;
          type?: 'BUY' | 'SELL' | 'DEPOSIT' | 'WITHDRAW' | 'DIVIDEND';
          quantity?: number | null;
          price_per_unit?: number | null;
          total_amount?: number;
          currency?: string;
          exchange_rate_to_usd?: number;
          notes?: string | null;
          executed_at?: string;
        };
      };
      watchlists: {
        Row: {
          id: string;
          user_id: string;
          ticker: string;
          target_price: number | null;
          alert_enabled: boolean;
          added_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          ticker: string;
          target_price?: number | null;
          alert_enabled?: boolean;
          added_at?: string;
        };
        Update: {
          target_price?: number | null;
          alert_enabled?: boolean;
        };
      };
      portfolio_snapshots: {
        Row: {
          id: string;
          user_id: string;
          snapshot_date: string;
          total_value_usd: number | null;
          total_cost_usd: number | null;
          total_realized_pnl: number | null;
          snapshot_data: Json | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          snapshot_date: string;
          total_value_usd?: number | null;
          total_cost_usd?: number | null;
          total_realized_pnl?: number | null;
          snapshot_data?: Json | null;
        };
        Update: {
          total_value_usd?: number | null;
          total_cost_usd?: number | null;
          total_realized_pnl?: number | null;
          snapshot_data?: Json | null;
        };
      };
      api_cache: {
        Row: {
          cache_key: string;
          data: Json;
          ai_summary_th: string | null;
          sentiment_score: number | null;
          cached_at: string;
          expires_at: string;
        };
        Insert: {
          cache_key: string;
          data: Json;
          ai_summary_th?: string | null;
          sentiment_score?: number | null;
          cached_at?: string;
          expires_at: string;
        };
        Update: {
          data?: Json;
          ai_summary_th?: string | null;
          sentiment_score?: number | null;
          expires_at?: string;
        };
      };
      price_alerts: {
        Row: {
          id: string;
          user_id: string;
          ticker: string;
          condition: 'ABOVE' | 'BELOW';
          target_price: number;
          is_triggered: boolean;
          triggered_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          ticker: string;
          condition: 'ABOVE' | 'BELOW';
          target_price: number;
          is_triggered?: boolean;
          triggered_at?: string | null;
        };
        Update: {
          condition?: 'ABOVE' | 'BELOW';
          target_price?: number;
          is_triggered?: boolean;
          triggered_at?: string | null;
        };
      };
    };
    Functions: {
      calculate_wac: {
        Args: { p_user_id: string; p_ticker: string };
        Returns: Array<{ wac: number; total_shares: number; total_cost: number }>;
      };
      calculate_realized_pnl: {
        Args: { p_user_id: string; p_ticker: string };
        Returns: number;
      };
    };
  };
}
