import axios from 'axios';

const BASE_URL = 'http://localhost:3000';
const CHILD_ID = 'TEST_CHILD_123';

const testGrowthSummary = async () => {
  try {
    console.log(`--- Fetching Growth Summary for ${CHILD_ID} ---`);
    
    // 1. Submit a fresh observation to ensure data exists
    console.log('Step 1: Submitting a new "Respect" observation...');
    await axios.post(`${BASE_URL}/observations`, {
      childId: CHILD_ID,
      text: 'He was very respectful to the elderly today and opened the door for them.'
    });

    // 2. Fetch the dashboard summary
    console.log('Step 2: Retrieving Dashboard Insight & Action Summary...');
    const response = await axios.get(`${BASE_URL}/dashboard/${CHILD_ID}`);

    console.log('\n--- DASHBOARD SUMMARY ---');
    const { child, insights, actions } = response.data.data;

    console.log('\nChild Current Traits:');
    console.log(JSON.stringify(child.traits, null, 2));

    console.log('\nDetected Insights (Trends):');
    if (insights.length > 0) {
      insights.forEach(i => console.log(` - [${i.type}] ${i.message}`));
    } else {
      console.log(' - No significant trends detected yet (need more observations).');
    }

    console.log('\nRecommended Parenting Actions:');
    if (actions.length > 0) {
      actions.forEach(a => console.log(` - ${a.title}: ${a.description}`));
    } else {
      console.log(' - No specific actions recommended for current trait levels.');
    }

  } catch (error) {
    console.error('\n--- FAILED ---');
    console.log('Error:', error.response?.data?.message || error.message);
  }
};

testGrowthSummary();
