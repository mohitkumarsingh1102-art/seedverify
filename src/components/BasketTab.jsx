import React, { useMemo, useState } from 'react';
import { BookmarkPlus, Calculator, Check, Sprout } from 'lucide-react';
import { BIHAR_DISTRICTS, CROP_PLANS, LAND_UNITS } from '../data/biharAgriData.js';
import { calculateInputBasket, saveBasketOffline } from '../utils/verifyEngine.js';

export default function BasketTab({
  district,
  setDistrict,
  crop,
  setCrop,
  condition,
  setCondition,
  onBasketsUpdated
}) {
  const [unit, setUnit] = useState('kattha');
  const [quantity, setQuantity] = useState('20');
  const [savedToast, setSavedToast] = useState(false);

  const basket = useMemo(
    () =>
      calculateInputBasket({
        districtName: district,
        cropId: crop,
        condition,
        unit,
        quantity
      }),
    [district, crop, condition, unit, quantity]
  );

  function handleSaveBasket() {
    const updated = saveBasketOffline({
      districtName: basket.district.name,
      zone: basket.district.zone,
      cropName: basket.crop.name,
      condition,
      plotLabel: `${basket.quantity} ${basket.unitLabel} (${basket.acres} Acres)`,
      recommendedTotalCost: basket.recommendedTotalCost,
      estimatedSavings: basket.estimatedSavings,
      items: basket.items,
      recommendedVarieties: basket.recommendedVarieties
    });
    onBasketsUpdated(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  return (
    <>
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Calculator size={18} />
              Exact Input Basket & Cost Optimizer
            </h2>
            <p className="card-subtitle">
              Convert Kattha / Bigha / Acre into exact bags & save 20–30% on over-applied NPK.
            </p>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="field">
            <label htmlFor="basket-district">District (Bihar)</label>
            <select
              id="basket-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              {BIHAR_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} — {d.floodRisk}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="basket-crop">Crop</label>
            <select id="basket-crop" value={crop} onChange={(e) => setCrop(e.target.value)}>
              {Object.values(CROP_PLANS).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.season})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-3">
          <div className="field">
            <label htmlFor="basket-qty">Plot Size</label>
            <input
              id="basket-qty"
              type="number"
              min="0.5"
              step="0.5"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="basket-unit">Bihar Land Unit</label>
            <select id="basket-unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
              {Object.entries(LAND_UNITS).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="basket-cond">Plot Condition</label>
            <select
              id="basket-cond"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option value="normal">Normal Irrigated</option>
              <option value="flood">Flood-Prone / Tal</option>
              <option value="drought">Rainfed / Drought</option>
            </select>
          </div>
        </div>

        <p style={{ margin: '8px 0 0', fontSize: '0.78rem', color: 'var(--muted)' }}>
          Converted area: <strong>{basket.acres} Acres</strong> • {LAND_UNITS[unit].note} •{' '}
          {basket.district.zone}
        </p>
      </section>

      <section className="savings-strip">
        <div>
          <div style={{ fontSize: '0.76rem', color: '#cfe0d3', textTransform: 'uppercase', fontWeight: 700 }}>
            Exact Govt-MRP Input Cost
          </div>
          <div className="savings-amount">₹{basket.recommendedTotalCost.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '0.76rem', color: '#dbe9df' }}>
            Typical unguided dealer spend: ₹{basket.typicalUnguidedCost.toLocaleString('en-IN')}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="badge pass" style={{ background: '#e8b931', color: '#14331d', marginLeft: 'auto' }}>
            SAVE ~₹{basket.estimatedSavings.toLocaleString('en-IN')}
          </span>
          <div style={{ marginTop: 8 }}>
            <button type="button" className="btn btn-gold btn-sm" onClick={handleSaveBasket}>
              {savedToast ? <Check size={15} /> : <BookmarkPlus size={15} />}
              {savedToast ? 'Saved Offline!' : 'Save Basket Offline'}
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Sprout size={18} />
            Recommended Bihar Certified Varieties
          </h3>
        </div>
        {basket.recommendedVarieties.map((v) => (
          <div key={v.name} className="basket-row">
            <div>
              <strong style={{ fontSize: '0.9rem' }}>{v.name}</strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{v.note}</div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <span className="badge pass">{v.duration}</span>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 3 }}>{v.source}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="card-header">
          <h3 className="card-title">Exact Market Shopping List</h3>
        </div>
        {basket.items.map((item) => (
          <div key={item.name} className="basket-row">
            <div>
              <strong style={{ fontSize: '0.9rem' }}>{item.name}</strong>
              <div style={{ fontSize: '0.79rem', color: 'var(--forest)' }}>{item.packsLabel}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{item.tip}</div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <strong style={{ fontSize: '0.92rem' }}>{item.qtyLabel}</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                ~₹{item.cost.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
