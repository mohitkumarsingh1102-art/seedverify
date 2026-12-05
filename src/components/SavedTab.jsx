import React, { useState } from 'react';
import { CloudOff, RefreshCw, ShoppingBasket, Trash2 } from 'lucide-react';
import {
  deleteSavedBasket,
  updateOfflineQueue,
  verifyInputLabel
} from '../utils/verifyEngine.js';

export default function SavedTab({
  queue,
  onQueueUpdated,
  baskets,
  onBasketsUpdated,
  isOffline
}) {
  const [syncingId, setSyncingId] = useState(null);

  async function handleSyncScan(item) {
    if (isOffline) return;
    setSyncingId(item.id);
    try {
      const upgraded = await verifyInputLabel({
        imageBase64: item.imageBase64,
        mimeType: item.mimeType,
        rawText: item.rawText,
        dealerPrice: item.dealerPrice,
        district: item.district,
        crop: item.crop,
        condition: item.condition,
        isOffline: false
      });
      const updated = queue.map((q) =>
        q.id === item.id
          ? {
              ...q,
              status: 'synced',
              syncedSummary: upgraded.summary,
              syncedVerdict: upgraded.verdict,
              syncedEngine: upgraded.engine
            }
          : q
      );
      updateOfflineQueue(updated);
      onQueueUpdated(updated);
    } finally {
      setSyncingId(null);
    }
  }

  function handleRemoveQueue(id) {
    const next = queue.filter((q) => q.id !== id);
    updateOfflineQueue(next);
    onQueueUpdated(next);
  }

  function handleDeleteBasket(id) {
    onBasketsUpdated(deleteSavedBasket(id));
  }

  return (
    <>
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <CloudOff size={18} />
              Offline Scan Queue ({queue.length})
            </h2>
            <p className="card-subtitle">
              Photos & label checks captured in low-signal fields sync with AI when online.
            </p>
          </div>
        </div>

        {queue.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0 }}>
            No offline scans queued yet. Turn on "Simulate Offline" in the top bar and verify any
            sample or photo to see offline queueing in action.
          </p>
        ) : (
          queue.map((item) => (
            <div key={item.id} className="basket-row">
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '0.88rem' }}>
                    {item.district} • {item.crop.toUpperCase()}
                  </strong>
                  <span className={`badge ${item.status === 'synced' ? 'pass' : 'warn'}`}>
                    {item.status === 'synced' ? 'SYNCED' : 'PENDING AI SYNC'}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 3 }}>
                  Offline check: {item.offlineVerdict}
                </div>
                {item.syncedSummary && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--pass-text)', marginTop: 4 }}>
                    <strong>{item.syncedVerdict}:</strong> {item.syncedSummary}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                {item.status !== 'synced' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={isOffline || syncingId === item.id}
                    onClick={() => handleSyncScan(item)}
                  >
                    <RefreshCw size={14} />
                    {syncingId === item.id ? 'Syncing...' : 'Sync AI'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleRemoveQueue(item.id)}
                  aria-label="Delete queued scan"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <ShoppingBasket size={18} />
              Saved Offline Market Baskets ({baskets.length})
            </h2>
            <p className="card-subtitle">
              Carry your exact Kattha/Bigha input list & Govt MRP rates to the dealer offline.
            </p>
          </div>
        </div>

        {baskets.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0 }}>
            No baskets saved yet. Go to <strong>Input Basket</strong> and click{' '}
            <strong>Save Basket Offline</strong>.
          </p>
        ) : (
          baskets.map((b) => (
            <div key={b.id} className="basket-row">
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '0.9rem' }}>
                  {b.cropName} — {b.districtName}
                </strong>
                <div style={{ fontSize: '0.79rem', color: 'var(--muted)' }}>
                  {b.plotLabel} • Cost: ₹{b.recommendedTotalCost.toLocaleString('en-IN')} (Saves ~₹
                  {b.estimatedSavings.toLocaleString('en-IN')})
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--forest)', marginTop: 4 }}>
                  {b.items.map((i) => `${i.name}: ${i.qtyLabel}`).join(' | ')}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleDeleteBasket(b.id)}
                aria-label="Delete saved basket"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </section>
    </>
  );
}
