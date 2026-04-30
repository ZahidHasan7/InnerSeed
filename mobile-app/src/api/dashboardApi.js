import axios from 'axios';
import { API_BASE_URL } from '@/constants/api';

export const fetchDashboardSummary = async (childId = '') => {
  if (!childId) {
    throw new Error('childId is required');
  }

  try {
    const response = await axios.get(`${API_BASE_URL}/dashboard/${childId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch dashboard summary');
  }
};
