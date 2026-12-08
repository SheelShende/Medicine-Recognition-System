import { useState } from 'react';
import { useState, useEffect, useRef } from 'react';

const FLOW_LANES = [
  {
    id: 'camera',
    inputLabel: 'Camera Roll',
    outputLabel: 'Pill Scanner',
    targetPage: 'scanner',
    lx: 255,
    ly: 62,
    rx: 725,
    ry: 70,
    delay: 0,
    accent: '#4F9A6E',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4F9A6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    ),
  },
  {
    id: 'search',
    inputLabel: 'Web Search',
    outputLabel: 'openFDA Labels',
    targetPage: 'scanner',
    lx: 210,
    ly: 138,
    rx: 752,
    ry: 142,
    delay: 0.45,
    accent: '#4B83A8',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4B83A8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    id: 'leaflets',
    inputLabel: 'Paper Leaflets',
    outputLabel: 'Cited AI Chat',
    targetPage: 'scanner',
    lx: 186,
    ly: 213,
    rx: 766,
    ry: 214,
    delay: 0.9,
    accent: '#C4843E',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C4843E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    ),
  },
  {
    id: 'ai',
    inputLabel: 'Generic AI',
    outputLabel: 'Interaction Check',
    targetPage: 'scanner',
    lx: 186,
    ly: 287,
    rx: 766,
    ry: 286,
    delay: 1.35,
    accent: '#6F68B8',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6F68B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M9.5 10h.01" />
        <path d="M14.5 10h.01" />
      </svg>
    ),
  },
  {
    id: 'notes',
    inputLabel: 'Notes App',
    outputLabel: 'Medicine Cabinet',
    targetPage: 'cabinet',
    lx: 210,
    ly: 362,
    rx: 752,
    ry: 358,
    delay: 1.8,
    accent: '#4B7D5E',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4B7D5E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    id: 'alarms',
    inputLabel: 'Dose Alarms',
    outputLabel: 'Scan History',
    targetPage: 'recent',
    lx: 255,
    ly: 438,
    rx: 725,
    ry: 430,
    delay: 2.25,
    accent: '#C46458',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C46458" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 1.5" />
        <path d="M5 3L2 6" />
        <path d="M22 6l-3-3" />
      </svg>
    ),
  },
];

export default function MedLensFlowDiagram({ onNavigate }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`ml-hub-section ml-sr-3d ${isVisible ? 'is-visible' : ''}`}
    >
      {/* Editorial Header */}
      <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 2.5rem auto' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.3rem 0.85rem 0.3rem 0.36rem',
            borderRadius: '9999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #D5E6DB',
            color: '#3F6E51',
            fontSize: '0.76rem',
            fontWeight: '700',
            marginBottom: '1rem',
            boxShadow: '0 4px 12px -6px rgba(29, 49, 37, 0.12)',
          }}
        >
          <span
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              backgroundColor: '#5A916F',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.65rem',
            }}
          >
            ✦
          </span>
          <span>One workspace instead of scattered tabs</span>
        </div>
        <h2
          style={{
            margin: '0 0 0.85rem 0',
            fontSize: 'clamp(2.1rem, 4.2vw, 3.35rem)',
            fontWeight: '800',
            lineHeight: '1.08',
            letterSpacing: '-0.03em',
            color: '#1D3125',
          }}
        >
          Six habits in.{' '}
          <span className="ml-serif-italic" style={{ fontSize: '1.14em', color: '#4B7D5E', fontWeight: '400' }}>
            One
          </span>{' '}
          MedLens out.
        </h2>
        <p style={{ margin: 0, fontSize: '1rem', lineHeight: '1.65', color: '#566B5E' }}>
          Every scattered tool you juggle to identify pills and track doses today, threaded into
          one FDA-grounded workspace for scanning, safety answers, and your personal cabinet.
        </p>
      </div>

      {/* DESKTOP ANIMATED HUB-AND-SPOKE DIAGRAM */}
      <div className="ml-hub-canvas">
        {/* Curved SVG Paths + Flowing Data Pulses */}
        <svg
          viewBox="0 0 1000 500"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <defs>
            <filter id="mlPulseGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {FLOW_LANES.map((lane, idx) => {
            const isHighlighted = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && !isHighlighted;

            const leftPath = `M ${lane.lx + 24} ${lane.ly} C ${lane.lx + 125} ${lane.ly}, 385 250, 444 250`;
            const rightPath = `M 556 250 C 615 250, ${lane.rx - 105} ${lane.ry}, ${lane.rx} ${lane.ry}`;

            return (
              <g
                key={lane.id}
                style={{
                  opacity: isDimmed ? 0.22 : 1,
                  transition: 'opacity 0.25s ease',
                }}
              >
                {/* Base Connector Curves */}
                <path
                  d={leftPath}
                  fill="none"
                  stroke={isHighlighted ? '#5A916F' : '#C7DEC9'}
                  strokeWidth={isHighlighted ? '2.2' : '1.5'}
                />
                <path
                  d={rightPath}
                  fill="none"
                  stroke={isHighlighted ? '#5A916F' : '#C7DEC9'}
                  strokeWidth={isHighlighted ? '2.2' : '1.5'}
                />

                {/* Flowing Data Pulse: Left Input -> Center Hub */}
                <path
                  d={leftPath}
                  fill="none"
                  pathLength="100"
                  stroke={isHighlighted ? '#3F6E51' : '#5A916F'}
                  strokeWidth={isHighlighted ? '3.2' : '2.5'}
                  strokeLinecap="round"
                  filter="url(#mlPulseGlow)"
                  className="ml-data-pulse"
                  style={{ animationDelay: `${lane.delay}s` }}
                />

                {/* Flowing Data Pulse: Center Hub -> Right Feature Pill */}
                <path
                  d={rightPath}
                  fill="none"
                  pathLength="100"
                  stroke={isHighlighted ? '#3F6E51' : '#5A916F'}
                  strokeWidth={isHighlighted ? '3.2' : '2.5'}
                  strokeLinecap="round"
                  filter="url(#mlPulseGlow)"
                  className="ml-data-pulse"
                  style={{ animationDelay: `${lane.delay + 1.15}s` }}
                />
              </g>
            );
          })}
        </svg>

        {/* LEFT FLOATING INPUT ICON TILES */}
        {FLOW_LANES.map((lane, idx) => {
          const isHighlighted = hoveredIdx === idx;
          const isDimmed = hoveredIdx !== null && !isHighlighted;

          return (
            <div
              key={lane.id}
              className="ml-input-tile"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                position: 'absolute',
                left: `${(lane.lx / 1000) * 100}%`,
                top: `${(lane.ly / 500) * 100}%`,
                transform: 'translate(-50%, -50%)',
                width: '52px',
                height: '52px',
                borderRadius: '15px',
                backgroundColor: '#FFFFFF',
                border: isHighlighted ? '1.5px solid #5A916F' : '1px solid #DFECE3',
                boxShadow: isHighlighted
                  ? '0 14px 28px -10px rgba(75, 125, 94, 0.34)'
                  : '0 8px 20px -10px rgba(29, 49, 37, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'default',
                opacity: isDimmed ? 0.45 : 1,
                zIndex: isHighlighted ? 6 : 3,
              }}
            >
              {/* Clean Left-Side Caption */}
              <span
                style={{
                  position: 'absolute',
                  right: 'calc(100% + 12px)',
                  whiteSpace: 'nowrap',
                  fontSize: '0.78rem',
                  fontWeight: isHighlighted ? '700' : '600',
                  color: isHighlighted ? '#1D3125' : '#657A6D',
                  transition: 'color 0.2s ease',
                }}
              >
                {lane.inputLabel}
              </span>
              {lane.icon}
            </div>
          );
        })}

        {/* CENTER BREATHING MEDLENS HUB */}
        <div
          className="ml-hub-ring-1"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '126px',
            height: '126px',
            borderRadius: '50%',
            border: '1.5px solid rgba(90, 145, 111, 0.38)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
        <div
          className="ml-hub-ring-2"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '126px',
            height: '126px',
            borderRadius: '50%',
            border: '1.5px solid rgba(90, 145, 111, 0.32)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          title="Open MedLens Scanner"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '118px',
            height: '118px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            border: '1px solid #D4E6DA',
            boxShadow: '0 20px 44px -14px rgba(64, 115, 84, 0.34), 0 0 0 10px rgba(255, 255, 255, 0.55)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
            cursor: 'pointer',
            zIndex: 5,
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '13px',
              background: 'linear-gradient(135deg, #528867 0%, #71A885 100%)',
              color: '#FFFFFF',
              fontWeight: '800',
              fontSize: '1.3rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 18px -6px rgba(75, 125, 94, 0.55)',
            }}
          >
            M
          </div>
          <span style={{ fontSize: '0.82rem', fontWeight: '800', color: '#1D3125', letterSpacing: '-0.01em' }}>
            MedLens
          </span>
        </button>

        {/* RIGHT CLICKABLE OUTPUT FEATURE PILLS */}
        {FLOW_LANES.map((lane, idx) => {
          const isHighlighted = hoveredIdx === idx;
          const isDimmed = hoveredIdx !== null && !isHighlighted;

          return (
            <button
              key={lane.id}
              type="button"
              className="ml-output-pill"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => onNavigate(lane.targetPage)}
              style={{
                position: 'absolute',
                left: `${(lane.rx / 1000) * 100}%`,
                top: `${(lane.ry / 500) * 100}%`,
                transform: 'translate(0, -50%)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.55rem',
                padding: '0.55rem 1.05rem',
                borderRadius: '13px',
                backgroundColor: isHighlighted ? '#F2F9F4' : '#FFFFFF',
                border: isHighlighted ? '1.5px solid #5A916F' : '1px solid #DFECE3',
                boxShadow: '0 8px 20px -12px rgba(29, 49, 37, 0.14)',
                color: '#1D3125',
                fontSize: '0.84rem',
                fontWeight: '700',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                opacity: isDimmed ? 0.45 : 1,
                zIndex: isHighlighted ? 6 : 3,
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: '#5A916F',
                  boxShadow: isHighlighted ? '0 0 8px rgba(90, 145, 111, 0.8)' : 'none',
                  flexShrink: 0,
                }}
              />
              <span>{lane.outputLabel}</span>
            </button>
          );
        })}
      </div>

      {/* MOBILE FALLBACK STACK */}
      <div className="ml-hub-mobile">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.65rem', width: '100%' }}>
          {FLOW_LANES.map((lane) => (
            <div
              key={lane.id}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #DFECE3',
                borderRadius: '14px',
                padding: '0.65rem 0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                fontSize: '0.82rem',
                fontWeight: '600',
                color: '#465D4F',
              }}
            >
              {lane.icon}
              <span>{lane.inputLabel}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.4rem',
            color: '#5A916F',
            fontWeight: '700',
            fontSize: '0.8rem',
          }}
        >
          <span>↓</span>
          <div
            style={{
              padding: '0.65rem 1.25rem',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #528867 0%, #71A885 100%)',
              color: '#FFFFFF',
              fontWeight: '800',
              fontSize: '0.92rem',
              boxShadow: '0 10px 24px -10px rgba(75, 125, 94, 0.5)',
            }}
          >
            MedLens Engine
          </div>
          <span>↓</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.65rem', width: '100%' }}>
          {FLOW_LANES.map((lane) => (
            <button
              key={lane.id}
              type="button"
              onClick={() => onNavigate(lane.targetPage)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CFE3D5',
                borderRadius: '14px',
                padding: '0.7rem 0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.82rem',
                fontWeight: '700',
                color: '#1D3125',
                cursor: 'pointer',
              }}
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#5A916F' }} />
              <span>{lane.outputLabel}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}