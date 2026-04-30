import 'dotenv/config';
import { inferTraitsFromText } from '../src/services/aiService.js';

const run = async () => {
  const testText = 'He shared his toys with his sister today';
  console.log('🔍 Testing with:', testText);
  const results = await inferTraitsFromText(testText);
  console.log(`📊 Total traits returned: ${results.length}`);
  results.forEach(r => console.log(`  ${r.trait}: ${r.probability}`));
};

run();
