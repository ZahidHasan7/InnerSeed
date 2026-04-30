import { useState } from 'react';
import { submitObservation } from '@/api/observationApi';

export const useLogObservation = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleLogObservation = async (childId = '', text = '') => {
    if (!childId || !text) {
      setError('Missing childId or text');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const responseData = await submitObservation(childId, text);
      if (responseData.success) {
        setResult(responseData.data);
      } else {
        setError(responseData.message || 'Unknown error occurred');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, result, error, handleLogObservation, setResult, setError };
};
