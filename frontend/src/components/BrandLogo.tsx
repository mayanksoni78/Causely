import React from 'react';

interface CauselyMarkProps {
  size?: number;
  variant?: 'default' | 'app-icon' | 'mono';
  className?: string;
}

/**
 * Minimalist geometric Causely symbol: an open convergence arc meeting a causal root node.
 */
export const CauselyMark: React.FC<CauselyMarkProps> = ({
  size = 28,
  variant = 'app-icon',
  className = '',
}) => {
  if (variant === 'mono') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M21 10.6C19.5 9.1 17.5 8.2 15.2 8.2C10.7 8.2 7 11.9 7 16.4C7 20.9 10.7 24.6 15.2 24.6C17.5 24.6 19.6 23.7 21.1 22.1"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M13.8 16.4H24" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="13.8" cy="16.4" r="2.1" fill="currentColor" />
      </svg>
    );
  }

  if (variant === 'default') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M21 10.6C19.5 9.1 17.5 8.2 15.2 8.2C10.7 8.2 7 11.9 7 16.4C7 20.9 10.7 24.6 15.2 24.6C17.5 24.6 19.6 23.7 21.1 22.1"
          stroke="var(--text-primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M13.8 16.4H23.5" stroke="#91B8A0" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="13.8" cy="16.4" r="2.2" fill="#91B8A0" />
        <circle cx="24.2" cy="16.4" r="1.5" fill="#526F70" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill="#0A1522"
        stroke="#526F70"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      <path
        d="M41.5 21.5C38.6 18.7 34.7 17 30.4 17C21.6 17 14.5 24.1 14.5 32.9C14.5 41.7 21.6 48.8 30.4 48.8C34.8 48.8 38.8 47 41.7 44.1"
        stroke="#F2F4F1"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path d="M27.5 32.9H46.5" stroke="#91B8A0" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="27.5" cy="32.9" r="3.8" fill="#91B8A0" />
      <circle cx="47.5" cy="32.9" r="2.8" fill="#526F70" />
    </svg>
  );
};

interface BrandLogoProps {
  size?: 'compact' | 'default' | 'large';
  markVariant?: 'default' | 'app-icon' | 'mono';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'default',
  markVariant = 'app-icon',
}) => {
  const iconSize = size === 'compact' ? 28 : size === 'large' ? 40 : 32;
  const fontSize = size === 'compact' ? '1.05rem' : size === 'large' ? '1.35rem' : '1.14rem';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'large' ? '0.75rem' : '0.6rem',
      }}
    >
      <CauselyMark size={iconSize} variant={markVariant} />
      <span
        style={{
          fontFamily: 'var(--font-prose)',
          fontWeight: 600,
          fontSize,
          letterSpacing: '-0.025em',
          color: 'var(--text-primary)',
          lineHeight: 1,
        }}
      >
        Causely
      </span>
    </span>
  );
};
