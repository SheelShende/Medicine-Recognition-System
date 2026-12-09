import { useState } from 'react';

export default function RecentScansPage({
  recentScans,
  cabinet,
  identifiedDrug,
  onOpenInChat,
  onSaveToCabinet,
  onDeleteScan,
  onClearHistory,
  onGoToScanner,
}) {
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const isSavedInCabinet = (drugName) =>
    cabinet.some((item) => item.name.toLowerCase() === (drugName || '').toLowerCase());

  const visionCount = recentScans.filter((s) =>
    (s.dose || '').toLowerCase().includes('vision')
  ).length;
  const manualCount = recentScans.length - visionCount;

  const filteredScans = recentScans.filter((scan) => {
    const isVision = (scan.dose || '').toLowerCase().includes('vision');
    if (filterType === 'vision' && !isVision) return false;
    if (filterType === 'manual' && isVision) return false;
    if (filterType === 'unsaved' && isSavedInCabinet(scan.name)) return false;

    if (
      searchQuery.trim() &&
      !scan.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="ml-subpage-shell">
      {/* BOTANICAL HEADER STRIP */}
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
            gap: '1.25rem 2rem',
          }}
        >
          <div style={{ maxWidth: '580px' }}>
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
              <span>Synced Lookup History • Per-Account Isolated</span>
            </div>

            <h1
              style={{
                margin: '0 0 0.45rem 0',
                fontSize: 'clamp(1.65rem, 3vw, 2.3rem)',
                fontWeight: '800',
                lineHeight: '1.12',
                letterSpacing: '-0.03em',
                color: '#FFFFFF',
              }}
            >
              Revisit past{' '}
              <span
                className="ml-serif-italic"
                style={{ fontSize: '1.15em', fontWeight: '400', color: '#EEF8F1' }}
              >
                scans.
              </span>
            </h1>

            <p
              style={{
                margin: 0,
                fontSize: '0.88rem',
                lineHeight: '1.58',
                color: 'rgba(255, 255, 255, 0.88)',
              }}
            >
              Reopen any previously identified pill in AI Medical Chat or save it directly to your
              Medicine Cabinet without uploading photos again.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '0.65rem',
            }}
          >
            <button
              type="button"
              onClick={onGoToScanner}
              className="ml-btn-white"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.78rem 1.4rem',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: '#FFFFFF',
                color: '#1D3125',
                fontFamily: 'inherit',
                fontSize: '0.86rem',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 10px 22px -10px rgba(24, 52, 36, 0.35)',
              }}
            >
              <span>+ New Pill Scan</span>
              <span className="ml-arrow">→</span>
            </button>

            {recentScans.length > 0 && (
              <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.86)' }}>
                {visionCount} vision scan{visionCount === 1 ? '' : 's'} • {manualCount} manual
                lookup{manualCount === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* FILTER, SEARCH & CLEAR BAR */}
      {recentScans.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {[
              { id: 'all', label: `All (${recentScans.length})` },
              { id: 'vision', label: `Vision Scan (${visionCount})` },
              { id: 'manual', label: `Manual Lookup (${manualCount})` },
              { id: 'unsaved', label: 'Not in Cabinet' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`ml-scan-chip ${filterType === tab.id ? 'active' : ''}`}
                style={{ padding: '0.42rem 0.92rem', fontSize: '0.8rem' }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scan history..."
              style={{
                padding: '0.48rem 0.95rem',
                borderRadius: '9999px',
                border: '1px solid #CFE3D5',
                backgroundColor: '#FFFFFF',
                color: '#1D3125',
                fontFamily: 'inherit',
                fontSize: '0.82rem',
                minWidth: '200px',
                outline: 'none',
              }}
            />

            {confirmClear ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  style={{
                    padding: '0.44rem 0.85rem',
                    borderRadius: '9999px',
                    border: 'none',
                    backgroundColor: '#C85A48',
                    color: '#FFFFFF',
                    fontFamily: 'inherit',
                    fontSize: '0.76rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  style={{
                    padding: '0.44rem 0.75rem',
                    borderRadius: '9999px',
                    border: '1px solid #CFE3D5',
                    backgroundColor: '#FFFFFF',
                    color: '#566B5E',
                    fontFamily: 'inherit',
                    fontSize: '0.76rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                style={{
                  padding: '0.44rem 0.88rem',
                  borderRadius: '9999px',
                  border: '1px solid #E5D4D0',
                  backgroundColor: '#FFFFFF',
                  color: '#A14B3C',
                  fontFamily: 'inherit',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Clear History
              </button>
            )}
          </div>
        </div>
      )}

      {/* SCAN HISTORY FEED OR EMPTY STATE */}
      {recentScans.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px dashed #B9D4C2',
            borderRadius: '24px',
            padding: '3.5rem 1.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.85rem',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: '#EBF5EE',
              border: '1px solid #CFE3D5',
              color: '#4B7D5E',
              fontSize: '1.45rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            🕒
          </div>
          <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#1D3125' }}>
            No scans recorded yet
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: '0.88rem',
              color: '#566B5E',
              maxWidth: '430px',
              lineHeight: '1.6',
            }}
          >
            Every pill you identify via camera upload or manual lookup is logged here automatically
            for fast one-click recall.
          </p>
          <button
            type="button"
            onClick={onGoToScanner}
            className="ml-btn-sage"
            style={{ marginTop: '0.35rem' }}
          >
            <span>Launch Pill Scanner</span>
            <span className="ml-arrow">→</span>
          </button>
        </div>
      ) : filteredScans.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #DCEBE1',
            borderRadius: '20px',
            padding: '2.25rem 1.5rem',
            textAlign: 'center',
            color: '#566B5E',
            fontSize: '0.9rem',
          }}
        >
          No scans match your current filter.
        </div>
      ) : (
        <div className="ml-scans-feed">
          {filteredScans.map((scan, idx) => {
            const isVision = (scan.dose || '').toLowerCase().includes('vision');
            const saved = isSavedInCabinet(scan.name);
            const isCurrentActive =
              (identifiedDrug || '').toLowerCase() === (scan.name || '').toLowerCase();

            return (
              <div
                key={scan.id}
                className={`ml-scan-row ${isCurrentActive ? 'current' : ''}`}
                style={{ animationDelay: `${idx * 0.045}s` }}
              >
                {/* Left: Source Icon + Medication Name + Metadata */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '13px',
                      backgroundColor: isVision ? '#EBF5EE' : '#F4F8F6',
                      border: isVision ? '1px solid #CFE3D5' : '1px solid #DCE8E0',
                      color: '#4B7D5E',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isVision ? (
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                    ) : (
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    )}
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '1.04rem',
                          fontWeight: '800',
                          color: '#1D3125',
                        }}
                      >
                        {scan.name}
                      </span>

                      {isCurrentActive && (
                        <span
                          style={{
                            fontSize: '0.66rem',
                            fontWeight: '800',
                            color: '#3F6E51',
                            backgroundColor: '#E5F2E9',
                            border: '1px solid #C5DFCD',
                            padding: '0.16rem 0.55rem',
                            borderRadius: '9999px',
                          }}
                        >
                          Active in Chat
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '0.55rem',
                        marginTop: '0.28rem',
                        fontSize: '0.77rem',
                        color: '#63786B',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: '700',
                          color: isVision ? '#4B7D5E' : '#566B5E',
                        }}
                      >
                        {scan.dose || 'Scanned Rx'}
                      </span>
                      <span>•</span>
                      <span>{scan.time}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Save to Cabinet + Reopen in Chat + Delete */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  {saved ? (
                    <span
                      style={{
                        padding: '0.44rem 0.88rem',
                        borderRadius: '9999px',
                        backgroundColor: '#F2F8F4',
                        border: '1px solid #D3E6D9',
                        color: '#4B7D5E',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                      }}
                    >
                      ✓ In Cabinet
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSaveToCabinet(scan.name)}
                      style={{
                        padding: '0.44rem 0.92rem',
                        borderRadius: '9999px',
                        border: '1px solid #CFE3D5',
                        backgroundColor: '#FFFFFF',
                        color: '#2F523D',
                        fontFamily: 'inherit',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                      }}
                    >
                      + Save to Cabinet
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenInChat(scan.name)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.46rem 0.98rem',
                      borderRadius: '9999px',
                      border: 'none',
                      backgroundColor: '#5A916F',
                      color: '#FFFFFF',
                      fontFamily: 'inherit',
                      fontSize: '0.78rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      boxShadow: '0 6px 14px -6px rgba(75, 125, 94, 0.5)',
                    }}
                  >
                    <span>Open in Chat</span>
                    <span>→</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteScan(scan.id)}
                    title={`Delete ${scan.name} from history`}
                    aria-label={`Delete ${scan.name} from history`}
                    className="ml-icon-ghost-btn"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}