import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Chatbox from '../components/Chatbox';
import imageCompression from 'browser-image-compression';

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
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [identifiedDrug, setIdentifiedDrug] = useState('Ibuprofen');
  const [searchQuery, setSearchQuery] = useState('');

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

  // Quick Interaction Checker State (1-2 scrolls down)
  const [drugB, setDrugB] = useState('');
  const [queuedPrompt, setQueuedPrompt] = useState(null);

  const fileInputRef = useRef(null);
  const chatSectionRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('sagerx_recent_scans', JSON.stringify(recentScans));
  }, [recentScans]);

  useEffect(() => {
    localStorage.setItem('sagerx_cabinet', JSON.stringify(cabinet));
  }, [cabinet]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const addToRecentScans = (drugName) => {
    if (!drugName || drugName.toLowerCase() === 'unknown') return;
    setRecentScans((prev) => {
      const filtered = prev.filter((item) => item.name.toLowerCase() !== drugName.toLowerCase());
      return [
        { id: Date.now().toString(), name: drugName, dose: 'Scanned Rx', time: 'Just now' },
        ...filtered,
      ].slice(0, 5);
    });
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
        addToRecentScans(detected);
      }
    } catch (error) {
      console.error('Scanning failed:', error);
      alert('Failed to scan medication. Make sure the backend is running.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleQuickLoad = (drugName) => {
    setIdentifiedDrug(drugName);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = searchQuery.trim();
    if (!cleaned) return;
    setIdentifiedDrug(cleaned);
    addToRecentScans(cleaned);
    setSearchQuery('');
  };

  const isInCabinet = cabinet.some(
    (item) => item.name.toLowerCase() === identifiedDrug.toLowerCase()
  );

  const toggleSaveToCabinet = () => {
    if (!identifiedDrug || identifiedDrug.toLowerCase() === 'unknown') return;
    if (isInCabinet) {
      setCabinet((prev) =>
        prev.filter((item) => item.name.toLowerCase() !== identifiedDrug.toLowerCase())
      );
    } else {
      setCabinet((prev) => [
        {
          id: Date.now().toString(),
          name: identifiedDrug,
          schedule: 'As directed',
          taken: false,
          starred: true,
        },
        ...prev,
      ]);
    }
  };

  const toggleCabinetTaken = (id) => {
    setCabinet((prev) =>
      prev.map((item) => (item.id === id ? { ...item, taken: !item.taken } : item))
    );
  };

  const toggleCabinetStar = (id) => {
    setCabinet((prev) =>
      prev.map((item) => (item.id === id ? { ...item, starred: !item.starred } : item))
    );
  };

  const handleCheckInteraction = () => {
    const secondDrug = drugB.trim();
    if (!secondDrug || !identifiedDrug) return;
    setQueuedPrompt({
      id: Date.now(),
      text: `Are there any known drug interactions, contraindications, or safety precautions when taking ${identifiedDrug} together with ${secondDrug}?`,
    });
    chatSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F4F5F0' }}>
      {/* LEFT FOREST SAGE NAVIGATION RAIL */}
      <aside
        style={{
          width: '78px',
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
          zIndex: 20,
        }}
      >
        {/* Brand Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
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
        </div>

        {/* Navigation Anchors */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
          <NavIcon href="#scanner-section" label="Pill Scanner" active>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <line x1="7" y1="12" x2="17" y2="12" />
            </svg>
          </NavIcon>

          <NavIcon href="#history-cabinet-section" label="History & Cabinet">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 15" />
            </svg>
          </NavIcon>

          <NavIcon href="#interaction-section" label="Interaction Checker">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </NavIcon>

          <NavIcon href="#architecture-section" label="System Architecture">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            </svg>
          </NavIcon>
        </nav>

        <div
          title="FDA Grounded RAG Active"
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: '#7FB089',
            boxShadow: '0 0 8px #7FB089',
          }}
        />
      </aside>

      {/* MAIN CONTENT WORKSPACE */}
      <main style={{ flex: 1, padding: '1.5rem 2rem 3.5rem 2rem', maxWidth: '1440px', margin: '0 auto' }}>
        {/* TOP UTILITY HEADER */}
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          {/* Quick Medication Search / Manual Lookup */}
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#EFECE3',
              border: '1px solid #DFD9C8',
              borderRadius: '9999px',
              padding: '0.45rem 1.1rem',
              width: '100%',
              maxWidth: '380px',
              gap: '0.6rem',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#69776D" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search or load medication..."
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                color: '#1F2D24',
                fontSize: '0.9rem',
                width: '100%',
              }}
            />
          </form>

          {/* Status & Pipeline Indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#3A5445',
                backgroundColor: '#FCFDF9',
                border: '1px solid #DCE1D5',
                padding: '0.45rem 0.95rem',
                borderRadius: '9999px',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#528B65',
                }}
              />
              openFDA + Gemini RAG Ready
            </div>
          </div>
        </header>

        {/* ABOVE-THE-FOLD 2-COLUMN DASHBOARD */}
        <section id="scanner-section" className="sagerx-top-grid">
          {/* LEFT COLUMN: SCANNER + RECENT SCANS & CABINET */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* 1. SCAN MEDICATION CARD */}
            <div
              style={{
                backgroundColor: '#FCFDF9',
                border: '1px solid #DCE1D5',
                borderRadius: '24px',
                padding: '1.75rem',
                boxShadow: '0 10px 30px -12px rgba(31, 45, 36, 0.08)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1.15rem',
                }}
              >
                <h1 style={{ fontSize: '1.35rem', fontWeight: '700', color: '#2D4337', margin: 0 }}>
                  Scan Medication
                </h1>
                <span style={{ fontSize: '0.8rem', color: '#69776D', fontWeight: '500' }}>
                  Pill, Blister Pack, or Bottle
                </span>
              </div>

              {/* Viewfinder Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '220px',
                  borderRadius: '18px',
                  border: '1.5px dashed #BFC8B4',
                  backgroundColor: '#E9ECE4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  marginBottom: '1.25rem',
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />

                {/* Viewfinder Corner Reticles */}
                <ReticleCorner pos="topLeft" />
                <ReticleCorner pos="topRight" />
                <ReticleCorner pos="bottomLeft" />
                <ReticleCorner pos="bottomRight" />

                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Medication Preview"
                      style={{
                        width: '100%',
                        height: '100%',
                        maxHeight: '195px',
                        objectFit: 'contain',
                        padding: '0.75rem',
                        opacity: isScanning ? 0.65 : 1,
                        transition: 'opacity 0.2s ease',
                      }}
                    />
                    {isScanning && <div className="scanner-laser" />}
                  </>
                ) : (
                  <div style={{ textAlign: 'center', color: '#56655B', padding: '1.5rem' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        backgroundColor: '#FCFDF9',
                        border: '1px solid #DCE1D5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 0.75rem auto',
                        fontSize: '1.4rem',
                      }}
                    >
                      💊
                    </div>
                    <div style={{ fontWeight: '600', color: '#1F2D24', fontSize: '0.95rem' }}>
                      Drop medication photo or click to browse
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#69776D', marginTop: '0.3rem' }}>
                      Auto-compressed for fast multimodal extraction
                    </div>
                  </div>
                )}
              </div>

              {/* Active Identified Pill Row + Save to Cabinet */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  marginBottom: '1.15rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      backgroundColor: '#3A5445',
                      color: '#FCFDF9',
                      padding: '0.45rem 1.15rem',
                      borderRadius: '9999px',
                      fontWeight: '700',
                      fontSize: '0.95rem',
                      letterSpacing: '0.3px',
                    }}
                  >
                    <span>✓</span>
                    <span>{identifiedDrug ? identifiedDrug.toUpperCase() : 'NO DRUG SELECTED'}</span>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#56655B', fontWeight: '500' }}>
                    Active Medical Profile
                  </span>
                </div>

                {identifiedDrug && identifiedDrug.toLowerCase() !== 'unknown' && (
                  <button
                    type="button"
                    onClick={toggleSaveToCabinet}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.42rem 0.9rem',
                      borderRadius: '9999px',
                      border: '1px solid #C8D0BE',
                      backgroundColor: isInCabinet ? '#E6EFE8' : '#FCFDF9',
                      color: '#2D4337',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{isInCabinet ? '🔖 Saved in Cabinet' : '+ Save to Cabinet'}</span>
                  </button>
                )}
              </div>

              {/* Dual Action Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '9999px',
                    border: '1.5px dashed #A8B49E',
                    backgroundColor: '#F4F5F0',
                    color: '#1F2D24',
                    fontWeight: '600',
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>↑</span> Upload Image
                </button>

                <button
                  type="button"
                  onClick={handleScan}
                  disabled={!selectedFile || isScanning}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '9999px',
                    border: 'none',
                    background:
                      !selectedFile || isScanning
                        ? '#D8DDD1'
                        : 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
                    color: !selectedFile || isScanning ? '#7B877E' : '#FCFDF9',
                    fontWeight: '600',
                    fontSize: '0.92rem',
                    cursor: !selectedFile || isScanning ? 'not-allowed' : 'pointer',
                    boxShadow:
                      !selectedFile || isScanning ? 'none' : '0 6px 16px -4px rgba(45, 67, 55, 0.35)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isScanning ? 'Analyzing Details...' : 'Scan Medication'}
                </button>
              </div>
            </div>

            {/* 2. BOTTOM SUB-GRID: RECENT SCANS & MY MEDICINE CABINET */}
            <div id="history-cabinet-section" className="sagerx-bottom-subgrid">
              {/* RECENT SCANS CARD */}
              <div
                style={{
                  backgroundColor: '#FCFDF9',
                  border: '1px solid #DCE1D5',
                  borderRadius: '22px',
                  padding: '1.35rem',
                  boxShadow: '0 8px 24px -12px rgba(31, 45, 36, 0.06)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <h2 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#1F2D24', margin: 0 }}>
                    Recent Scans
                  </h2>
                  <span style={{ fontSize: '0.75rem', color: '#69776D' }}>One-click recall</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {recentScans.map((item) => {
                    const isActive = item.name.toLowerCase() === identifiedDrug.toLowerCase();
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.6rem',
                          padding: '0.65rem 0.8rem',
                          borderRadius: '14px',
                          backgroundColor: isActive ? '#E9F0EA' : '#F4F5F0',
                          border: isActive ? '1px solid #B6C8B9' : '1px solid #E4E8DD',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                          <div
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '10px',
                              backgroundColor: '#FCFDF9',
                              border: '1px solid #DCE1D5',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '1rem',
                              flexShrink: 0,
                            }}
                          >
                            💊
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontWeight: '600',
                                fontSize: '0.9rem',
                                color: '#1F2D24',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#69776D' }}>
                              {item.dose} • {item.time}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleQuickLoad(item.name)}
                          style={{
                            padding: '0.35rem 0.75rem',
                            borderRadius: '9999px',
                            border: '1px solid #C8D0BE',
                            backgroundColor: isActive ? '#3A5445' : '#FCFDF9',
                            color: isActive ? '#FCFDF9' : '#2D4337',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                        >
                          {isActive ? 'Active' : 'Quick load'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* MY MEDICINE CABINET CARD */}
              <div
                style={{
                  backgroundColor: '#FCFDF9',
                  border: '1px solid #DCE1D5',
                  borderRadius: '22px',
                  padding: '1.35rem',
                  boxShadow: '0 8px 24px -12px rgba(31, 45, 36, 0.06)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <h2 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#1F2D24', margin: 0 }}>
                    My Medicine Cabinet
                  </h2>
                  <span style={{ fontSize: '0.75rem', color: '#69776D' }}>{cabinet.length} saved</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {cabinet.length === 0 ? (
                    <div
                      style={{
                        padding: '1.5rem 1rem',
                        textAlign: 'center',
                        color: '#69776D',
                        fontSize: '0.85rem',
                        backgroundColor: '#F4F5F0',
                        borderRadius: '14px',
                      }}
                    >
                      Save scanned medications here for daily tracking.
                    </div>
                  ) : (
                    cabinet.slice(0, 3).map((med) => (
                      <div
                        key={med.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          padding: '0.65rem 0.8rem',
                          borderRadius: '14px',
                          backgroundColor: '#F4F5F0',
                          border: '1px solid #E4E8DD',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                          <button
                            type="button"
                            onClick={() => toggleCabinetTaken(med.id)}
                            title="Mark daily dose taken"
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '7px',
                              border: med.taken ? 'none' : '1.5px solid #9AA692',
                              backgroundColor: med.taken ? '#3A5445' : '#FCFDF9',
                              color: '#FCFDF9',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {med.taken ? '✓' : ''}
                          </button>

                          <div
                            onClick={() => handleQuickLoad(med.name)}
                            style={{ cursor: 'pointer', minWidth: 0 }}
                          >
                            <div
                              style={{
                                fontWeight: '600',
                                fontSize: '0.9rem',
                                color: '#1F2D24',
                                textDecoration: med.taken ? 'line-through' : 'none',
                                opacity: med.taken ? 0.75 : 1,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {med.name}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#69776D' }}>• {med.schedule}</div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                          <button
                            type="button"
                            onClick={() => toggleCabinetStar(med.id)}
                            title="Priority medication"
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '0.95rem',
                              color: med.starred ? '#C85A48' : '#AEB8A4',
                              padding: '2px',
                            }}
                          >
                            ♥
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickLoad(med.name)}
                            title="Open in chat"
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '0.85rem',
                              color: '#3A5445',
                              padding: '2px',
                            }}
                          >
                            ↗
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: FULL-HEIGHT EXTENDED MEDICAL CHATBOX */}
          <div ref={chatSectionRef} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Chatbox drugName={identifiedDrug} externalPrompt={queuedPrompt} />
          </div>
        </section>

        {/* 1-2 SCROLLS DOWN: QUICK INTERACTION CHECKER */}
        <section
          id="interaction-section"
          style={{
            marginTop: '3.25rem',
            backgroundColor: '#FCFDF9',
            border: '1px solid #DCE1D5',
            borderRadius: '24px',
            padding: '1.75rem 2rem',
            boxShadow: '0 10px 30px -12px rgba(31, 45, 36, 0.07)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1.25rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#1F2D24', margin: '0 0 0.25rem 0' }}>
                Quick Drug Interaction Checker
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#56655B' }}>
                Cross-check your active scanned medication against another prescription or OTC drug.
              </p>
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#7D5A2A',
                backgroundColor: '#F4EFE3',
                border: '1px solid #DDD0B6',
                padding: '0.35rem 0.85rem',
                borderRadius: '9999px',
              }}
            >
              ⚠️ Uses FDA Label + AI Safety Analysis
            </span>
          </div>

          <div className="sagerx-interaction-grid">
            {/* Drug A (Locked to Scanned Pill) */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  color: '#56655B',
                  marginBottom: '0.4rem',
                }}
              >
                Drug A (Active Profile)
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  borderRadius: '14px',
                  backgroundColor: '#EEF0E8',
                  border: '1px solid #DCE1D5',
                  color: '#1F2D24',
                  fontWeight: '600',
                  fontSize: '0.92rem',
                }}
              >
                <span>{identifiedDrug || 'Scan a pill first'}</span>
                <span style={{ fontSize: '0.8rem', color: '#69776D' }}>🔒 Locked</span>
              </div>
            </div>

            {/* Drug B Input */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  color: '#56655B',
                  marginBottom: '0.4rem',
                }}
              >
                Drug B (Compare With)
              </label>
              <input
                type="text"
                value={drugB}
                onChange={(e) => setDrugB(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCheckInteraction()}
                placeholder="Enter medication (e.g., Aspirin, Warfarin)..."
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '14px',
                  border: '1px solid #C8D0BE',
                  backgroundColor: '#FCFDF9',
                  color: '#1F2D24',
                  fontSize: '0.92rem',
                  outline: 'none',
                }}
              />
            </div>

            {/* Trigger Button */}
            <button
              type="button"
              onClick={handleCheckInteraction}
              disabled={!drugB.trim() || !identifiedDrug}
              style={{
                padding: '0.8rem 1.6rem',
                borderRadius: '14px',
                border: 'none',
                background:
                  !drugB.trim() || !identifiedDrug
                    ? '#D8DDD1'
                    : 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
                color: !drugB.trim() || !identifiedDrug ? '#7B877E' : '#FCFDF9',
                fontWeight: '600',
                fontSize: '0.92rem',
                cursor: !drugB.trim() || !identifiedDrug ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Check Compatibility
            </button>
          </div>

          {/* Quick-Pick Chips from Cabinet / Common Meds */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginTop: '0.9rem' }}>
            <span style={{ fontSize: '0.78rem', color: '#69776D' }}>Quick compare:</span>
            {['Aspirin', 'Paracetamol', 'Omeprazole', 'Vitamin D3'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setDrugB(sample)}
                style={{
                  padding: '0.28rem 0.75rem',
                  borderRadius: '9999px',
                  border: '1px solid #DCE1D5',
                  backgroundColor: '#F4F5F0',
                  color: '#3A5445',
                  fontSize: '0.78rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                }}
              >
                + {sample}
              </button>
            ))}
          </div>
        </section>

        {/* LAST SCROLL: SYSTEM ARCHITECTURE & PIPELINE HIGHLIGHTS */}
        <footer id="architecture-section" style={{ marginTop: '3.25rem', paddingTop: '1.5rem', borderTop: '1px solid #DCE1D5' }}>
          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.6px', color: '#56655B' }}>
              Under the Hood • System Pipeline
            </span>
            <span style={{ fontSize: '0.78rem', color: '#69776D' }}>
              For informational use only — always consult a licensed pharmacist or physician.
            </span>
          </div>

          <div className="sagerx-footer-grid">
            <ArchitectureCard
              icon="👁️"
              title="Multimodal Vision AI"
              desc="Decodes loose tablet imprints and blister packaging into active generic drug names."
            />
            <ArchitectureCard
              icon="🏛️"
              title="openFDA Dataset Grounding"
              desc="Cascading brand and generic queries pull official indications, dosage, and boxed warnings."
            />
            <ArchitectureCard
              icon="💬"
              title="Hybrid Medical RAG"
              desc="Combines verified FDA label fields with clinical AI reasoning and transparent source badges."
            />
          </div>
        </footer>
      </main>
    </div>
  );
}

function NavIcon({ href, label, active, children }) {
  return (
    <a
      href={href}
      title={label}
      style={{
        width: '44px',
        height: '44px',
        borderRadius: '13px',
        backgroundColor: active ? 'rgba(252, 253, 249, 0.16)' : 'transparent',
        color: active ? '#FCFDF9' : '#B8C4BA',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textDecoration: 'none',
        transition: 'all 0.2s ease',
      }}
    >
      {children}
    </a>
  );
}

function ReticleCorner({ pos }) {
  const styles = {
    topLeft: { top: '12px', left: '12px', borderTop: '2px solid #96A38E', borderLeft: '2px solid #96A38E' },
    topRight: { top: '12px', right: '12px', borderTop: '2px solid #96A38E', borderRight: '2px solid #96A38E' },
    bottomLeft: { bottom: '12px', left: '12px', borderBottom: '2px solid #96A38E', borderLeft: '2px solid #96A38E' },
    bottomRight: { bottom: '12px', right: '12px', borderBottom: '2px solid #96A38E', borderRight: '2px solid #96A38E' },
  };

  return (
    <div
      style={{
        position: 'absolute',
        width: '22px',
        height: '22px',
        pointerEvents: 'none',
        ...styles[pos],
      }}
    />
  );
}

function ArchitectureCard({ icon, title, desc }) {
  return (
    <div
      style={{
        backgroundColor: '#FCFDF9',
        border: '1px solid #DCE1D5',
        borderRadius: '18px',
        padding: '1.15rem 1.35rem',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.95rem',
      }}
    >
      <div
        style={{
          fontSize: '1.4rem',
          backgroundColor: '#EEF0E8',
          border: '1px solid #DCE1D5',
          padding: '0.55rem',
          borderRadius: '12px',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem', fontWeight: '700', color: '#1F2D24' }}>
          {title}
        </h3>
        <p style={{ margin: 0, fontSize: '0.83rem', color: '#56655B', lineHeight: '1.45' }}>{desc}</p>
      </div>
    </div>
  );
}