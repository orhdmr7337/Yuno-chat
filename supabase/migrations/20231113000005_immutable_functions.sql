-- Yuno Chat - Immutable Functions for Index Predicates
-- Migration: 20231113000005_immutable_functions.sql
-- Created: 2025-11-13
-- Description: Create immutable functions for use in index predicates

-- Immutable function to check if premium is active
CREATE OR REPLACE FUNCTION is_premium_active(premium_until TIMESTAMPTZ)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN premium_until IS NOT NULL AND premium_until > NOW();
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Immutable function to check if payment is active
CREATE OR REPLACE FUNCTION is_payment_active(status TEXT, ends_at TIMESTAMPTZ)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN status = 'completed' AND ends_at IS NOT NULL AND ends_at > NOW();
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create indexes using immutable functions
CREATE INDEX idx_profiles_premium_active ON profiles(premium_until) 
  WHERE is_premium_active(premium_until);

CREATE INDEX idx_payments_currently_active ON payments(status, ends_at) 
  WHERE is_payment_active(status, ends_at);

-- Comments for documentation
COMMENT ON FUNCTION is_premium_active(TIMESTAMPTZ) IS 'Immutable function to check if premium subscription is currently active';
COMMENT ON FUNCTION is_payment_active(TEXT, TIMESTAMPTZ) IS 'Immutable function to check if payment subscription is currently active';
COMMENT ON INDEX idx_profiles_premium_active IS 'Optimizes queries for currently active premium users';
COMMENT ON INDEX idx_payments_currently_active IS 'Optimizes queries for currently active payment subscriptions';
