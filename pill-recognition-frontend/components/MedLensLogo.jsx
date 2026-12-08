import { useId } from 'react';

export function MedLensMark({ size = 32, theme = 'light', className = '' }) {
  const uid = useId();
  const backClipId = `ml-back-capsule-${uid}`;
  const frontClipId = `ml-front-capsule-${uid}`;

  const isDark = theme === 'dark';
  const strokeInk = isDark ? '#DCECE2' : '#1D3125';
  const sageFill = isDark ? '#71A885' : '#528867';
  const deepLobeFill = isDark ? '#2B4737' : '#1D3125';
  const frontFill = isDark ? '#16261D' : '#F7FAF7';
  const frontTint = isDark ? '#21382B' : '#E7F1EB';
  const lensFill = isDark ? '#16261D' : '#F7FAF7';
  const goldAccent = isDark ? '#E2BE4B' : '#C99E28';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`ml-logo-mark ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={backClipId}>
          <rect x="22" y="5" width="20" height="54" rx="10" />
        </clipPath>
        <clipPath id={frontClipId}>
          <rect x="22" y="5" width="20" height="54" rx="10" />
        </clipPath>
      </defs>

      <g transform="rotate(-45 32 32)">
        <g clipPath={`url(#${backClipId})`}>
          <rect x="22" y="5" width="20" height="27" fill={sageFill} />
          <rect x="22" y="32" width="20" height="27" fill={deepLobeFill} />
        </g>
        <rect
          x="22"
          y="5"
          width="20"
          height="54"
          rx="10"
          stroke={strokeInk}
          strokeWidth="2.4"
        />
      </g>

      <g transform="rotate(45 32 32)">
        <g clipPath={`url(#${frontClipId})`}>
          <rect x="22" y="5" width="20" height="27" fill={frontFill} />
          <rect x="22" y="32" width="20" height="27" fill={frontTint} />
        </g>
        <rect
          x="22"
          y="5"
          width="20"
          height="54"
          rx="10"
          stroke={strokeInk}
          strokeWidth="2.4"
        />
      </g>

      <circle
        cx="32"
        cy="32"
        r="10.5"
        fill={lensFill}
        stroke={strokeInk}
        strokeWidth="2.4"
      />
      <circle
        cx="32"
        cy="32"
        r="7.4"
        stroke={goldAccent}
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <rect x="30.4" y="27.2" width="3.2" height="9.6" rx="1.2" fill={goldAccent} />
      <rect x="27.2" y="30.4" width="9.6" height="3.2" rx="1.2" fill={goldAccent} />
    </svg>
  );
}

export default function MedLensLogo({
  variant = 'full',
  theme = 'light',
  size = 32,
  showTagline = false,
  className = '',
}) {
  if (variant === 'icon') {
    return <MedLensMark size={size} theme={theme} className={className} />;
  }

  return (
    <span
      className={`ml-logo ${theme === 'dark' ? 'ml-logo--dark' : ''} ${className}`.trim()}
      role="img"
      aria-label="MedLens"
    >
      <MedLensMark size={size} theme={theme} />
      <span className="ml-logo-text-group">
        <span className="ml-logo-wordmark">
          Med<span className="ml-logo-wordmark-accent">Lens</span>
        </span>
        {showTagline && (
          <span className="ml-logo-tagline">AI PILL RECOGNITION</span>
        )}
      </span>
    </span>
  );
}