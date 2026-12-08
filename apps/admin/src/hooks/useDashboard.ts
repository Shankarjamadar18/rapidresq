import { useCallback, useEffect, useRef, useState } from "react";

import {
  getDashboard,
  getAnalytics,
} from "../api/dashboard";

import type {
  DashboardData,
  AnalyticsData,
} from "../api/dashboard";

export function useDashboard() {
  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

  const [analytics, setAnalytics] =
    useState<AnalyticsData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);
  const requestSequence = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setError(null);

    try {
      const [dashboardResponse, analyticsResponse] = await Promise.all([
        getDashboard(),
        getAnalytics(),
      ]);
      if (requestId !== requestSequence.current) return;
      setDashboard(dashboardResponse.data);
      setAnalytics(analyticsResponse.data);
    } catch (cause) {
      console.error("Failed to load dashboard:", cause);
      if (requestId === requestSequence.current) setError("Failed to load dashboard data");
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return {
    dashboard,
    analytics,
    loading,
    error,
    refresh,
  };
}
