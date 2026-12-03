-- Additive, non-destructive PostgreSQL migration for AV Medini Rulebook & Historical Research
CREATE SCHEMA IF NOT EXISTS medini;

CREATE TABLE IF NOT EXISTS medini.rulebook_definitions (
  rule_id TEXT PRIMARY KEY,
  chapter_ref TEXT NOT NULL,
  page_ref TEXT NOT NULL,
  tradition TEXT NOT NULL DEFAULT 'indian_samhita',
  original_statement TEXT NOT NULL,
  validation_status TEXT NOT NULL DEFAULT 'source_verified',
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medini.historical_research_runs (
  run_id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  country_id TEXT NOT NULL,
  event_utc TIMESTAMPTZ NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  rules_applied JSONB NOT NULL DEFAULT '[]'::jsonb,
  predicted_indications JSONB NOT NULL DEFAULT '{}'::jsonb,
  actual_outcome TEXT,
  match_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medini.rule_audit_logs (
  audit_id BIGSERIAL PRIMARY KEY,
  rule_id TEXT NOT NULL,
  action TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'system',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
