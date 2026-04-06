import 'dotenv/config';
import { inferTraitsFromText } from '../src/services/aiService.js';

inferTraitsFromText('He helped his friend and shared his toys nicely, showing extreme empathy.')
  .then(res => console.log(JSON.stringify(res, null, 2)))
  .catch(console.error);
