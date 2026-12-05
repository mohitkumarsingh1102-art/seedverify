import React, { useState } from 'react';
import { BookOpen, Search, ShieldCheck } from 'lucide-react';
import {
  CERTIFIED_VARIETY_CATALOG,
  GOVT_FERTILISER_MRP,
  PHYSICAL_CHECKLIST
} from '../data/biharAgriData.js';

export default function GuideTab() {
  const [query, setQuery] = useState('');

  const filtered = CERTIFIED_VARIETY_CATALOG.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.crop.toLowerCase().includes(q) ||
      item.variety.toLowerCase().includes(q) ||
      item.zone.toLowerCase().includes(q) ||
      item.trait.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <ShieldCheck size={18} />
              5-Second Fake-Seed & Tag Check (Offline)
            </h2>
            <p className="card-subtitle">
              Quick physical verification at the village agro-dealer counter.
            </p>
          </div>
        </div>
        {PHYSICAL_CHECKLIST.map((step, index) => (
          <div key={step.title} className="basket-row">
            <div>
              <strong style={{ fontSize: '0.88rem' }}>
                {index + 1}. {step.title}
              </strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 2 }}>
                {step.detail}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Govt Statutory Fertiliser MRP (Bihar)</h2>
            <p className="card-subtitle">Never pay black-market premiums above official bag MRP.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fertiliser</th>
                <th>Bag</th>
                <th>Govt MRP</th>
                <th>Field Check</th>
              </tr>
            </thead>
            <tbody>
              {GOVT_FERTILISER_MRP.map((f) => (
                <tr key={f.id}>
                  <td>
                    <strong>{f.name}</strong>
                  </td>
                  <td>{f.bagWeightKg} kg</td>
                  <td>
                    <strong style={{ color: 'var(--pass-text)' }}>₹{f.govtMrp}</strong>
                  </td>
                  <td style={{ color: 'var(--muted)' }}>{f.checkTip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <BookOpen size={18} />
              Bihar Certified Varieties Directory
            </h2>
            <p className="card-subtitle">Cached 100% offline for Paddy, Wheat, Maize, Potato & Lentil.</p>
          </div>
        </div>

        <div className="field" style={{ marginBottom: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              color="#4b5d50"
              style={{ position: 'absolute', left: 11, top: 12 }}
            />
            <input
              type="text"
              placeholder="Search variety, crop, flood, drought, Darbhanga..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 34 }}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Crop & Variety</th>
                <th>Zone / Key Trait</th>
                <th>Min Germ.</th>
                <th>Fair Price</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.variety}>
                  <td>
                    <strong>{row.variety}</strong>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{row.crop}</div>
                  </td>
                  <td>
                    <div>{row.trait}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{row.zone}</div>
                  </td>
                  <td>{row.minGerm}</td>
                  <td>
                    <strong>{row.priceRange}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
