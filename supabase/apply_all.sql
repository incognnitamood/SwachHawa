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
-- Swachh Hawa: seed data for demo
-- Run after 20250620000001_schema.sql

-- ---------------------------------------------------------------------------
-- Relationship types
-- ---------------------------------------------------------------------------

INSERT INTO relationship_types (type_id, label, inverse_label) VALUES
  ('realizes',       'realizes',       'is realized by'),
  ('influences',     'influences',     'is influenced by'),
  ('triggers',       'triggers',       'is triggered by'),
  ('delivers',       'delivers',       'is delivered by'),
  ('serves',         'serves',         'is served by'),
  ('supports',       'supports',       'is supported by');

-- ---------------------------------------------------------------------------
-- EA elements (fixed UUIDs for traceability)
-- ---------------------------------------------------------------------------

INSERT INTO ea_elements (id, element_type, layer, name, description) VALUES
  -- Drivers
  ('e1000001-0001-4000-8000-000000000001', 'driver', 'motivation',
   'NCAP Mandate',
   'National Clean Air Programme mandate for 20–30% PM2.5 reduction in non-attainment cities by 2026.'),
  ('e1000001-0001-4000-8000-000000000002', 'driver', 'motivation',
   'Air Quality Crisis',
   'Recurring severe AQI episodes driving public health emergency response and GRAP activation.'),

  -- Goal
  ('e1000001-0001-4000-8000-000000000010', 'goal', 'outcome',
   '20% PM2.5 reduction in 50 cities',
   'NCAP outcome target: 20% reduction in ambient PM2.5 across 50 non-attainment and million-plus cities.'),

  -- Business capabilities
  ('e1000001-0001-4000-8000-000000000020', 'capability', 'business',
   'Dense Sensor Monitoring',
   'Federated network of CPCB, state, and low-cost sensor feeds with quality assurance.'),
  ('e1000001-0001-4000-8000-000000000021', 'capability', 'business',
   'AI Forecasting',
   'Machine-learning PM2.5 forecasts at city and micro-cluster granularity.'),
  ('e1000001-0001-4000-8000-000000000022', 'capability', 'business',
   'Evidence-Based Enforcement',
   'Satellite, sensor, and citizen evidence pipeline for violation prosecution.'),
  ('e1000001-0001-4000-8000-000000000023', 'capability', 'business',
   'Citizen Engagement',
   'Alerts, health advisories, and participatory reporting for residents.'),
  ('e1000001-0001-4000-8000-000000000024', 'capability', 'business',
   'Open Data Publishing',
   'Standards-based open APIs and dashboards for researchers and civic tech.'),

  -- Processes
  ('e1000001-0001-4000-8000-000000000030', 'process', 'process',
   'Air Quality Monitoring',
   'Continuous ingestion, validation, and publication of ambient air quality measurements.'),
  ('e1000001-0001-4000-8000-000000000031', 'process', 'process',
   'GRAP Episode Response',
   'Graded Response Action Plan escalation when AQI crosses severe thresholds.'),
  ('e1000001-0001-4000-8000-000000000032', 'process', 'process',
   'Evidence-Based Enforcement',
   'End-to-end workflow from violation detection through case resolution.'),
  ('e1000001-0001-4000-8000-000000000033', 'process', 'process',
   'NCAP Reporting',
   'Quarterly progress reporting against NCAP baselines and interim targets.'),

  -- Application services
  ('e1000001-0001-4000-8000-000000000040', 'service', 'application',
   'Forecasting Service',
   'Orchestrates model runs, bias correction, and forecast storage.'),
  ('e1000001-0001-4000-8000-000000000041', 'service', 'application',
   'Alert Service',
   'Multi-channel AQI and health alert dispatch tied to GRAP stages.'),
  ('e1000001-0001-4000-8000-000000000042', 'service', 'application',
   'Case Mgmt Service',
   'Manages enforcement case lifecycle, evidence attachments, and status.'),
  ('e1000001-0001-4000-8000-000000000043', 'service', 'application',
   'Open Data API',
   'REST/GraphQL gateway exposing readings, forecasts, and NCAP metrics.'),

  -- Data entities
  ('e1000001-0001-4000-8000-000000000050', 'entity', 'data',
   'Sensor Reading',
   'Time-series PM2.5/PM10 measurement from a federated sensor or reference station.'),
  ('e1000001-0001-4000-8000-000000000051', 'entity', 'data',
   'Forecast Output',
   'Daily predicted PM2.5 with model confidence for a city or grid cell.'),
  ('e1000001-0001-4000-8000-000000000052', 'entity', 'data',
   'Case Record',
   'Enforcement case metadata, violation type, evidence, and resolution status.'),

  -- Technology services
  ('e1000001-0001-4000-8000-000000000060', 'service', 'technology',
   'MQTT Messaging Service',
   'Low-latency pub/sub for sensor telemetry from edge gateways.'),
  ('e1000001-0001-4000-8000-000000000061', 'service', 'technology',
   'Zero-Trust Security Service',
   'Identity-aware access control and mTLS for cross-agency data exchange.');

-- ---------------------------------------------------------------------------
-- EA relationships (architecture chain + supporting links)
-- ---------------------------------------------------------------------------

INSERT INTO ea_relationships (source_id, target_id, relationship_type) VALUES
  -- Core realization chain (Sensor Reading → Forecasting Service → AI Forecasting → Goal)
  ('e1000001-0001-4000-8000-000000000050', 'e1000001-0001-4000-8000-000000000040', 'realizes'),
  ('e1000001-0001-4000-8000-000000000040', 'e1000001-0001-4000-8000-000000000021', 'realizes'),
  ('e1000001-0001-4000-8000-000000000021', 'e1000001-0001-4000-8000-000000000010', 'realizes'),

  -- Drivers influence the goal
  ('e1000001-0001-4000-8000-000000000001', 'e1000001-0001-4000-8000-000000000010', 'influences'),
  ('e1000001-0001-4000-8000-000000000002', 'e1000001-0001-4000-8000-000000000010', 'influences'),

  -- Crisis triggers GRAP response
  ('e1000001-0001-4000-8000-000000000002', 'e1000001-0001-4000-8000-000000000031', 'triggers'),

  -- Processes deliver capabilities
  ('e1000001-0001-4000-8000-000000000030', 'e1000001-0001-4000-8000-000000000020', 'delivers'),
  ('e1000001-0001-4000-8000-000000000031', 'e1000001-0001-4000-8000-000000000023', 'delivers'),
  ('e1000001-0001-4000-8000-000000000032', 'e1000001-0001-4000-8000-000000000022', 'delivers'),
  ('e1000001-0001-4000-8000-000000000033', 'e1000001-0001-4000-8000-000000000024', 'delivers'),

  -- Application services realize capabilities
  ('e1000001-0001-4000-8000-000000000041', 'e1000001-0001-4000-8000-000000000023', 'realizes'),
  ('e1000001-0001-4000-8000-000000000042', 'e1000001-0001-4000-8000-000000000022', 'realizes'),
  ('e1000001-0001-4000-8000-000000000043', 'e1000001-0001-4000-8000-000000000024', 'realizes'),

  -- Additional capability → goal links
  ('e1000001-0001-4000-8000-000000000020', 'e1000001-0001-4000-8000-000000000010', 'realizes'),
  ('e1000001-0001-4000-8000-000000000022', 'e1000001-0001-4000-8000-000000000010', 'realizes'),

  -- Services serve data entities
  ('e1000001-0001-4000-8000-000000000040', 'e1000001-0001-4000-8000-000000000051', 'serves'),
  ('e1000001-0001-4000-8000-000000000042', 'e1000001-0001-4000-8000-000000000052', 'serves'),
  ('e1000001-0001-4000-8000-000000000043', 'e1000001-0001-4000-8000-000000000050', 'serves'),

  -- Monitoring process uses sensor readings
  ('e1000001-0001-4000-8000-000000000030', 'e1000001-0001-4000-8000-000000000050', 'serves'),

  -- Severe readings trigger GRAP
  ('e1000001-0001-4000-8000-000000000050', 'e1000001-0001-4000-8000-000000000031', 'triggers'),

  -- Technology supports application layer
  ('e1000001-0001-4000-8000-000000000060', 'e1000001-0001-4000-8000-000000000030', 'supports'),
  ('e1000001-0001-4000-8000-000000000060', 'e1000001-0001-4000-8000-000000000040', 'supports'),
  ('e1000001-0001-4000-8000-000000000061', 'e1000001-0001-4000-8000-000000000043', 'supports'),
  ('e1000001-0001-4000-8000-000000000061', 'e1000001-0001-4000-8000-000000000042', 'supports'),

  -- Alert service supports GRAP process
  ('e1000001-0001-4000-8000-000000000041', 'e1000001-0001-4000-8000-000000000031', 'supports'),

  -- NCAP mandate influences reporting process
  ('e1000001-0001-4000-8000-000000000001', 'e1000001-0001-4000-8000-000000000033', 'influences');

-- ---------------------------------------------------------------------------
-- Cities
-- ---------------------------------------------------------------------------

INSERT INTO cities (id, name, state, population, non_attainment) VALUES
  ('c1000001-0001-4000-8000-000000000001', 'Delhi',      'Delhi',           32900000, TRUE),
  ('c1000001-0001-4000-8000-000000000002', 'Mumbai',     'Maharashtra',     20400000, FALSE),
  ('c1000001-0001-4000-8000-000000000003', 'Kolkata',    'West Bengal',     14900000, FALSE),
  ('c1000001-0001-4000-8000-000000000004', 'Bengaluru',  'Karnataka',       13100000, FALSE),
  ('c1000001-0001-4000-8000-000000000005', 'Patna',      'Bihar',            2500000, TRUE),
  ('c1000001-0001-4000-8000-000000000006', 'Lucknow',    'Uttar Pradesh',    3500000, TRUE),
  ('c1000001-0001-4000-8000-000000000007', 'Ahmedabad',  'Gujarat',          8400000, FALSE),
  ('c1000001-0001-4000-8000-000000000008', 'Chennai',    'Tamil Nadu',      11000000, FALSE);

-- ---------------------------------------------------------------------------
-- AQI readings — 30 daily readings per city (realistic PM2.5 bands)
-- ---------------------------------------------------------------------------

INSERT INTO aqi_readings (city_id, recorded_at, pm25, pm10, aqi_value, source)
SELECT
  c.id,
  (CURRENT_DATE - INTERVAL '30 days' + (d.day_offset || ' days')::INTERVAL)
    + TIME '06:00:00' + (RANDOM() * INTERVAL '12 hours'),
  ROUND(pm25_val::NUMERIC, 2),
  ROUND((pm25_val * (1.4 + RANDOM() * 0.4))::NUMERIC, 2),
  LEAST(500, GREATEST(0, ROUND(
    CASE
      WHEN pm25_val <= 12    THEN pm25_val / 12.0 * 50
      WHEN pm25_val <= 35.4  THEN 50 + (pm25_val - 12.1) / (35.4 - 12.1) * 50
      WHEN pm25_val <= 55.4  THEN 101 + (pm25_val - 35.5) / (55.4 - 35.5) * 49
      WHEN pm25_val <= 150.4 THEN 151 + (pm25_val - 55.5) / (150.4 - 55.5) * 49
      WHEN pm25_val <= 250.4 THEN 201 + (pm25_val - 150.5) / (250.4 - 150.5) * 99
      ELSE 301 + (pm25_val - 250.5) / (350.4 - 250.5) * 99
    END
  ))::INTEGER,
  CASE WHEN RANDOM() < 0.85 THEN 'sensor' ELSE 'reference_station' END
FROM cities c
CROSS JOIN generate_series(0, 29) AS d(day_offset)
CROSS JOIN LATERAL (
  SELECT CASE c.name
    WHEN 'Delhi'     THEN 150 + RANDOM() * 150          -- 150–300
    WHEN 'Patna'     THEN 120 + RANDOM() * 100          -- 120–220
    WHEN 'Lucknow'   THEN 120 + RANDOM() * 100          -- 120–220
    WHEN 'Bengaluru' THEN 40 + RANDOM() * 50            -- 40–90
    WHEN 'Chennai'   THEN 40 + RANDOM() * 50            -- 40–90
    WHEN 'Mumbai'    THEN 55 + RANDOM() * 65            -- 55–120
    WHEN 'Kolkata'   THEN 60 + RANDOM() * 70            -- 60–130
    WHEN 'Ahmedabad' THEN 70 + RANDOM() * 80            -- 70–150
  END AS pm25_val
) bands;

-- ---------------------------------------------------------------------------
-- NCAP targets (non-attainment cities only)
-- ---------------------------------------------------------------------------

INSERT INTO ncap_targets (city_id, baseline_pm25, target_pm25, target_year, current_pm25) VALUES
  ('c1000001-0001-4000-8000-000000000001', 185.00, 148.00, 2026, 168.50),  -- Delhi
  ('c1000001-0001-4000-8000-000000000005', 162.00, 129.60, 2026, 148.20),  -- Patna
  ('c1000001-0001-4000-8000-000000000006', 155.00, 124.00, 2026, 138.70);  -- Lucknow

-- ---------------------------------------------------------------------------
-- 7-day forecasts per city
-- ---------------------------------------------------------------------------

INSERT INTO forecasts (city_id, forecast_date, predicted_pm25, confidence)
SELECT
  c.id,
  CURRENT_DATE + d.day_offset,
  ROUND(
    CASE c.name
      WHEN 'Delhi'     THEN 160 + RANDOM() * 120 + d.day_offset * 2
      WHEN 'Patna'     THEN 130 + RANDOM() * 70  + d.day_offset * 1.5
      WHEN 'Lucknow'   THEN 125 + RANDOM() * 75  + d.day_offset * 1.5
      WHEN 'Bengaluru' THEN 45 + RANDOM() * 40
      WHEN 'Chennai'   THEN 42 + RANDOM() * 42
      WHEN 'Mumbai'    THEN 60 + RANDOM() * 50
      WHEN 'Kolkata'   THEN 65 + RANDOM() * 55
      WHEN 'Ahmedabad' THEN 75 + RANDOM() * 60
    END::NUMERIC, 2
  ),
  ROUND((0.72 + RANDOM() * 0.23)::NUMERIC, 3)
FROM cities c
CROSS JOIN generate_series(1, 7) AS d(day_offset);

-- ---------------------------------------------------------------------------
-- Enforcement cases (12, mixed statuses)
-- ---------------------------------------------------------------------------

INSERT INTO enforcement_cases (case_number, city_id, violation_type, status, evidence_type, opened_date) VALUES
  ('SH-2025-001', 'c1000001-0001-4000-8000-000000000001', 'Industrial stack exceedance',     'open',          'sensor_cluster',    CURRENT_DATE - 12),
  ('SH-2025-002', 'c1000001-0001-4000-8000-000000000001', 'Construction dust (unmitigated)', 'under review',  'satellite_imagery', CURRENT_DATE - 28),
  ('SH-2025-003', 'c1000001-0001-4000-8000-000000000001', 'Biomass burning hotspot',         'resolved',      'satellite_imagery', CURRENT_DATE - 90),
  ('SH-2025-004', 'c1000001-0001-4000-8000-000000000005', 'Brick kiln illegal operation',    'open',          'citizen_report',    CURRENT_DATE - 7),
  ('SH-2025-005', 'c1000001-0001-4000-8000-000000000005', 'Open waste burning',              'under review',  'sensor_cluster',    CURRENT_DATE - 18),
  ('SH-2025-006', 'c1000001-0001-4000-8000-000000000006', 'DG set emissions violation',      'resolved',      'field_inspection',  CURRENT_DATE - 60),
  ('SH-2025-007', 'c1000001-0001-4000-8000-000000000006', 'Road re-surfacing without PUC',   'dismissed',     'citizen_report',    CURRENT_DATE - 45),
  ('SH-2025-008', 'c1000001-0001-4000-8000-000000000002', 'Port area fugitive dust',         'open',          'sensor_cluster',    CURRENT_DATE - 5),
  ('SH-2025-009', 'c1000001-0001-4000-8000-000000000007', 'Cement plant opacity breach',     'under review',  'reference_station', CURRENT_DATE - 22),
  ('SH-2025-010', 'c1000001-0001-4000-8000-000000000004', 'Unauthorized quarry blasting',    'resolved',      'satellite_imagery', CURRENT_DATE - 75),
  ('SH-2025-011', 'c1000001-0001-4000-8000-000000000003', 'Coal handling yard dust',         'dismissed',     'field_inspection',  CURRENT_DATE - 35),
  ('SH-2025-012', 'c1000001-0001-4000-8000-000000000008', 'Ship bunkering smoke plume',      'open',          'satellite_imagery', CURRENT_DATE - 3);
