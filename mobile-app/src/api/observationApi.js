import axios from 'axios';
import { API_BASE_URL } from '@/constants/api';

export const submitObservation = async (childId = '', text = '') => {
  if (!childId || !text) {
    throw new Error('childId and text are required');
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/observations`, {
      childId,
      text,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to submit observation');
  }
};
