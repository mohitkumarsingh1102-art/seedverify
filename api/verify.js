export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY not configured on server',
      fallbackSuggested: true
    });
  }

  try {
    const { imageBase64, mimeType, rawText, district, crop, condition, referenceDate } = req.body || {};

    const systemPrompt = `You are SeedVerify Bihar, an expert agronomist assisting farmers in Bihar, India at the sourcing/buying stage.
Analyze the provided seed packet or fertiliser bag image and/or label text. Return ONLY valid JSON with these exact keys:
{
  "verdict": "VERIFIED FIT" | "CAUTION — CHECK DEALER" | "HIGH RISK — DO NOT BUY",
  "verdictLevel": "pass" | "warn" | "danger",
  "productType": "Seed Packet" | "Fertiliser Bag" | "Unknown Input",
  "detectedName": "string",
  "lotNumber": "string",
  "germinationOrGrade": "string",
  "expiryStatus": "string",
  "priceAssessment": "string",
  "biharZoneFit": "string",
  "redFlags": ["string"],
  "dealerQuestions": ["string"],
  "summary": "2-sentence plain English verdict for a farmer"
}
Context: District=${district || 'Patna'}, Crop=${crop || 'paddy'}, Field Condition=${condition || 'normal'}, Current Date=${referenceDate || '2026-12-05'}.
Remember Bihar statutory fertiliser MRPs: Urea 45kg = Rs 266.50, DAP 50kg = Rs 1350, MOP 50kg = Rs 1650. Seed certification requires a valid BSSCA Blue/White tag or TL lot number, non-expired germination test (<=9 months), and realistic variety name.`;

    const parts = [{ text: systemPrompt }];
    if (rawText) {
      parts.push({ text: `Label / Dealer Details:\n${rawText}` });
    }
    if (imageBase64) {
      parts.push({
        inline_data: {
          mime_type: mimeType || 'image/jpeg',
          data: imageBase64
        }
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ error: 'Gemini API failed', detail: errText });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return res.status(502).json({ error: 'Empty response from Gemini' });
    }

    const parsed = JSON.parse(text);
    return res.status(200).json({ ...parsed, engine: 'Gemini 2.5 Flash (Server Live)' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Verification failed' });
  }
}
