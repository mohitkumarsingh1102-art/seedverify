# SeedVerify Bihar — AI Seed & Fertiliser Verifier + Exact Input Optimizer

**Built for PromptWars x Quad Patna (Hack2Skill | Google for Developers | Quad AI)**  
**Crop Cycle Stage:** `01 Sourcing` — Choosing and buying the right seeds, fertilisers, and inputs at the right price from trusted sellers.

---

## The Problem in Bihar
Every sowing season, farmers in Bihar lose significant income before a seed even hits the soil:
1. **Spurious / Expired Seeds:** Uncertified packets without valid Bihar State Seed Certification Agency (BSSCA) tags, expired 9-month germination tests, or missing Lot numbers.
2. **Fertiliser Overpricing & Over-Application:** Dealers charging premiums above statutory Govt FCO MRP (e.g., Urea 45 kg = ₹266.50, DAP 50 kg = ₹1,350), and farmers over-applying Nitrogen/Phosphorus due to unfamiliarity with *Kattha/Bigha* to scientific dose conversions.
3. **Field Connectivity & Basic Phones:** Farmers stand at village agro-shops on budget Android phones with patchy 2G/4G signal.

---

## What SeedVerify Bihar Does (Pick One. Go Deep.)

1. **AI Seed & Fertiliser Label Verifier (`Verify Label`)**
   - Snap a photo or paste bag text (+ optional dealer price ₹).
   - **Hybrid AI + Offline Rule Engine:** Uses **Google Gemini 2.5 Flash** (via serverless `/api/verify` or optional in-app API key) for multimodal label OCR & reasoning when online, and automatically falls back to a built-in **Offline Agronomic Rule Engine** when internet drops.
   - Outputs a clear verdict (`VERIFIED FIT`, `CAUTION — CHECK DEALER`, or `HIGH RISK — DO NOT BUY`), Lot/Batch check, 9-month germination expiry check, Govt MRP comparison, Bihar agro-zone fit, red flags, and exact questions to ask the dealer.
   - Includes **3 one-click sample Bihar packet scenarios** for instant evaluation.

2. **Exact Input Basket & Cost Optimizer (`Input Basket`)**
   - Converts **Bihar standard Kattha, Bigha, Decimal, and Acre** into exact kg and bag counts for **Seed, Neem-Coated Urea (45 kg), DAP (50 kg), MOP (50 kg), and Zinc Sulphate** for Bihar's top crops (**Paddy, Wheat, Maize, Potato, Lentil/Masoor**).
   - Recommends district- and plot-condition-specific Bihar certified varieties (**Swarna Sub-1** for North Bihar flood belts, **Sahbhagi Dhan** for drought-prone South Bihar, **DBW 187**, **Shaktiman-5**, **HUL 57**, etc.).
   - Shows **Estimated ₹ Savings** vs. typical unguided over-application and lets the farmer **Save Basket Offline**.

3. **Offline Bihar Varieties & Govt MRP Directory (`Bihar Guide`)**
   - Searchable, 100% offline-cached reference of certified varieties, official Govt statutory fertiliser MRPs, and a 5-second physical BSSCA blue/white tag inspection checklist.

4. **Offline Scan Queue & Sync (`Saved & Sync`)**
   - Photos/scans taken with zero signal are stored locally and can be synced with AI once connectivity returns.

---

## Built for Real Farmers in Bihar
- **Basic Smartphones:** Lightweight React + Vite PWA (~190 KB total bundle), single-column mobile layout, large tap targets, high-contrast outdoor palette.
- **Patchy Internet:** Service Worker (`public/sw.js`) caches app shell & Bihar reference data; `localStorage` persists scan queue and saved market baskets; top-bar **Online AI / Offline Mode** pill lets anyone test offline behavior immediately.
- **English UI & Documentation:** Built completely in English for clarity and evaluation.

---

## Quick Start (Local)

```bash
npm install
npm run dev
```

Optional environment variable for live server-side Gemini Vision:
```bash
GEMINI_API_KEY=your_google_gemini_api_key
```
*(Works out of the box even without an API key via the built-in Offline Agronomic Rule Engine and sample scenarios; users can also add a Gemini key inside the app's Settings modal.)*

## Deployment (Vercel)
```bash
npm run build
npx vercel --prod
```
