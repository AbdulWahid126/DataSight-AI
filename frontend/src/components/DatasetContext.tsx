"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { DatasetState } from "@/lib/types";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthContext";

interface DatasetContextValue {
  activeDataset: DatasetState | null;
  setActiveDataset: React.Dispatch<React.SetStateAction<DatasetState | null>>;
  loadingDataset: boolean;
  loadDatasetById: (fileId: string) => Promise<void>;
  restoreLatestDataset: () => Promise<void>;
  clearActiveDataset: () => void;
}

const DatasetContext = createContext<DatasetContextValue>({
  activeDataset: null,
  setActiveDataset: () => {},
  loadingDataset: false,
  loadDatasetById: async () => {},
  restoreLatestDataset: async () => {},
  clearActiveDataset: () => {},
});

export function useDataset() {
  return useContext(DatasetContext);
}

const ACTIVE_KEY = "datasight_active_dataset_id";

export function DatasetProvider({ children }: { children: React.ReactNode }) {
  const { user, configured } = useAuth();
  const [activeDataset, setActiveDatasetState] = useState<DatasetState | null>(null);
  const [loadingDataset, setLoadingDataset] = useState(false);

  const setActiveDataset: React.Dispatch<React.SetStateAction<DatasetState | null>> = useCallback(
    (value) => {
      setActiveDatasetState((prev) => {
        const next = typeof value === "function" ? value(prev) : value;
        if (typeof window !== "undefined") {
          if (next?.file_id) {
            sessionStorage.setItem(ACTIVE_KEY, next.file_id);
          } else {
            sessionStorage.removeItem(ACTIVE_KEY);
          }
        }
        return next;
      });
    },
    []
  );

  const loadDatasetById = useCallback(
    async (fileId: string) => {
      if (!user || !configured) return;
      setLoadingDataset(true);
      try {
        const data = await api.getDataset(fileId);
        setActiveDataset({
          file_id: data.file_id,
          filename: data.filename,
          created_at: data.created_at,
          summary: data.summary,
          preview: data.preview,
          analysis: data.analysis,
          suggested_questions: data.suggested_questions || [],
          chart: data.chart,
          chat_messages: data.chat_messages || [],
          ai_insights: data.ai_insights,
        });
      } catch {
        setActiveDataset(null);
      } finally {
        setLoadingDataset(false);
      }
    },
    [user, configured, setActiveDataset]
  );

  const restoreLatestDataset = useCallback(async () => {
    if (!user || !configured) return;
    setLoadingDataset(true);
    try {
      const savedId =
        typeof window !== "undefined" ? sessionStorage.getItem(ACTIVE_KEY) : null;
      if (savedId) {
        try {
          const data = await api.getDataset(savedId);
          setActiveDataset({
            file_id: data.file_id,
            filename: data.filename,
            created_at: data.created_at,
            summary: data.summary,
            preview: data.preview,
            analysis: data.analysis,
            suggested_questions: data.suggested_questions || [],
            chart: data.chart,
            chat_messages: data.chat_messages || [],
            ai_insights: data.ai_insights,
          });
          return;
        } catch {
          // Fall back to latest dataset if cached id was deleted
        }
      }

      const listRes = await api.listDatasets();
      const latest = listRes.datasets?.[0];
      if (latest?.id) {
        await loadDatasetById(latest.id);
      } else {
        setActiveDataset(null);
      }
    } catch {
      // Backend might be offline or Supabase not yet configured
    } finally {
      setLoadingDataset(false);
    }
  }, [user, configured, loadDatasetById, setActiveDataset]);

  const clearActiveDataset = useCallback(() => {
    setActiveDataset(null);
  }, [setActiveDataset]);

  useEffect(() => {
    if (!user) {
      setActiveDatasetState(null);
      if (typeof window !== "undefined") sessionStorage.removeItem(ACTIVE_KEY);
      return;
    }
    if (!activeDataset) {
      void restoreLatestDataset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return (
    <DatasetContext.Provider
      value={{
        activeDataset,
        setActiveDataset,
        loadingDataset,
        loadDatasetById,
        restoreLatestDataset,
        clearActiveDataset,
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
}
