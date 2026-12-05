import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Calculator,
  Download,
  ScanSearch,
  Settings,
  Sprout,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import ScannerTab from './components/ScannerTab.jsx';
import BasketTab from './components/BasketTab.jsx';
import GuideTab from './components/GuideTab.jsx';
import SavedTab from './components/SavedTab.jsx';
import {
  getOfflineQueue,
  getSavedBaskets,
  getSavedGeminiKey,
  setSavedGeminiKey
} from './utils/verifyEngine.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('scan');
  const [district, setDistrict] = useState('Darbhanga');
  const [crop, setCrop] = useState('paddy');
  const [condition, setCondition] = useState('flood');

  const [browserOffline, setBrowserOffline] = useState(!navigator.onLine);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const isOffline = browserOffline || simulatedOffline;

  const [queue, setQueue] = useState(() => getOfflineQueue());
  const [baskets, setBaskets] = useState(() => getSavedBaskets());
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => getSavedGeminiKey());

  useEffect(() => {
    const goOnline = () => setBrowserOffline(false);
    const goOffline = () => setBrowserOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const pendingCount = queue.filter((q) => q.status !== 'synced').length + baskets.length;

  function handleSaveKey(e) {
    e.preventDefault();
    setSavedGeminiKey(apiKeyInput);
    setShowSettings(false);
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-row">
          <div className="brand">
            <div className="brand-badge">
              <Sprout size={20} />
            </div>
            <div>
              <h1>SeedVerify Bihar</h1>
              <p>Stage 01 Sourcing • Offline-First AI Verifier</p>
            </div>
          </div>

          <div className="status-actions">
            <button
              type="button"
              className={`status-pill ${isOffline ? 'offline' : 'online'}`}
              onClick={() => setSimulatedOffline((prev) => !prev)}
              title="Tap to toggle Offline Field Mode simulation"
            >
              {isOffline ? <WifiOff size={13} /> : <Wifi size={13} />}
              {isOffline ? 'Offline Mode' : 'Online AI'}
            </button>
            <a
              href="/seedverify-bihar-source.zip"
              download="seedverify-bihar-source.zip"
              className="icon-btn"
              aria-label="Download Source Code"
              title="Download full source code (.zip)"
              style={{ textDecoration: 'none' }}
            >
              <Download size={17} />
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setShowSettings(true)}
              aria-label="AI Settings"
              title="Configure optional Gemini API key"
            >
              <Settings size={17} />
            </button>
          </div>
        </div>

        <div className="offline-banner">
          <span>
            {isOffline
              ? 'Field Offline Active: Cached Bihar varieties, Kattha/Bigha planner & scan queue active.'
              : 'Tip: Tap "Online AI" pill anytime to test field offline mode with zero signal.'}
          </span>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'scan' && (
          <ScannerTab
            district={district}
            setDistrict={setDistrict}
            crop={crop}
            setCrop={setCrop}
            condition={condition}
            setCondition={setCondition}
            isOffline={isOffline}
            onQueueUpdated={setQueue}
          />
        )}

        {activeTab === 'basket' && (
          <BasketTab
            district={district}
            setDistrict={setDistrict}
            crop={crop}
            setCrop={setCrop}
            condition={condition}
            setCondition={setCondition}
            onBasketsUpdated={setBaskets}
          />
        )}

        {activeTab === 'guide' && <GuideTab />}

        {activeTab === 'saved' && (
          <SavedTab
            queue={queue}
            onQueueUpdated={setQueue}
            baskets={baskets}
            onBasketsUpdated={setBaskets}
            isOffline={isOffline}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Primary navigation">
        <button
          type="button"
          className={`nav-btn ${activeTab === 'scan' ? 'active' : ''}`}
          onClick={() => setActiveTab('scan')}
        >
          <ScanSearch size={19} />
          Verify Label
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'basket' ? 'active' : ''}`}
          onClick={() => setActiveTab('basket')}
        >
          <Calculator size={19} />
          Input Basket
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'guide' ? 'active' : ''}`}
          onClick={() => setActiveTab('guide')}
        >
          <BookOpen size={19} />
          Bihar Guide
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          <Bookmark size={19} />
          Saved & Sync
          {pendingCount > 0 && <span className="nav-count">{pendingCount}</span>}
        </button>
      </nav>

      {showSettings && (
        <div className="modal-backdrop" onClick={() => setShowSettings(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h3 className="card-title">Live Gemini Vision Settings</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowSettings(false)}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: '0.83rem', color: 'var(--muted)', marginTop: 0 }}>
              SeedVerify works out-of-the-box via server API or the built-in Offline Bihar Rule
              Engine. Optionally paste your own Google Gemini API key below for direct browser
              multimodal photo OCR.
            </p>
            <form onSubmit={handleSaveKey}>
              <div className="field">
                <label htmlFor="gemini-key-input">Gemini API Key (Optional)</label>
                <input
                  id="gemini-key-input"
                  type="password"
                  placeholder="AIza..."
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Settings
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setApiKeyInput('');
                    setSavedGeminiKey('');
                    setShowSettings(false);
                  }}
                >
                  Clear Key
                </button>
              </div>
            </form>
            <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <a
                href="/seedverify-bihar-source.zip"
                download="seedverify-bihar-source.zip"
                className="btn btn-gold"
                style={{ width: '100%', textDecoration: 'none' }}
              >
                <Download size={16} />
                Download Full Source Code (.zip)
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
