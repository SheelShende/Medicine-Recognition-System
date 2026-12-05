import { useState, useRef } from 'react';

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
  const [manualQuery, setManualQuery] = useState('');
  const [drugB, setDrugB] = useState('');
  const fileInputRef = useRef(null);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const cleaned = manualQuery.trim();
    if (!cleaned) return;
    onManualDrugSelect(cleaned);
    setManualQuery('');
  };

  const handleInteractionSubmit = () => {
    if (!drugB.trim() || !identifiedDrug) return;
    onTriggerInteraction(drugB.trim());
    setDrugB('');
  };

  return (
    <div style={{ animation: 'pageFade 0.3s ease-out', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* PAGE HEADER + MANUAL LOOKUP */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.65rem', fontWeight: '800', color: '#1F2D24' }}>
            Scanner & Medical Assistant
          </h1>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#56655B' }}>
            Upload a medication photo or look up a drug manually to chat with FDA-grounded context.
          </p>
        </div>

        <form
          onSubmit={handleManualSubmit}
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FCFDF9',
            border: '1px solid #C8D0BE',
            borderRadius: '9999px',
            padding: '0.35rem 0.35rem 0.35rem 1.1rem',
            width: '100%',
            maxWidth: '340px',
          }}
        >
          <input
            type="text"
            value={manualQuery}
            onChange={(e) => setManualQuery(e.target.value)}
            placeholder="Load drug by name (e.g., Metformin)..."
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              outline: 'none',
              color: '#1F2D24',
              fontSize: '0.88rem',
            }}
          />
          <button
            type="submit"
            disabled={!manualQuery.trim()}
            style={{
              padding: '0.45rem 0.95rem',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: manualQuery.trim() ? '#3A5445' : '#E2E6DC',
              color: manualQuery.trim() ? '#FCFDF9' : '#8B988F',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: manualQuery.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Load
          </button>
        </form>
      </div>

      {/* CLEAN 2-COLUMN SCANNER + CHAT WORKSPACE */}
      <div className="sagerx-scanner-grid">
        {/* LEFT COLUMN: SCANNER + COMPACT INTERACTION CHECK */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          {/* SCANNER CARD */}
          <div
            style={{
              backgroundColor: '#FCFDF9',
              border: '1px solid #DCE1D5',
              borderRadius: '24px',
              padding: '1.75rem',
              boxShadow: '0 10px 30px -12px rgba(31, 45, 36, 0.08)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '700', color: '#2D4337' }}>
                Upload Medication Image
              </h2>
              <span style={{ fontSize: '0.78rem', color: '#69776D' }}>PNG, JPG • Auto-compressed</span>
            </div>

            {/* Viewfinder Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                position: 'relative',
                width: '100%',
                height: '240px',
                borderRadius: '18px',
                border: '1.5px dashed #BFC8B4',
                backgroundColor: '#EEF0E8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                overflow: 'hidden',
                marginBottom: '1.35rem',
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onFileChange}
                style={{ display: 'none' }}
              />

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
                      maxHeight: '210px',
                      objectFit: 'contain',
                      padding: '0.85rem',
                      opacity: isScanning ? 0.6 : 1,
                    }}
                  />
                  {isScanning && <div className="scanner-laser" />}
                </>
              ) : (
                <div style={{ textAlign: 'center', color: '#56655B', padding: '1.5rem' }}>
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '16px',
                      backgroundColor: '#FCFDF9',
                      border: '1px solid #DCE1D5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 0.85rem auto',
                      fontSize: '1.5rem',
                    }}
                  >
                    📸
                  </div>
                  <div style={{ fontWeight: '600', color: '#1F2D24', fontSize: '0.96rem' }}>
                    Click to select pill or blister pack
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#69776D', marginTop: '0.3rem' }}>
                    Keep imprint text clearly lit and centered
                  </div>
                </div>
              )}
            </div>

            {/* Identified Drug Pill + Save Toggle */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '1.25rem',
                padding: '0.8rem 1rem',
                borderRadius: '16px',
                backgroundColor: '#F4F5F0',
                border: '1px solid #E4E8DD',
              }}
            >
              <div>
                <div style={{ fontSize: '0.73rem', color: '#69776D', fontWeight: '600', textTransform: 'uppercase' }}>
                  Active Medical Profile
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: '800', color: '#2D4337', marginTop: '0.15rem' }}>
                  {identifiedDrug ? `✓ ${identifiedDrug}` : 'None selected'}
                </div>
              </div>

              {identifiedDrug && identifiedDrug.toLowerCase() !== 'unknown' && (
                <button
                  type="button"
                  onClick={onToggleCabinet}
                  style={{
                    padding: '0.45rem 0.95rem',
                    borderRadius: '9999px',
                    border: '1px solid #C8D0BE',
                    backgroundColor: isInCabinet ? '#E6EFE8' : '#FCFDF9',
                    color: '#2D4337',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  {isInCabinet ? '🔖 View in Cabinet' : '+ Add to Cabinet'}
                </button>
              )}
            </div>

            {/* Dual Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: '0.88rem 1rem',
                  borderRadius: '9999px',
                  border: '1.5px dashed #A8B49E',
                  backgroundColor: '#F4F5F0',
                  color: '#1F2D24',
                  fontWeight: '600',
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                ↑ Choose Photo
              </button>

              <button
                type="button"
                onClick={onScan}
                disabled={!selectedFile || isScanning}
                style={{
                  padding: '0.88rem 1rem',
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
                }}
              >
                {isScanning ? 'Scanning...' : 'Scan Medication'}
              </button>
            </div>
          </div>

          {/* COMPACT INTERACTION CHECK CARD */}
          <div
            style={{
              backgroundColor: '#FCFDF9',
              border: '1px solid #DCE1D5',
              borderRadius: '22px',
              padding: '1.35rem 1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: '700', color: '#1F2D24' }}>
                Quick Interaction Check
              </h3>
              <span style={{ fontSize: '0.74rem', color: '#7D5A2A', backgroundColor: '#F4EFE3', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontWeight: '600' }}>
                With {identifiedDrug || 'Active Drug'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <input
                type="text"
                value={drugB}
                onChange={(e) => setDrugB(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleInteractionSubmit()}
                placeholder="Compare with another drug (e.g., Aspirin)..."
                style={{
                  flex: 1,
                  padding: '0.65rem 0.95rem',
                  borderRadius: '12px',
                  border: '1px solid #C8D0BE',
                  backgroundColor: '#F4F5F0',
                  color: '#1F2D24',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={handleInteractionSubmit}
                disabled={!drugB.trim() || !identifiedDrug}
                style={{
                  padding: '0.65rem 1.15rem',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: !drugB.trim() || !identifiedDrug ? '#D8DDD1' : '#3A5445',
                  color: !drugB.trim() || !identifiedDrug ? '#7B877E' : '#FCFDF9',
                  fontWeight: '600',
                  fontSize: '0.85rem',
                  cursor: !drugB.trim() || !identifiedDrug ? 'not-allowed' : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Check
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: MEDICAL CHATBOT */}
        <div>{chatboxElement}</div>
      </div>
    </div>
  );
}

function ReticleCorner({ pos }) {
  const styles = {
    topLeft: { top: '14px', left: '14px', borderTop: '2px solid #96A38E', borderLeft: '2px solid #96A38E' },
    topRight: { top: '14px', right: '14px', borderTop: '2px solid #96A38E', borderRight: '2px solid #96A38E' },
    bottomLeft: { bottom: '14px', left: '14px', borderBottom: '2px solid #96A38E', borderLeft: '2px solid #96A38E' },
    bottomRight: { bottom: '14px', right: '14px', borderBottom: '2px solid #96A38E', borderRight: '2px solid #96A38E' },
  };
  return <div style={{ position: 'absolute', width: '22px', height: '22px', pointerEvents: 'none', ...styles[pos] }} />;
}