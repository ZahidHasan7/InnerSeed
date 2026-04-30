import axios from 'axios';
import { INSIGHT_TYPES } from '@/enums/insight.enum';

const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const generateLocalSmartSummary = (childName, traitDeltas) => {
  if (!traitDeltas || traitDeltas.length === 0) {
    return getRandomItem([
      `Based on today's observations, ${childName} is maintaining a steady developmental path. Keep up the great work!`,
      `${childName} is showing consistent character across the board today. Stay observant as they continue to grow.`,
      `A stable day for ${childName}! It is wonderful to see them navigating their daily routines so reliably.`
    ]);
  }

  const positives = traitDeltas.filter(d => d.delta > 0).map(d => d.trait);
  const negatives = traitDeltas.filter(d => d.delta < 0).map(d => d.trait);

  if (positives.length > 0 && negatives.length > 0) {
    const pStr = positives.slice(0, 2).join(' and ');
    const nStr = negatives.slice(0, 2).join(' and ');
    return getRandomItem([
      `Today, ${childName} showed progress in ${pStr}, though they faced some challenges with ${nStr}. Focus on reinforcing the positives!`,
      `We noticed some great growth in ${pStr}, balanced with a few hurdles in ${nStr}. Every day is a learning experience!`,
      `It was a mixed day: ${childName} excelled in ${pStr} but struggled slightly with ${nStr}. Your steady guidance is exactly what they need.`
    ]);
  } else if (positives.length > 0) {
    const pStr = positives.slice(0, 2).join(' and ');
    return getRandomItem([
      `We noticed wonderful growth in ${pStr} today! ${childName} is really blossoming in these areas.`,
      `What a great day! ${childName} showed significant improvement in ${pStr}. Keep encouraging these beautiful behaviors!`,
      `The progress in ${pStr} is heartening to see. ${childName} is developing a very strong foundation here.`
    ]);
  } else if (negatives.length > 0) {
    const nStr = negatives.slice(0, 2).join(' and ');
    return getRandomItem([
      `Today was a bit of a challenging day for ${childName} regarding ${nStr}. Stay patient; these are normal developmental steps.`,
      `${childName} faced some hurdles with ${nStr} today. Your consistent and gentle support will help them navigate through this period.`,
      `We observed some temporary setbacks in ${nStr}. Remember that growth isn't always linear, and your support is their best anchor.`
    ]);
  }

  return `Based on today's session, ${childName} is continuing to build their unique character. Every day is a new step in their growth!`;
};

const generateHFSummaryFallback = async (prompt = '') => {
  const hfToken = process.env.HUGGINGFACE_API_KEY;
  if (!hfToken) return null;

  try {
    const url = 'https://api-inference.huggingface.co/models/facebook/bart-large-cnn';
    const response = await axios.post(url, {
      inputs: prompt,
      parameters: { max_length: 100, min_length: 30 }
    }, {
      headers: { Authorization: `Bearer ${hfToken}` },
      timeout: 15000
    });
    return response.data?.[0]?.summary_text;
  } catch (error) {
    console.warn("⚠️ [HF-Summary] Fallback failed:", error.message);
    return null;
  }
};

export const generateTraitInsightMessage = async ({
  childName,
  trait,
  type,
  totalDelta,
  avgDelta,
  observationCount,
  recentTrend,
}) => {
  const apiKey = process.env.GEMINI_API_KEY;

  const trendDescription = recentTrend.map(d => (d > 0 ? `+${d}` : `${d}`)).join(", ");
  const direction =
    totalDelta > 0 ? "positive growth" :
    totalDelta < 0 ? "a decline" :
    "stability";

  const prompt = `
    You are writing a warm, specific insight for a parent about their child's character development.

    Child's name: ${childName}
    Trait being assessed: ${trait}
    Overall trend: ${direction}
    Total score change: ${totalDelta > 0 ? "+" : ""}${totalDelta} across ${observationCount} observations
    Average change per observation: ${avgDelta}
    Recent observation deltas (last 5): ${trendDescription}
    Status: ${type}

    Write ONE sentence (max 20 words) that is:
    - Specific to the "${trait}" trait and the data above
    - Warm and encouraging even when flagging a challenge
    - Different each time — avoid generic phrases like "showing growth" or "needs focus"
    - Written directly to the parent (use "${childName}" not "your child")

    Return only the sentence, no quotes, no extra text.
  `;

  if (apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    try {
      const response = await axios.post(
        url,
        { contents: [{ parts: [{ text: prompt }] }] },
        { timeout: 8000 }
      );
      const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text.trim();
    } catch (error) {
      console.error(
        `❌ [Gemini] generateTraitInsightMessage failed for trait "${trait}":`,
        error.response?.data || error.message
      );
    }
  } else {
    console.warn("⚠️ [Gemini] GEMINI_API_KEY not set — falling back to local message");
  }

  const sign = totalDelta > 0 ? "+" : "";
  if (type === INSIGHT_TYPES.IMPROVING)
    return `${childName}'s ${trait} has improved steadily (${sign}${totalDelta} over ${observationCount} sessions) — keep reinforcing this!`;
  if (type === INSIGHT_TYPES.REGRESSING)
    return `${childName}'s ${trait} has dipped recently (${totalDelta} over ${observationCount} sessions) — some extra attention here would help.`;
  return `${childName}'s ${trait} is holding steady across ${observationCount} observations.`;
};

export const generateQuestionnaireSummary = async (childName = "Your child", traitDeltas = []) => {
  const apiKey = process.env.GEMINI_API_KEY;

  const prompt = `
    Context: A parent completed a developmental check-in for their child ${childName}.
    Trait changes:
    ${traitDeltas.map(d => `- ${d.trait}: ${d.delta > 0 ? '+' : ''}${d.delta}`).join("\n")}

    Task: Write a warm, encouraging, 2-3 sentence summary for the parent.
    Highlight strengths and gently mention areas for development.
    Always use the child's name "${childName}" — never say "your child".
  `;

  if (apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    try {
      const response = await axios.post(
        url,
        { contents: [{ parts: [{ text: prompt }] }] },
        { timeout: 8000 }
      );
      const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text.trim();
    } catch (error) {
      console.error("❌ [Gemini] generateQuestionnaireSummary failed:", error.response?.data || error.message);
    }
  } else {
    console.warn("⚠️ [Gemini] GEMINI_API_KEY not set — falling back for questionnaire summary");
  }

  const hfSummary = await generateHFSummaryFallback(prompt);
  if (hfSummary) return hfSummary.trim();

  return generateLocalSmartSummary(childName, traitDeltas);
};

export const generateComprehensiveSummary = async (childName = "Your child", traits = {}, insights = [], currentDeltas = []) => {
  const apiKey = process.env.GEMINI_API_KEY;

  const negativeTraitNames = new Set((currentDeltas || []).filter(d => d.delta < 0).map(d => d.trait));

  // Separate all traits into positive and negative by cumulative score
  const allTraitEntries = Object.entries(traits || {});
  const positiveTraits = allTraitEntries.filter(([, score]) => score > 0).sort(([, a], [, b]) => b - a);
  const negativeTraits = allTraitEntries.filter(([, score]) => score <= 0).sort(([, a], [, b]) => a - b);

  // Top traits = highest scoring positives; if none exist, use least-negative as "relative strengths"
  const topTraits = positiveTraits.length > 0
    ? positiveTraits.slice(0, 5)
    : allTraitEntries.sort(([, a], [, b]) => b - a).slice(0, 3); // least bad = relative strength

  const recentChallenges = Array.from(negativeTraitNames);
  const cumulativeChallenges = negativeTraits.slice(0, 3).map(([t]) => t);

  const prompt = `
    Context: A comprehensive developmental review for ${childName}.
    Child's name: ${childName} (always use this name, never say "your child")
    
    Cumulative trait scores (higher = stronger):
    ${allTraitEntries.map(([t, s]) => `- ${t}: ${s}`).join("\n")}
    
    Recent session challenges: ${recentChallenges.join(", ") || "none"}
    Cumulative areas needing support: ${cumulativeChallenges.join(", ") || "none"}
    Longitudinal insights: ${insights.slice(0, 3).map(i => i.message).join(". ")}

    Task: Write a 2-paragraph developmental status report.
    - Paragraph 1: Acknowledge ${childName}'s relative strengths based on the scores above.
    - Paragraph 2: Name the 1-2 specific traits most needing support and give one concrete parenting tip.
    - Always use "${childName}" by name. Be warm, specific, and avoid generic phrases.
  `;

  if (apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    try {
      const response = await axios.post(
        url,
        { contents: [{ parts: [{ text: prompt }] }] },
        { timeout: 12000 }
      );
      const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text.trim();
    } catch (error) {
      console.error("❌ [Gemini] generateComprehensiveSummary failed:", error.response?.data || error.message);
    }
  } else {
    console.warn("⚠️ [Gemini] GEMINI_API_KEY not set — falling back for comprehensive summary");
  }

  const hfSummary = await generateHFSummaryFallback(prompt);
  if (hfSummary) return hfSummary.trim();

  // Smart local fallback — handles all-negative case properly
  const topTraitNames = topTraits.map(([t]) => t);
  const challengeNames = recentChallenges.length > 0 ? recentChallenges : cumulativeChallenges;

  let report = "";

  if (positiveTraits.length > 0) {
    report = getRandomItem([
      `${childName} is building strong foundations in ${topTraitNames.slice(0, 3).join(', ')}. `,
      `We're seeing consistent positive behavior from ${childName} in ${topTraitNames.slice(0, 3).join(', ')}. `,
      `${childName} shows real strength in ${topTraitNames.slice(0, 3).join(', ')} — these are wonderful qualities to nurture. `
    ]);
  } else {
    // All-negative case: acknowledge the difficulty honestly and warmly
    report = getRandomItem([
      `${childName} is going through a challenging developmental phase right now, and that is completely normal. `,
      `Every child has difficult periods, and ${childName} is working through one right now — your patience makes all the difference. `,
      `${childName} is navigating some real challenges at the moment, which shows there is important growth happening beneath the surface. `
    ]);
  }

  if (challengeNames.length > 0) {
    const cStr = challengeNames.slice(0, 2).join(' and ');
    report += getRandomItem([
      `The areas that need the most support right now are ${cStr}. Try short, calm conversations after incidents rather than in the moment — ${childName} will respond better when emotions have settled.`,
      `${childName} needs extra guidance with ${cStr} right now. Consistent routines and positive reinforcement for small wins will help build confidence in these areas.`,
      `Focusing on ${cStr} will make the biggest difference for ${childName}. Small, daily moments of connection and clear, kind boundaries are the most effective tools you have.`
    ]);
  } else {
    report += `Keep providing diverse opportunities for ${childName} to explore, connect, and grow — your consistent presence is their greatest asset.`;
  }

  return report;
};