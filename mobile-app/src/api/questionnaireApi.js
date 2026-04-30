import axios from 'axios';
import { API_BASE_URL } from '@/constants/api';

export const fetchQuestions = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/questionnaire/questions`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch questions');
  }
};

export const submitQuestionnaire = async (childId = '', answers = []) => {
  if (!childId || answers.length === 0) {
    throw new Error('childId and answers are required');
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/questionnaire`, {
      childId,
      answers,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to submit questionnaire');
  }
};
