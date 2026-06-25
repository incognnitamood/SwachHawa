export type City = {
  id: string;
  name: string;
  state: string;
  population: number;
  non_attainment: boolean;
};

export type AqiReading = {
  id: string;
  city_id: string;
  recorded_at: string;
  pm25: number;
  pm10: number;
  aqi_value: number;
  source: string;
};

export type NcapTarget = {
  id: string;
  city_id: string;
  baseline_pm25: number;
  target_pm25: number;
  target_year: number;
  current_pm25: number;
};

export type EnforcementCase = {
  id: string;
  case_number: string;
  city_id: string;
  violation_type: string;
  status: string;
  evidence_type: string;
  opened_date: string;
};

export type EnforcementCaseRow = EnforcementCase & {
  city_name: string;
  city_state: string;
};

export type NcapComparisonRow = {
  cityId: string;
  cityName: string;
  currentPm25: number;
  targetPm25: number;
  onTrack: boolean;
};

export type DailyPm25Point = {
  date: string;
  pm25: number;
};

export type DashboardMetrics = {
  nationalAvgPm25: number;
  citiesOnTrack: number;
  ncapCityCount: number;
  openCases: number;
  livesPotentiallySaved: number;
};

export type DashboardData = {
  cities: City[];
  readings: AqiReading[];
  ncapTargets: NcapTarget[];
  enforcementCases: EnforcementCaseRow[];
  metrics: DashboardMetrics;
  ncapComparison: NcapComparisonRow[];
};

export type EaElement = {
  id: string;
  element_type: string;
  layer: string;
  name: string;
  description: string | null;
};

export type EaRelationship = {
  id: string;
  source_id: string;
  target_id: string;
  relationship_type: string;
};

export type LinkedProcess = {
  id: string;
  name: string;
  relationshipType: "realizes" | "supports";
};
