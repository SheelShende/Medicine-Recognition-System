export default function HomePage({
  onNavigate,
  identifiedDrug,
  cabinet,
  recentScans,
  onOpenDrugInChat,
}) {
  const takenCount = cabinet.filter((item) => item.taken).length;

  return (
    <div style={{ animation: 'pageFade 0.35s ease-out', display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
      {/* HERO SECTION */}
      <section
        className="sagerx-hero-grid"
        style={{
          backgroundColor: '#FCFDF9',
          border: '1px solid #DCE1D5',
          borderRadius: '28px',
          padding: '3rem',
          boxShadow: '0 14px 36px -16px rgba(31, 45, 36, 0.08)',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.4rem 0.95rem',
              borderRadius: '9999px',
              backgroundColor: '#E6EFE8',
              border: '1px solid #C2D4C6',
              color: '#2D4337',
              fontSize: '0.8rem',
              fontWeight: '700',
              letterSpacing: '0.3px',
              marginBottom: '1.25rem',
            }}
          >
            <span>✦</span> Multimodal Vision + openFDA Grounding
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.1rem, 3.6vw, 3rem)',
              fontWeight: '800',
              lineHeight: '1.14',
              color: '#1F2D24',
              margin: '0 0 1.15rem 0',
              letterSpacing: '-0.02em',
            }}
          >
            Identify medications in seconds.{' '}
            <span style={{ color: '#3A5445' }}>Verify with FDA clarity.</span>
          </h1>

          <p
            style={{
              fontSize: '1.05rem',
              lineHeight: '1.65',
              color: '#56655B',
              margin: '0 0 2rem 0',
              maxWidth: '560px',
            }}
          >
            SageRx decodes loose tablet imprints, blister packs, and prescription bottles using
            multimodal AI—then cross-references official openFDA label records so you can ask
            plain-English questions about dosage, interactions, and warnings.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              style={{
                padding: '0.95rem 1.75rem',
                borderRadius: '9999px',
                border: 'none',
                background: 'linear-gradient(135deg, #2D4337 0%, #3A5445 100%)',
                color: '#FCFDF9',
                fontWeight: '600',
                fontSize: '0.98rem',
                cursor: 'pointer',
                boxShadow: '0 8px 20px -6px rgba(45, 67, 55, 0.4)',
              }}
            >
              Launch Pill Scanner →
            </button>

            <button
              type="button"
              onClick={() => onNavigate('cabinet')}
              style={{
                padding: '0.95rem 1.6rem',
                borderRadius: '9999px',
                border: '1.5px solid #C2CBB8',
                backgroundColor: '#F4F5F0',
                color: '#1F2D24',
                fontWeight: '600',
                fontSize: '0.98rem',
                cursor: 'pointer',
              }}
            >
              Open Medicine Cabinet
            </button>
          </div>
        </div>

        {/* LIVE PERSONAL SNAPSHOT CARD */}
        <div
          style={{
            backgroundColor: '#F4F5F0',
            border: '1px solid #DCE1D5',
            borderRadius: '22px',
            padding: '1.65rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.15rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#56655B' }}>
              Your Care Snapshot
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: '600',
                color: '#2D4337',
                backgroundColor: '#E6EFE8',
                padding: '0.25rem 0.7rem',
                borderRadius: '9999px',
              }}
            >
              Active Session
            </span>
          </div>

          {/* Active Drug Mini-Card */}
          <div
            onClick={() => onNavigate('scanner')}
            style={{
              backgroundColor: '#FCFDF9',
              border: '1px solid #DCE1D5',
              borderRadius: '16px',
              padding: '1.1rem 1.2rem',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: '0.76rem', color: '#69776D', marginBottom: '0.2rem' }}>
                Active AI Profile
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#2D4337' }}>
                {identifiedDrug || 'No pill scanned yet'}
              </div>
            </div>
            <span style={{ fontSize: '0.82rem', fontWeight: '600', color: '#3A5445' }}>Chat ↗</span>
          </div>

          {/* Two Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div
              onClick={() => onNavigate('cabinet')}
              style={{
                backgroundColor: '#FCFDF9',
                border: '1px solid #DCE1D5',
                borderRadius: '16px',
                padding: '1rem 1.1rem',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2D4337' }}>
                {takenCount}/{cabinet.length}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#56655B', marginTop: '0.2rem' }}>
                Daily doses taken
              </div>
            </div>

            <div
              onClick={() => onNavigate('recent')}
              style={{
                backgroundColor: '#FCFDF9',
                border: '1px solid #DCE1D5',
                borderRadius: '16px',
                padding: '1rem 1.1rem',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2D4337' }}>
                {recentScans.length}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#56655B', marginTop: '0.2rem' }}>
                Recent scans logged
              </div>
            </div>
          </div>

          {/* Quick Recall Strip */}
          {recentScans.length > 0 && (
            <div>
              <div style={{ fontSize: '0.76rem', color: '#69776D', marginBottom: '0.5rem' }}>
                Jump back into a recent medication:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {recentScans.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDrugInChat(item.name)}
                    style={{
                      padding: '0.38rem 0.85rem',
                      borderRadius: '9999px',
                      border: '1px solid #C8D0BE',
                      backgroundColor: '#FCFDF9',
                      color: '#2D4337',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    💊 {item.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#1F2D24', margin: '0 0 0.45rem 0' }}>
            How MedLens Works
          </h2>
          <p style={{ margin: 0, color: '#56655B', fontSize: '0.98rem' }}>
            Built for speed, clarity, and source-verified medical answers.
          </p>
        </div>

        <div className="sagerx-steps-grid">
          <StepCard
            step="01"
            icon="📸"
            title="Capture & Compress"
            desc="Upload any clear photo of a loose tablet, blister pack, or medicine bottle. Images are automatically optimized on your device for fast processing."
          />
          <StepCard
            step="02"
            icon="🏛️"
            title="Vision + openFDA Grounding"
            desc="Gemini Vision identifies the active generic ingredient and cross-references official openFDA label records for indications, dosage, and boxed warnings."
          />
          <StepCard
            step="03"
            icon="💬"
            title="Cited Medical RAG Chat"
            desc="Ask follow-up questions about side effects or drug interactions and see transparent badges distinguishing FDA-verified text from general AI context."
          />
        </div>
      </section>

      {/* QUICK ACCESS FEATURE DIRECTORY */}
      <section
        style={{
          backgroundColor: '#2D4337',
          color: '#FCFDF9',
          borderRadius: '24px',
          padding: '2.25rem 2.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.5rem',
        }}
      >
        <div style={{ maxWidth: '620px' }}>
          <h3 style={{ margin: '0 0 0.45rem 0', fontSize: '1.35rem', fontWeight: '700' }}>
            Keep your daily prescriptions organized in one calm space
          </h3>
          <p style={{ margin: 0, color: '#DCE1D5', fontSize: '0.94rem', lineHeight: '1.55' }}>
            Save scanned pills straight to your Medicine Cabinet to track daily doses, or revisit
            your Scan History anytime without re-uploading images.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => onNavigate('recent')}
            style={{
              padding: '0.8rem 1.35rem',
              borderRadius: '9999px',
              border: '1px solid rgba(252,253,249,0.35)',
              backgroundColor: 'transparent',
              color: '#FCFDF9',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            View Recent Scans
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            style={{
              padding: '0.8rem 1.45rem',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: '#FCFDF9',
              color: '#1F2D24',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            Start Scanning
          </button>
        </div>
      </section>

      {/* DISCLAIMER FOOTER */}
      <footer style={{ textAlign: 'center', color: '#69776D', fontSize: '0.82rem', paddingBottom: '1rem' }}>
        SageRx is an AI-assisted informational tool powered by openFDA and Gemini. Always confirm
        medications and dosages with a licensed physician or pharmacist.
      </footer>
    </div>
  );
}

function StepCard({ step, icon, title, desc }) {
  return (
    <div
      style={{
        backgroundColor: '#FCFDF9',
        border: '1px solid #DCE1D5',
        borderRadius: '22px',
        padding: '1.75rem',
        boxShadow: '0 8px 24px -14px rgba(31, 45, 36, 0.07)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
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
            fontSize: '1.35rem',
          }}
        >
          {icon}
        </div>
        <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#9AA692', letterSpacing: '1px' }}>
          STEP {step}
        </span>
      </div>
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.08rem', fontWeight: '700', color: '#1F2D24' }}>
        {title}
      </h3>
      <p style={{ margin: 0, fontSize: '0.9rem', color: '#56655B', lineHeight: '1.6' }}>{desc}</p>
    </div>
  );
}