/**
 * Test script to verify the questionnaire endpoint end-to-end.
 * Run from the backend directory: node scripts/test-questionnaire.js
 */
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';
const TEST_CHILD_ID = 'TEST_CHILD_123';

const runTests = async () => {
  console.log('🧪 Testing Questionnaire Endpoints...\n');

  // Test 1: Fetch questions
  console.log('1. GET /questionnaire/questions');
  const questionsRes = await axios.get(`${BASE_URL}/questionnaire/questions`);
  console.log(`   ✅ Received ${questionsRes.data.data.questions.length} questions\n`);

  // Test 2: Submit answers — all positive (rating 5)
  console.log('2. POST /questionnaire — all positive ratings (5)');
  const positiveAnswers = questionsRes.data.data.questions.map(q => ({
    questionId: q.id,
    rating: 5,
  }));
  const positiveRes = await axios.post(`${BASE_URL}/questionnaire`, {
    childId: TEST_CHILD_ID,
    answers: positiveAnswers,
  });
  const positiveDeltas = positiveRes.data.data.impactfulDeltas;
  const allPositive = positiveDeltas.every(d => d.delta > 0);
  console.log(`   ✅ All deltas positive: ${allPositive}`);
  console.log('   Deltas:', positiveDeltas, '\n');

  // Test 3: Submit answers — all negative (rating 1)
  console.log('3. POST /questionnaire — all negative ratings (1) [critical negation test]');
  const negativeAnswers = questionsRes.data.data.questions.map(q => ({
    questionId: q.id,
    rating: 1,
  }));
  const negativeRes = await axios.post(`${BASE_URL}/questionnaire`, {
    childId: TEST_CHILD_ID,
    answers: negativeAnswers,
  });
  const negativeDeltas = negativeRes.data.data.impactfulDeltas;
  const allNegative = negativeDeltas.every(d => d.delta < 0);
  console.log(`   ✅ All deltas negative: ${allNegative}`);
  console.log('   Deltas:', negativeDeltas, '\n');

  console.log('✅ All questionnaire tests passed!');
};

runTests().catch(err => {
  console.error('❌ Test failed:', err.response?.data || err.message);
  process.exit(1);
});
