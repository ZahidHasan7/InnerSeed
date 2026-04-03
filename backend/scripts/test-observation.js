import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const API_URL = 'http://localhost:3000/observations';

const testObservation = async () => {
  const payload = {
    childId: 'TEST_CHILD_123', 
    text: 'Today he was very helpful and shared his toys with his younger brother without being asked.'
  };

  try {
    console.log('--- Sending Test Observation ---');
    console.log('Payload:', payload);

    const response = await axios.post(API_URL, payload);

    console.log('\n--- SUCCESS ---');
    console.log('Status Code:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));

    const { impactfulDeltas = [] } = response.data.data;
    if (impactfulDeltas.length > 0) {
      console.log('\nImpactful Traits Detected:');
      impactfulDeltas.forEach(d => console.log(` - ${d.trait}: ${d.delta > 0 ? '+' : ''}${d.delta}`));
    } else {
      console.log('\nNo major trait impact detected for this text.');
    }

  } catch (error) {
    console.error('\n--- FAILED ---');
    console.log('Error Message:', error.response?.data?.message || error.message);
    console.log('Make sure the server is running on http://localhost:3000');
  }
};

testObservation();
