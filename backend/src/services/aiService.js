import axios from 'axios';
import { TRAIT_LABELS } from '@/enums/trait.enum';

const HF_API_URL = 'https://api-inference.huggingface.co/models/facebook/bart-large-mnli';

export const inferTraitsFromText = async (text = '') => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const token = process.env.HUGGINGFACE_API_KEY;
  if (!token) {
    console.warn('HUGGINGFACE_API_KEY is not set. Returning mocked predictions for development.');
    return mockInference(text);
  }

  try {
    const candidateLabels = Object.values(TRAIT_LABELS);
    
    const response = await axios.post(
      HF_API_URL,
      {
        inputs: text,
        parameters: {
          candidate_labels: candidateLabels,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const { labels = [], scores = [] } = response.data || {};
    
    const traitProbabilities = labels.map((label, index) => ({
      trait: label,
      probability: scores[index] || 0,
    }));

    return traitProbabilities;
  } catch (error) {
    console.error('Error inferring traits from Hugging Face AI:', error?.response?.data || error.message);
    return [];
  }
};

const mockInference = (text = '') => {
  const isPositive = text.toLowerCase().includes('help') || text.toLowerCase().includes('share');
  
  return Object.values(TRAIT_LABELS).map((label) => ({
    trait: label,
    probability: (isPositive && label === TRAIT_LABELS.EMPATHY) ? 0.85 : 0.4,
  }));
};
