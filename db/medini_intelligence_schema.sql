-- Additive Global Events Intelligence & Medini Astrology Platform DDL
-- Non-destructive extension to db/medini_schema.sql inside PostgreSQL schema "medini".
-- All operations use CREATE SCHEMA IF NOT EXISTS / CREATE TABLE IF NOT EXISTS so existing
-- Personal Astrology and Phase 1-10 tables remain untouched and safe to re-run.

CREATE SCHEMA IF NOT EXISTS medini;

-- 1. Event Taxonomy & Categories (20 Departments)
CREATE TABLE IF NOT EXISTS medini.medini_event_categories (
  category_id TEXT PRIMARY KEY,
  department_group TEXT NOT NULL CHECK (department_group IN ('C_GOV_GEO', 'D_NATURAL', 'E_ACCIDENTS_HUMAN', 'F_ECONOMY_RESOURCES')),
  label_en TEXT NOT NULL,
  label_hi TEXT NOT NULL,
  legacy_category TEXT NOT NULL,
  classical_samhita_focus TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Event Sub-Types (Granular incidents: crash, derailment, cyclone, oath, etc.)
CREATE TABLE IF NOT EXISTS medini.medini_event_types (
  type_id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES medini.medini_event_categories(category_id) ON DELETE CASCADE,
  label_en TEXT NOT NULL,
  label_hi TEXT NOT NULL,
  requires_verified_chart_min_tier TEXT NOT NULL DEFAULT 'level_2_corroborated'
);

-- 3. Geospatial Locations Hierarchy (Global Country -> Admin State -> District/City)
CREATE TABLE IF NOT EXISTS medini.medini_event_locations (
  location_id TEXT PRIMARY KEY,
  country_id TEXT NOT NULL,
  country_name TEXT NOT NULL,
  admin_region TEXT,
  locality_name TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  is_india_zone BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Canonical Source Registry (GDELT, GDACS, USGS, NWS, NASA EONET, IMD, RBI, MOSPI, WHO)
CREATE TABLE IF NOT EXISTS medini.medini_source_registry (
  source_id TEXT PRIMARY KEY,
  source_name TEXT NOT NULL,
  trust_tier TEXT NOT NULL CHECK (trust_tier IN ('official_agency', 'wire_aggregator', 'scientific_telemetry', 'manual_archive')),
  access_mode TEXT NOT NULL CHECK (access_mode IN ('active_public_api', 'key_required', 'manual_import_only')),
  min_poll_interval_seconds INTEGER NOT NULL CHECK (min_poll_interval_seconds >= 30),
  base_endpoint_url TEXT,
  verification_default_tier TEXT NOT NULL CHECK (verification_default_tier IN ('level_1_detected', 'level_2_corroborated', 'level_3_officially_confirmed')),
  terms_note TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Multi-Source Event Mentions (Linked to canonical event row in medini_events or canonical_group_id)
CREATE TABLE IF NOT EXISTS medini.medini_event_mentions (
  mention_id TEXT PRIMARY KEY,
  canonical_group_id TEXT NOT NULL,
  source_id TEXT NOT NULL REFERENCES medini.medini_source_registry(source_id),
  headline TEXT NOT NULL,
  external_url TEXT,
  source_published_at_utc TIMESTAMPTZ NOT NULL,
  detected_at_utc TIMESTAMPTZ NOT NULL,
  detection_lag_seconds INTEGER NOT NULL DEFAULT 0,
  raw_category_hint TEXT,
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Event Update History (Developing -> Updated -> Corrected -> Disputed -> Retracted)
CREATE TABLE IF NOT EXISTS medini.medini_event_updates (
  update_id TEXT PRIMARY KEY,
  canonical_group_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  previous_verification_tier TEXT NOT NULL,
  new_verification_tier TEXT NOT NULL,
  lifecycle_status TEXT NOT NULL CHECK (lifecycle_status IN ('developing', 'updated', 'corrected', 'disputed', 'retracted', 'inconclusive')),
  change_summary TEXT NOT NULL,
  recorded_at_utc TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Quantifiable Physical Evidence Metrics (Magnitude, Rainfall mm, Casualties, CPI delta)
CREATE TABLE IF NOT EXISTS medini.medini_event_evidence (
  evidence_id TEXT PRIMARY KEY,
  canonical_group_id TEXT NOT NULL,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  metric_unit TEXT NOT NULL,
  source_id TEXT NOT NULL,
  observed_at_utc TIMESTAMPTZ NOT NULL
);

-- 8. Explicit 3-Level Verification Audit (strictly source corroboration basis, NEVER astrology certainty)
CREATE TABLE IF NOT EXISTS medini.medini_event_verifications (
  verification_id TEXT PRIMARY KEY,
  canonical_group_id TEXT NOT NULL,
  verification_level TEXT NOT NULL CHECK (verification_level IN ('level_1_detected', 'level_2_corroborated', 'level_3_officially_confirmed')),
  lifecycle_status TEXT NOT NULL CHECK (lifecycle_status IN ('developing', 'updated', 'corrected', 'disputed', 'retracted', 'inconclusive')),
  corroborating_source_count INTEGER NOT NULL DEFAULT 1,
  confidence_basis TEXT NOT NULL,
  verified_at_utc TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Cross-Event Relationships (Aftershock of Quake, Secondary Flood after Cyclone, Treaty after Conflict)
CREATE TABLE IF NOT EXISTS medini.medini_event_relationships (
  relationship_id TEXT PRIMARY KEY,
  parent_group_id TEXT NOT NULL,
  child_group_id TEXT NOT NULL,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('aftershock', 'secondary_disaster', 'retaliation', 'diplomatic_response', 'market_contagion', 'corroborates')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Source Fetch Audit Logs
CREATE TABLE IF NOT EXISTS medini.medini_source_fetch_logs (
  log_id BIGSERIAL PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES medini.medini_source_registry(source_id),
  started_at_utc TIMESTAMPTZ NOT NULL,
  finished_at_utc TIMESTAMPTZ NOT NULL,
  http_status INTEGER,
  status TEXT NOT NULL CHECK (status IN ('healthy', 'degraded', 'rate_limited', 'offline', 'manual_only')),
  records_fetched INTEGER NOT NULL DEFAULT 0,
  records_merged INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);

-- 11. Current Source Health Snapshot
CREATE TABLE IF NOT EXISTS medini.medini_source_health (
  source_id TEXT PRIMARY KEY REFERENCES medini.medini_source_registry(source_id),
  status TEXT NOT NULL CHECK (status IN ('healthy', 'degraded', 'rate_limited', 'offline', 'manual_only')),
  last_attempt_utc TIMESTAMPTZ,
  last_success_utc TIMESTAMPTZ,
  next_eligible_poll_utc TIMESTAMPTZ,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  avg_detection_lag_seconds INTEGER NOT NULL DEFAULT 0,
  last_error TEXT
);

-- 12. Adaptive Monitoring Jobs
CREATE TABLE IF NOT EXISTS medini.medini_monitoring_jobs (
  job_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES medini.medini_source_registry(source_id),
  query_scope TEXT NOT NULL,
  interval_seconds INTEGER NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_run_utc TIMESTAMPTZ,
  next_run_utc TIMESTAMPTZ
);

-- 13. Source-Backed Alert Rules & Dispatched Alerts (NEVER emits astrological disaster warnings)
CREATE TABLE IF NOT EXISTS medini.medini_event_alerts (
  alert_id TEXT PRIMARY KEY,
  rule_name TEXT NOT NULL,
  canonical_group_id TEXT NOT NULL,
  verification_level TEXT NOT NULL,
  severity_score NUMERIC NOT NULL,
  alert_summary TEXT NOT NULL,
  source_attribution TEXT NOT NULL,
  triggered_at_utc TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  acknowledged BOOLEAN NOT NULL DEFAULT FALSE
);

-- 14. Decoupled Event Chart Calculation Snapshot (Engine 2)
CREATE TABLE IF NOT EXISTS medini.medini_event_charts (
  chart_id TEXT PRIMARY KEY,
  canonical_group_id TEXT NOT NULL,
  event_start_utc TIMESTAMPTZ NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  ayanamsha TEXT NOT NULL,
  lagna_sign TEXT NOT NULL,
  moon_nakshatra TEXT NOT NULL,
  dominant_tatva TEXT NOT NULL,
  planetary_positions_json JSONB NOT NULL,
  computed_at_utc TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Decoupled Classical Rule Analysis (Engine 2)
CREATE TABLE IF NOT EXISTS medini.medini_event_analysis (
  analysis_id TEXT PRIMARY KEY,
  chart_id TEXT NOT NULL REFERENCES medini.medini_event_charts(chart_id) ON DELETE CASCADE,
  astrology_status TEXT NOT NULL CHECK (astrology_status IN ('pending', 'computed', 'skipped_unconfirmed')),
  classical_rules_matched JSONB NOT NULL DEFAULT '[]'::jsonb,
  contradictions_found JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Historical Pattern Matches (Engine 3 Empirical Archive)
CREATE TABLE IF NOT EXISTS medini.medini_historical_matches (
  match_id TEXT PRIMARY KEY,
  canonical_group_id TEXT NOT NULL,
  historical_event_id TEXT NOT NULL,
  match_basis TEXT NOT NULL,
  similarity_notes TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_medini_mentions_group ON medini.medini_event_mentions (canonical_group_id, source_published_at_utc DESC);
CREATE INDEX IF NOT EXISTS idx_medini_updates_group ON medini.medini_event_updates (canonical_group_id, recorded_at_utc DESC);
CREATE INDEX IF NOT EXISTS idx_medini_alerts_time ON medini.medini_event_alerts (triggered_at_utc DESC);
