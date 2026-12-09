import { useState, useRef } from 'react';

const QUICK_SAMPLES = [
  'Ibuprofen',
  'Amoxicillin',
  'Cetirizine',
  'Paracetamol',
  'Metformin',
  'Atorvastatin',
];

const COMMON_INTERACTIONS = ['Aspirin', 'Alcohol', 'Warfarin', 'Omeprazole'];

export default function ScannerPage({
  selectedFile,
  previewUrl,
  isScanning,
  identifiedDrug,
  isInCabinet,
  onFileChange,
  onScan,
  onManualDrugSelect,
  onToggleCabinet,
  onTriggerInteraction,
  chatboxElement,
}) {
  const [manualInput, setManualInput] = useState('');
  const [interactionInput, setInteractionInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileChange({ target: { files: [file] } });
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const trimmed = manualInput.trim();
    if (!trimmed) return;
    onManualDrugSelect(trimmed);
    setManualInput('');
  };

  const handleInteractionSubmit = (e) => {
    e.preventDefault();
    const trimmed = interactionInput.trim();
    if (!trimmed) return;
    onTriggerInteraction(trimmed);
    setInteractionInput('');
  };

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  const hasValidDrug =
    identifiedDrug && identifiedDrug.trim().toLowerCase() !== 'unknown';

  const interactionPresets = COMMON_INTERACTIONS.filter(
    (item) => item.toLowerCase() !== (identifiedDrug || '').toLowerCase()
  );

  return (
    <div className="ml-scan-page">
      {/* COMPACT BOTANICAL HEADER STRIP */}
      <section className="ml-scan-banner">
        <div className="ml-hero-dots" />
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem 2rem',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.26rem 0.78rem',
                borderRadius: '9999px',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                fontSize: '0.72rem',
                fontWeight: '700',
                marginBottom: '0.6rem',
              }}
            >
              <span
                className="ml-pulse-dot"
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#EEF8F1',
                }}
              />
              <span>Vision Scanner + openFDA Medical RAG</span>
            </div>

            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(1.65rem, 3vw, 2.3rem)',
                fontWeight: '800',
                lineHeight: '1.12',
                letterSpacing: '-0.03em',
                color: '#FFFFFF',
              }}
            >
              Identify &amp; verify in{' '}
              <span
                className="ml-serif-italic"
                style={{ fontSize: '1.15em', fontWeight: '400', color: '#EEF8F1' }}
              >
                seconds.
              </span>
            </h1>
          </div>

          <p
            style={{
              margin: 0,
              maxWidth: '430px',
              fontSize: '0.88rem',
              lineHeight: '1.58',
              color: 'rgba(255, 255, 255, 0.88)',
            }}
          >
            Snap a loose tablet, blister strip, or bottle—or search any medication by name to
            ground your AI assistant in official FDA label records.
          </p>
        </div>
      </section>

      {/* MAIN TWO-COLUMN WORKSPACE */}
      <div className="sagerx-scanner-grid">
        {/* LEFT COLUMN: VIEWFINDER + MANUAL LOOKUP + ACTIVE DRUG CARD */}
        <div className="ml-scan-col-left">
          {/* 1. PILL VIEWFINDER & UPLOAD CARD */}
          <div className="ml-scan-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '1.05rem',
                    fontWeight: '800',
                    color: '#1D3125',
                  }}
                >
                  Optical Pill Viewfinder
                </h2>
                <p style={{ margin: '0.18rem 0 0 0', fontSize: '0.8rem', color: '#566B5E' }}>
                  Auto-compressed in your browser before vision analysis
                </p>
              </div>

              {previewUrl && !isScanning && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    background: 'none',
                    border: '1px solid #CFE3D5',
                    borderRadius: '9999px',
                    padding: '0.3rem 0.75rem',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    color: '#4B7D5E',
                    cursor: 'pointer',
                  }}
                >
                  Replace photo
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onFileChange}
              style={{ display: 'none' }}
            />

            {/* Interactive Dropzone */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => !isScanning && fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !isScanning) {
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`ml-dropzone ${isDragging ? 'dragging' : ''} ${
                isScanning ? 'scanning' : ''
              }`}
            >
              {/* Viewfinder Corner Reticles */}
              <span className="ml-reticle-corner ml-reticle-tl" />
              <span className="ml-reticle-corner ml-reticle-tr" />
              <span className="ml-reticle-corner ml-reticle-bl" />
              <span className="ml-reticle-corner ml-reticle-br" />

              {/* Sweeping Laser & Status Overlay When Scanning */}
              {isScanning && (
                <>
                  <div className="scanner-laser" />
                  <div className="ml-scan-overlay">
                    <span
                      style={{
                        padding: '0.35rem 0.9rem',
                        borderRadius: '9999px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CFE3D5',
                        color: '#2F523D',
                        fontSize: '0.8rem',
                        fontWeight: '800',
                        boxShadow: '0 8px 20px -8px rgba(29, 49, 37, 0.25)',
                      }}
                    >
                      Analyzing imprint &amp; querying openFDA...
                    </span>
                  </div>
                </>
              )}

              {previewUrl ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem',
                    width: '100%',
                  }}
                >
                  <img
                    src={previewUrl}
                    alt="Selected medication preview"
                    style={{
                      maxHeight: '195px',
                      maxWidth: '100%',
                      borderRadius: '12px',
                      objectFit: 'contain',
                      boxShadow: '0 8px 20px -10px rgba(29, 49, 37, 0.22)',
                    }}
                  />
                  {selectedFile && (
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: '600',
                        color: '#4B7D5E',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D5E6DB',
                        padding: '0.22rem 0.7rem',
                        borderRadius: '9999px',
                      }}
                    >
                      {selectedFile.name} • {(selectedFile.size / 1024).toFixed(0)} KB
                    </span>
                  )}
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.55rem',
                  }}
                >
                  <div
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '15px',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #D3E6D9',
                      color: '#4B7D5E',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 6px 16px -10px rgba(29, 49, 37, 0.2)',
                    }}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </div>

                  <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#1D3125' }}>
                    Drop a pill photo here or click to browse
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#63786B', maxWidth: '290px' }}>
                    Works best with clear lighting on tablet imprints, blister foil, or bottle labels
                  </div>
                </div>
              )}
            </div>

            {/* Primary Scan Button */}
            <button
              type="button"
              onClick={onScan}
              disabled={!selectedFile || isScanning}
              className="ml-btn-sage"
              style={{ width: '100%', marginTop: '1.05rem' }}
            >
              <span>{isScanning ? 'Scanning Medication...' : 'Scan & Identify Medication'}</span>
              {!isScanning && <span className="ml-arrow">→</span>}
            </button>

            {/* Divider + Direct Name Lookup */}
            <div
              style={{
                marginTop: '1.35rem',
                paddingTop: '1.2rem',
                borderTop: '1px solid #E5F0E9',
              }}
            >
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: '800',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: '#5E7467',
                  marginBottom: '0.55rem',
                }}
              >
                Or look up directly by name
              </div>

              <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="e.g., Ibuprofen, Amoxicillin..."
                  style={{
                    flex: 1,
                    padding: '0.62rem 0.95rem',
                    borderRadius: '12px',
                    border: '1px solid #CFE3D5',
                    backgroundColor: '#F8FCF9',
                    color: '#1D3125',
                    fontFamily: 'inherit',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '0.62rem 1.05rem',
                    borderRadius: '12px',
                    border: '1px solid #CFE3D5',
                    backgroundColor: '#EBF5EE',
                    color: '#2F523D',
                    fontFamily: 'inherit',
                    fontSize: '0.83rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Load
                </button>
              </form>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.42rem',
                  marginTop: '0.7rem',
                }}
              >
                {QUICK_SAMPLES.map((sample) => {
                  const isCurrent =
                    (identifiedDrug || '').toLowerCase() === sample.toLowerCase();
                  return (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => onManualDrugSelect(sample)}
                      className={`ml-scan-chip ${isCurrent ? 'active' : ''}`}
                    >
                      {sample}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. ACTIVE MEDICATION & INTERACTION CHECK CARD (Metallic Gold Hover Glow) */}
          <div className="ml-detected-card" onMouseMove={handleCardMouseMove}>
            <div className="ml-detected-glow" />
            <div className="ml-detected-border" />

            <div style={{ position: 'relative', zIndex: 3 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  marginBottom: '0.65rem',
                }}
              >
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: '800',
                    letterSpacing: '0.07em',
                    textTransform: 'uppercase',
                    color: '#4B7D5E',
                  }}
                >
                  Active Medication Context
                </span>

                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: '800',
                    color: hasValidDrug ? '#3F6E51' : '#8C6719',
                    backgroundColor: hasValidDrug ? '#E7F3EB' : '#FCF8EC',
                    border: hasValidDrug ? '1px solid #C5DFCD' : '1px solid #EBD9A6',
                    padding: '0.2rem 0.62rem',
                    borderRadius: '9999px',
                  }}
                >
                  {hasValidDrug ? '✓ openFDA Grounded' : 'Awaiting Scan'}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.85rem',
                  marginBottom: '1.15rem',
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: '1.45rem',
                    fontWeight: '800',
                    color: '#1D3125',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {identifiedDrug || 'No medication selected'}
                </h3>

                {hasValidDrug && (
                  <button
                    type="button"
                    onClick={onToggleCabinet}
                    style={{
                      padding: '0.52rem 1rem',
                      borderRadius: '9999px',
                      border: isInCabinet ? '1px solid #CFE3D5' : 'none',
                      backgroundColor: isInCabinet ? '#EBF5EE' : '#5A916F',
                      color: isInCabinet ? '#3F6E51' : '#FFFFFF',
                      fontFamily: 'inherit',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      boxShadow: isInCabinet
                        ? 'none'
                        : '0 8px 18px -8px rgba(75, 125, 94, 0.5)',
                    }}
                  >
                    {isInCabinet ? '✓ In Medicine Cabinet' : '+ Add to Cabinet'}
                  </button>
                )}
              </div>

              {/* Quick Co-Medication Interaction Check */}
              {hasValidDrug && (
                <div
                  style={{
                    paddingTop: '1rem',
                    borderTop: '1px solid #E3EFE7',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      color: '#465D4F',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Check interaction with another substance:
                  </div>

                  <form
                    onSubmit={handleInteractionSubmit}
                    style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.6rem' }}
                  >
                    <input
                      type="text"
                      value={interactionInput}
                      onChange={(e) => setInteractionInput(e.target.value)}
                      placeholder={`Combine ${identifiedDrug} with...`}
                      style={{
                        flex: 1,
                        padding: '0.55rem 0.85rem',
                        borderRadius: '11px',
                        border: '1px solid #D3E6D9',
                        backgroundColor: '#FFFFFF',
                        color: '#1D3125',
                        fontFamily: 'inherit',
                        fontSize: '0.82rem',
                        outline: 'none',
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '0.55rem 0.95rem',
                        borderRadius: '11px',
                        border: '1px solid #CFE3D5',
                        backgroundColor: '#F2F8F4',
                        color: '#2F523D',
                        fontFamily: 'inherit',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      Check →
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {interactionPresets.map((substance) => (
                      <button
                        key={substance}
                        type="button"
                        onClick={() => onTriggerInteraction(substance)}
                        className="ml-scan-chip"
                      >
                        + {substance}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CITED MEDICAL RAG CHATBOX */}
        <div className="ml-scan-col-right">{chatboxElement}</div>
      </div>
    </div>
  );
}