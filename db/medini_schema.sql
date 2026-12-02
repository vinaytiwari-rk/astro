-- AV MEDINI (World / Mundane Astrology) PostgreSQL Schema
-- Idempotent, non-destructive migration inside a dedicated `medini` schema.
-- Preserves any existing Personal Astrology tables without modification.

CREATE SCHEMA IF NOT EXISTS medini;

SET search_path TO medini, public;

-- 1. Countries
CREATE TABLE IF NOT EXISTS medini.medini_countries (
  country_id            TEXT PRIMARY KEY,
  iso_alpha2            CHAR(2) NOT NULL UNIQUE,
  iso_alpha3            CHAR(3) NOT NULL UNIQUE,
  name_en               TEXT NOT NULL,
  name_hi               TEXT NOT NULL,
  continent             TEXT NOT NULL,
  capital_city          TEXT NOT NULL,
  latitude              DOUBLE PRECISION NOT NULL,
  longitude             DOUBLE PRECISION NOT NULL,
  primary_timezone      TEXT NOT NULL,
  source_name           TEXT NOT NULL,
  source_url            TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at            TIMESTAMPTZ
);

-- 2. Regions (Continents, States/Provinces, Districts/Counties, Cities, Border, Agricultural, Coastal)
CREATE TABLE IF NOT EXISTS medini.medini_regions (
  region_id             TEXT PRIMARY KEY,
  country_id            TEXT REFERENCES medini.medini_countries(country_id) ON DELETE CASCADE,
  parent_region_id      TEXT REFERENCES medini.medini_regions(region_id) ON DELETE SET NULL,
  region_type           TEXT NOT NULL CHECK (
    region_type IN (
      'world', 'continent', 'country', 'state', 'district',
      'city', 'border_region', 'agricultural_region', 'coastal_region'
    )
  ),
  name_en               TEXT NOT NULL,
  name_hi               TEXT NOT NULL,
  latitude              DOUBLE PRECISION NOT NULL,
  longitude             DOUBLE PRECISION NOT NULL,
  iana_timezone         TEXT NOT NULL,
  valid_from            DATE,
  valid_to              DATE,
  source_name           TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at            TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_medini_regions_country ON medini.medini_regions(country_id);
CREATE INDEX IF NOT EXISTS idx_medini_regions_parent ON medini.medini_regions(parent_region_id);
CREATE INDEX IF NOT EXISTS idx_medini_regions_type ON medini.medini_regions(region_type);

-- 3. Geographical Boundaries (GeoJSON / Bounding Boxes)
CREATE TABLE IF NOT EXISTS medini.medini_geographical_boundaries (
  boundary_id           TEXT PRIMARY KEY,
  region_id             TEXT NOT NULL REFERENCES medini.medini_regions(region_id) ON DELETE CASCADE,
  geometry_format       TEXT NOT NULL CHECK (geometry_format IN ('geojson', 'bbox')),
  geometry_payload      JSONB NOT NULL,
  valid_from            DATE,
  valid_to              DATE,
  source_name           TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Multi-Candidate Country Charts
CREATE TABLE IF NOT EXISTS medini.medini_country_charts (
  chart_id              TEXT PRIMARY KEY,
  country_id            TEXT NOT NULL REFERENCES medini.medini_countries(country_id) ON DELETE CASCADE,
  event_type            TEXT NOT NULL CHECK (
    event_type IN ('independence', 'constitution', 'republic', 'foundation', 'federation', 'reunification')
  ),
  label_en              TEXT NOT NULL,
  label_hi              TEXT NOT NULL,
  event_date            DATE NOT NULL,
  local_time_hms        TIME,
  iana_timezone         TEXT NOT NULL,
  location_name         TEXT NOT NULL,
  latitude              DOUBLE PRECISION NOT NULL,
  longitude             DOUBLE PRECISION NOT NULL,
  time_reliability      TEXT NOT NULL CHECK (
    time_reliability IN ('exact_recorded', 'ceremonial_midnight', 'approximate_historical', 'disputed')
  ),
  is_primary_reference  BOOLEAN NOT NULL DEFAULT FALSE,
  historical_source     TEXT NOT NULL,
  uncertainty_notes     TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at            TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_medini_country_charts_country ON medini.medini_country_charts(country_id);

-- 5. Astronomical & Ingress Chart Snapshots
CREATE TABLE IF NOT EXISTS medini.medini_chart_snapshots (
  snapshot_id           TEXT PRIMARY KEY,
  chart_kind            TEXT NOT NULL CHECK (
    chart_kind IN (
      'mesha_sankranti', 'samvatsara', 'monthly_sankranti',
      'solar_eclipse', 'lunar_eclipse', 'planetary_conjunction',
      'planetary_war', 'country_chart', 'regional_chart'
    )
  ),
  region_id             TEXT REFERENCES medini.medini_regions(region_id),
  country_chart_id      TEXT REFERENCES medini.medini_country_charts(chart_id),
  event_utc             TIMESTAMPTZ NOT NULL,
  iana_timezone         TEXT NOT NULL,
  latitude              DOUBLE PRECISION NOT NULL,
  longitude             DOUBLE PRECISION NOT NULL,
  ayanamsha             TEXT NOT NULL,
  zodiac_convention     TEXT NOT NULL CHECK (zodiac_convention IN ('sidereal', 'tropical')),
  ephemeris_source      TEXT NOT NULL,
  engine_version        TEXT NOT NULL,
  validation_status     TEXT NOT NULL CHECK (validation_status IN ('computed', 'verified_external', 'pending')),
  metadata              JSONB NOT NULL DEFAULT '{}'::jsonb,
  computed_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Planetary Positions per Snapshot
CREATE TABLE IF NOT EXISTS medini.medini_planetary_positions (
  position_id           BIGSERIAL PRIMARY KEY,
  snapshot_id           TEXT NOT NULL REFERENCES medini.medini_chart_snapshots(snapshot_id) ON DELETE CASCADE,
  body_id               TEXT NOT NULL,
  sidereal_longitude    DOUBLE PRECISION NOT NULL,
  tropical_longitude    DOUBLE PRECISION NOT NULL,
  ecliptic_latitude     DOUBLE PRECISION NOT NULL,
  speed_deg_per_day     DOUBLE PRECISION NOT NULL,
  is_retrograde         BOOLEAN NOT NULL,
  sign_index            SMALLINT NOT NULL,
  nakshatra_index       SMALLINT NOT NULL,
  pada                  SMALLINT NOT NULL,
  house_number          SMALLINT,
  UNIQUE (snapshot_id, body_id)
);

-- 7. Celestial Events (Eclipses, Ingresses, Graha Yuddha, Comets)
CREATE TABLE IF NOT EXISTS medini.medini_celestial_events (
  celestial_event_id    TEXT PRIMARY KEY,
  event_category        TEXT NOT NULL CHECK (
    event_category IN (
      'solar_eclipse', 'lunar_eclipse', 'solar_ingress', 'planetary_ingress',
      'graha_yuddha', 'conjunction', 'retrograde_station', 'planetary_rise_set',
      'jupiter_cycle', 'saturn_cycle', 'comet'
    )
  ),
  title_en              TEXT NOT NULL,
  title_hi              TEXT NOT NULL,
  peak_utc              TIMESTAMPTZ NOT NULL,
  start_utc             TIMESTAMPTZ,
  end_utc               TIMESTAMPTZ,
  ephemeris_source      TEXT NOT NULL,
  validation_status     TEXT NOT NULL,
  details               JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Classical Literature Sources
CREATE TABLE IF NOT EXISTS medini.medini_classical_sources (
  source_id             TEXT PRIMARY KEY,
  book_title_en         TEXT NOT NULL,
  book_title_sa         TEXT NOT NULL,
  author                TEXT NOT NULL,
  edition               TEXT NOT NULL,
  publication_year      INTEGER,
  source_reference      TEXT,
  verification_notes    TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Classical Rule Registry
CREATE TABLE IF NOT EXISTS medini.medini_classical_rules (
  rule_id               TEXT PRIMARY KEY,
  source_id             TEXT NOT NULL REFERENCES medini.medini_classical_sources(source_id) ON DELETE RESTRICT,
  chapter_ref           TEXT NOT NULL,
  verse_ref             TEXT NOT NULL,
  sanskrit_text         TEXT,
  verified_translation  TEXT NOT NULL,
  explanation_en        TEXT NOT NULL,
  explanation_hi        TEXT NOT NULL,
  applicable_category   TEXT NOT NULL,
  applicable_geography  TEXT NOT NULL,
  indicated_outcome     TEXT NOT NULL,
  time_period_spec      TEXT,
  rule_status           TEXT NOT NULL CHECK (
    rule_status IN ('verified_source', 'interpretation', 'experimental', 'retired')
  ),
  reviewer              TEXT NOT NULL,
  source_url            TEXT,
  rule_version          INTEGER NOT NULL DEFAULT 1,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Structured Rule Conditions
CREATE TABLE IF NOT EXISTS medini.medini_rule_conditions (
  condition_id          BIGSERIAL PRIMARY KEY,
  rule_id               TEXT NOT NULL REFERENCES medini.medini_classical_rules(rule_id) ON DELETE CASCADE,
  condition_key         TEXT NOT NULL,
  operator              TEXT NOT NULL,
  condition_value       JSONB NOT NULL,
  is_required           BOOLEAN NOT NULL DEFAULT TRUE
);

-- 11. Classical Rule Evaluation Results
CREATE TABLE IF NOT EXISTS medini.medini_rule_results (
  result_id             BIGSERIAL PRIMARY KEY,
  snapshot_id           TEXT NOT NULL REFERENCES medini.medini_chart_snapshots(snapshot_id) ON DELETE CASCADE,
  rule_id               TEXT NOT NULL REFERENCES medini.medini_classical_rules(rule_id),
  match_state           TEXT NOT NULL CHECK (match_state IN ('matched', 'partial', 'not_matched', 'contradictory')),
  evidence_summary      TEXT NOT NULL,
  evaluated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Historical Event Records (Deduplicated & Timezone Separated)
CREATE TABLE IF NOT EXISTS medini.medini_events (
  event_id              TEXT PRIMARY KEY,
  event_name            TEXT NOT NULL,
  category              TEXT NOT NULL,
  country_id            TEXT REFERENCES medini.medini_countries(country_id),
  region_id             TEXT REFERENCES medini.medini_regions(region_id),
  latitude              DOUBLE PRECISION,
  longitude             DOUBLE PRECISION,
  event_start_utc       TIMESTAMPTZ NOT NULL,
  event_end_utc         TIMESTAMPTZ,
  local_time_iso        TEXT NOT NULL,
  iana_timezone         TEXT NOT NULL,
  published_at_utc      TIMESTAMPTZ,
  description           TEXT NOT NULL,
  severity_label        TEXT,
  severity_numeric      DOUBLE PRECISION,
  dedupe_fingerprint    TEXT NOT NULL UNIQUE,
  verification_status   TEXT NOT NULL CHECK (verification_status IN ('verified', 'unverified', 'disputed')),
  data_quality_status   TEXT NOT NULL CHECK (data_quality_status IN ('high', 'medium', 'low', 'partial')),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at            TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_medini_events_country_start ON medini.medini_events(country_id, event_start_utc);
CREATE INDEX IF NOT EXISTS idx_medini_events_category ON medini.medini_events(category);

-- 13. Multi-Source Reporting Provenance (Prevents Double-Counting Duplicate Reports)
CREATE TABLE IF NOT EXISTS medini.medini_event_sources (
  event_source_id       BIGSERIAL PRIMARY KEY,
  event_id              TEXT NOT NULL REFERENCES medini.medini_events(event_id) ON DELETE CASCADE,
  provider_name         TEXT NOT NULL,
  external_record_id    TEXT,
  source_url            TEXT,
  published_at_utc      TIMESTAMPTZ,
  retrieved_at_utc      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  raw_excerpt           JSONB
);

-- 14. External Scientific / Economic / Weather Indicators
CREATE TABLE IF NOT EXISTS medini.medini_indicators (
  indicator_id          BIGSERIAL PRIMARY KEY,
  provider_id           TEXT NOT NULL,
  indicator_code        TEXT NOT NULL,
  indicator_name        TEXT NOT NULL,
  country_id            TEXT REFERENCES medini.medini_countries(country_id),
  region_id             TEXT REFERENCES medini.medini_regions(region_id),
  observation_date      DATE NOT NULL,
  numeric_value         DOUBLE PRECISION,
  unit                  TEXT NOT NULL,
  retrieved_at_utc      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  quality_status        TEXT NOT NULL,
  UNIQUE (provider_id, indicator_code, country_id, region_id, observation_date)
);

-- 15. Immutable Published Forecast Snapshots
CREATE TABLE IF NOT EXISTS medini.medini_forecasts (
  forecast_id           TEXT PRIMARY KEY,
  parent_forecast_id    TEXT REFERENCES medini.medini_forecasts(forecast_id),
  forecast_version      INTEGER NOT NULL DEFAULT 1,
  report_type           TEXT NOT NULL,
  title                 TEXT NOT NULL,
  country_id            TEXT REFERENCES medini.medini_countries(country_id),
  region_id             TEXT REFERENCES medini.medini_regions(region_id),
  period_start          DATE NOT NULL,
  period_end            DATE NOT NULL,
  snapshot_id           TEXT REFERENCES medini.medini_chart_snapshots(snapshot_id),
  original_text         TEXT NOT NULL,
  expected_criteria     JSONB NOT NULL,
  uncertainties         TEXT NOT NULL,
  limitations           TEXT NOT NULL,
  engine_version        TEXT NOT NULL,
  published_at_utc      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_immutable          BOOLEAN NOT NULL DEFAULT TRUE
);

-- 16. Forecast-to-Rule Provenance Join
CREATE TABLE IF NOT EXISTS medini.medini_forecast_rules (
  forecast_id           TEXT NOT NULL REFERENCES medini.medini_forecasts(forecast_id) ON DELETE RESTRICT,
  rule_id               TEXT NOT NULL REFERENCES medini.medini_classical_rules(rule_id) ON DELETE RESTRICT,
  rule_version          INTEGER NOT NULL,
  evaluation_state      TEXT NOT NULL,
  PRIMARY KEY (forecast_id, rule_id)
);

-- 17. Prediction Verification Outcomes
CREATE TABLE IF NOT EXISTS medini.medini_verifications (
  verification_id       TEXT PRIMARY KEY,
  forecast_id           TEXT NOT NULL REFERENCES medini.medini_forecasts(forecast_id) ON DELETE RESTRICT,
  matched_event_id      TEXT REFERENCES medini.medini_events(event_id),
  outcome               TEXT NOT NULL CHECK (
    outcome IN ('match', 'partial_match', 'miss', 'false_positive', 'inconclusive')
  ),
  reviewer              TEXT NOT NULL,
  review_notes          TEXT NOT NULL,
  verified_at_utc       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. Structured Historical Research Cases
CREATE TABLE IF NOT EXISTS medini.medini_research_cases (
  case_id               TEXT PRIMARY KEY,
  title                 TEXT NOT NULL,
  country_id            TEXT REFERENCES medini.medini_countries(country_id),
  event_id              TEXT REFERENCES medini.medini_events(event_id),
  snapshot_id           TEXT REFERENCES medini.medini_chart_snapshots(snapshot_id),
  notes                 TEXT NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. Historical Backtesting Configurations & Summaries
CREATE TABLE IF NOT EXISTS medini.medini_backtests (
  backtest_id           TEXT PRIMARY KEY,
  name                  TEXT NOT NULL,
  rule_ids              JSONB NOT NULL,
  train_start           DATE NOT NULL,
  train_end             DATE NOT NULL,
  test_start            DATE NOT NULL,
  test_end              DATE NOT NULL,
  baseline_frequency    DOUBLE PRECISION,
  sample_size           INTEGER NOT NULL,
  metrics_summary       JSONB NOT NULL,
  engine_version        TEXT NOT NULL,
  executed_at_utc       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. Data Provider Registry & Status
CREATE TABLE IF NOT EXISTS medini.medini_data_sources (
  provider_id           TEXT PRIMARY KEY,
  name                  TEXT NOT NULL,
  domain                TEXT NOT NULL,
  api_status            TEXT NOT NULL CHECK (
    api_status IN ('api_available', 'manual_import_only', 'key_required', 'unavailable')
  ),
  terms_verified        BOOLEAN NOT NULL DEFAULT FALSE,
  last_sync_utc         TIMESTAMPTZ,
  last_error            TEXT,
  rate_limit_note       TEXT
);

-- 21. Immutable Audit Log
CREATE TABLE IF NOT EXISTS medini.medini_audit_logs (
  audit_id              BIGSERIAL PRIMARY KEY,
  actor                 TEXT NOT NULL,
  action_type           TEXT NOT NULL,
  entity_table          TEXT NOT NULL,
  entity_id             TEXT NOT NULL,
  diff_payload          JSONB,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
