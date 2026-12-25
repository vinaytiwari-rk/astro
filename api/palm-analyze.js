/**
 * Vercel Serverless Function: Online AI Vision Palm Analyzer
 * Uses Gemini 2.5 Flash via server-side GEMINI_API_KEY environment variable
 * (never exposed in client JS/APK). Returns strict Samudrika Shastra structured JSON.
 */

const ALLOWED_ORIGINS = new Set([
  'https://astrovibeav.vercel.app',
  'https://localhost',
  'http://localhost',
  'http://localhost:5173',
  'capacitor://localhost',
]);

const SYSTEM_PROMPT = `You are an expert Samudrika Shastra & Cheiromancy palm image analyst.
Carefully inspect the provided photograph of a human hand/palm.

STRICT HONESTY RULES:
1. If the image does NOT show a clear open palm (e.g., plain paper, wall, dark room, fist, back of hand, blurry image, random object), set "isPalmVisible": false and explain briefly in "qualityWarningEn" and "qualityWarningHi". Never invent lines on a non-palm image.
2. Only describe lines and signs you can actually observe in the photo. If a line (like Sun, Marriage, Health, Travel, or Fate) is faint or not clearly visible, set its strength to "Not Clearly Visible", featureStatus to "unavailable", confidence to 0, and points to [].
3. Normalized coordinates (x, y) are in [0.0..1.0] relative to the full image width/height (origin top-left). Only include "points" (3 to 6 points along the real visible crease) when that line is actually visible.
4. Detect whether the photographed palm is the person's "left" or "right" hand anatomically (thumb on left side facing camera = right hand? Wait: hold your own palm facing a camera: RIGHT hand palm facing camera has thumb on LEFT side of the photo; LEFT hand palm facing camera has thumb on RIGHT side of the photo. Double-check carefully!).
5. Respond with ONLY valid JSON matching the exact schema below, with no markdown fences or extra text.

JSON SCHEMA:
{
  "isPalmVisible": boolean,
  "qualityWarningEn": string | null,
  "qualityWarningHi": string | null,
  "detectedHand": "left" | "right",
  "handType": "earth" | "air" | "fire" | "water",
  "cheiroHandType": "elementary" | "square" | "spatulate" | "philosophic" | "conic" | "psychic" | "mixed",
  "palmConsistency": "soft_flabby" | "elastic_firm" | "hard",
  "thumbType": "paddle_will" | "firm_balanced" | "stiff_practical" | "flexible_back" | "short_impulsive",
  "fingerRatio": "index_longer" | "ring_longer" | "balanced",
  "handColor": "pink" | "white_pale" | "red_ruddy" | "yellow_bilious",
  "fingerKnots": "smooth" | "mental_knot" | "material_knot" | "both_knots",
  "headLineOrigin": "joined_life" | "separated_independent" | "wide_gap",
  "childrenLines": "none" | "one" | "two" | "three_plus",
  "lifeLine": "deep_long" | "forked_moon" | "short_faint" | "chained_islands",
  "headLine": "sloping_moon" | "straight_mars" | "writers_fork" | "short",
  "heartLine": "under_jupiter" | "between_jupiter_saturn" | "under_saturn" | "trident" | "drooping_head",
  "fateLine": "from_wrist_to_saturn" | "from_moon" | "from_lifeline" | "starts_after_35" | "broken_faint",
  "sunLine": "prominent_deep" | "upper_palm_only" | "subtle_absent",
  "mountVenusJupiter": "both_prominent" | "venus_dominant" | "jupiter_dominant" | "flat_moderate",
  "marriageLine": "single_deep" | "multiple_lines" | "forked_end" | "curved_down",
  "moneyTriangleDetected": boolean,
  "manibandhaCount": number,
  "minorFormations": string[],
  "signs": string[],
  "lines": [
    {
      "id": "life" | "head" | "heart" | "fate" | "sun" | "marriage" | "health" | "travel",
      "strength": "Deep & Clear" | "Moderate" | "Faint / Broken" | "Not Clearly Visible",
      "featureStatus": "observed" | "uncertain" | "unavailable",
      "confidence": number,
      "points": [{ "x": number, "y": number }]
    }
  ],
  "mounts": [
    {
      "id": "jupiter" | "saturn" | "sun" | "mercury" | "venus" | "moon" | "mars_upper" | "mars_lower" | "ketu",
      "x": number,
      "y": number,
      "score": number,
      "status": "Prominent" | "Balanced" | "Flat"
    }
  ]
}`;

function setCors(req, res) {
  const origin = req.headers?.origin || '';
  if (ALLOWED_ORIGINS.has(origin) || origin.startsWith('http://localhost:')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://astrovibeav.vercel.app');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  setCors(req, res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
      code: 'MISSING_API_KEY',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const rawDataUrl = String(body.imageDataUrl || '');
    const handHint = body.handHint === 'left' || body.handHint === 'right' ? body.handHint : 'auto';

    if (!rawDataUrl) {
      return res.status(400).json({ error: 'Missing imageDataUrl' });
    }

    const match = rawDataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid image data URL format' });
    }
    const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const base64Data = match[2];

    // Guard against huge payloads (> 6 MB base64)
    if (base64Data.length > 6_000_000) {
      return res.status(413).json({ error: 'Image too large. Please capture or resize under 4 MB.' });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const userPrompt =
      handHint === 'auto'
        ? 'Analyze this open palm photo carefully. Auto-detect whether it is the left or right hand and return the exact JSON.'
        : `Analyze this open palm photo carefully. The user indicated it may be their ${handHint} hand, but verify anatomically and return the exact JSON.`;

    const apiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: `${SYSTEM_PROMPT}\n\n${userPrompt}` },
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text().catch(() => '');
      return res.status(apiRes.status === 400 || apiRes.status === 401 || apiRes.status === 403 ? 502 : apiRes.status).json({
        error: `Vision API error (${apiRes.status})`,
        code: 'UPSTREAM_ERROR',
        detail: errText.slice(0, 240),
      });
    }

    const payload = await apiRes.json();
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) {
      return res.status(502).json({ error: 'Empty response from Vision API', code: 'EMPTY_RESPONSE' });
    }

    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleaned);
    return res.status(200).json({ ok: true, analysis: parsed });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Unexpected server error',
      code: 'SERVER_ERROR',
    });
  }
}
