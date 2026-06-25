-- Swachh Hawa: schema — architecture traceability + operational data
-- Apply via Supabase CLI (`supabase db push`) or SQL Editor on hosted project.

-- ---------------------------------------------------------------------------
-- Architecture traceability
-- ---------------------------------------------------------------------------

CREATE TABLE ea_elements (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  element_type  TEXT NOT NULL,
  layer         TEXT NOT NULL,
  name          TEXT NOT NULL,
  description   TEXT
);

CREATE TABLE relationship_types (
  type_id       TEXT PRIMARY KEY,
  label         TEXT NOT NULL,
  inverse_label TEXT NOT NULL
);

CREATE TABLE ea_relationships (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id         UUID NOT NULL REFERENCES ea_elements (id) ON DELETE CASCADE,
  target_id         UUID NOT NULL REFERENCES ea_elements (id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL REFERENCES relationship_types (type_id),
  CONSTRAINT ea_relationships_no_self CHECK (source_id <> target_id)
);

CREATE INDEX idx_ea_elements_type_layer ON ea_elements (element_type, layer);
CREATE INDEX idx_ea_relationships_source ON ea_relationships (source_id);
CREATE INDEX idx_ea_relationships_target ON ea_relationships (target_id);
CREATE INDEX idx_ea_relationships_type ON ea_relationships (relationship_type);

-- ---------------------------------------------------------------------------
-- Operational data
-- ---------------------------------------------------------------------------

CREATE TABLE cities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  state           TEXT NOT NULL,
  population      INTEGER NOT NULL,
  non_attainment  BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE aqi_readings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id     UUID NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL,
  pm25        NUMERIC(6, 2) NOT NULL,
  pm10        NUMERIC(6, 2) NOT NULL,
  aqi_value   INTEGER NOT NULL,
  source      TEXT NOT NULL DEFAULT 'sensor'
);

CREATE TABLE ncap_targets (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id        UUID NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
  baseline_pm25  NUMERIC(6, 2) NOT NULL,
  target_pm25    NUMERIC(6, 2) NOT NULL,
  target_year    INTEGER NOT NULL,
  current_pm25   NUMERIC(6, 2) NOT NULL
);

CREATE TABLE forecasts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id         UUID NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
  forecast_date   DATE NOT NULL,
  predicted_pm25  NUMERIC(6, 2) NOT NULL,
  confidence      NUMERIC(4, 3) NOT NULL CHECK (confidence >= 0 AND confidence <= 1)
);

CREATE TABLE enforcement_cases (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number    TEXT NOT NULL UNIQUE,
  city_id        UUID NOT NULL REFERENCES cities (id) ON DELETE CASCADE,
  violation_type TEXT NOT NULL,
  status         TEXT NOT NULL,
  evidence_type  TEXT NOT NULL,
  opened_date    DATE NOT NULL
);

CREATE INDEX idx_aqi_readings_city_recorded ON aqi_readings (city_id, recorded_at DESC);
CREATE INDEX idx_forecasts_city_date ON forecasts (city_id, forecast_date);
CREATE INDEX idx_enforcement_cases_city ON enforcement_cases (city_id);
CREATE INDEX idx_enforcement_cases_status ON enforcement_cases (status);

-- ---------------------------------------------------------------------------
-- Row Level Security — public read-only demo
-- ---------------------------------------------------------------------------

ALTER TABLE ea_elements ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationship_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE ea_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE aqi_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ncap_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE forecasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE enforcement_cases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read ea_elements"
  ON ea_elements FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read relationship_types"
  ON relationship_types FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read ea_relationships"
  ON ea_relationships FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read cities"
  ON cities FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read aqi_readings"
  ON aqi_readings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read ncap_targets"
  ON ncap_targets FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read forecasts"
  ON forecasts FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read enforcement_cases"
  ON enforcement_cases FOR SELECT
  TO anon, authenticated
  USING (true);
