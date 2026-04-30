import { useState, useEffect, useCallback } from 'react';
import { fetchDashboardSummary } from '@/api/dashboardApi';

export const useDashboard = (childId = '') => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    if (!childId) return;

    setIsLoading(true);
    setError(null);

    try {
      const responseData = await fetchDashboardSummary(childId);
      if (responseData.success) {
        setDashboardData(responseData.data);
      } else {
        setError(responseData.message || 'Unknown error occurred');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return { dashboardData, isLoading, error, refresh: loadDashboard };
};
