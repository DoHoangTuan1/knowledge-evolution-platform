import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/* =====================================================
   EMBEDDING
===================================================== */
export async function generateEmbedding(text) {
  try {
    const result = await genAI.embedContent({
      model: 'text-embedding-004',
      content: text,
    });

    return result.embedding.values;
  } catch (err) {
    console.error('Embedding error:', err);
    return [];
  }
}

/* =====================================================
   COSINE SIMILARITY
===================================================== */
export function cosineSimilarity(vecA, vecB) {
  if (!vecA?.length || !vecB?.length) return 0;
  if (vecA.length !== vecB.length) {
    throw new Error('Vector size mismatch');
  }

  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);

  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (magnitudeA * magnitudeB);
}

/* =====================================================
   CHANGE SUMMARY
===================================================== */
export async function generateChangeSummary(oldContent, newContent) {
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
    });

    const prompt = `You are an expert at analyzing document changes.

Compare these two versions of an article and provide a concise summary.

OLD VERSION:
${oldContent.slice(0, 2000)}

NEW VERSION:
${newContent.slice(0, 2000)}

Provide 2-3 sentences explaining:
- Key additions/removals
- Whether meaning changed
- Type of change (minor/major)

Be factual and concise.`;

    const result = await model.generateContent(prompt);

    return result.response?.text?.() || 'No summary generated';
  } catch (err) {
    console.error('Change summary error:', err);
    return 'Error generating summary';
  }
}

/* =====================================================
   HELPER: SAFE JSON PARSE
===================================================== */
function safeParseJSON(text, fallback) {
  try {
    const cleaned = text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    return JSON.parse(cleaned);
  } catch {
    return fallback;
  }
}

/* =====================================================
   HELPER: SEARCH WIKIPEDIA
===================================================== */
async function searchWikipedia(query) {
  try {
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query
      )}&format=json&origin=*`
    );

    const searchData = await searchRes.json();
    const firstResult = searchData?.query?.search?.[0];

    if (!firstResult) return null;

    const title = firstResult.title;

    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        title
      )}`
    );

    if (!summaryRes.ok) return null;

    const summaryData = await summaryRes.json();

    return {
      extract: summaryData.extract || '',
      url: summaryData.content_urls?.desktop?.page || '',
    };
  } catch (err) {
    console.error('Wikipedia search error:', err);
    return null;
  }
}

/* =====================================================
   CREDIBILITY CHECK
===================================================== */
export async function checkCredibility(content) {
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
  });

  /* -------- Step 1: Extract claims -------- */
  let claims = [];

  try {
    const extractPrompt = `Extract 3-5 key factual claims from this text.

Return ONLY a JSON array of strings.

Text:
${content.slice(0, 2000)}

Example:
["claim 1", "claim 2"]`;

    const result = await model.generateContent(extractPrompt);
    const text = result.response?.text?.() || '';

    claims = safeParseJSON(text, []);
  } catch (err) {
    console.error('Claim extraction error:', err);
  }

  if (!Array.isArray(claims) || claims.length === 0) {
    return [
      {
        claim: 'No claims extracted',
        verdict: 'uncertain',
        explanation: 'Extraction failed',
        source: '',
      },
    ];
  }

  /* -------- Step 2: Verify claims -------- */
  const results = [];

  for (const claim of claims.slice(0, 3)) {
    try {
      const wiki = await searchWikipedia(claim);

      const verifyPrompt = `Determine if the claim is supported by the Wikipedia info.

CLAIM:
"${claim}"

WIKIPEDIA:
"${wiki?.extract?.slice(0, 500) || 'No data'}"

Return ONLY JSON:
{
  "verdict": "supported" | "unsupported" | "uncertain",
  "explanation": "one short sentence"
}`;

      const verifyResult = await model.generateContent(verifyPrompt);
      const verifyText = verifyResult.response?.text?.() || '';

      const verification = safeParseJSON(verifyText, {
        verdict: 'uncertain',
        explanation: 'Parsing failed',
      });

      results.push({
        claim,
        verdict: verification.verdict || 'uncertain',
        explanation: verification.explanation || 'No explanation',
        source: wiki?.url || '',
      });
    } catch (err) {
      results.push({
        claim,
        verdict: 'uncertain',
        explanation: 'Verification failed',
        source: '',
      });
    }
  }

  return results;
}