import { useState } from 'react';
import MedLensFlowDiagram from './MedLensFlowDiagram';

const WORKFLOW_STEPS = [
  {
    num: 1,
    title: 'The capture',
    desc: 'Upload a photo of a loose tablet, blister pack, or bottle. Compressed on your device before it leaves the browser.',
    url: 'app.medlens.health/scanner',
    ctaLabel: 'Open Scanner',
    targetPage: 'scanner',
  },
  {
    num: 2,
    title: 'The match',
    desc: 'Multimodal vision reads surface imprints, shape, and packaging to isolate the active generic ingredient.',
    url: 'app.medlens.health/scanner/vision',
    ctaLabel: 'Try Vision Scan',
    targetPage: 'scanner',
  },
  {
    num: 3,
    title: 'The label',
    desc: 'Cross-referenced against official openFDA drug records for indications, dosage limits, and safety warnings.',
    url: 'app.medlens.health/fda-record',
    ctaLabel: 'Inspect FDA Context',
    targetPage: 'scanner',
  },
  {
    num: 4,
    title: 'The chat',
    desc: 'Ask plain-English questions about side effects or drug interactions, complete with verified source badges.',
    url: 'app.medlens.health/assistant',
    ctaLabel: 'Ask AI Assistant',
    targetPage: 'scanner',
  },
  {
    num: 5,
    title: 'The cabinet',
    desc: 'One click carries the drug into your cloud-synced Medicine Cabinet. Enter your dosage and check off daily doses.',
    url: 'app.medlens.health/cabinet',
    ctaLabel: 'Open Medicine Cabinet',
    targetPage: 'cabinet',
  },
];

const JUGGLING_HABITS = [
  {
    label: 'Unmarked tablets',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.5 20.5 20.5 10.5a4.95 4.95 0 1 0-7-7L3.5 13.5a4.95 4.95 0 1 0 7 7Z" />
        <line x1="8.5" y1="8.5" x2="15.5" y2="15.5" />
      </svg>
    ),
  },
  {
    label: 'Folded paper leaflets',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    ),
  },
  {
    label: 'Web symptom searches',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    label: 'Dosage sticky notes',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z" />
        <path d="M15 3v6h6" />
      </svg>
    ),
  },
  {
    label: 'Phone dose alarms',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 1.5" />
        <path d="M5 3 2 6" />
        <path d="m22 6-3-3" />
      </svg>
    ),
  },
  {
    label: 'Scattered pill photos',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
    ),
  },
  {
    label: 'Generic AI guesses',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    label: 'Interaction guesswork',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A916F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
    ),
  },
];

const HOW_TO_USE_STEPS = [
  {
    step: '01',
    icon: '🔐',
    badge: 'Account & Privacy',
    title: 'Sign in to unlock your workspace',
    desc: 'Browse the overview freely, then sign in with Google or email to create your private, cloud-synced MedLens workspace.',
  },
  {
    step: '02',
    icon: '📸',
    badge: 'Scanner & Chat',
    title: 'Upload a pill photo or type a name',
    desc: 'Open Scanner & Chat to snap a loose tablet, blister pack, or bottle—or type any medication name directly for instant lookup.',
  },
  {
    step: '03',
    icon: '🏛️',
    badge: 'openFDA Grounded',
    title: 'Review official FDA label insights',
    desc: 'MedLens identifies the active generic ingredient and pulls structured indications, dosage limits, and warnings from openFDA.',
  },
  {
    step: '04',
    icon: '💬',
    badge: 'Cited AI Assistant',
    title: 'Ask questions & check interactions',
    desc: 'Chat in plain English about side effects or use one-click interaction checks—every reply shows clear FDA-verified vs. general badges.',
  },
  {
    step: '05',
    icon: '💊',
    badge: 'Medicine Cabinet',
    title: 'Save to your cabinet & log doses',
    desc: 'Click + Add to Cabinet after any scan to pre-fill the drug name, enter your daily dosage schedule, and check off doses as taken.',
  },
  {
    step: '06',
    icon: '🕒',
    badge: 'Recent Scans',
    title: 'Revisit past lookups anytime',
    desc: 'Open Recent Scans to jump straight back into previous medication threads or save earlier detections without re-uploading photos.',
  },
];

const TRUST_PILLARS = [
  {
    tag: 'LOCAL OPTIMIZATION',
    title: 'On-Device Image Compression',
    desc: 'Pill photos are resized and compressed directly inside your browser before transmission—keeping scans fast without storing raw images.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 14 10 14 10 20" />
        <polyline points="20 10 14 10 14 4" />
        <line x1="14" y1="10" x2="21" y2="3" />
        <line x1="3" y1="21" x2="10" y2="14" />
      </svg>
    ),
  },
  {
    tag: 'ROW-LEVEL SECURITY',
    title: 'Per-Account Data Isolation',
    desc: 'Your Medicine Cabinet and Recent Scans are locked to your authenticated user ID in PostgreSQL—completely inaccessible to anyone else.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    tag: 'SOURCE VERIFICATION',
    title: 'Live openFDA Label Grounding',
    desc: 'Every medication lookup pulls official FDA indications, dosage limits, and boxed warnings first—clearly badged in every AI reply.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-6h6v6" />
      </svg>
    ),
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is MedLens a substitute for professional medical advice?',
    a: 'No. MedLens is an informational assistant designed to help you identify medications and read official openFDA label summaries more easily. Always confirm dosages, side effects, and drug interactions with a licensed physician or pharmacist before taking or changing any medication.',
  },
  {
    q: 'Can I look up a medication if I only know its name and have no photo?',
    a: 'Yes. Inside Scanner & Chat—or via the quick drug lookup bar in the top navigation once signed in—you can enter any generic or brand medication name directly to load its openFDA context and start an AI chat thread without uploading an image.',
  },
  {
    q: 'How does MedLens separate official FDA data from general AI answers?',
    a: 'Before answering your questions, MedLens queries live openFDA label records for indications, dosage limits, and boxed warnings. Responses in the chat display clear source badges so you can tell which details come straight from FDA records versus general AI context.',
  },
  {
    q: 'How private is my Medicine Cabinet and scan history?',
    a: 'Your Medicine Cabinet and Recent Scans are stored in Supabase PostgreSQL with strict per-user Row-Level Security (RLS). Every record is tied exclusively to your authenticated account and cannot be viewed or accessed by other users.',
  },
  {
    q: 'What happens to the pill photos I upload?',
    a: 'Photos are automatically compressed locally inside your browser for fast vision recognition. MedLens only saves the identified drug name, lookup type, and timestamp to your Recent Scans history—your raw images are never stored in a public gallery.',
  },
];

export default function HomePage({ onNavigate }) {
  const [showToast, setShowToast] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [activeTrustIdx, setActiveTrustIdx] = useState(null);

  const currentStep = WORKFLOW_STEPS[activeStep];

  const scrollToSteps = () => {
    const el = document.getElementById('how-medlens-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4.5rem', position: 'relative' }}>
      {/* HERO SECTION */}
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
            <span className="ml-serif-italic" style={{ fontSize: '1.14em', color: '#EEF8F1' }}>
              medications
            </span>
          </h1>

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

        {/* PEEKING HERO APP PREVIEW */}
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

          <div className="ml-mock-grid" style={{ padding: '1.25rem 1.35rem 1.5rem 1.35rem', textAlign: 'left' }}>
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

      {/* EVERYTHING YOU ARE JUGGLING TODAY (Slow Leftward Queue) */}
      <section className="ml-juggle-section">
        <div style={{ maxWidth: '660px', margin: '0 auto 2rem auto', padding: '0 1rem' }}>
          <h2
            style={{
              margin: '0 0 0.65rem 0',
              fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)',
              fontWeight: '800',
              lineHeight: '1.12',
              letterSpacing: '-0.03em',
              color: '#1D3125',
            }}
          >
            Everything you are juggling{' '}
            <span className="ml-serif-italic" style={{ fontSize: '1.14em', fontWeight: '400', color: '#4B7D5E' }}>
              today.
            </span>
          </h2>
          <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: '1.6', color: '#566B5E' }}>
            MedLens replaces the lot, and the guesswork between them.
          </p>
        </div>

        <div className="ml-marquee-viewport">
          <div className="ml-marquee-track">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                className="ml-marquee-group"
                aria-hidden={copyIdx === 1}
              >
                {JUGGLING_HABITS.map((item) => (
                  <div
                    key={`${copyIdx}-${item.label}`}
                    className="ml-juggle-pill"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ANIMATED USP FLOWING DATA PULSES DIAGRAM */}
   <MedLensFlowDiagram onNavigate={onNavigate} />

      {/* EDITORIAL 5-STEP END-TO-END WORKFLOW (Replaces the 3 cards) */}
      <section
        id="how-medlens-works"
        style={{
          scrollMarginTop: '96px',
          padding: '1rem 0.5rem',
        }}
      >
        {/* Top-left Pill Eyebrow */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.32rem 0.9rem 0.32rem 0.38rem',
            borderRadius: '9999px',
            backgroundColor: '#EBF5EE',
            border: '1px solid #CFE3D5',
            color: '#3F6E51',
            fontSize: '0.78rem',
            fontWeight: '700',
            marginBottom: '1.15rem',
          }}
        >
          <span
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              backgroundColor: '#5A916F',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.7rem',
            }}
          >
            →
          </span>
          <span>One pill, end to end</span>
        </div>

        {/* Split Editorial Header */}
        <div className="ml-workflow-header">
          <h2
            style={{
              margin: 0,
              fontSize: 'clamp(2.1rem, 4vw, 3.2rem)',
              fontWeight: '800',
              lineHeight: '1.08',
              letterSpacing: '-0.03em',
              color: '#1D3125',
            }}
          >
            Follow{' '}
            <span
              className="ml-serif-italic"
              style={{ fontSize: '1.15em', color: '#1D3125', fontWeight: '400' }}
            >
              one scan.
            </span>
          </h2>

          <p
            style={{
              margin: 0,
              fontSize: '1rem',
              lineHeight: '1.65',
              color: '#566B5E',
              textAlign: 'right',
              maxWidth: '470px',
              justifySelf: 'end',
            }}
          >
            A loose tablet on your counter. Official openFDA warnings and a personal dosage tracker
            in under a minute. Five acts, every one a real screen: one medication, start to finish.
          </p>
        </div>

        {/* Connected 5-Step Horizontal Timeline */}
        <div className="ml-workflow-steps">
          {WORKFLOW_STEPS.map((step, index) => {
            const isActive = index === activeStep;
            const isPassed = index < activeStep;
            const isLast = index === WORKFLOW_STEPS.length - 1;

            return (
              <button
                key={step.num}
                type="button"
                className="ml-workflow-step"
                onClick={() => setActiveStep(index)}
                aria-pressed={isActive}
              >
                <div className="ml-step-track">
                  <div
                    className="ml-step-circle"
                    style={{
                      backgroundColor: isActive || isPassed ? '#5A916F' : '#DCECE1',
                      color: isActive || isPassed ? '#FFFFFF' : '#4B7D5E',
                      transform: isActive ? 'scale(1.12)' : 'scale(1)',
                      boxShadow: isActive ? '0 0 0 5px rgba(90, 145, 111, 0.18)' : 'none',
                    }}
                  >
                    {step.num}
                  </div>

                  {!isLast && (
                    <div className="ml-step-line">
                      <div
                        className="ml-step-line-fill"
                        style={{ transform: `scaleX(${isPassed ? 1 : 0})` }}
                      />
                    </div>
                  )}
                </div>

                <h3
                  style={{
                    margin: '0 0 0.45rem 0',
                    fontSize: '0.98rem',
                    fontWeight: '700',
                    color: isActive ? '#1D3125' : '#334B3C',
                  }}
                >
                  {step.title}
                </h3>

                <p
                  style={{
                    margin: 0,
                    fontSize: '0.84rem',
                    lineHeight: '1.58',
                    color: isActive ? '#465D4F' : '#6A7F72',
                  }}
                >
                  {step.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* INTERACTIVE SCREEN PREVIEW FOR SELECTED STEP */}
        <div
          style={{
            maxWidth: '940px',
            margin: '0 auto',
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            border: '1px solid #D9E8DE',
            boxShadow: '0 20px 44px -22px rgba(29, 49, 37, 0.18)',
            overflow: 'hidden',
          }}
        >
          {/* Browser Chrome Bar */}
          <div
            style={{
              padding: '0.72rem 1.15rem',
              backgroundColor: '#F3F8F4',
              borderBottom: '1px solid #E1EDE5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.85rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1 }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#F26B5B' }} />
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#F4BE4F' }} />
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#61C454' }} />
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #DCE9E0',
                  borderRadius: '8px',
                  padding: '0.26rem 0.75rem',
                  fontSize: '0.74rem',
                  color: '#5E7467',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <span>🔒</span>
                <span>{currentStep.url}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setActiveStep((prev) => (prev + 1) % WORKFLOW_STEPS.length)}
                style={{
                  padding: '0.32rem 0.75rem',
                  borderRadius: '9999px',
                  border: '1px solid #CFE3D5',
                  backgroundColor: '#FFFFFF',
                  color: '#4B7D5E',
                  fontSize: '0.74rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Next step ({activeStep + 1}/5) →
              </button>

              <button
                type="button"
                onClick={() => onNavigate(currentStep.targetPage)}
                style={{
                  padding: '0.34rem 0.85rem',
                  borderRadius: '9999px',
                  border: 'none',
                  backgroundColor: '#5A916F',
                  color: '#FFFFFF',
                  fontSize: '0.74rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                {currentStep.ctaLabel} ↗
              </button>
            </div>
          </div>

          {/* Dynamic Stage Body */}
          <div key={activeStep} className="ml-workflow-stage" style={{ padding: '1.5rem 1.75rem' }}>
            <WorkflowStageScreen stepIndex={activeStep} />
          </div>
        </div>
      </section>

      {/* HOW TO USE MEDLENS (With Cursor-Tracking Metallic Gold Glow) */}
      <section style={{ padding: '0.5rem 0.5rem 0 0.5rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '660px', margin: '0 auto 2.5rem auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.32rem 0.9rem 0.32rem 0.4rem',
              borderRadius: '9999px',
              backgroundColor: '#FCF8EC',
              border: '1px solid #EBD9A6',
              color: '#8C6719',
              fontSize: '0.76rem',
              fontWeight: '700',
              marginBottom: '1rem',
            }}
          >
            <span
              style={{
                width: '19px',
                height: '19px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #D4AF37 0%, #E8C96B 100%)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.66rem',
              }}
            >
              ✦
            </span>
            <span>Quick Start Guide</span>
          </div>

          <h2
            style={{
              margin: '0 0 0.65rem 0',
              fontSize: 'clamp(2rem, 3.8vw, 3rem)',
              fontWeight: '800',
              lineHeight: '1.1',
              letterSpacing: '-0.03em',
              color: '#1D3125',
            }}
          >
            How to use{' '}
            <span
              className="ml-serif-italic"
              style={{ fontSize: '1.14em', fontWeight: '400', color: '#4B7D5E' }}
            >
              MedLens.
            </span>
          </h2>

          <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: '1.62', color: '#566B5E' }}>
            Everything you need to identify medications, verify FDA safety details, and organize
            your daily routine in minutes.
          </p>
        </div>

        <div className="ml-guide-grid">
          {HOW_TO_USE_STEPS.map((item, idx) => (
            <HowToUseCard key={item.step} item={item} index={idx} />
          ))}
        </div>
      </section>

      {/* PRIVACY, ARCHITECTURE & TRUST STRIP (Badges Only -> Circular Pop-Out) */}
      <section style={{ padding: '0.5rem 0.5rem 0 0.5rem', textAlign: 'center' }}>
        <div style={{ marginBottom: '1.35rem' }}>
          <span
            style={{
              fontSize: '0.76rem',
              fontWeight: '800',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#4B7D5E',
            }}
          >
            Privacy &amp; Architecture
          </span>
          <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.9rem', color: '#566B5E' }}>
            Hover a badge to inspect how MedLens protects your data and{' '}
            <span
              className="ml-serif-italic"
              style={{ fontSize: '1.15em', color: '#1D3125', fontWeight: '400' }}
            >
              verifies
            </span>{' '}
            answers.
          </p>
        </div>

        <div className="ml-trust-bar">
          {TRUST_PILLARS.map((pillar, idx) => {
            const isOpen = activeTrustIdx === idx;
            return (
              <div
                key={pillar.title}
                className={`ml-trust-node ${isOpen ? 'active' : ''}`}
                onMouseLeave={() => setActiveTrustIdx(null)}
              >
                {/* Circular Pop-Out Orb */}
                <div className="ml-circle-orb" role="tooltip">
                  <div className="ml-bubble-field" aria-hidden="true">
                    <span className="ml-bubble ml-bubble-1" />
                    <span className="ml-bubble ml-bubble-2" />
                    <span className="ml-bubble ml-bubble-3" />
                    <span className="ml-bubble ml-bubble-4" />
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      zIndex: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.45rem',
                    }}
                  >
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: '#5A916F',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 6px 14px -4px rgba(75, 125, 94, 0.45)',
                      }}
                    >
                      {pillar.icon}
                    </div>

                    <span
                      style={{
                        fontSize: '0.62rem',
                        fontWeight: '800',
                        letterSpacing: '0.07em',
                        color: '#4B7D5E',
                      }}
                    >
                      {pillar.tag}
                    </span>

                    <h3
                      style={{
                        margin: 0,
                        fontSize: '0.94rem',
                        fontWeight: '800',
                        color: '#1D3125',
                        lineHeight: '1.25',
                      }}
                    >
                      {pillar.title}
                    </h3>

                    <p
                      style={{
                        margin: '0.1rem 0 0 0',
                        fontSize: '0.78rem',
                        lineHeight: '1.48',
                        color: '#4F6558',
                      }}
                    >
                      {pillar.desc}
                    </p>
                  </div>
                </div>

                {/* Initially Visible Pill Badge */}
                <button
                  type="button"
                  className="ml-trust-badge"
                  aria-expanded={isOpen}
                  onClick={() => setActiveTrustIdx(isOpen ? null : idx)}
                >
                  <span className="ml-trust-badge-icon">{pillar.icon}</span>
                  <span>{pillar.title}</span>
                  <span className="ml-trust-badge-dot" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* EDITORIAL FAQ ACCORDION */}
      <section id="faq-section" style={{ padding: '0.5rem 0.5rem 0 0.5rem', scrollMarginTop: '96px' }}>
        <div className="ml-faq-layout">
          {/* Left Sticky Header Column */}
          <div className="ml-faq-sticky">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.32rem 0.9rem 0.32rem 0.4rem',
                borderRadius: '9999px',
                backgroundColor: '#EBF5EE',
                border: '1px solid #CFE3D5',
                color: '#3F6E51',
                fontSize: '0.76rem',
                fontWeight: '700',
                marginBottom: '1rem',
              }}
            >
              <span
                style={{
                  width: '19px',
                  height: '19px',
                  borderRadius: '50%',
                  backgroundColor: '#5A916F',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.68rem',
                  fontWeight: '800',
                }}
              >
                ?
              </span>
              <span>Common Questions</span>
            </div>

            <h2
              style={{
                margin: '0 0 0.85rem 0',
                fontSize: 'clamp(2rem, 3.6vw, 2.9rem)',
                fontWeight: '800',
                lineHeight: '1.08',
                letterSpacing: '-0.03em',
                color: '#1D3125',
              }}
            >
              Questions before
              <br />
              you{' '}
              <span
                className="ml-serif-italic"
                style={{ fontSize: '1.15em', fontWeight: '400', color: '#4B7D5E' }}
              >
                scan.
              </span>
            </h2>

            <p style={{ margin: '0 0 1.4rem 0', fontSize: '0.95rem', lineHeight: '1.65', color: '#566B5E' }}>
              Everything you should know about imprint accuracy, openFDA grounding, and how your
              cabinet data stays private.
            </p>

            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.68rem 1.2rem',
                borderRadius: '9999px',
                border: '1px solid #CFE3D5',
                backgroundColor: '#FFFFFF',
                color: '#2F523D',
                fontSize: '0.84rem',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 6px 16px -10px rgba(29, 49, 37, 0.16)',
              }}
            >
              <span>Try the Scanner now</span>
              <span>→</span>
            </button>
          </div>

          {/* Right Smooth-Expanding Accordion Column */}
          <div className="ml-faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className={`ml-faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="ml-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="ml-faq-plus" aria-hidden="true">
                      +
                    </span>
                  </button>

                  <div className="ml-faq-body">
                    <div className="ml-faq-inner">
                      <p className="ml-faq-answer">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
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

      {/* MULTI-COLUMN ABOUT & DIRECTORY FOOTER */}
      <footer className="ml-footer">
        <div className="ml-footer-main">
          {/* Left Brand & Trust Badges Column */}
          <div className="ml-footer-brand">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '9px',
                  background: 'linear-gradient(135deg, #528867 0%, #71A885 100%)',
                  color: '#FFFFFF',
                  fontWeight: '800',
                  fontSize: '1.05rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                M
              </div>
              <span style={{ fontSize: '1.15rem', fontWeight: '800', color: '#1D3125', letterSpacing: '-0.02em' }}>
                MedLens
              </span>
            </button>

            <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: '1.62', color: '#63786B' }}>
              AI pill scanner, openFDA label grounding, and personal medicine cabinet in one
              login. Every core feature free to start.
            </p>

            {/* Minimal Icon Row */}
            <div className="ml-footer-socials">
              <button
                type="button"
                className="ml-footer-social-btn"
                title="Launch Scanner"
                onClick={() => onNavigate('scanner')}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </button>

              <button
                type="button"
                className="ml-footer-social-btn"
                title="Medicine Cabinet"
                onClick={() => onNavigate('cabinet')}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="7" width="18" height="14" rx="3" />
                  <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>

              <button
                type="button"
                className="ml-footer-social-btn"
                title="Recent Scans"
                onClick={() => onNavigate('recent')}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <polyline points="12 7 12 12 15 14" />
                </svg>
              </button>

              <button
                type="button"
                className="ml-footer-social-btn"
                title="How It Works"
                onClick={scrollToSteps}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </button>
            </div>

            {/* Google Sign-In Pill Badge */}
            <button
              type="button"
              className="ml-footer-google-pill"
              onClick={() => onNavigate('auth')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Grounding Status Pill (Reference Featured Badge Style) */}
            <button
              type="button"
              className="ml-footer-featured-badge"
              onClick={() => onNavigate('scanner')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    backgroundColor: '#5A916F',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                    fontWeight: '800',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  ✓
                </span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.56rem', fontWeight: '800', letterSpacing: '0.06em', color: '#63786B' }}>
                    GROUNDED IN
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: '800', color: '#3F6E51', lineHeight: '1.15' }}>
                    openFDA Labels
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'center', fontSize: '0.68rem', fontWeight: '800', color: '#4B7D5E', lineHeight: '1.1' }}>
                <div>▲</div>
                <div>RAG</div>
              </div>
            </button>
          </div>

          {/* Right Multi-Column Directory */}
          <div className="ml-footer-columns">
            {/* Column 1 */}
            <div className="ml-footer-col">
              <h4 className="ml-footer-col-title">Workspace</h4>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Pill Scanner
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                AI Medical Chat
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('cabinet')}>
                Medicine Cabinet
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('recent')}>
                Recent Scans
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Manual Drug Lookup
              </button>
            </div>

            {/* Column 2 */}
            <div className="ml-footer-col">
              <h4 className="ml-footer-col-title">Capabilities</h4>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Imprint Recognition
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Blister Pack Scan
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Interaction Checker
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('cabinet')}>
                Daily Dose Tracker
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                FDA Label Citations
              </button>
            </div>

            {/* Column 3 */}
            <div className="ml-footer-col">
              <h4 className="ml-footer-col-title">Use Cases</h4>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Unmarked Tablets
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('cabinet')}>
                Daily Prescriptions
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Side-Effect Checks
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Multi-Drug Safety
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('recent')}>
                Lookup History
              </button>
            </div>

            {/* Column 4 */}
            <div className="ml-footer-col">
              <h4 className="ml-footer-col-title">Architecture</h4>
              <button type="button" className="ml-footer-link" onClick={scrollToSteps}>
                Client Compression
              </button>
              <button type="button" className="ml-footer-link" onClick={scrollToSteps}>
                Multimodal Vision
              </button>
              <button type="button" className="ml-footer-link" onClick={scrollToSteps}>
                Cited Medical RAG
              </button>
              <button type="button" className="ml-footer-link" onClick={scrollToSteps}>
                Supabase RLS Sync
              </button>
            </div>

            {/* Column 5 */}
            <div className="ml-footer-col">
              <h4 className="ml-footer-col-title">Get Started</h4>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('auth')}>
                Sign in
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                Launch Scanner →
              </button>
              <button type="button" className="ml-footer-link" onClick={scrollToSteps}>
                5-Step Workflow
              </button>
            </div>

            {/* Second Row Col 1: Resources */}
            <div className="ml-footer-col" style={{ marginTop: '0.75rem' }}>
              <h4 className="ml-footer-col-title">Resources</h4>
              <button type="button" className="ml-footer-link" onClick={scrollToSteps}>
                How It Works
              </button>
              <button
                type="button"
                className="ml-footer-link"
                onClick={() => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                FAQ
              </button>
              <button type="button" className="ml-footer-link" onClick={() => onNavigate('scanner')}>
                openFDA Grounding
              </button>
            </div>

            {/* Second Row Col 2: About */}
            <div className="ml-footer-col" style={{ marginTop: '0.75rem' }}>
              <h4 className="ml-footer-col-title">About</h4>
              <button
                type="button"
                className="ml-footer-link"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                About MedLens
              </button>
              <button
                type="button"
                className="ml-footer-link"
                onClick={() => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Privacy &amp; RLS
              </button>
              <button
                type="button"
                className="ml-footer-link"
                onClick={() => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Medical Disclaimer
              </button>
            </div>
          </div>
        </div>

        {/* Middle Notice & Policy Strip */}
        <div className="ml-footer-strip">
          <span>
            <strong style={{ color: '#1D3125' }}>Medical &amp; Data Notice:</strong> MedLens is an
            informational tool powered by openFDA and Gemini. Always confirm dosages with a
            licensed physician or pharmacist.
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <button
              type="button"
              className="ml-footer-link"
              onClick={() => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Privacy Notice
            </button>
            <button
              type="button"
              className="ml-footer-link"
              onClick={() => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Data Isolation
            </button>
            <button
              type="button"
              className="ml-footer-link"
              onClick={() => document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Disclaimer
            </button>
          </div>
        </div>

        {/* Bottom Copyright & Creator Signature Bar */}
        <div className="ml-footer-strip">
          <span>© {new Date().getFullYear()} MedLens. All rights reserved.</span>
          <span>
            Built with <span style={{ color: '#C85A48' }}>♥</span> by Sheel for safer medication
            clarity.
          </span>
        </div>
      </footer>

      {/* DISMISSIBLE FLOATING CORNER CARD */}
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

function WorkflowStageScreen({ stepIndex }) {
  if (stepIndex === 0) {
    return (
      <div className="ml-mock-grid" style={{ alignItems: 'center' }}>
        <div
          style={{
            position: 'relative',
            backgroundColor: '#F2F8F4',
            border: '1.5px dashed #A7C9B3',
            borderRadius: '14px',
            padding: '1.75rem',
            textAlign: 'center',
            overflow: 'hidden',
          }}
        >
          <div className="ml-mini-laser" />
          <div style={{ fontSize: '1.7rem', marginBottom: '0.45rem' }}>📸</div>
          <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#1D3125' }}>
            blister_pack_photo.jpg
          </div>
          <div style={{ fontSize: '0.78rem', color: '#5E7467', marginTop: '0.2rem' }}>
            Auto-compressed: 3.4 MB → 310 KB
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <StagePill label="STEP 01 • CLIENT OPTIMIZATION" />
          <h4 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '700', color: '#1D3125' }}>
            Clean capture, fast upload
          </h4>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#566B5E', lineHeight: '1.6' }}>
            Photos are resized right inside your browser so vision recognition runs quickly even on
            mobile networks—no raw multi-megabyte uploads required.
          </p>
        </div>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div className="ml-mock-grid" style={{ alignItems: 'center' }}>
        <div
          style={{
            backgroundColor: '#F4F9F5',
            border: '1px solid #D9E8DE',
            borderRadius: '14px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: '700', color: '#5E7467' }}>
              DETECTED IMPRINT
            </span>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: '700',
                color: '#3F6E51',
                backgroundColor: '#E5F2E9',
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
              }}
            >
              99% Match
            </span>
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1D3125' }}>
            ✓ Ibuprofen <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#5A916F' }}>400mg</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#566B5E' }}>
            Class: Nonsteroidal Anti-inflammatory Drug (NSAID)
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <StagePill label="STEP 02 • MULTIMODAL VISION" />
          <h4 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '700', color: '#1D3125' }}>
            Active generic ingredient isolated
          </h4>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#566B5E', lineHeight: '1.6' }}>
            Gemini Vision decodes debossed tablet markings and foil text, normalizing brand names
            into standardized generic drug names for accurate database lookup.
          </p>
        </div>
      </div>
    );
  }

  if (stepIndex === 2) {
    return (
      <div className="ml-mock-grid" style={{ alignItems: 'center' }}>
        <div
          style={{
            backgroundColor: '#F4F9F5',
            border: '1px solid #D9E8DE',
            borderRadius: '14px',
            padding: '1.15rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
            fontSize: '0.8rem',
          }}
        >
          <div style={{ fontWeight: '700', color: '#3F6E51' }}>🏛️ openFDA Label Grounding</div>
          <div style={{ backgroundColor: '#FFFFFF', padding: '0.55rem 0.75rem', borderRadius: '9px', border: '1px solid #E1EDE5', color: '#334B3C' }}>
            <strong>Indications:</strong> Temporary relief of minor aches, fever, and inflammation.
          </div>
          <div style={{ backgroundColor: '#FFFFFF', padding: '0.55rem 0.75rem', borderRadius: '9px', border: '1px solid #E1EDE5', color: '#334B3C' }}>
            <strong>Warnings:</strong> Stomach bleeding risk if combined with alcohol or anticoagulants.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <StagePill label="STEP 03 • OFFICIAL FDA RETRIEVAL" />
          <h4 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '700', color: '#1D3125' }}>
            Grounded before generating a single word
          </h4>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#566B5E', lineHeight: '1.6' }}>
            Instead of relying on generic memory, MedLens fetches live structured sections from
            openFDA—dosage, warnings, and contraindications—to anchor your chat session.
          </p>
        </div>
      </div>
    );
  }

  if (stepIndex === 3) {
    return (
      <div className="ml-mock-grid" style={{ alignItems: 'center' }}>
        <div
          style={{
            backgroundColor: '#F4F9F5',
            border: '1px solid #D9E8DE',
            borderRadius: '14px',
            padding: '1.1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
          }}
        >
          <div
            style={{
              alignSelf: 'flex-end',
              backgroundColor: '#5A916F',
              color: '#FFFFFF',
              padding: '0.5rem 0.85rem',
              borderRadius: '12px 12px 2px 12px',
              fontSize: '0.8rem',
              fontWeight: '500',
            }}
          >
            Can I take this together with low-dose Aspirin?
          </div>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #DCE9E0',
              padding: '0.65rem 0.85rem',
              borderRadius: '12px 12px 12px 2px',
              fontSize: '0.79rem',
              color: '#334B3C',
              lineHeight: '1.5',
            }}
          >
            <span style={{ display: 'inline-block', fontSize: '0.66rem', fontWeight: '800', color: '#3F6E51', marginBottom: '0.25rem' }}>
              ✓ FDA LABEL CITED
            </span>
            <br />
            Ibuprofen can interfere with the antiplatelet effect of low-dose aspirin and increase
            GI irritation risk. Consult your doctor before combining.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <StagePill label="STEP 04 • CITED MEDICAL RAG" />
          <h4 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '700', color: '#1D3125' }}>
            Clear answers, transparent sources
          </h4>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#566B5E', lineHeight: '1.6' }}>
            Run quick interaction checks or ask follow-up questions in plain English. Responses
            clearly separate official FDA label guidance from general context.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-mock-grid" style={{ alignItems: 'center' }}>
      <div
        style={{
          backgroundColor: '#F4F9F5',
          border: '1px solid #D9E8DE',
          borderRadius: '14px',
          padding: '1.15rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CFE3D5',
            borderRadius: '11px',
            padding: '0.75rem 0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '6px',
                backgroundColor: '#5A916F',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: '800',
              }}
            >
              ✓
            </span>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#1D3125' }}>Ibuprofen</div>
              <div style={{ fontSize: '0.74rem', color: '#5E7467' }}>• 400mg after dinner</div>
            </div>
          </div>
          <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#4B7D5E', backgroundColor: '#E9F3EC', padding: '0.2rem 0.55rem', borderRadius: '9999px' }}>
            Synced
          </span>
        </div>
        <div style={{ fontSize: '0.74rem', color: '#5E7467', paddingLeft: '0.25rem' }}>
          Saved to your private Supabase account • Logged in Recent Scans
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        <StagePill label="STEP 05 • PERSONAL CABINET" />
        <h4 style={{ margin: 0, fontSize: '1.08rem', fontWeight: '700', color: '#1D3125' }}>
          Pre-filled dosage tracking in one click
        </h4>
        <p style={{ margin: 0, fontSize: '0.88rem', color: '#566B5E', lineHeight: '1.6' }}>
          Click <strong>+ Add to Cabinet</strong> right after scanning—the medication name fills
          automatically so you only type your schedule and save.
        </p>
      </div>
    </div>
  );
}

function StagePill({ label }) {
  return (
    <span
      style={{
        alignSelf: 'flex-start',
        fontSize: '0.7rem',
        fontWeight: '800',
        letterSpacing: '0.06em',
        color: '#4B7D5E',
        backgroundColor: '#EBF5EE',
        padding: '0.24rem 0.65rem',
        borderRadius: '9999px',
      }}
    >
      {label}
    </span>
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

function HowToUseCard({ item, index }) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      className="ml-gold-card"
      onMouseMove={handleMouseMove}
      style={{ animationDelay: `${index * 0.07}s` }}
    >
      {/* Cursor-Tracking Metallic Gold Glow Layers */}
      <div className="ml-gold-card-glow" />
      <div className="ml-gold-card-border" />

      {/* Card Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.1rem',
          }}
        >
          <div
            className="ml-guide-icon"
            style={{ animationDelay: `${index * 0.4}s` }}
          >
            {item.icon}
          </div>

          <span className="ml-guide-step-num">STEP {item.step}</span>
        </div>

        <h3
          style={{
            margin: '0 0 0.5rem 0',
            fontSize: '1.04rem',
            fontWeight: '700',
            color: '#1D3125',
            lineHeight: '1.3',
          }}
        >
          {item.title}
        </h3>

        <p
          style={{
            margin: '0 0 1.15rem 0',
            fontSize: '0.86rem',
            lineHeight: '1.6',
            color: '#566B5E',
            flex: 1,
          }}
        >
          {item.desc}
        </p>

        <div>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.72rem',
              fontWeight: '700',
              color: '#4B7D5E',
              backgroundColor: '#EDF6F0',
              border: '1px solid #D3E6D9',
              padding: '0.24rem 0.65rem',
              borderRadius: '9999px',
            }}
          >
            {item.badge}
          </span>
        </div>
      </div>
    </div>
  );
}