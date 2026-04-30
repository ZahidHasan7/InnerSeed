import { useState, useEffect, useCallback } from 'react';
import { fetchQuestions, submitQuestionnaire } from '@/api/questionnaireApi';

const HARDCODED_CHILD_ID = 'TEST_CHILD_123';
const DEFAULT_RATING = 3;

export const useQuestionnaire = () => {
  const [questions, setQuestions] = useState([]);
  const [ratings, setRatings] = useState({});
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const loadQuestions = useCallback(async () => {
    setIsLoadingQuestions(true);
    setError(null);

    try {
      const responseData = await fetchQuestions();
      if (responseData.success) {
        setQuestions(responseData.data.questions);
        const defaultRatings = {};
        responseData.data.questions.forEach(q => {
          defaultRatings[q.id] = DEFAULT_RATING;
        });
        setRatings(defaultRatings);
      } else {
        setError(responseData.message || 'Failed to load questions');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoadingQuestions(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const setRating = useCallback((questionId = '', value = DEFAULT_RATING) => {
    setRatings(prev => ({ ...prev, [questionId]: value }));
  }, []);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    setResult(null);

    const answers = Object.entries(ratings).map(([questionId, rating]) => ({
      questionId,
      rating,
    }));

    try {
      const responseData = await submitQuestionnaire(HARDCODED_CHILD_ID, answers);
      if (responseData.success) {
        setResult(responseData.data);
      } else {
        setError(responseData.message || 'Submission failed');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    const defaultRatings = {};
    questions.forEach(q => { defaultRatings[q.id] = DEFAULT_RATING; });
    setRatings(defaultRatings);
  };

  return {
    questions,
    ratings,
    isLoadingQuestions,
    isSubmitting,
    result,
    error,
    setRating,
    handleSubmit,
    handleReset,
  };
};
