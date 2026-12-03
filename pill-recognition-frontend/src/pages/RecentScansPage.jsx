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
  const [filterText, setFilterText] = useState('');

  const filtered = recentScans.filter((item) =>
    item.name.toLowerCase().includes(filterText.trim().toLowerCase())
  );

  return (
    <div style={{ animation: 'pageFade 0.3s ease-out', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.65rem', fontWeight: '800', color: '#1F2D24' }}>
            Recent Scans
          </h1>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#56655B' }}>
            Reopen any previously identified medication in the AI assistant without scanning again.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter history..."
            style={{
              padding: '0.6rem 1rem',
              borderRadius: '9999px',
              border: '1px solid #C8D0BE',
              backgroundColor: '#FCFDF9',
              color: '#1F2D24',
              fontSize: '0.88rem',
              outline: 'none',
              minWidth: '220px',
            }}
          />

          {recentScans.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              style={{
                padding: '0.6rem 1.05rem',
                borderRadius: '9999px',
                border: '1px solid #EAD5D1',
                backgroundColor: '#FDF6F5',
                color: '#A94438',
                fontSize: '0.84rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Clear History
            </button>
          )}
        </div>
      </div>

      {/* SCAN HISTORY LIST */}
      {filtered.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FCFDF9',
            border: '1px dashed #C2CBB8',
            borderRadius: '24px',
            padding: '3.5rem 1.5rem',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🕒</div>
          <div style={{ fontWeight: '700', fontSize: '1.05rem', color: '#1F2D24', marginBottom: '0.4rem' }}>
            {recentScans.length === 0 ? 'No scans recorded yet' : 'No matching medications found'}
          </div>
          <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.9rem', color: '#56655B' }}>
            Scan a pill or blister pack to build your medication lookup history.
          </p>
          <button
            type="button"
            onClick={onGoToScanner}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '9999px',
              border: 'none',
              background: 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
              color: '#FCFDF9',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Go to Scanner
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {filtered.map((item) => {
            const isSaved = cabinet.some((c) => c.name.toLowerCase() === item.name.toLowerCase());
            const isActive = identifiedDrug?.toLowerCase() === item.name.toLowerCase();

            return (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#FCFDF9',
                  border: isActive ? '1.5px solid #6D8B74' : '1px solid #DCE1D5',
                  borderRadius: '20px',
                  padding: '1.15rem 1.4rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  boxShadow: '0 6px 18px -12px rgba(31, 45, 36, 0.06)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '14px',
                      backgroundColor: '#EEF0E8',
                      border: '1px solid #DCE1D5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.3rem',
                    }}
                  >
                    💊
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ fontSize: '1.05rem', fontWeight: '700', color: '#1F2D24' }}>
                        {item.name}
                      </span>
                      {isActive && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '9999px',
                            backgroundColor: '#E6EFE8',
                            color: '#2D4337',
                          }}
                        >
                          ACTIVE IN CHAT
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.83rem', color: '#69776D', marginTop: '0.2rem' }}>
                      {item.dose} • Logged {item.time}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => onSaveToCabinet(item.name)}
                    disabled={isSaved}
                    style={{
                      padding: '0.5rem 0.95rem',
                      borderRadius: '9999px',
                      border: '1px solid #C8D0BE',
                      backgroundColor: isSaved ? '#E6EFE8' : '#F4F5F0',
                      color: '#2D4337',
                      fontSize: '0.82rem',
                      fontWeight: '600',
                      cursor: isSaved ? 'default' : 'pointer',
                    }}
                  >
                    {isSaved ? '🔖 Saved' : '+ Save to Cabinet'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenInChat(item.name)}
                    style={{
                      padding: '0.52rem 1.15rem',
                      borderRadius: '9999px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
                      color: '#FCFDF9',
                      fontSize: '0.84rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    Open in AI Chat →
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteScan(item.id)}
                    title="Delete entry"
                    style={{
                      padding: '0.45rem 0.7rem',
                      borderRadius: '9999px',
                      border: '1px solid #DCE1D5',
                      backgroundColor: 'transparent',
                      color: '#8B988F',
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    ✕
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