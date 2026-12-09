import { useState, useEffect, useRef } from 'react';

const SCHEDULE_PRESETS = [
  '1 tablet after breakfast',
  'Twice daily with meals',
  'At bedtime',
  'As needed for symptoms',
];

export default function CabinetPage({
  cabinet,
  prefillName,
  onClearPrefill,
  onAddMedication,
  onToggleTaken,
  onToggleStar,
  onUpdateSchedule,
  onRemoveMedication,
  onOpenInChat,
}) {
  const [medName, setMedName] = useState('');
  const [schedule, setSchedule] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [filterTab, setFilterTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline schedule editing state
  const [editingId, setEditingId] = useState(null);
  const [draftSchedule, setDraftSchedule] = useState('');

  const scheduleInputRef = useRef(null);

  // Auto-populate medication name & focus dosage input when routed from Scanner/Recent Scans
  useEffect(() => {
    if (prefillName) {
      setMedName(prefillName);
      onClearPrefill?.();
      setTimeout(() => {
        scheduleInputRef.current?.focus();
      }, 60);
    }
  }, [prefillName, onClearPrefill]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const cleanName = medName.trim();
    if (!cleanName || isAdding) return;

    setIsAdding(true);
    const cleanSchedule = schedule.trim() || 'As directed';
    const ok = await onAddMedication(cleanName, cleanSchedule);
    setIsAdding(false);

    if (ok) {
      setMedName('');
      setSchedule('');
    }
  };

  const handleStartEdit = (med) => {
    setEditingId(med.id);
    setDraftSchedule(med.schedule || '');
  };

  const handleSaveEdit = async (id) => {
    const next = draftSchedule.trim() || 'As directed';
    await onUpdateSchedule(id, next);
    setEditingId(null);
  };

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  const totalCount = cabinet.length;
  const takenCount = cabinet.filter((m) => m.taken).length;
  const remainingCount = totalCount - takenCount;
  const starredCount = cabinet.filter((m) => m.starred).length;
  const progressPct = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

  // Sort starred items first, then filter by active tab + search query
  const visibleMeds = [...cabinet]
    .sort((a, b) => Number(Boolean(b.starred)) - Number(Boolean(a.starred)))
    .filter((med) => {
      if (filterTab === 'remaining' && med.taken) return false;
      if (filterTab === 'taken' && !med.taken) return false;
      if (filterTab === 'starred' && !med.starred) return false;
      if (
        searchQuery.trim() &&
        !med.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
        !(med.schedule || '').toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });

  return (
    <div className="ml-subpage-shell">
      {/* BOTANICAL HEADER STRIP WITH DAILY DOSE PROGRESS */}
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
              <span>Personal Medicine Cabinet • Cloud Synced</span>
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
              Your daily{' '}
              <span
                className="ml-serif-italic"
                style={{ fontSize: '1.15em', fontWeight: '400', color: '#EEF8F1' }}
              >
                regimen.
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
              Track active prescriptions, pin priority medications, and jump back into openFDA
              safety guidance with a single click.
            </p>
          </div>

          {/* Live Daily Adherence Card */}
          <div className="ml-adherence-box">
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: '0.75rem',
              }}
            >
              <span style={{ fontSize: '0.74rem', fontWeight: '700', opacity: 0.9 }}>
                Today&apos;s Progress
              </span>
              <span style={{ fontSize: '1.1rem', fontWeight: '800' }}>
                {takenCount}/{totalCount}{' '}
                <span style={{ fontSize: '0.75rem', fontWeight: '600', opacity: 0.85 }}>
                  ({progressPct}%)
                </span>
              </span>
            </div>

            <div className="ml-adherence-track">
              <div className="ml-adherence-fill" style={{ width: `${progressPct}%` }} />
            </div>

            <span style={{ fontSize: '0.72rem', opacity: 0.86 }}>
              {totalCount === 0
                ? 'Add a medication below to begin'
                : remainingCount === 0
                ? 'All scheduled doses checked off for today'
                : `${remainingCount} medication${remainingCount === 1 ? '' : 's'} remaining today`}
            </span>
          </div>
        </div>
      </section>

      {/* QUICK-ADD MEDICATION COMPOSER */}
      <section className="ml-composer-card" onMouseMove={handleCardMouseMove}>
        <div className="ml-detected-glow" />
        <div className="ml-detected-border" />

        <div style={{ position: 'relative', zIndex: 3 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              marginBottom: '0.95rem',
            }}
          >
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: '1.02rem',
                  fontWeight: '800',
                  color: '#1D3125',
                }}
              >
                Add Medication to Cabinet
              </h2>
              <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.79rem', color: '#566B5E' }}>
                Enter the drug name and your dosage timing—synced privately to your account
              </p>
            </div>

            {medName && (
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  color: '#8C6719',
                  backgroundColor: '#FCF8EC',
                  border: '1px solid #EBD9A6',
                  padding: '0.22rem 0.68rem',
                  borderRadius: '9999px',
                }}
              >
                Ready to save: {medName}
              </span>
            )}
          </div>

          <form onSubmit={handleAddSubmit} className="sagerx-add-form">
            <input
              type="text"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
              placeholder="Medication name (e.g., Ibuprofen)"
              required
              style={{
                padding: '0.72rem 1rem',
                borderRadius: '13px',
                border: '1px solid #CFE3D5',
                backgroundColor: '#F8FCF9',
                color: '#1D3125',
                fontFamily: 'inherit',
                fontSize: '0.88rem',
                fontWeight: '600',
                outline: 'none',
              }}
            />

            <input
              ref={scheduleInputRef}
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="Dosage & schedule (e.g., 400mg after dinner)"
              style={{
                padding: '0.72rem 1rem',
                borderRadius: '13px',
                border: '1px solid #CFE3D5',
                backgroundColor: '#F8FCF9',
                color: '#1D3125',
                fontFamily: 'inherit',
                fontSize: '0.88rem',
                outline: 'none',
              }}
            />

            <button
              type="submit"
              disabled={!medName.trim() || isAdding}
              className="ml-btn-sage"
              style={{ padding: '0.74rem 1.45rem' }}
            >
              <span>{isAdding ? 'Saving...' : '+ Save Medication'}</span>
            </button>
          </form>

          {/* One-Tap Dosage Presets */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.45rem',
              marginTop: '0.8rem',
            }}
          >
            <span style={{ fontSize: '0.73rem', fontWeight: '700', color: '#657A6D' }}>
              Quick schedules:
            </span>
            {SCHEDULE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSchedule(preset)}
                className={`ml-scan-chip ${schedule === preset ? 'active' : ''}`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FILTER & SEARCH TOOLBAR */}
      {totalCount > 0 && (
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
              { id: 'all', label: `All (${totalCount})` },
              { id: 'remaining', label: `Remaining (${remainingCount})` },
              { id: 'taken', label: `Taken (${takenCount})` },
              { id: 'starred', label: `Priority ★ (${starredCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`ml-scan-chip ${filterTab === tab.id ? 'active' : ''}`}
                style={{ padding: '0.42rem 0.92rem', fontSize: '0.8rem' }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter cabinet..."
            style={{
              padding: '0.48rem 0.95rem',
              borderRadius: '9999px',
              border: '1px solid #CFE3D5',
              backgroundColor: '#FFFFFF',
              color: '#1D3125',
              fontFamily: 'inherit',
              fontSize: '0.82rem',
              minWidth: '210px',
              outline: 'none',
            }}
          />
        </div>
      )}

      {/* MEDICATION CARDS GRID OR EMPTY STATE */}
      {totalCount === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px dashed #B9D4C2',
            borderRadius: '24px',
            padding: '3.25rem 1.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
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
            💊
          </div>
          <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: '800', color: '#1D3125' }}>
            Your Medicine Cabinet is empty
          </h3>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#566B5E', maxWidth: '420px', lineHeight: '1.6' }}>
            Add your daily prescriptions above or scan any pill in Scanner &amp; Chat to save it
            here with one click.
          </p>
        </div>
      ) : visibleMeds.length === 0 ? (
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
          No medications match your current filter.
        </div>
      ) : (
        <div className="sagerx-cabinet-grid">
          {visibleMeds.map((med, idx) => {
            const isEditing = editingId === med.id;

            return (
              <div
                key={med.id}
                onMouseMove={handleCardMouseMove}
                className={`ml-med-card ${med.starred ? 'starred' : ''} ${
                  med.taken ? 'taken' : ''
                }`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                {/* Cursor-Tracking Metallic Gold Glow */}
                <div className="ml-detected-glow" />
                <div className="ml-detected-border" />

                {/* Top Row: Dose Check + Name + Star */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 3,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: 1 }}>
                    <button
                      type="button"
                      onClick={() => onToggleTaken(med.id)}
                      aria-label={med.taken ? `Mark ${med.name} not taken` : `Mark ${med.name} taken`}
                      className={`ml-dose-check ${med.taken ? 'checked' : ''}`}
                      style={{ marginTop: '2px' }}
                    >
                      {med.taken ? '✓' : ''}
                    </button>

                    <div>
                      <h3
                        style={{
                          margin: 0,
                          fontSize: '1.08rem',
                          fontWeight: '800',
                          color: med.taken ? '#5E7467' : '#1D3125',
                          textDecoration: med.taken ? 'line-through' : 'none',
                          lineHeight: '1.28',
                        }}
                      >
                        {med.name}
                      </h3>

                      <span
                        style={{
                          display: 'inline-block',
                          marginTop: '0.3rem',
                          fontSize: '0.68rem',
                          fontWeight: '800',
                          letterSpacing: '0.04em',
                          color: med.taken ? '#3F6E51' : '#8C6719',
                          backgroundColor: med.taken ? '#E5F2E9' : '#FCF8EC',
                          border: med.taken ? '1px solid #C5DFCD' : '1px solid #EBD9A6',
                          padding: '0.16rem 0.55rem',
                          borderRadius: '9999px',
                        }}
                      >
                        {med.taken ? '✓ Taken Today' : 'Due Today'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleStar(med.id)}
                    title={med.starred ? 'Unpin priority medication' : 'Pin as priority medication'}
                    aria-label="Toggle priority star"
                    className={`ml-star-btn ${med.starred ? 'active' : ''}`}
                  >
                    {med.starred ? '★' : '☆'}
                  </button>
                </div>

                {/* Middle Row: Dosage Schedule (Inline Editable) */}
                <div style={{ position: 'relative', zIndex: 3 }}>
                  {isEditing ? (
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <input
                        type="text"
                        value={draftSchedule}
                        onChange={(e) => setDraftSchedule(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(med.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        style={{
                          flex: 1,
                          padding: '0.45rem 0.75rem',
                          borderRadius: '10px',
                          border: '1px solid #71A885',
                          backgroundColor: '#FFFFFF',
                          color: '#1D3125',
                          fontFamily: 'inherit',
                          fontSize: '0.82rem',
                          outline: 'none',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(med.id)}
                        style={{
                          padding: '0.45rem 0.8rem',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: '#5A916F',
                          color: '#FFFFFF',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStartEdit(med)}
                      title="Click to edit dosage schedule"
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        backgroundColor: '#F4F9F5',
                        border: '1px solid #E1EDE5',
                        borderRadius: '12px',
                        padding: '0.58rem 0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        cursor: 'pointer',
                        color: '#3A5344',
                        fontFamily: 'inherit',
                        fontSize: '0.82rem',
                        fontWeight: '600',
                      }}
                    >
                      <span>🕒 {med.schedule || 'As directed'}</span>
                      <span style={{ fontSize: '0.7rem', color: '#6E8577' }}>Edit</span>
                    </button>
                  )}
                </div>

                {/* Bottom Row: Open in AI Chat + Remove */}
                <div
                  style={{
                    position: 'relative',
                    zIndex: 3,
                    paddingTop: '0.75rem',
                    borderTop: '1px solid #E8F2EC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenInChat(med.name)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.42rem 0.85rem',
                      borderRadius: '9999px',
                      border: '1px solid #CFE3D5',
                      backgroundColor: '#EBF5EE',
                      color: '#2F523D',
                      fontFamily: 'inherit',
                      fontSize: '0.78rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Ask AI Assistant</span>
                    <span>→</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveMedication(med.id)}
                    title={`Remove ${med.name}`}
                    aria-label={`Remove ${med.name}`}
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
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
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