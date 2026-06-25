# Swachh Hawa — Supabase Backend

Federated national air quality platform database: architecture traceability (EA model) plus operational tables for cities, AQI readings, NCAP targets, forecasts, and enforcement cases.

## Quick apply (hosted Supabase)

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** → **New query**.
3. Run migrations in order:
   - `supabase/migrations/20250620000001_schema.sql`
   - `supabase/migrations/20250620000002_seed.sql`

Or run the combined script: `supabase/apply_all.sql`.

## Local development (Docker required)

```powershell
cd c:\Users\sujat\OneDrive\Desktop\SwachHawa
npx supabase start
npx supabase db reset   # applies migrations + optional seed
```

Studio: http://127.0.0.1:54323  
API URL: http://127.0.0.1:54321  
Anon key: shown in `npx supabase status`

## Schema overview

| Group | Tables |
|-------|--------|
| Architecture | `ea_elements`, `relationship_types`, `ea_relationships` |
| Operational | `cities`, `aqi_readings`, `ncap_targets`, `forecasts`, `enforcement_cases` |

## Row Level Security

RLS is **enabled** on all tables. Policies allow **public read-only** access for `anon` and `authenticated` roles (demo mode). Writes are blocked until you add insert/update policies or use the service role key server-side.

## Seed summary

- **8 cities** — Delhi, Mumbai, Kolkata, Bengaluru, Patna, Lucknow, Ahmedabad, Chennai  
  Non-attainment: Delhi, Patna, Lucknow
- **240 AQI readings** — 30 days × 8 cities with city-specific PM2.5 bands
- **3 NCAP target rows** — one per non-attainment city
- **56 forecasts** — 7 days × 8 cities
- **12 enforcement cases** — statuses: open, under review, resolved, dismissed
- **22 EA elements** + **6 relationship types** + **28 architecture relationships**

## Example queries

```sql
-- Latest AQI per city
SELECT DISTINCT ON (c.name)
  c.name, c.state, r.pm25, r.aqi_value, r.recorded_at
FROM cities c
JOIN aqi_readings r ON r.city_id = c.id
ORDER BY c.name, r.recorded_at DESC;

-- Architecture chain: Sensor Reading → Goal
WITH RECURSIVE chain AS (
  SELECT e.name AS element, rt.label AS rel, t.name AS target, 1 AS depth
  FROM ea_relationships r
  JOIN ea_elements e ON e.id = r.source_id
  JOIN ea_elements t ON t.id = r.target_id
  JOIN relationship_types rt ON rt.type_id = r.relationship_type
  WHERE e.name = 'Sensor Reading'
  UNION ALL
  SELECT t.name, rt.label, tgt.name, c.depth + 1
  FROM chain c
  JOIN ea_elements e ON e.name = c.target
  JOIN ea_relationships r ON r.source_id = e.id
  JOIN ea_elements tgt ON tgt.id = r.target_id
  JOIN relationship_types rt ON rt.type_id = r.relationship_type
  WHERE c.depth < 6
)
SELECT * FROM chain;
```

## Client env vars

Copy `.env.example` to `.env.local` and fill in your project URL and anon key from **Project Settings → API**.
