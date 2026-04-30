import axios from 'axios';
import { TRAIT_LABELS } from '@/enums/trait.enum';

// ─── Gemini-powered trait inference ───────────────────────────────────────────

const ALL_TRAITS = Object.values(TRAIT_LABELS);

const inferTraitsWithGemini = async (text = '') => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('⚠️ [AI] GEMINI_API_KEY not set — falling back to mock');
    return null;
  }

  const prompt = `
You are a child behavior analyst. A parent described their child's behavior in one sentence.
Analyze it and score ONLY the traits that are clearly and directly relevant to what was described.

Parent's observation: "${text}"

Available traits: ${ALL_TRAITS.join(', ')}

Rules:
- Only include traits that are directly evidenced by the observation text.
- Do NOT include traits just because they weren't mentioned — absence of mention means neutral, not negative.
- A single observation typically affects 1 to 4 traits at most.
- probability 0.85-1.0 = strong positive evidence (child clearly demonstrated this trait well)
- probability 0.55-0.84 = mild positive evidence
- probability 0.15-0.35 = clear negative evidence (child clearly failed at this trait)
- probability 0.0-0.14 = strong negative evidence
- Do NOT assign probability 0.35 (neutral) — only include traits with clear evidence either way.

Respond with ONLY a valid JSON array. No explanation, no markdown, no extra text.
Example format:
[
  { "trait": "Sharing", "probability": 0.9 },
  { "trait": "Kindness", "probability": 0.15 }
]
  `;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  try {
    const response = await axios.post(
      url,
      { contents: [{ parts: [{ text: prompt }] }] },
      { timeout: 10000 }
    );

    const raw = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    // Strip markdown code fences if Gemini wraps in ```json ... ```
    const cleaned = raw.replace(/```json|```/gi, '').trim();
    const parsed = JSON.parse(cleaned);

    if (!Array.isArray(parsed)) throw new Error('Gemini did not return an array');

    // Validate shape and filter to known traits only
    const valid = parsed.filter(
      item =>
        item &&
        typeof item.trait === 'string' &&
        typeof item.probability === 'number' &&
        ALL_TRAITS.includes(item.trait)
    );

    console.log(
      `🤖 [AI] Gemini inferred ${valid.length} traits for: "${text.slice(0, 60)}..."`,
      valid.map(t => `${t.trait}:${t.probability}`).join(', ')
    );

    return valid;
  } catch (error) {
    console.error(
      '❌ [AI] Gemini trait inference failed:',
      error.response?.data || error.message
    );
    return null;
  }
};

// ─── Fallback mock (only runs if Gemini is unavailable) ────────────────────────
// Intentionally conservative — only returns traits with strong keyword evidence,
// never penalises traits that weren't mentioned.

const NEGATION_PATTERN = /\b(not|didn't|did not|never|refused|won't|no|don't|doesn't|wasn't|weren't|can't)\b/i;

const KEYWORD_TRAIT_MAP = {
  [TRAIT_LABELS.SHARING]:        ['shar', 'gave', 'offered'],
  [TRAIT_LABELS.EMPATHY]:        ['empathy', 'comforted', 'felt', 'understood', 'upset', 'crying'],
  [TRAIT_LABELS.COMPASSION]:     ['compassion', 'kind', 'care', 'helped someone', 'comforted', 'upset'],
  [TRAIT_LABELS.HONESTY]:        ['honest', 'truth', 'admitted', 'confessed', 'lie', 'lied', 'deceit', 'fake'],
  [TRAIT_LABELS.INTEGRITY]:      ['integrity', 'right thing', 'admit', 'truth'],
  [TRAIT_LABELS.HELPFULNESS]:    ['help', 'assist', 'chores', 'support', 'cleaned', 'helped'],
  [TRAIT_LABELS.PATIENCE]:       ['patient', 'waited', 'calm', 'wait'],
  [TRAIT_LABELS.SELF_CONTROL]:   ['self-control', 'stopped', 'resisted', 'hit', 'scream', 'angry', 'tantrum', 'rule', 'waited'],
  [TRAIT_LABELS.RESILIENCE]:     ['tried again', 'kept going', "didn't give up", 'struggl', 'fail', 'mistake'],
  [TRAIT_LABELS.RESPONSIBILITY]: ['responsible', 'completed', 'task', 'duty', 'homework', 'forgot', 'rule'],
  [TRAIT_LABELS.LISTENING]:      ['listen', 'heard', 'paid attention', 'ignor', 'listened'],
  [TRAIT_LABELS.COOPERATION]:    ['cooperat', 'together', 'team', 'fight', 'argu', 'helped'],
  [TRAIT_LABELS.KINDNESS]:       ['kind', 'nice', 'generous', 'rude', 'mean', 'shared'],
  [TRAIT_LABELS.GRATITUDE]:      ['thank', 'grateful', 'appreciat'],
  [TRAIT_LABELS.RESPECT]:        ['respect', 'polite', 'disrespect', 'rude', 'listened'],
  [TRAIT_LABELS.OPTIMISM]:       ['optimis', 'positive', 'tried again', 'mistake'],
  [TRAIT_LABELS.INCLUSIVITY]:    ['includ', 'welcomed', 'left out'],
  [TRAIT_LABELS.FAIRNESS]:       ['fair', 'welcomed', 'left out'],
  [TRAIT_LABELS.ETIQUETTE]:      ['etiquette', 'manners', 'thank you', 'appreciat', 'thank'],
};

const NEGATIVE_ACTION_KEYWORDS = [
  'lie', 'lied', 'hit', 'scream', 'angry', 'tantrum',
  'rude', 'mean', 'ignor', 'fight', 'argu', 'forgot', 'disrespect', 'deceit', 'fake'
];

const mockInference = (text = '') => {
  console.log(`🤖 [AI] Running FALLBACK mock inference for: "${text}"`);

  const lower = text.toLowerCase();
  const isNegated = NEGATION_PATTERN.test(lower);
  const isIntrinsicallyNegative = NEGATIVE_ACTION_KEYWORDS.some(kw => lower.includes(kw));

  const results = [];

  // KEY FIX: only return traits that actually matched a keyword — never return all 19
  Object.values(TRAIT_LABELS).forEach(label => {
    const keywords = KEYWORD_TRAIT_MAP[label] || [];
    const matched = keywords.some(kw => lower.includes(kw));

    if (!matched) return; // skip unmatched traits entirely

    const shouldBePositive = isNegated === isIntrinsicallyNegative;
    const probability = shouldBePositive ? 0.88 : 0.12;

    results.push({ trait: label, probability });
  });

  if (results.length > 0) {
    console.log('🤖 [AI] Mock matched traits:', results.map(t => `${t.trait}:${t.probability}`).join(', '));
  } else {
    console.log('🤖 [AI] Mock matched no traits — observation has no scoreable impact');
  }

  return results;
};

// ─── Public export ─────────────────────────────────────────────────────────────

export const inferTraitsFromText = async (text = '') => {
  if (!text || typeof text !== 'string') return [];

  // Try Gemini first
  const geminiResult = await inferTraitsWithGemini(text);
  if (geminiResult !== null) return geminiResult;

  // Gemini unavailable — use conservative mock
  return mockInference(text);
};