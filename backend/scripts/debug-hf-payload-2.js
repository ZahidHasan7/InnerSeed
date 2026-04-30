import axios from 'axios';
import 'dotenv/config';

const HF_API_URL = 'https://api-inference.huggingface.co/models/facebook/bart-large-mnli';
const token = process.env.HUGGINGFACE_API_KEY;

const testInference = async () => {
  const candidate_labels = ["sharing", "cooperation", "communication", "respect", "teamwork", "listening", "helpfulness", "etiquette", "conflict-resolution", "inclusivity", "empathy", "self-control", "resilience", "gratitude", "confidence", "patience", "self-awareness", "optimism", "modesty", "curiosity", "honesty", "responsibility", "fairness", "integrity", "kindness", "courage", "loyalty", "justice", "forgiveness", "compassion"];
  try {
    const res = await axios.post(
      HF_API_URL,
      {
        inputs: 'My child told the truth even when it was difficult',
        parameters: { candidate_labels: candidate_labels.slice(0, 10), multi_label: true },
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('--- OUTPUT ---');
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
  }
};

testInference();
