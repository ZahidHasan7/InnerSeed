/**
 * Run: node scripts/test-ai.js
 * This tells you exactly which aiService is running and what it returns.
 */

import { inferTraitsFromText } from '../src/services/aiService.js';

const testText = 'He shared his toys with his sister today';

console.log('🔍 Testing aiService with:', testText);
console.log('─'.repeat(60));

const results = await inferTraitsFromText(testText);

console.log('─'.repeat(60));
console.log(`📊 Total traits returned: ${results.length}`);
console.log('Traits:', results.map(r => `${r.trait}: ${r.probability}`).join('\n  '));

if (results.length > 5) {
  console.log('\n❌ PROBLEM: Still returning too many traits — old aiService.js is running');
  console.log('   Check: is your file saved at src/services/aiService.js ?');
  console.log('   Check: did you restart the server after saving?');
} else if (results.length === 0) {
  console.log('\n⚠️  Zero traits returned — check your GEMINI_API_KEY in .env');
} else {
  console.log('\n✅ aiService is working correctly');
}