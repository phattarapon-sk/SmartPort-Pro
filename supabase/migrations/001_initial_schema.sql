-- ============================================================
-- Smart Portfolio Dashboard — Initial Schema Migration
-- ============================================================

-- 1. profiles (extends auth.users)
CREATE TABLE profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name    TEXT,
  avatar_url      TEXT,
  base_currency   TEXT NOT NULL DEFAULT 'USD',
  risk_profile    TEXT NOT NULL DEFAULT 'moderate'
                  CHECK (risk_profile IN ('conservative', 'moderate', 'aggressive')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. transactions (core ledger)
CREATE TABLE transactions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ticker                TEXT,
  type                  TEXT NOT NULL
                        CHECK (type IN ('BUY','SELL','DEPOSIT','WITHDRAW','DIVIDEND')),
  quantity              NUMERIC(15,6),
  price_per_unit        NUMERIC(15,6),
  total_amount          NUMERIC(15,2) NOT NULL,
  currency              TEXT NOT NULL DEFAULT 'USD',
  exchange_rate_to_usd  NUMERIC(10,6) NOT NULL DEFAULT 1.0,
  notes                 TEXT,
  executed_at           TIMESTAMPTZ NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. watchlists
CREATE TABLE watchlists (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ticker          TEXT NOT NULL,
  target_price    NUMERIC(15,6),
  alert_enabled   BOOLEAN NOT NULL DEFAULT FALSE,
  added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, ticker)
);

-- 4. portfolio_snapshots (daily historical tracking)
CREATE TABLE portfolio_snapshots (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  snapshot_date         DATE NOT NULL,
  total_value_usd       NUMERIC(15,2),
  total_cost_usd        NUMERIC(15,2),
  total_realized_pnl    NUMERIC(15,2),
  snapshot_data         JSONB,
  UNIQUE(user_id, snapshot_date)
);

-- 5. api_cache (shared market data cache)
CREATE TABLE api_cache (
  cache_key       TEXT PRIMARY KEY,
  data            JSONB NOT NULL,
  ai_summary_th   TEXT,
  sentiment_score INTEGER CHECK (sentiment_score BETWEEN 0 AND 100),
  cached_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at      TIMESTAMPTZ NOT NULL
);

-- 6. price_alerts
CREATE TABLE price_alerts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ticker          TEXT NOT NULL,
  condition       TEXT NOT NULL CHECK (condition IN ('ABOVE','BELOW')),
  target_price    NUMERIC(15,6) NOT NULL,
  is_triggered    BOOLEAN NOT NULL DEFAULT FALSE,
  triggered_at    TIMESTAMPTZ
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_transactions_user_ticker ON transactions(user_id, ticker, executed_at DESC);
CREATE INDEX idx_transactions_user_type ON transactions(user_id, type);
CREATE INDEX idx_portfolio_snapshots_user_date ON portfolio_snapshots(user_id, snapshot_date DESC);
CREATE INDEX idx_api_cache_expires ON api_cache(expires_at);
CREATE INDEX idx_watchlists_user ON watchlists(user_id);

-- ============================================================
-- Database Functions
-- ============================================================

-- WAC calculation (Weighted Average Cost)
CREATE OR REPLACE FUNCTION calculate_wac(p_user_id UUID, p_ticker TEXT)
RETURNS TABLE(wac NUMERIC, total_shares NUMERIC, total_cost NUMERIC)
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_total_shares NUMERIC := 0;
  v_total_cost   NUMERIC := 0;
  v_wac          NUMERIC := 0;
  rec            RECORD;
BEGIN
  FOR rec IN
    SELECT type, quantity, price_per_unit, total_amount, executed_at
    FROM transactions
    WHERE user_id = p_user_id
      AND ticker  = p_ticker
      AND type IN ('BUY', 'SELL')
    ORDER BY executed_at ASC
  LOOP
    IF rec.type = 'BUY' THEN
      v_total_cost   := v_total_cost + (rec.quantity * rec.price_per_unit);
      v_total_shares := v_total_shares + rec.quantity;
    ELSIF rec.type = 'SELL' THEN
      -- WAC does not change on sell; only reduce shares
      v_total_shares := v_total_shares - rec.quantity;
      -- Reduce cost proportionally
      IF v_total_shares + rec.quantity > 0 THEN
        v_total_cost := v_total_cost * (v_total_shares / (v_total_shares + rec.quantity));
      END IF;
    END IF;
  END LOOP;

  IF v_total_shares > 0 THEN
    v_wac := v_total_cost / v_total_shares;
  ELSE
    v_wac := 0;
  END IF;

  RETURN QUERY SELECT v_wac, v_total_shares, v_total_cost;
END;
$$;

-- Realized P&L (FIFO method)
CREATE OR REPLACE FUNCTION calculate_realized_pnl(p_user_id UUID, p_ticker TEXT)
RETURNS NUMERIC
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_realized_pnl NUMERIC := 0;
  buy_lots       RECORD[];
  sell_rec       RECORD;
  buy_rec        RECORD;
  v_lots         REFCURSOR;
  v_remaining    NUMERIC;
  v_lot_qty      NUMERIC;
  v_lot_price    NUMERIC;
  v_sell_qty     NUMERIC;
  v_match_qty    NUMERIC;
BEGIN
  -- Build FIFO buy queue and match against sells
  CREATE TEMP TABLE IF NOT EXISTS _buy_lots_tmp (
    lot_id      SERIAL,
    quantity    NUMERIC,
    price       NUMERIC,
    executed_at TIMESTAMPTZ
  ) ON COMMIT DROP;

  INSERT INTO _buy_lots_tmp(quantity, price, executed_at)
  SELECT quantity, price_per_unit, executed_at
  FROM transactions
  WHERE user_id = p_user_id AND ticker = p_ticker AND type = 'BUY'
  ORDER BY executed_at ASC;

  FOR sell_rec IN
    SELECT quantity, price_per_unit, executed_at
    FROM transactions
    WHERE user_id = p_user_id AND ticker = p_ticker AND type = 'SELL'
    ORDER BY executed_at ASC
  LOOP
    v_remaining := sell_rec.quantity;
    WHILE v_remaining > 0 LOOP
      SELECT lot_id, quantity, price INTO v_lot_qty, v_lot_price
      FROM _buy_lots_tmp ORDER BY lot_id LIMIT 1;
      EXIT WHEN NOT FOUND OR v_lot_qty IS NULL;

      v_match_qty := LEAST(v_remaining, v_lot_qty);
      v_realized_pnl := v_realized_pnl + (v_match_qty * (sell_rec.price_per_unit - v_lot_price));

      IF v_lot_qty <= v_remaining THEN
        DELETE FROM _buy_lots_tmp WHERE lot_id = (SELECT MIN(lot_id) FROM _buy_lots_tmp);
      ELSE
        UPDATE _buy_lots_tmp SET quantity = quantity - v_match_qty
        WHERE lot_id = (SELECT MIN(lot_id) FROM _buy_lots_tmp);
      END IF;

      v_remaining := v_remaining - v_match_qty;
    END LOOP;
  END LOOP;

  DROP TABLE IF EXISTS _buy_lots_tmp;
  RETURN v_realized_pnl;
END;
$$;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions        ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlists          ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_alerts        ENABLE ROW LEVEL SECURITY;

-- profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (id = auth.uid());

-- transactions policies
CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE USING (user_id = auth.uid());

-- watchlists policies
CREATE POLICY "Users can view own watchlist"
  ON watchlists FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own watchlist"
  ON watchlists FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own watchlist"
  ON watchlists FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own watchlist"
  ON watchlists FOR DELETE USING (user_id = auth.uid());

-- portfolio_snapshots policies
CREATE POLICY "Users can view own snapshots"
  ON portfolio_snapshots FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own snapshots"
  ON portfolio_snapshots FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own snapshots"
  ON portfolio_snapshots FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- price_alerts policies
CREATE POLICY "Users can view own alerts"
  ON price_alerts FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own alerts"
  ON price_alerts FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own alerts"
  ON price_alerts FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own alerts"
  ON price_alerts FOR DELETE USING (user_id = auth.uid());

-- api_cache: authenticated users SELECT; service_role INSERT/UPDATE
CREATE POLICY "Authenticated users can read cache"
  ON api_cache FOR SELECT TO authenticated USING (true);
CREATE POLICY "Service role can write cache"
  ON api_cache FOR INSERT TO service_role WITH CHECK (true);
CREATE POLICY "Service role can update cache"
  ON api_cache FOR UPDATE TO service_role USING (true) WITH CHECK (true);
