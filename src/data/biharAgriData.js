export const BIHAR_DISTRICTS = [
  { name: 'Patna', zone: 'Zone IIIB (South-West Alluvial)', floodRisk: 'Moderate (Tal/Diara)' },
  { name: 'Nalanda', zone: 'Zone IIIB (South-West Alluvial)', floodRisk: 'Low-Moderate' },
  { name: 'Gaya', zone: 'Zone IIIB (South-West Alluvial)', floodRisk: 'Drought-Prone' },
  { name: 'Rohtas', zone: 'Zone IIIB (South-West Alluvial)', floodRisk: 'Low (Canal Irrigated)' },
  { name: 'Bhagalpur', zone: 'Zone IIIA (South-East Alluvial)', floodRisk: 'Moderate (Ganga Belt)' },
  { name: 'Muzaffarpur', zone: 'Zone I (North-West Alluvial)', floodRisk: 'High (Flood-Prone)' },
  { name: 'Vaishali', zone: 'Zone I (North-West Alluvial)', floodRisk: 'Moderate-High' },
  { name: 'Saran (Chhapra)', zone: 'Zone I (North-West Alluvial)', floodRisk: 'High (Diara Belt)' },
  { name: 'East Champaran', zone: 'Zone I (North-West Alluvial)', floodRisk: 'High (Flood-Prone)' },
  { name: 'Begusarai', zone: 'Zone I (North-West Alluvial)', floodRisk: 'Moderate-High' },
  { name: 'Darbhanga', zone: 'Zone II (North-East Alluvial)', floodRisk: 'Very High (Submergence)' },
  { name: 'Purnea', zone: 'Zone II (North-East Alluvial)', floodRisk: 'High (Kosi-Seemanchal)' }
];

export const LAND_UNITS = {
  kattha: { label: 'Kattha (Bihar Std)', acresPerUnit: 0.03125, note: '20 Kattha = 1 Bigha (~0.625 Acre)' },
  bigha: { label: 'Bigha (Bihar Std)', acresPerUnit: 0.625, note: '1 Bigha = 20 Kattha (~0.625 Acre)' },
  decimal: { label: 'Decimal', acresPerUnit: 0.01, note: '100 Decimal = 1 Acre' },
  acre: { label: 'Acre', acresPerUnit: 1, note: '1 Acre = 32 Kattha (~1.6 Bigha)' }
};

export const GOVT_FERTILISER_MRP = [
  {
    id: 'urea',
    name: 'Neem-Coated Urea (46% N)',
    bagWeightKg: 45,
    govtMrp: 266.5,
    typicalOvercharge: 340,
    checkTip: 'Fixed statutory MRP ₹266.50 per 45 kg bag across India. Refuse loose unsealed bags.'
  },
  {
    id: 'dap',
    name: 'DAP (18-46-0)',
    bagWeightKg: 50,
    govtMrp: 1350,
    typicalOvercharge: 1550,
    checkTip: 'Official MRP ₹1,350 per 50 kg bag. Do not confuse with lower-P NPK complexes.'
  },
  {
    id: 'mop',
    name: 'MOP / Potash (0-0-60)',
    bagWeightKg: 50,
    govtMrp: 1650,
    typicalOvercharge: 1850,
    checkTip: 'Verify red crystalline/granular look and FCO registration number on the bag.'
  },
  {
    id: 'npk123216',
    name: 'NPK Complex (12-32-16)',
    bagWeightKg: 50,
    govtMrp: 1470,
    typicalOvercharge: 1680,
    checkTip: 'Contains 12% N, 32% P, 16% K. Useful when skipping separate MOP basal dose.'
  },
  {
    id: 'ssp',
    name: 'Single Super Phosphate (SSP 16% P)',
    bagWeightKg: 50,
    govtMrp: 520,
    typicalOvercharge: 650,
    checkTip: 'Budget phosphorus + sulphur source; ideal for pulses (Masoor) and oilseeds.'
  }
];

export const CROP_PLANS = {
  paddy: {
    id: 'paddy',
    name: 'Paddy (Rice)',
    season: 'Kharif (June–July Sowing)',
    seedRateKgPerAcre: 16,
    seedPricePerKg: 52,
    // Recommended per acre nutrient bags (basal + top dress)
    ureaKgPerAcre: 95,
    dapKgPerAcre: 52,
    mopKgPerAcre: 27,
    zincKgPerAcre: 10,
    zincPricePerKg: 85,
    // Typical unguided farmer over-application factor (excess Urea/DAP)
    typicalSpendMultiplier: 1.28,
    varietiesByCondition: {
      normal: [
        { name: 'Rajendra Mahsuri-1', duration: '145–150 days', source: 'RPCAU Pusa', note: 'High-yield irrigated lowland/medium land' },
        { name: 'Sabour Sampann', duration: '135–140 days', source: 'BAU Sabour', note: 'Bacterial blight tolerant, fine grain' }
      ],
      flood: [
        { name: 'Swarna Sub-1', duration: '140–145 days', source: 'ICAR / BAU', note: 'Survives 12–14 days complete submergence (North Bihar)' },
        { name: 'Sabour Jalmagna', duration: '150+ days', source: 'BAU Sabour', note: 'Deep-water & Tal/Diara flood belts' }
      ],
      drought: [
        { name: 'Sahbhagi Dhan', duration: '105–110 days', source: 'ICAR / CRRI', note: 'Best for rainfed/upland South Bihar (Gaya/Nawada)' },
        { name: 'Sabour Ardhjal', duration: '115–120 days', source: 'BAU Sabour', note: 'Aerobic / deficit-moisture tolerant' }
      ]
    }
  },
  wheat: {
    id: 'wheat',
    name: 'Wheat',
    season: 'Rabi (Nov–Dec Sowing)',
    seedRateKgPerAcre: 45,
    seedPricePerKg: 48,
    ureaKgPerAcre: 105,
    dapKgPerAcre: 55,
    mopKgPerAcre: 27,
    zincKgPerAcre: 8,
    zincPricePerKg: 85,
    typicalSpendMultiplier: 1.26,
    varietiesByCondition: {
      normal: [
        { name: 'DBW 187 (Karan Vandana)', duration: '120–125 days', source: 'ICAR-IIWBR', note: 'Top timely-sown Bihar yielder, rust resistant' },
        { name: 'HD 2967', duration: '125–130 days', source: 'IARI', note: 'Proven all-Bihar staple for timely sowing' }
      ],
      flood: [
        { name: 'Sabour Samridhi', duration: '115–120 days', source: 'BAU Sabour', note: 'Suits Tal/Diara receding moisture after flood' },
        { name: 'HD 3249', duration: '120 days', source: 'IARI', note: 'Strong straw & eastern gangetic plains fit' }
      ],
      drought: [
        { name: 'DBW 252', duration: '118 days', source: 'ICAR', note: 'Restricted-irrigation tolerance for South Bihar' },
        { name: 'HI 1563', duration: '110–115 days', source: 'IARI', note: 'Heat & late-sown tolerant (up to Dec 25)' }
      ]
    }
  },
  maize: {
    id: 'maize',
    name: 'Maize (Rabi / Kharif)',
    season: 'Rabi (Oct–Nov) / Kharif (June)',
    seedRateKgPerAcre: 8,
    seedPricePerKg: 260,
    ureaKgPerAcre: 115,
    dapKgPerAcre: 60,
    mopKgPerAcre: 34,
    zincKgPerAcre: 10,
    zincPricePerKg: 85,
    typicalSpendMultiplier: 1.3,
    varietiesByCondition: {
      normal: [
        { name: 'Shaktiman-5', duration: '140–150 days (Rabi)', source: 'RPCAU Pusa', note: 'Quality Protein Maize (QPM), Kosi-Seemanchal star' },
        { name: 'DHM 117', duration: '130–135 days', source: 'ICAR-IIMR', note: 'High starch & cob uniformity' }
      ],
      flood: [
        { name: 'Pusa HM-4 Improved', duration: '95–100 days (Kharif)', source: 'IARI', note: 'Early harvest before peak flood window' },
        { name: 'Shaktiman-4', duration: '135–140 days', source: 'RPCAU Pusa', note: 'Strong root anchorage against lodging' }
      ],
      drought: [
        { name: 'DHM 121', duration: '95 days', source: 'ICAR', note: 'Moisture-stress tolerant hybrid' },
        { name: 'Devki (Composite)', duration: '90–95 days', source: 'RPCAU Pusa', note: 'Lower seed cost, farmer-reusable composite' }
      ]
    }
  },
  potato: {
    id: 'potato',
    name: 'Potato',
    season: 'Rabi (Oct–Nov Planting)',
    seedRateKgPerAcre: 900,
    seedPricePerKg: 32,
    ureaKgPerAcre: 120,
    dapKgPerAcre: 70,
    mopKgPerAcre: 65,
    zincKgPerAcre: 8,
    zincPricePerKg: 85,
    typicalSpendMultiplier: 1.24,
    varietiesByCondition: {
      normal: [
        { name: 'Kufri Pukhraj', duration: '75–90 days', source: 'ICAR-CPRI', note: 'Early bulking, ideal for Nalanda/Patna belt' },
        { name: 'Kufri Sindhuri', duration: '110–120 days', source: 'ICAR-CPRI', note: 'Red skin preferred in Bihar markets, good storage' }
      ],
      flood: [
        { name: 'Kufri Khyati', duration: '70–80 days', source: 'ICAR-CPRI', note: 'Early maturity on raised ridges in Tal areas' },
        { name: 'Kufri Lalit', duration: '95–105 days', source: 'ICAR-CPRI', note: 'Red-skin, late-blight tolerant for humid zones' }
      ],
      drought: [
        { name: 'Kufri Pushkar', duration: '90–100 days', source: 'ICAR-CPRI', note: 'Performs well under moderate irrigation intervals' }
      ]
    }
  },
  lentil: {
    id: 'lentil',
    name: 'Lentil (Masoor)',
    season: 'Rabi (Oct–Nov, Mokama/Tal)',
    seedRateKgPerAcre: 18,
    seedPricePerKg: 115,
    ureaKgPerAcre: 15,
    dapKgPerAcre: 40,
    mopKgPerAcre: 15,
    zincKgPerAcre: 5,
    zincPricePerKg: 85,
    typicalSpendMultiplier: 1.35,
    varietiesByCondition: {
      normal: [
        { name: 'HUL 57 (Malaviya Vishwanath)', duration: '115–125 days', source: 'BHU / ICAR', note: 'Wilt & rust resistant for Mokama-Barahiya Tal' },
        { name: 'Arun (PL 77-12)', duration: '120 days', source: 'BAU Sabour', note: 'Bihar classic bold-seeded lentil' }
      ],
      flood: [
        { name: 'KLS 218', duration: '115 days', source: 'ICAR', note: 'Suits zero-tillage utera/receding Tal moisture' },
        { name: 'Noor (BR 25)', duration: '120 days', source: 'BAU Sabour', note: 'Adapted to heavy Tal clay soils' }
      ],
      drought: [
        { name: 'PL 8', duration: '110–115 days', source: 'Pantnagar / ICAR', note: 'Strong rainfed residual-moisture yielder' }
      ]
    }
  }
};

export const CERTIFIED_VARIETY_CATALOG = [
  { crop: 'Paddy', variety: 'Swarna Sub-1', zone: 'Zone I & II (North Bihar)', trait: '14-day flood submergence tolerant', minGerm: '80%', priceRange: '₹42–55 / kg' },
  { crop: 'Paddy', variety: 'Sahbhagi Dhan', zone: 'Zone IIIB (Gaya, Nawada, Jamui)', trait: 'Short duration (105d), drought tolerant', minGerm: '80%', priceRange: '₹40–52 / kg' },
  { crop: 'Paddy', variety: 'Rajendra Mahsuri-1', zone: 'All Bihar Irrigated', trait: 'High yield (55–60 q/ha), medium-slender', minGerm: '80%', priceRange: '₹45–58 / kg' },
  { crop: 'Wheat', variety: 'DBW 187 (Karan Vandana)', zone: 'All Bihar Timely Sown', trait: 'Bio-fortified, blast & rust resistant', minGerm: '85%', priceRange: '₹42–54 / kg' },
  { crop: 'Wheat', variety: 'Sabour Samridhi', zone: 'Zone IIIA & IIIB (Tal/Diara)', trait: 'Resists lodging, good chapati quality', minGerm: '85%', priceRange: '₹40–50 / kg' },
  { crop: 'Wheat', variety: 'HI 1563', zone: 'Late Sown Bihar (Dec)', trait: 'Terminal heat tolerant', minGerm: '85%', priceRange: '₹42–52 / kg' },
  { crop: 'Maize', variety: 'Shaktiman-5', zone: 'Zone I & II (Purnea, Begusarai)', trait: 'QPM Hybrid, high protein & cob fill', minGerm: '90%', priceRange: '₹240–290 / kg' },
  { crop: 'Potato', variety: 'Kufri Sindhuri', zone: 'Nalanda, Patna, Vaishali', trait: 'Red skin, cold-storage friendly', minGerm: 'Tuber 90%', priceRange: '₹28–38 / kg' },
  { crop: 'Lentil', variety: 'HUL 57', zone: 'Mokama Tal & South Bihar', trait: 'Fusarium wilt resistant', minGerm: '75%', priceRange: '₹105–130 / kg' }
];

export const PHYSICAL_CHECKLIST = [
  {
    title: 'Look for the Blue or White Certification Tag',
    detail: 'Certified seeds carry a stitched Azure Blue tag (Bihar State Seed Certification Agency — BSSCA). Truthfully Labelled (TL) seeds must still print Lot No., Test Date, and Min. Germination %.'
  },
  {
    title: 'Check Germination Test Date (Valid <= 9 Months)',
    detail: 'Under the Seeds Act, a germination test expires 9 months from the test date. Never buy a packet whose "Valid Upto" date has passed.'
  },
  {
    title: 'Verify Statutory Fertiliser MRP on the Bag',
    detail: 'Neem-Coated Urea (45 kg) is ₹266.50 and DAP (50 kg) is ₹1,350. Dealers cannot legally charge extra "transport" above printed MRP without separate consent.'
  },
  {
    title: 'Demand a Printed / Pucca Cash Memo with Lot Number',
    detail: 'If seeds fail to germinate, compensation claims require the dealer receipt showing the exact Lot/Batch Number and crop variety.'
  }
];

export const SAMPLE_LABEL_SCENARIOS = [
  {
    id: 'sample-good-paddy',
    title: 'Sample 1: Certified Paddy Seed (Swarna Sub-1)',
    subtitle: 'Valid BSSCA Blue Tag • Flood-Tolerant Match',
    badge: 'GOOD MATCH',
    badgeType: 'pass',
    crop: 'paddy',
    district: 'Darbhanga',
    condition: 'flood',
    rawLabelText: `BIHAR STATE SEED & ORGANIC CERTIFICATION AGENCY (BSSCA)
CERTIFIED SEED - AZURE BLUE TAG
Crop: Paddy (Oryza sativa) | Variety: SWARNA SUB-1 (IET-20556)
Class: Certified (C-I) | Lot No: BHR-DBG-2026-4418
Germination (Min): 84% | Physical Purity: 98.5% | Genetic Purity: 98%
Date of Test: 18-Oct-2026 | Valid Upto: 17-Jul-2027
Net Weight: 10 kg | Max Retail Price (MRP): Rs. 480 (Rs. 48/kg)
Treated with Carbendazim (Poison - Do not use for food/feed)
Packed by: Bihar Rajya Beej Nigam (BRBN), Patna`
  },
  {
    id: 'sample-fake-wheat',
    title: 'Sample 2: Suspect "Super Gold Wheat" Packet',
    subtitle: 'Missing Lot No. • Expired Test • Overpriced',
    badge: 'HIGH RISK',
    badgeType: 'danger',
    crop: 'wheat',
    district: 'Patna',
    condition: 'normal',
    rawLabelText: `MAHA SHAKTI SUPER GOLD HYBRID WHEAT-999
"Guaranteed 2x Yield in All Soil!"
Net Weight: 10 kg | MRP: Rs. 1,150 (Rs. 115/kg)
Variety: Unknown / Proprietary Super-999
Lot No: N/A (sticker torn) | Test Date: 12-Nov-2025 | Valid Upto: 11-Aug-2026
Germination: Not Printed
Packed by: Unregistered Agro Traders (No BSSCA / TL License No.)`
  },
  {
    id: 'sample-fertiliser-dap',
    title: 'Sample 3: DAP vs Overpriced Fertiliser Bag',
    subtitle: 'Checks Govt MRP Ceiling & Crop NPK Fit',
    badge: 'CAUTION',
    badgeType: 'warn',
    crop: 'maize',
    district: 'Purnea',
    condition: 'normal',
    rawLabelText: `FERTILISER BAG - DI-AMMONIUM PHOSPHATE (DAP 18-46-0)
Subsidised By Govt. of India - Fertilizer Control Order (FCO)
Total Nitrogen (N): 18.0% | Available Phosphate (P2O5): 46.0% | Potash (K): 0%
Net Weight: 50 kg | Printed Govt MRP: Rs. 1350.00
Dealer Quoted Price: Rs. 1580.00 (Extra Rs. 230 quoted for "special grade")
Batch No: IFFCO-PRN-26-091 | Mfg: Oct-2026`
  }
];
