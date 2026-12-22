export interface DatasetSummary {
  total_rows: number;
  total_columns: number;
  columns: string[];
  missing_values: number;
  numeric_columns: number;
  categorical_columns: number;
  memory_usage_mb: number;
  duplicate_rows: number;
}

export interface NumericStat {
  mean: number;
  median: number;
  mode: number | null;
  min: number;
  max: number;
  range: number;
  std_dev: number;
  variance: number;
  p25: number;
  p50: number;
  p75: number;
  sum: number;
  count: number;
  missing_count: number;
  outlier_count: number;
}

export interface DataQualityReport {
  high_missing: string[];
  constant_columns: string[];
  potential_ids: string[];
  potential_targets: string[];
  mixed_types: string[];
}

export interface AnalysisResult {
  general_stats: Record<string, unknown>;
  numeric_analysis: Record<string, NumericStat>;
  categorical_analysis: Record<string, unknown>;
  date_analysis: Record<string, unknown>;
  correlation_matrix: Record<string, Record<string, number>>;
  data_quality: DataQualityReport;
  insights: string[];
}

export interface ChartData {
  id?: string;
  chart_type: string;
  chart_url: string;
  explanation: string;
  created_at?: string;
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  confidence?: number | null;
  confidence_label?: string | null;
  created_at?: string;
}

export interface AiInsightsData {
  executive_summary: string;
  key_findings: string[];
  recommendations: string[];
  potential_risks: string[];
  plain_english_explanation: string;
  updated_at?: string;
}

export interface DatasetState {
  file_id: string;
  filename: string;
  created_at?: string;
  summary: DatasetSummary;
  preview: Record<string, string | number | boolean | null>[];
  analysis: AnalysisResult | null;
  suggested_questions: string[];
  chart: ChartData | null;
  chat_messages: ChatMessage[];
  ai_insights: AiInsightsData | null;
}

export interface HistoryItem {
  id: string;
  name: string;
  rows: number;
  cols: number;
  uploadDate: string;
  questions: number;
  charts: number;
}

export interface UserSettings {
  theme: "dark" | "light";
  notifications: boolean;
  auto_save: boolean;
}
