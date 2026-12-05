import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  Sparkles,
  Upload,
  WifiOff
} from 'lucide-react';
import {
  BIHAR_DISTRICTS,
  CROP_PLANS,
  SAMPLE_LABEL_SCENARIOS
} from '../data/biharAgriData.js';
import { saveToOfflineQueue, verifyInputLabel } from '../utils/verifyEngine.js';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve({ dataUrl: result, base64, mimeType: file.type || 'image/jpeg' });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ScannerTab({
  district,
  setDistrict,
  crop,
  setCrop,
  condition,
  setCondition,
  isOffline,
  onQueueUpdated
}) {
  const fileInputRef = useRef(null);
  const [rawText, setRawText] = useState('');
  const [dealerPrice, setDealerPrice] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [queuedNotice, setQueuedNotice] = useState('');

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const converted = await fileToBase64(file);
    setImagePreview(converted.dataUrl);
    setImageBase64(converted.base64);
    setMimeType(converted.mimeType);
    setResult(null);
    setQueuedNotice('');
  }

  async function runVerification(overridePayload) {
    const textToUse = overridePayload?.rawText ?? rawText;
    const cropToUse = overridePayload?.crop ?? crop;
    const districtToUse = overridePayload?.district ?? district;
    const conditionToUse = overridePayload?.condition ?? condition;

    if (!textToUse.trim() && !imageBase64) {
      return;
    }

    setLoading(true);
    setQueuedNotice('');
    try {
      const output = await verifyInputLabel({
        imageBase64,
        mimeType,
        rawText: textToUse,
        dealerPrice,
        district: districtToUse,
        crop: cropToUse,
        condition: conditionToUse,
        isOffline
      });
      setResult(output);

      if (isOffline) {
        const updatedQueue = saveToOfflineQueue({
          district: districtToUse,
          crop: cropToUse,
          condition: conditionToUse,
          rawText: textToUse,
          dealerPrice,
          imagePreview: imagePreview || null,
          imageBase64: imageBase64 || null,
          mimeType: mimeType || 'image/jpeg',
          offlineVerdict: output.verdict,
          status: 'pending_ai_sync'
        });
        onQueueUpdated(updatedQueue);
        setQueuedNotice('Saved to Offline Queue. Will auto-upgrade with Gemini Vision when back online.');
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSampleClick(sample) {
    setDistrict(sample.district);
    setCrop(sample.crop);
    setCondition(sample.condition);
    setRawText(sample.rawLabelText);
    setDealerPrice('');
    setImagePreview('');
    setImageBase64('');
    runVerification({
      rawText: sample.rawLabelText,
      crop: sample.crop,
      district: sample.district,
      condition: sample.condition
    });
  }

  const VerdictIcon =
    result?.verdictLevel === 'pass'
      ? CheckCircle2
      : result?.verdictLevel === 'danger'
        ? ShieldAlert
        : AlertTriangle;

  return (
    <>
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Sparkles size={18} />
              1-Tap Sample Bihar Packets
            </h2>
            <p className="card-subtitle">
              Test certified, fake/expired, and overpriced inputs instantly (online or offline).
            </p>
          </div>
        </div>
        <div className="samples-grid">
          {SAMPLE_LABEL_SCENARIOS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="sample-btn"
              onClick={() => handleSampleClick(sample)}
            >
              <span className={`badge ${sample.badgeType}`}>{sample.badge}</span>
              <strong>{sample.title}</strong>
              <span>{sample.subtitle}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Camera size={18} />
              Verify Seed Packet or Fertiliser Bag
            </h2>
            <p className="card-subtitle">
              Snap a label photo or paste bag text before paying the dealer.
            </p>
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: 12 }}>
          <div className="field">
            <label htmlFor="scan-district">District (Bihar)</label>
            <select
              id="scan-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              {BIHAR_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="scan-crop">Target Crop</label>
            <select id="scan-crop" value={crop} onChange={(e) => setCrop(e.target.value)}>
              {Object.values(CROP_PLANS).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="scan-condition">Plot Condition</label>
            <select
              id="scan-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option value="normal">Normal Irrigated</option>
              <option value="flood">Flood-Prone / Tal-Diara</option>
              <option value="drought">Rainfed / Deficit Water</option>
            </select>
          </div>
        </div>

        <div
          className="upload-box"
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          {imagePreview ? (
            <>
              <img src={imagePreview} alt="Packet preview" className="upload-preview" />
              <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                Tap to replace photo
              </span>
            </>
          ) : (
            <>
              <Upload size={22} color="#14331d" />
              <strong style={{ fontSize: '0.88rem' }}>
                Tap to Take Photo / Upload Seed or Fertiliser Bag
              </strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                Works offline too — queues photo & runs local Bihar label check
              </span>
            </>
          )}
        </div>

        <div className="grid-2" style={{ marginTop: 12 }}>
          <div className="field">
            <label htmlFor="label-text">Printed Label Text / Lot & Variety (Optional)</label>
            <textarea
              id="label-text"
              rows={4}
              placeholder="Paste or type variety, Lot No., Germination %, Valid Upto, or NPK grade..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="dealer-price">Dealer Quoted Price ₹ (Optional)</label>
            <input
              id="dealer-price"
              type="number"
              min="0"
              placeholder="e.g. 1580 for 50kg DAP bag"
              value={dealerPrice}
              onChange={(e) => setDealerPrice(e.target.value)}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
              Tip: We check quotes against Govt FCO MRP (Urea ₹266.50, DAP ₹1,350, MOP ₹1,650).
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={loading || (!rawText.trim() && !imageBase64)}
            onClick={() => runVerification()}
          >
            {isOffline ? <WifiOff size={17} /> : <Cpu size={17} />}
            {loading
              ? 'Verifying Input...'
              : isOffline
                ? 'Run Offline Check & Queue'
                : 'Verify with AI'}
          </button>
          {(rawText || imagePreview || result) && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setRawText('');
                setDealerPrice('');
                setImagePreview('');
                setImageBase64('');
                setResult(null);
                setQueuedNotice('');
              }}
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {result && (
        <section className={`card verdict-card ${result.verdictLevel}`}>
          <div className="verdict-banner">
            <div className="verdict-title">
              <VerdictIcon size={22} />
              <span>{result.verdict}</span>
            </div>
            <span className="badge pass" style={{ background: '#fff', border: '1px solid #d6d2c2', color: '#14331d' }}>
              {result.engine}
            </span>
          </div>

          <p style={{ margin: '0 0 10px', fontSize: '0.92rem', fontWeight: 500 }}>{result.summary}</p>

          {queuedNotice && (
            <div
              style={{
                background: '#fff5db',
                border: '1px solid #d9ab3a',
                borderRadius: 9,
                padding: '8px 10px',
                fontSize: '0.8rem',
                marginBottom: 10
              }}
            >
              {queuedNotice}
            </div>
          )}

          <div className="facts-grid">
            <div className="fact-box">
              <small>Detected Input</small>
              <strong>{result.detectedName}</strong>
            </div>
            <div className="fact-box">
              <small>Lot / Batch Number</small>
              <strong>{result.lotNumber}</strong>
            </div>
            <div className="fact-box">
              <small>Germination / NPK Grade</small>
              <strong>{result.germinationOrGrade}</strong>
            </div>
            <div className="fact-box">
              <small>Validity / Test Date</small>
              <strong>{result.expiryStatus}</strong>
            </div>
            <div className="fact-box">
              <small>Price Fairness</small>
              <strong>{result.priceAssessment}</strong>
            </div>
            <div className="fact-box">
              <small>Bihar Field Fit</small>
              <strong>{result.biharZoneFit}</strong>
            </div>
          </div>

          {result.redFlags?.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <strong style={{ fontSize: '0.84rem', color: '#8e1d1d' }}>
                Red Flags & Warnings
              </strong>
              <ul className="list-clean">
                {result.redFlags.map((flag, idx) => (
                  <li key={idx}>{flag}</li>
                ))}
              </ul>
            </div>
          )}

          {result.dealerQuestions?.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <strong style={{ fontSize: '0.84rem', color: 'var(--forest)' }}>
                Ask the Dealer Before Paying
              </strong>
              <ul className="list-clean">
                {result.dealerQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </>
  );
}
