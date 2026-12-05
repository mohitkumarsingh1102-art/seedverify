import {
  BIHAR_DISTRICTS,
  CROP_PLANS,
  GOVT_FERTILISER_MRP,
  LAND_UNITS
} from '../data/biharAgriData.js';

const QUEUE_KEY = 'seedverify_offline_queue_v1';
const BASKETS_KEY = 'seedverify_saved_baskets_v1';
const GEMINI_KEY_STORAGE = 'seedverify_user_gemini_key';

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setSavedGeminiKey(key) {
  try {
    if (key && key.trim()) {
      localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // Ignore storage quota errors on basic devices
  }
}

export function getOfflineQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveToOfflineQueue(entry) {
  const existing = getOfflineQueue();
  const next = [{ ...entry, id: `scan-${Date.now()}`, createdAt: new Date().toISOString() }, ...existing].slice(0, 15);
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
  } catch {
    // Drop oldest image payload if storage is tight on low-end phones
    const trimmed = next.map((item, idx) => (idx > 2 ? { ...item, imagePreview: null } : item));
    localStorage.setItem(QUEUE_KEY, JSON.stringify(trimmed));
  }
  return next;
}

export function updateOfflineQueue(list) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
  } catch {
    // Ignore
  }
}

export function getSavedBaskets() {
  try {
    return JSON.parse(localStorage.getItem(BASKETS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveBasketOffline(basket) {
  const existing = getSavedBaskets();
  const next = [{ ...basket, id: `basket-${Date.now()}`, savedAt: new Date().toISOString() }, ...existing].slice(0, 10);
  try {
    localStorage.setItem(BASKETS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function deleteSavedBasket(id) {
  const next = getSavedBaskets().filter((b) => b.id !== id);
  try {
    localStorage.setItem(BASKETS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

/**
 * Computes exact Bihar plot input quantities, bag counts, official MRP cost,
 * and savings versus typical unguided over-application.
 */
export function calculateInputBasket({ districtName, cropId, condition, unit, quantity }) {
  const safeQty = Math.max(0.1, Number(quantity) || 1);
  const unitInfo = LAND_UNITS[unit] || LAND_UNITS.kattha;
  const acres = safeQty * unitInfo.acresPerUnit;
  const crop = CROP_PLANS[cropId] || CROP_PLANS.paddy;
  const district = BIHAR_DISTRICTS.find((d) => d.name === districtName) || BIHAR_DISTRICTS[0];

  const seedKg = Number((crop.seedRateKgPerAcre * acres).toFixed(1));
  const ureaKg = Number((crop.ureaKgPerAcre * acres).toFixed(1));
  const dapKg = Number((crop.dapKgPerAcre * acres).toFixed(1));
  const mopKg = Number((crop.mopKgPerAcre * acres).toFixed(1));
  const zincKg = Number((crop.zincKgPerAcre * acres).toFixed(1));

  const ureaBags = Math.max(0.25, Number((ureaKg / 45).toFixed(2)));
  const dapBags = Math.max(0.25, Number((dapKg / 50).toFixed(2)));
  const mopBags = Math.max(0.2, Number((mopKg / 50).toFixed(2)));

  const seedCost = Math.round(seedKg * crop.seedPricePerKg);
  const ureaCost = Math.round((ureaKg / 45) * 266.5);
  const dapCost = Math.round((dapKg / 50) * 1350);
  const mopCost = Math.round((mopKg / 50) * 1650);
  const zincCost = Math.round(zincKg * crop.zincPricePerKg);

  const recommendedTotalCost = seedCost + ureaCost + dapCost + mopCost + zincCost;
  const typicalUnguidedCost = Math.round(
    seedCost * 1.12 + (ureaCost + dapCost + mopCost) * crop.typicalSpendMultiplier + zincCost
  );
  const estimatedSavings = Math.max(0, typicalUnguidedCost - recommendedTotalCost);

  const recommendedVarieties =
    crop.varietiesByCondition[condition] || crop.varietiesByCondition.normal;

  return {
    district,
    crop,
    condition,
    unitLabel: unitInfo.label,
    quantity: safeQty,
    acres: Number(acres.toFixed(3)),
    items: [
      {
        name: `Certified ${crop.name} Seed`,
        qtyLabel: `${seedKg} kg`,
        packsLabel: `${recommendedVarieties[0].name} (or ${recommendedVarieties[1]?.name || recommendedVarieties[0].name})`,
        cost: seedCost,
        tip: 'Verify blue/white BSSCA tag & <= 9 month germination test'
      },
      {
        name: 'Neem-Coated Urea (46% N)',
        qtyLabel: `${ureaKg} kg`,
        packsLabel: `${ureaBags} bags (45 kg @ ₹266.50 MRP)`,
        cost: ureaCost,
        tip: 'Split into 2–3 top dressings; never apply full dose at sowing'
      },
      {
        name: 'DAP (18-46-0)',
        qtyLabel: `${dapKg} kg`,
        packsLabel: `${dapBags} bags (50 kg @ ₹1,350 MRP)`,
        cost: dapCost,
        tip: 'Apply as basal dose near root zone during sowing'
      },
      {
        name: 'MOP / Potash (0-0-60)',
        qtyLabel: `${mopKg} kg`,
        packsLabel: `${mopBags} bags (50 kg @ ₹1,650 MRP)`,
        cost: mopCost,
        tip: 'Strengthens stem against Bihar flood lodging & grain weight'
      },
      {
        name: 'Zinc Sulphate (21% Zn)',
        qtyLabel: `${zincKg} kg`,
        packsLabel: 'Basal soil micronutrient',
        cost: zincCost,
        tip: 'Prevents Khaira disease in Bihar alluvial soils'
      }
    ],
    recommendedTotalCost,
    typicalUnguidedCost,
    estimatedSavings,
    recommendedVarieties
  };
}

/**
 * Deterministic Offline Rule Engine for Bihar seed packets and fertiliser bags.
 * Works with zero internet or when Gemini API key is absent.
 */
export function runOfflineLabelVerification({
  rawText = '',
  dealerPrice = '',
  district = 'Patna',
  crop = 'paddy',
  condition = 'normal',
  hasImage = false
}) {
  const text = `${rawText} ${dealerPrice ? `Dealer Price Rs ${dealerPrice}` : ''}`.trim();
  const lower = text.toLowerCase();

  const isFertiliser =
    lower.includes('dap') ||
    lower.includes('urea') ||
    lower.includes('mop') ||
    lower.includes('npk') ||
    lower.includes('18-46-0') ||
    lower.includes('46% n') ||
    lower.includes('fertiliser') ||
    lower.includes('fertilizer');

  const redFlags = [];
  const dealerQuestions = [];

  // Extract lot / batch
  const lotMatch = text.match(/(?:lot|batch)\s*(?:no\.?|number|#)?\s*[:\-]?\s*([A-Z0-9\-\/]+)/i);
  const lotNumber = lotMatch ? lotMatch[1] : 'Not Detected';
  if (!lotMatch || /n\/a|none|missing|torn/i.test(lotNumber)) {
    redFlags.push('Missing or unreadable Lot / Batch Number — cannot claim compensation if crop fails.');
  }

  // Extract germination %
  const germMatch = text.match(/germination[^0-9]*([0-9]{2,3})\s*%/i);
  const germPct = germMatch ? Number(germMatch[1]) : null;
  if (!isFertiliser) {
    if (germPct === null) {
      redFlags.push('Germination % is not printed on the label (mandatory under Indian Seeds Act).');
    } else if (germPct < 75) {
      redFlags.push(`Printed germination (${germPct}%) is below Bihar minimum certification standard.`);
    }
  }

  // Check expiry / validity year or month
  let expiryStatus = 'Check physical stamp on packet';
  const validMatch = text.match(/valid\s*upto\s*[:\-]?\s*([0-9]{1,2}[-\/][A-Za-z0-9]{2,3}[-\/][0-9]{2,4})/i);
  if (validMatch) {
    const parsedDate = Date.parse(validMatch[1].replace(/-/g, ' '));
    const refTime = Date.parse('2026-12-05');
    if (!Number.isNaN(parsedDate)) {
      if (parsedDate < refTime) {
        expiryStatus = `EXPIRED (${validMatch[1]})`;
        redFlags.push(`Seed test expired on ${validMatch[1]}. Old seed loses vigour rapidly in Bihar humidity.`);
      } else {
        expiryStatus = `Valid until ${validMatch[1]}`;
      }
    } else {
      expiryStatus = `Printed: ${validMatch[1]}`;
    }
  } else if (!isFertiliser) {
    redFlags.push('No "Valid Upto" test date detected — verify germination test is within 9 months.');
  }

  // Check certification / registration
  const hasCertification =
    lower.includes('bssca') ||
    lower.includes('certified') ||
    lower.includes('brbn') ||
    lower.includes('icar') ||
    lower.includes('fco') ||
    lower.includes('iffco') ||
    lower.includes('kribhco');

  if (!hasCertification) {
    redFlags.push('No recognised certification body (BSSCA / BRBN / ICAR / FCO) detected on text.');
  }

  if (lower.includes('unregistered') || lower.includes('unknown') || lower.includes('2x yield')) {
    redFlags.push('Exaggerated marketing claim or unregistered packer detected.');
  }

  // Fertiliser MRP check
  let priceAssessment = 'Verify against printed MRP and ask for pucca cash memo.';
  if (isFertiliser) {
    const matchedFert = GOVT_FERTILISER_MRP.find((f) =>
      lower.includes(f.id) || lower.includes(f.name.split(' ')[0].toLowerCase())
    );
    const quotedMatch = text.match(/(?:quoted|dealer|asking)[^0-9]*([0-9]{3,4})/i);
    const quoted = dealerPrice ? Number(dealerPrice) : quotedMatch ? Number(quotedMatch[1]) : null;
    if (matchedFert) {
      if (quoted && quoted > matchedFert.govtMrp + 20) {
        redFlags.push(
          `Dealer quote ₹${quoted} exceeds Govt statutory MRP ₹${matchedFert.govtMrp} (${matchedFert.bagWeightKg} kg) by ₹${Math.round(
            quoted - matchedFert.govtMrp
          )}.`
        );
        priceAssessment = `OVERCHARGED: Quoted ₹${quoted} vs Govt MRP ₹${matchedFert.govtMrp}.`;
      } else {
        priceAssessment = `Official Govt MRP for ${matchedFert.name} (${matchedFert.bagWeightKg} kg) is ₹${matchedFert.govtMrp}.`;
      }
    }
  } else {
    const perKgMatch = text.match(/rs\.?\s*([0-9]{2,4})\s*\/\s*kg/i);
    const ratePerKg = perKgMatch ? Number(perKgMatch[1]) : null;
    if (crop === 'wheat' && ratePerKg && ratePerKg > 75) {
      redFlags.push(`Wheat seed at ₹${ratePerKg}/kg is unusually expensive (certified Bihar wheat is ₹42–55/kg).`);
      priceAssessment = `Overpriced at ₹${ratePerKg}/kg (fair certified range: ₹42–55/kg).`;
    } else if (ratePerKg) {
      priceAssessment = `₹${ratePerKg}/kg — within normal Bihar certified seed range if tag is genuine.`;
    }
  }

  // Bihar agro-climatic zone & flood/drought fit
  const districtObj = BIHAR_DISTRICTS.find((d) => d.name === district) || BIHAR_DISTRICTS[0];
  let biharZoneFit = `${districtObj.name} (${districtObj.zone}) — `;
  if (condition === 'flood' && lower.includes('sub-1')) {
    biharZoneFit += 'Excellent match! Swarna Sub-1 tolerates up to 14 days of submergence.';
  } else if (condition === 'flood' && !isFertiliser) {
    biharZoneFit += 'Confirm submergence / waterlogging tolerance before sowing in flood-prone plots.';
  } else if (condition === 'drought' && (lower.includes('sahbhagi') || lower.includes('hi 1563') || lower.includes('dbw 252'))) {
    biharZoneFit += 'Strong moisture-stress match for rainfed/late-sown conditions.';
  } else {
    biharZoneFit += `Checked for ${CROP_PLANS[crop]?.name || crop} under ${condition} plot conditions.`;
  }

  // Verdict
  let verdict = 'VERIFIED FIT';
  let verdictLevel = 'pass';
  if (redFlags.length >= 2 || lower.includes('expired') || expiryStatus.startsWith('EXPIRED')) {
    verdict = 'HIGH RISK — DO NOT BUY';
    verdictLevel = 'danger';
  } else if (redFlags.length === 1 || (!text && hasImage)) {
    verdict = 'CAUTION — CHECK DEALER';
    verdictLevel = 'warn';
  }

  if (!text && hasImage) {
    redFlags.push(
      'Running in Offline Field Mode: photo saved to Offline Queue for AI Vision OCR once network returns. Perform the physical tag checks below before paying.'
    );
  }

  dealerQuestions.push(
    'Show the stitched BSSCA Blue/White Certification Tag and verify the Lot Number matches the printed bill.',
    isFertiliser
      ? 'Confirm PoS machine Aadhaar-linked billing at statutory Govt MRP without forced bundle items.'
      : 'Confirm date of germination test is within the last 9 months and bag seal is untampered.'
  );

  // Extract detected name
  let detectedName = isFertiliser ? 'Fertiliser Bag' : `${CROP_PLANS[crop]?.name || 'Crop'} Seed Packet`;
  const varietyMatch = text.match(/variety\s*[:\-]\s*([^\n|]+)/i);
  if (varietyMatch) {
    detectedName = varietyMatch[1].trim();
  } else if (lower.includes('dap')) {
    detectedName = 'DAP (18-46-0) Fertiliser';
  } else if (lower.includes('urea')) {
    detectedName = 'Neem-Coated Urea (46% N)';
  }

  const summary =
    verdictLevel === 'pass'
      ? `${detectedName} passes Bihar certification, validity, and pricing checks for ${districtObj.name}. Always collect a pucca bill with Lot No. ${lotNumber}.`
      : verdictLevel === 'danger'
        ? `Stop before paying: ${redFlags[0]} Ask for a certified BRBN/BSSCA-tagged alternative.`
        : `${detectedName} needs manual verification at the shop: ${redFlags[0] || 'confirm lot number and bill.'}`;

  return {
    verdict,
    verdictLevel,
    productType: isFertiliser ? 'Fertiliser Bag' : 'Seed Packet',
    detectedName,
    lotNumber,
    germinationOrGrade: isFertiliser
      ? lower.includes('18-46-0')
        ? '18% N - 46% P2O5 - 0% K'
        : 'Verify N-P-K % on FCO print'
      : germPct !== null
        ? `${germPct}% Germination`
        : 'Not Printed',
    expiryStatus,
    priceAssessment,
    biharZoneFit,
    redFlags,
    dealerQuestions,
    summary,
    engine: 'Offline Agronomic Rule Engine (Zero-Data)'
  };
}

/**
 * Hybrid Verification:
 * 1. If offline/simulated offline -> immediately run Offline Engine & return offlineQueued flag if image attached.
 * 2. If online + user supplied Gemini API key in Settings -> call Gemini directly.
 * 3. If online without user key -> try /api/verify serverless endpoint; if unavailable, fall back seamlessly to Offline Engine.
 */
export async function verifyInputLabel({
  imageBase64,
  mimeType,
  rawText,
  dealerPrice,
  district,
  crop,
  condition,
  isOffline
}) {
  if (isOffline) {
    return {
      ...runOfflineLabelVerification({
        rawText,
        dealerPrice,
        district,
        crop,
        condition,
        hasImage: Boolean(imageBase64)
      }),
      wasOffline: true
    };
  }

  const userKey = getSavedGeminiKey();
  const payload = {
    imageBase64,
    mimeType,
    rawText: `${rawText || ''}${dealerPrice ? `\nDealer Quoted Price: Rs. ${dealerPrice}` : ''}`.trim(),
    district,
    crop,
    condition,
    referenceDate: '2026-12-05'
  };

  // Option A: Direct browser call if user entered their own Gemini API key in Settings
  if (userKey) {
    try {
      const prompt = `You are SeedVerify Bihar, an expert agronomist helping farmers in Bihar, India verify seed packets and fertiliser bags before buying.
Return ONLY valid JSON with keys: verdict ("VERIFIED FIT" | "CAUTION — CHECK DEALER" | "HIGH RISK — DO NOT BUY"), verdictLevel ("pass" | "warn" | "danger"), productType, detectedName, lotNumber, germinationOrGrade, expiryStatus, priceAssessment, biharZoneFit, redFlags (array), dealerQuestions (array), summary.
Context: District=${district}, Crop=${crop}, Field Condition=${condition}, Date=2026-12-05.
Bihar Govt Fertiliser MRPs: Urea 45kg=Rs 266.50, DAP 50kg=Rs 1350, MOP 50kg=Rs 1650.`;

      const parts = [{ text: prompt }];
      if (payload.rawText) parts.push({ text: `Label / Dealer Details:\n${payload.rawText}` });
      if (imageBase64) {
        parts.push({ inline_data: { mime_type: mimeType || 'image/jpeg', data: imageBase64 } });
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          userKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
          })
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return { ...JSON.parse(text), engine: 'Gemini 2.5 Flash (Live Key)' };
        }
      }
    } catch {
      // Fall through to server / offline fallback
    }
  }

  // Option B: Try deployed Vercel /api/verify proxy
  try {
    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.verdict) return data;
    }
  } catch {
    // Fall through cleanly to local engine
  }

  // Option C: Guaranteed instant fallback (no API key needed to evaluate/demo)
  return runOfflineLabelVerification({
    rawText,
    dealerPrice,
    district,
    crop,
    condition,
    hasImage: Boolean(imageBase64)
  });
}
