import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  AiInsightsData,
  AnalysisResult,
  ChartData,
  DatasetState,
  DatasetSummary,
  HistoryItem,
  UserSettings,
} from "@/lib/types";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

async function getAccessToken(): Promise<string> {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase keys are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to frontend/.env.local."
    );
  }
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error("Please sign in to continue.");
  }
  return token;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${token}`);

  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.detail || data?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  file_id: string;
  filename: string;
  summary: DatasetSummary;
  preview: Record<string, string | number | boolean | null>[];
}

export const api = {
  uploadCsv(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return apiFetch<UploadResponse>("/api/upload", {
      method: "POST",
      body: formData,
    });
  },

  loadSample() {
    return apiFetch<UploadResponse>("/api/load-sample", { method: "POST" });
  },

  listDatasets() {
    return apiFetch<{
      success: boolean;
      datasets: Array<{
        id: string;
        filename: string;
        row_count: number;
        col_count: number;
        created_at: string;
      }>;
    }>("/api/datasets");
  },

  getDataset(fileId: string) {
    return apiFetch<{ success: boolean } & DatasetState>(`/api/dataset/${fileId}`);
  },

  deleteDataset(fileId: string) {
    return apiFetch<{ success: boolean; message: string }>(`/api/dataset/${fileId}`, {
      method: "DELETE",
    });
  },

  analyze(fileId: string) {
    return apiFetch<{
      success: boolean;
      analysis: AnalysisResult;
      suggested_questions: string[];
    }>("/api/analyze", {
      method: "POST",
      body: JSON.stringify({ file_id: fileId }),
    });
  },

  ask(fileId: string, question: string) {
    return apiFetch<{
      success: boolean;
      answer: string;
      confidence: number;
      confidence_label?: string;
      question: string;
    }>("/api/ask", {
      method: "POST",
      body: JSON.stringify({ file_id: fileId, question }),
    });
  },

  generateChart(fileId: string) {
    return apiFetch<{ success: boolean; chart_id: string } & ChartData>(
      "/api/generate-chart",
      {
        method: "POST",
        body: JSON.stringify({ file_id: fileId }),
      }
    );
  },

  generateAiInsights(fileId: string) {
    return apiFetch<{ success: boolean; insights: AiInsightsData }>("/api/ai-insights", {
      method: "POST",
      body: JSON.stringify({ file_id: fileId }),
    });
  },

  getHistory() {
    return apiFetch<{ success: boolean; history: HistoryItem[] }>("/api/history");
  },

  clearHistory() {
    return apiFetch<{ success: boolean; message: string }>("/api/history", {
      method: "DELETE",
    });
  },

  getSettings() {
    return apiFetch<{ success: boolean; settings: UserSettings }>("/api/settings");
  },

  updateSettings(partial: Partial<UserSettings>) {
    return apiFetch<{ success: boolean; settings: UserSettings }>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(partial),
    });
  },

  resetAccountData() {
    return apiFetch<{ success: boolean; message: string }>("/api/reset-account-data", {
      method: "POST",
    });
  },
};

export function friendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const s = raw.toLowerCase();
  if (s.includes("failed to fetch") || s.includes("networkerror")) {
    return "Cannot reach the FastAPI backend. Make sure it is running on port 8000.";
  }
  if (s.includes("missingapikey") || s.includes("missing api key")) {
    return "Gemini API key is not configured in backend/.env.";
  }
  if (s.includes("invalidapikey") || s.includes("invalid api key")) {
    return "Gemini API key is invalid. Please update backend/.env.";
  }
  if (s.includes("rate limit") || s.includes("quota")) {
    return "AI rate limit reached. Please wait a moment and try again.";
  }
  return raw || "An unexpected error occurred. Please try again.";
}
