import { useState } from 'react';

export default function CabinetPage({
  cabinet,
  onAddMedication,
  onToggleTaken,
  onToggleStar,
  onUpdateSchedule,
  onRemoveMedication,
  onOpenInChat,
}) {
  const [name, setName] = useState('');
  const [schedule, setSchedule] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editSchedule, setEditSchedule] = useState('');

  const takenCount = cabinet.filter((m) => m.taken).length;

  const filteredCabinet = cabinet.filter((med) => {
    if (filter === 'remaining') return !med.taken;
    if (filter === 'priority') return med.starred;
    return true;
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMedication(name.trim(), schedule.trim() || 'As directed');
    setName('');
    setSchedule('');
  };

  const startEdit = (med) => {
    setEditingId(med.id);
    setEditSchedule(med.schedule);
  };

  const saveEdit = (id) => {
    onUpdateSchedule(id, editSchedule.trim() || 'As directed');
    setEditingId(null);
  };

  return (
    <div style={{ animation: 'pageFade 0.3s ease-out', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* HEADER + ADHERENCE SUMMARY */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem 0', fontSize: '1.65rem', fontWeight: '800', color: '#1F2D24' }}>
            My Medicine Cabinet
          </h1>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#56655B' }}>
            Track daily medications, update dosage schedules, and open any saved drug in AI Chat.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.55rem 1.15rem',
            borderRadius: '9999px',
            backgroundColor: '#E6EFE8',
            border: '1px solid #C2D4C6',
            color: '#2D4337',
            fontWeight: '700',
            fontSize: '0.88rem',
          }}
        >
          <span>✓</span> {takenCount} of {cabinet.length} doses taken today
        </div>
      </div>

      {/* ADD MEDICATION FORM */}
      <form
        onSubmit={handleAdd}
        className="sagerx-add-form"
        style={{
          backgroundColor: '#FCFDF9',
          border: '1px solid #DCE1D5',
          borderRadius: '20px',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 8px 24px -14px rgba(31, 45, 36, 0.06)',
        }}
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Medication name (e.g., Vitamin D3)"
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '12px',
            border: '1px solid #C8D0BE',
            backgroundColor: '#F4F5F0',
            color: '#1F2D24',
            fontSize: '0.92rem',
            outline: 'none',
          }}
        />
        <input
          type="text"
          value={schedule}
          onChange={(e) => setSchedule(e.target.value)}
          placeholder="Dosage schedule (e.g., 1 tablet after breakfast)"
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '12px',
            border: '1px solid #C8D0BE',
            backgroundColor: '#F4F5F0',
            color: '#1F2D24',
            fontSize: '0.92rem',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={!name.trim()}
          style={{
            padding: '0.78rem 1.45rem',
            borderRadius: '12px',
            border: 'none',
            background: !name.trim() ? '#D8DDD1' : 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
            color: !name.trim() ? '#7B877E' : '#FCFDF9',
            fontWeight: '600',
            fontSize: '0.9rem',
            cursor: !name.trim() ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          + Add Medication
        </button>
      </form>

      {/* FILTER PILLS */}
      <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
        {[
          { key: 'all', label: `All (${cabinet.length})` },
          { key: 'remaining', label: `Remaining (${cabinet.length - takenCount})` },
          { key: 'priority', label: `Priority ♥ (${cabinet.filter((m) => m.starred).length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            style={{
              padding: '0.45rem 1rem',
              borderRadius: '9999px',
              border: filter === tab.key ? 'none' : '1px solid #DCE1D5',
              backgroundColor: filter === tab.key ? '#2D4337' : '#FCFDF9',
              color: filter === tab.key ? '#FCFDF9' : '#56655B',
              fontSize: '0.84rem',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MEDICATION CARDS GRID */}
      {filteredCabinet.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FCFDF9',
            border: '1px dashed #C2CBB8',
            borderRadius: '22px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            color: '#69776D',
          }}
        >
          No medications match this view. Add one above or save a scanned medication from the Scanner.
        </div>
      ) : (
        <div className="sagerx-cabinet-grid">
          {filteredCabinet.map((med) => (
            <div
              key={med.id}
              style={{
                backgroundColor: '#FCFDF9',
                border: med.taken ? '1px solid #BDD1C2' : '1px solid #DCE1D5',
                borderRadius: '20px',
                padding: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.1rem',
                boxShadow: '0 8px 20px -14px rgba(31, 45, 36, 0.08)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem' }}>
                  <button
                    type="button"
                    onClick={() => onToggleTaken(med.id)}
                    title="Toggle daily dose taken"
                    style={{
                      width: '26px',
                      height: '26px',
                      marginTop: '2px',
                      borderRadius: '8px',
                      border: med.taken ? 'none' : '1.5px solid #9AA692',
                      backgroundColor: med.taken ? '#3A5445' : '#F4F5F0',
                      color: '#FCFDF9',
                      fontWeight: '700',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {med.taken ? '✓' : ''}
                  </button>

                  <div>
                    <h3
                      style={{
                        margin: '0 0 0.25rem 0',
                        fontSize: '1.08rem',
                        fontWeight: '700',
                        color: '#1F2D24',
                        textDecoration: med.taken ? 'line-through' : 'none',
                        opacity: med.taken ? 0.7 : 1,
                      }}
                    >
                      {med.name}
                    </h3>

                    {editingId === med.id ? (
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.35rem' }}>
                        <input
                          type="text"
                          value={editSchedule}
                          onChange={(e) => setEditSchedule(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && saveEdit(med.id)}
                          style={{
                            padding: '0.3rem 0.6rem',
                            borderRadius: '8px',
                            border: '1px solid #C8D0BE',
                            fontSize: '0.82rem',
                            width: '165px',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(med.id)}
                          style={{
                            padding: '0.3rem 0.65rem',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: '#3A5445',
                            color: '#FCFDF9',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                          }}
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.85rem', color: '#56655B' }}>• {med.schedule}</div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleStar(med.id)}
                  title="Mark priority"
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.15rem',
                    cursor: 'pointer',
                    color: med.starred ? '#C85A48' : '#C2CBB8',
                  }}
                >
                  ♥
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid #EEF0E8',
                }}
              >
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => startEdit(med)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '9999px',
                      border: '1px solid #DCE1D5',
                      backgroundColor: '#F4F5F0',
                      color: '#56655B',
                      fontSize: '0.78rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    Edit Schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveMedication(med.id)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      borderRadius: '9999px',
                      border: '1px solid #EAD5D1',
                      backgroundColor: '#FDF6F5',
                      color: '#A94438',
                      fontSize: '0.78rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenInChat(med.name)}
                  style={{
                    padding: '0.4rem 0.9rem',
                    borderRadius: '9999px',
                    border: 'none',
                    backgroundColor: '#E6EFE8',
                    color: '#2D4337',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Ask AI ↗
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}