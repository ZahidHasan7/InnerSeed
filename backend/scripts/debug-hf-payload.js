import axios from 'axios';
import 'dotenv/config';

const HF_API_URL = 'https://api-inference.huggingface.co/models/facebook/bart-large-mnli';
const token = process.env.HUGGINGFACE_API_KEY;

const testInference = async () => {
  try {
    const res = await axios.post(
      HF_API_URL,
      {
        inputs: 'My child told the truth even when it was difficult.',
        parameters: { candidate_labels: ['honesty', 'integrity', 'patience'], multi_label: true },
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
