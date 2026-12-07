import { useState } from 'react';

export default function HomePage({ onNavigate }) {
  const [showToast, setShowToast] = useState(true);

  const scrollToSteps = () => {
    const el = document.getElementById('how-medlens-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', position: 'relative' }}>
      {/* HERO SECTION (Inspired by reference full-bleed rounded canvas) */}
      <section className="ml-hero-shell" style={{ padding: '4.5rem 2rem 0 2rem', color: '#FFFFFF' }}>
        <div className="ml-hero-dots" />
        <div className="ml-hero-glow" />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '860px',
            margin: '0 auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Editorial Sans + Italic Serif Headline */}
          <h1
            className="ml-anim-1"
            style={{
              margin: '0 0 1.25rem 0',
              fontSize: 'clamp(2.4rem, 5.2vw, 4.15rem)',
              fontWeight: '700',
              lineHeight: '1.08',
              letterSpacing: '-0.03em',
              color: '#FFFFFF',
            }}
          >
            The AI scanner &amp; cabinet
            <br />
            for your{' '}
            <span
              className="ml-serif-italic"
              style={{
                fontSize: '1.14em',
                color: '#EEF8F1',
              }}
            >
              medications
            </span>
          </h1>

          {/* Concise Subheadline */}
          <p
            className="ml-anim-2"
            style={{
              margin: '0 0 2.15rem 0',
              fontSize: 'clamp(0.98rem, 1.4vw, 1.12rem)',
              lineHeight: '1.65',
              color: 'rgba(255, 255, 255, 0.88)',
              maxWidth: '580px',
              fontWeight: '400',
            }}
          >
            Identify loose pills, blister packs, and prescriptions in seconds. Grounded in official
            openFDA label records with a personal cloud-synced medicine cabinet.
          </p>

          {/* Dual Pill CTAs */}
          <div
            className="ml-anim-3"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.85rem',
              marginBottom: '2.1rem',
            }}
          >
            <button
              type="button"
              className="ml-btn-white"
              onClick={() => onNavigate('scanner')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.92rem 1.75rem',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: '#FFFFFF',
                color: '#1D3125',
                fontWeight: '700',
                fontSize: '0.96rem',
                cursor: 'pointer',
                boxShadow: '0 10px 24px -10px rgba(24, 52, 36, 0.32)',
              }}
            >
              <span>Launch Scanner</span>
              <span className="ml-arrow">→</span>
            </button>

            <button
              type="button"
              className="ml-btn-glass"
              onClick={scrollToSteps}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.55rem',
                padding: '0.92rem 1.65rem',
                borderRadius: '9999px',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                backdropFilter: 'blur(8px)',
                color: '#FFFFFF',
                fontWeight: '600',
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 255, 255, 0.22)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.62rem',
                }}
              >
                ▶
              </span>
              <span>See how it works</span>
            </button>
          </div>

          {/* 4 Inline Trust Micro-Highlights (Reference Strip) */}
          <div
            className="ml-anim-4"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.75rem 1.75rem',
              fontSize: '0.82rem',
              fontWeight: '500',
              color: 'rgba(255, 255, 255, 0.84)',
              marginBottom: '2.8rem',
            }}
          >
            <TrustItem icon="🔒" text="Per-account data isolation" />
            <TrustItem icon="🏛️" text="openFDA label grounded" />
            <TrustItem icon="⚡" text="Instant imprint recognition" />
            <TrustItem icon="✓" text="Free personal cabinet" />
          </div>
        </div>

        {/* PEEKING INTERACTIVE APP WINDOW PREVIEW */}
        <div
          className="ml-anim-5 ml-browser-peek"
          onClick={() => onNavigate('scanner')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('scanner')}
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '960px',
            margin: '0 auto',
            backgroundColor: '#FBFDFB',
            borderRadius: '20px 20px 0 0',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            borderBottom: 'none',
            boxShadow: '0 20px 44px -12px rgba(24, 52, 36, 0.28)',
            overflow: 'hidden',
            cursor: 'pointer',
            color: '#1D3125',
          }}
        >
          {/* Browser Chrome Top Bar */}
          <div
            style={{
              padding: '0.75rem 1.15rem',
              backgroundColor: '#F1F6F2',
              borderBottom: '1px solid #DFECE3',
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', gap: '6px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#F26B5B' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#F4BE4F' }} />
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#61C454' }} />
            </div>

            <div
              style={{
                flex: 1,
                maxWidth: '340px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #DCE9E0',
                borderRadius: '8px',
                padding: '0.28rem 0.75rem',
                fontSize: '0.75rem',
                color: '#63786B',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
              }}
            >
              <span>🔒</span>
              <span>app.medlens.health/scanner</span>
            </div>

            <div
              style={{
                marginLeft: 'auto',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.72rem',
                fontWeight: '700',
                color: '#4B7D5E',
                backgroundColor: '#E5F2E9',
                padding: '0.24rem 0.65rem',
                borderRadius: '9999px',
              }}
            >
              <span
                className="ml-pulse-dot"
                style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4B7D5E' }}
              />
              Live AI Workspace
            </div>
          </div>

          {/* Miniature Scanner + FDA Insights Preview Inside Window */}
          <div className="ml-mock-grid" style={{ padding: '1.25rem 1.35rem 1.5rem 1.35rem', textAlign: 'left' }}>
            {/* Mini Animated Scanner Viewfinder */}
            <div
              style={{
                position: 'relative',
                backgroundColor: '#F1F7F3',
                border: '1.5px dashed #A7C9B3',
                borderRadius: '14px',
                padding: '1.25rem',
                minHeight: '148px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <div className="ml-mini-laser" />
              <div
                style={{
                  width: '54px',
                  height: '26px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(90deg, #FFFFFF 50%, #D9ECE0 50%)',
                  border: '1.5px solid #8CB89C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.62rem',
                  fontWeight: '800',
                  color: '#4B7D5E',
                  letterSpacing: '0.5px',
                  marginBottom: '0.65rem',
                }}
              >
                IBU 400
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#2F523D' }}>
                Scanning tablet imprint...
              </span>
              <span style={{ fontSize: '0.7rem', color: '#63786B', marginTop: '0.15rem' }}>
                Match: Ibuprofen 400mg • 99% confidence
              </span>
            </div>

            {/* Mini FDA Grounded Answer Preview */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E1EDE5',
                borderRadius: '14px',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.65rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#1D3125' }}>
                  Active Insights — <span style={{ color: '#4B7D5E' }}>Ibuprofen</span>
                </span>
                <span
                  style={{
                    fontSize: '0.66rem',
                    fontWeight: '700',
                    color: '#3F6E51',
                    backgroundColor: '#E7F3EB',
                    border: '1px solid #C5DFCD',
                    padding: '0.18rem 0.55rem',
                    borderRadius: '9999px',
                  }}
                >
                  ✓ FDA VERIFIED
                </span>
              </div>

              <div
                style={{
                  backgroundColor: '#F4F9F5',
                  border: '1px solid #E2EEE6',
                  borderRadius: '10px',
                  padding: '0.7rem 0.85rem',
                  fontSize: '0.78rem',
                  color: '#415749',
                  lineHeight: '1.5',
                }}
              >
                Take with food or milk if stomach upset occurs. Avoid combining with aspirin or
                other NSAIDs without physician guidance.
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {['Common Side Effects?', 'Recommended Dosage?', 'Interaction Check'].map((chip) => (
                  <span
                    key={chip}
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: '600',
                      color: '#4B7D5E',
                      backgroundColor: '#F2F8F4',
                      border: '1px solid #D4E6DA',
                      padding: '0.22rem 0.6rem',
                      borderRadius: '9999px',
                    }}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW MEDLENS WORKS */}
      <section id="how-medlens-works" style={{ scrollMarginTop: '96px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2
            style={{
              fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)',
              fontWeight: '800',
              color: '#1D3125',
              margin: '0 0 0.5rem 0',
              letterSpacing: '-0.02em',
            }}
          >
            Built for speed, clarity, and{' '}
            <span className="ml-serif-italic" style={{ color: '#4B7D5E', fontSize: '1.15em' }}>
              verified answers
            </span>
          </h2>
          <p style={{ margin: 0, color: '#566B5E', fontSize: '0.98rem' }}>
            From camera upload to personal dosage tracking in three effortless steps.
          </p>
        </div>

        <div className="sagerx-steps-grid">
          <StepCard
            step="01"
            icon="📸"
            title="Capture & Compress"
            desc="Upload any clear photo of a loose tablet, blister pack, or medicine bottle. Images are compressed locally on your device for near-instant analysis."
          />
          <StepCard
            step="02"
            icon="🏛️"
            title="Vision + openFDA Grounding"
            desc="Multimodal vision reads imprints and packaging, then pulls official openFDA records for indications, dosages, and safety warnings."
          />
          <StepCard
            step="03"
            icon="💬"
            title="Cited Medical RAG Chat"
            desc="Ask plain-English questions about side effects or drug interactions and save verified medications straight to your personal Medicine Cabinet."
          />
        </div>
      </section>

      {/* BOTTOM LIGHT-GREEN CTA BANNER */}
      <section
        style={{
          background: 'linear-gradient(135deg, #568B6A 0%, #6FA482 100%)',
          color: '#FFFFFF',
          borderRadius: '26px',
          padding: '2.5rem 2.75rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.5rem',
          boxShadow: '0 18px 40px -20px rgba(68, 118, 87, 0.45)',
        }}
      >
        <div style={{ maxWidth: '600px' }}>
          <h3 style={{ margin: '0 0 0.45rem 0', fontSize: '1.45rem', fontWeight: '700', letterSpacing: '-0.01em' }}>
            Keep every prescription organized in one calm space
          </h3>
          <p style={{ margin: 0, color: 'rgba(255, 255, 255, 0.88)', fontSize: '0.95rem', lineHeight: '1.6' }}>
            Add scanned pills directly to your Medicine Cabinet to check off daily doses, or reopen
            your Recent Scans anytime without uploading again.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ml-btn-glass"
            onClick={() => onNavigate('cabinet')}
            style={{
              padding: '0.82rem 1.4rem',
              borderRadius: '9999px',
              border: '1px solid rgba(255, 255, 255, 0.35)',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              color: '#FFFFFF',
              fontWeight: '600',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            Open Medicine Cabinet
          </button>

          <button
            type="button"
            className="ml-btn-white"
            onClick={() => onNavigate('scanner')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.82rem 1.5rem',
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: '#FFFFFF',
              color: '#1D3125',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            <span>Start Scanning</span>
            <span className="ml-arrow">→</span>
          </button>
        </div>
      </section>

      {/* DISCLAIMER FOOTER */}
      <footer style={{ textAlign: 'center', color: '#697D71', fontSize: '0.82rem', paddingBottom: '1rem' }}>
        MedLens is an AI-assisted informational tool powered by openFDA and Gemini. Always confirm
        medications and dosages with a licensed physician or pharmacist.
      </footer>

      {/* DISMISSIBLE FLOATING CORNER CARD (Reference Bottom-Right Toast) */}
      {showToast && (
        <div
          className="ml-toast-card"
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '24px',
            zIndex: 50,
            backgroundColor: '#FFFFFF',
            border: '1px solid #D6E6DC',
            borderRadius: '16px',
            padding: '0.9rem 1.05rem',
            boxShadow: '0 16px 36px -10px rgba(29, 49, 37, 0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            maxWidth: '320px',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '11px',
              backgroundColor: '#E9F3EC',
              color: '#4B7D5E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.15rem',
              flexShrink: 0,
            }}
          >
            💊
          </div>

          <div style={{ flex: 1, textAlign: 'left' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: '700', color: '#1D3125', lineHeight: '1.3' }}>
              MedLens Vision + FDA RAG
            </div>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                marginTop: '0.18rem',
                color: '#4B7D5E',
                fontSize: '0.78rem',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Try scanning a pill now →
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowToast(false)}
            aria-label="Dismiss notification"
            style={{
              background: 'none',
              border: 'none',
              color: '#8EA295',
              fontSize: '0.95rem',
              cursor: 'pointer',
              padding: '2px 4px',
              alignSelf: 'flex-start',
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

function TrustItem({ icon, text }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
      <span style={{ opacity: 0.9 }}>{icon}</span>
      <span>{text}</span>
    </span>
  );
}

function StepCard({ step, icon, title, desc }) {
  return (
    <div
      className="ml-step-card"
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #DBE9E0',
        borderRadius: '22px',
        padding: '1.85rem',
        boxShadow: '0 8px 24px -16px rgba(29, 49, 37, 0.08)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            backgroundColor: '#EBF4EE',
            border: '1px solid #D3E6D9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.35rem',
          }}
        >
          {icon}
        </div>
        <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#7FA68D', letterSpacing: '1px' }}>
          STEP {step}
        </span>
      </div>
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.08rem', fontWeight: '700', color: '#1D3125' }}>
        {title}
      </h3>
      <p style={{ margin: 0, fontSize: '0.9rem', color: '#566B5E', lineHeight: '1.62' }}>{desc}</p>
    </div>
  );
}