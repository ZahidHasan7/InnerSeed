import { inferTraitsFromText } from '../src/services/aiService.js';
import { getImpactfulTraitDeltas } from '../src/services/scoringService.js';

const run = async () => {
  const text = 'Today he was very helpful and shared his toys with his younger brother without being asked.';
  const predictions = await inferTraitsFromText(text);
  console.log('--- PREDICTIONS ---');
  console.log(predictions);
  const deltas = getImpactfulTraitDeltas(predictions);
  console.log('--- DELTAS ---');
  console.log(deltas);
};

run();
