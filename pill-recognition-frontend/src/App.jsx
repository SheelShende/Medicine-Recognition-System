import { useState, useEffect } from 'react';
import axios from 'axios';
import imageCompression from 'browser-image-compression';
import Chatbox from '../components/Chatbox';
import HomePage from './pages/HomePage';
import ScannerPage from './pages/ScannerPage';
import CabinetPage from './pages/CabinetPage';
import RecentScansPage from './pages/RecentScansPage';

const DEFAULT_RECENT_SCANS = [
  { id: 'seed-1', name: 'Ibuprofen', dose: '400mg', time: '10m ago' },
  { id: 'seed-2', name: 'Amoxicillin', dose: '500mg', time: '1h ago' },
  { id: 'seed-3', name: 'Cetirizine', dose: '10mg', time: 'Today' },
];

const DEFAULT_CABINET = [
  { id: 'cab-1', name: 'Vitamin D3', schedule: '1 tablet daily', taken: true, starred: true },
  { id: 'cab-2', name: 'Gentle Iron', schedule: '2 capsules with meals', taken: false, starred: false },
];

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [topSearch, setTopSearch] = useState('');

  // Scanner & Chat State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [identifiedDrug, setIdentifiedDrug] = useState('Ibuprofen');
  const [queuedPrompt, setQueuedPrompt] = useState(null);
  const [threadsByDrug, setThreadsByDrug] = useState({});

  // Persisted Recent Scans & Medicine Cabinet
  const [recentScans, setRecentScans] = useState(() => {
    try {
      const saved = localStorage.getItem('sagerx_recent_scans');
      return saved ? JSON.parse(saved) : DEFAULT_RECENT_SCANS;
    } catch {
      return DEFAULT_RECENT_SCANS;
    }
  });

  const [cabinet, setCabinet] = useState(() => {
    try {
      const saved = localStorage.getItem('sagerx_cabinet');
      return saved ? JSON.parse(saved) : DEFAULT_CABINET;
    } catch {
      return DEFAULT_CABINET;
    }
  });

  useEffect(() => {
    localStorage.setItem('sagerx_recent_scans', JSON.stringify(recentScans));
  }, [recentScans]);

  useEffect(() => {
    localStorage.setItem('sagerx_cabinet', JSON.stringify(cabinet));
  }, [cabinet]);

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToRecentScans = (drugName, label = 'Scanned Rx') => {
    if (!drugName || drugName.toLowerCase() === 'unknown') return;
    setRecentScans((prev) => {
      const filtered = prev.filter((item) => item.name.toLowerCase() !== drugName.toLowerCase());
      return [
        { id: Date.now().toString(), name: drugName, dose: label, time: 'Just now' },
        ...filtered,
      ].slice(0, 15);
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    setIsScanning(true);

    try {
      const options = {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1024,
        useWebWorker: true,
      };

      const compressedFile = await imageCompression(selectedFile, options);
      const formData = new FormData();
      formData.append('file', compressedFile, selectedFile.name);

      const response = await axios.post('http://localhost:8000/scan-pill/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const detected = response.data.identified_drug || response.data.drug_name;
      if (detected) {
        setIdentifiedDrug(detected);
        addToRecentScans(detected, 'Vision Scan');
      }
    } catch (error) {
      console.error('Scanning failed:', error);
      alert('Failed to scan medication. Make sure the backend is running.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleManualDrugSelect = (drugName) => {
    setIdentifiedDrug(drugName);
    addToRecentScans(drugName, 'Manual Lookup');
  };

  const handleOpenDrugInChat = (drugName) => {
    setIdentifiedDrug(drugName);
    navigateTo('scanner');
  };

  const handleTopSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = topSearch.trim();
    if (!cleaned) return;
    handleManualDrugSelect(cleaned);
    setTopSearch('');
    navigateTo('scanner');
  };

  // Cabinet Helpers
  const isInCabinet = cabinet.some(
    (item) => item.name.toLowerCase() === (identifiedDrug || '').toLowerCase()
  );

  const handleAddToCabinet = (drugName, schedule = 'As directed') => {
    if (!drugName || drugName.toLowerCase() === 'unknown') return;
    const exists = cabinet.some((c) => c.name.toLowerCase() === drugName.toLowerCase());
    if (exists) return;
    setCabinet((prev) => [
      { id: Date.now().toString(), name: drugName, schedule, taken: false, starred: false },
      ...prev,
    ]);
  };

  const handleToggleActiveInCabinet = () => {
    if (!identifiedDrug || identifiedDrug.toLowerCase() === 'unknown') return;
    if (isInCabinet) {
      setCabinet((prev) =>
        prev.filter((item) => item.name.toLowerCase() !== identifiedDrug.toLowerCase())
      );
    } else {
      handleAddToCabinet(identifiedDrug, 'As directed');
    }
  };

  const handleTriggerInteraction = (drugB) => {
    setQueuedPrompt({
      id: Date.now(),
      text: `Are there any known drug interactions, contraindications, or safety precautions when taking ${identifiedDrug} together with ${drugB}?`,
    });
  };

  const pageLabels = {
    home: 'Home Overview',
    recent: 'Recent Scans',
    scanner: 'Scanner & AI Chat',
    cabinet: 'Medicine Cabinet',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F4F5F0' }}>
      {/* LEFT FOREST SAGE DASHBOARD ICON RAIL */}
      <aside
        style={{
          width: '82px',
          backgroundColor: '#2D4337',
          color: '#FCFDF9',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '1.5rem 0',
          position: 'sticky',
          top: 0,
          height: '100vh',
          flexShrink: 0,
          zIndex: 40,
          boxShadow: '4px 0 20px rgba(31, 45, 36, 0.08)',
        }}
      >
        {/* Brand Logo (Clicks back to Home) */}
        <button
          type="button"
          onClick={() => navigateTo('home')}
          title="SageRx Home"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'center',
            marginBottom: '2.5rem',
            padding: 0,
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '13px',
              background: 'linear-gradient(135deg, #6D8B74 0%, #9BB39E 100%)',
              color: '#1F2D24',
              fontWeight: '800',
              fontSize: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.35rem auto',
            }}
          >
            S
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', letterSpacing: '0.4px', color: '#DCE1D5' }}>
            SageRx
          </span>
        </button>

        {/* Dashboard Page Icons */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', flex: 1 }}>
          <SidebarIconButton
            label="Home"
            active={activePage === 'home'}
            onClick={() => navigateTo('home')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
              <path d="M9 21v-6h6v6" />
            </svg>
          </SidebarIconButton>

          <SidebarIconButton
            label="Recent Scans"
            badge={recentScans.length}
            active={activePage === 'recent'}
            onClick={() => navigateTo('recent')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l3 2" />
            </svg>
          </SidebarIconButton>

          <SidebarIconButton
            label="Scanner & Chat"
            active={activePage === 'scanner'}
            onClick={() => navigateTo('scanner')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <line x1="7" y1="12" x2="17" y2="12" />
            </svg>
          </SidebarIconButton>

          <SidebarIconButton
            label="Medicine Cabinet"
            badge={cabinet.length}
            active={activePage === 'cabinet'}
            onClick={() => navigateTo('cabinet')}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="7" width="18" height="14" rx="3" />
              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="12" y1="11" x2="12" y2="17" />
              <line x1="9" y1="14" x2="15" y2="14" />
            </svg>
          </SidebarIconButton>
        </nav>

        {/* Bottom Status Dot */}
        <div
          title="openFDA + Gemini RAG Ready"
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: '#7FB089',
            boxShadow: '0 0 8px #7FB089',
          }}
        />
      </aside>

      {/* RIGHT WORKSPACE AREA */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* CLEAN TOP UTILITY BAR */}
        <header
          style={{
            padding: '1.15rem 2.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            borderBottom: '1px solid #E4E8DD',
            backgroundColor: 'rgba(244, 245, 240, 0.9)',
            backdropFilter: 'blur(8px)',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          {/* Global Medication Search (Opens Scanner & Chat) */}
          <form
            onSubmit={handleTopSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#EFECE3',
              border: '1px solid #DFD9C8',
              borderRadius: '9999px',
              padding: '0.45rem 1.1rem',
              width: '100%',
              maxWidth: '360px',
              gap: '0.6rem',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#69776D" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              placeholder="Search medication & open chat..."
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                color: '#1F2D24',
                fontSize: '0.88rem',
                width: '100%',
              }}
            />
          </form>

          {/* Current Page Indicator + Live Pipeline Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#56655B' }}>
              {pageLabels[activePage]}
            </span>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.78rem',
                fontWeight: '600',
                color: '#2D4337',
                backgroundColor: '#FCFDF9',
                border: '1px solid #DCE1D5',
                padding: '0.38rem 0.9rem',
                borderRadius: '9999px',
              }}
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#4A8B5E' }} />
              openFDA RAG Ready
            </div>
          </div>
        </header>

        {/* ACTIVE PAGE VIEWPORT */}
        <main
          style={{
            flex: 1,
            width: '100%',
            maxWidth: '1320px',
            margin: '0 auto',
            padding: '2rem 2.25rem 3.5rem 2.25rem',
          }}
        >
          {activePage === 'home' && (
            <HomePage
              onNavigate={navigateTo}
              identifiedDrug={identifiedDrug}
              cabinet={cabinet}
              recentScans={recentScans}
              onOpenDrugInChat={handleOpenDrugInChat}
            />
          )}

          {activePage === 'scanner' && (
            <ScannerPage
              selectedFile={selectedFile}
              previewUrl={previewUrl}
              isScanning={isScanning}
              identifiedDrug={identifiedDrug}
              isInCabinet={isInCabinet}
              onFileChange={handleFileChange}
              onScan={handleScan}
              onManualDrugSelect={handleManualDrugSelect}
              onToggleCabinet={handleToggleActiveInCabinet}
              onTriggerInteraction={handleTriggerInteraction}
              chatboxElement={
                <Chatbox
                  drugName={identifiedDrug}
                  externalPrompt={queuedPrompt}
                  threadsByDrug={threadsByDrug}
                  setThreadsByDrug={setThreadsByDrug}
                />
              }
            />
          )}

          {activePage === 'cabinet' && (
            <CabinetPage
              cabinet={cabinet}
              onAddMedication={handleAddToCabinet}
              onToggleTaken={(id) =>
                setCabinet((prev) => prev.map((m) => (m.id === id ? { ...m, taken: !m.taken } : m)))
              }
              onToggleStar={(id) =>
                setCabinet((prev) => prev.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)))
              }
              onUpdateSchedule={(id, nextSchedule) =>
                setCabinet((prev) =>
                  prev.map((m) => (m.id === id ? { ...m, schedule: nextSchedule } : m))
                )
              }
              onRemoveMedication={(id) =>
                setCabinet((prev) => prev.filter((m) => m.id !== id))
              }
              onOpenInChat={handleOpenDrugInChat}
            />
          )}

          {activePage === 'recent' && (
            <RecentScansPage
              recentScans={recentScans}
              cabinet={cabinet}
              identifiedDrug={identifiedDrug}
              onOpenInChat={handleOpenDrugInChat}
              onSaveToCabinet={(drugName) => handleAddToCabinet(drugName, 'As directed')}
              onDeleteScan={(id) => setRecentScans((prev) => prev.filter((s) => s.id !== id))}
              onClearHistory={() => setRecentScans([])}
              onGoToScanner={() => navigateTo('scanner')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function SidebarIconButton({ label, badge, active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`sagerx-rail-btn ${active ? 'active' : ''}`}
      style={{
        position: 'relative',
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        border: 'none',
        backgroundColor: active ? '#6D8B74' : 'transparent',
        color: active ? '#FCFDF9' : '#B8C4BA',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        boxShadow: active ? '0 6px 14px rgba(15, 28, 21, 0.28)' : 'none',
      }}
    >
      {children}

      {/* Small Counter Dot for Cabinet / Recent Scans */}
      {typeof badge === 'number' && badge > 0 && (
        <span
          style={{
            position: 'absolute',
            top: '5px',
            right: '5px',
            minWidth: '16px',
            height: '16px',
            padding: '0 4px',
            borderRadius: '9999px',
            backgroundColor: active ? '#FCFDF9' : '#526E5D',
            color: active ? '#2D4337' : '#FCFDF9',
            fontSize: '0.62rem',
            fontWeight: '800',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {badge}
        </span>
      )}

      {/* Hover Tooltip */}
      <span className="sagerx-rail-tooltip">{label}</span>
    </button>
  );
}