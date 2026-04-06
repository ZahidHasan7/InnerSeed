import axios from 'axios';
import { TRAIT_LABELS } from '@/enums/trait.enum';

const HF_API_URL = 'https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli';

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
    const CHUNK_SIZE = 10;
    const labelChunks = [];
    
    for (let i = 0; i < candidateLabels.length; i += CHUNK_SIZE) {
      labelChunks.push(candidateLabels.slice(i, i + CHUNK_SIZE));
    }

    const requests = labelChunks.map(chunk => 
      axios.post(
        HF_API_URL,
        {
          inputs: text,
          parameters: {
            candidate_labels: chunk,
            multi_label: true,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )
    );

    const responses = await Promise.all(requests);
    
    const traitProbabilities = [];
    
    responses.forEach((res) => {
      const { labels = [], scores = [] } = res.data || {};
      labels.forEach((label, index) => {
        traitProbabilities.push({
          trait: label,
          probability: scores[index] || 0,
        });
      });
    });

    return traitProbabilities;
  } catch (error) {
    console.warn(`Hugging Face API failed: ${error?.response?.data?.error || error.message}. Falling back to mocked inference.`);
    return mockInference(text);
  }
};

const mockInference = (text = '') => {
  const isPositive = text.toLowerCase().includes('help') || text.toLowerCase().includes('share');
  
  return Object.values(TRAIT_LABELS).map((label) => ({
    trait: label,
    probability: (isPositive && label === TRAIT_LABELS.EMPATHY) ? 0.85 : 0.4,
  }));
};
