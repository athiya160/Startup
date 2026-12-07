import React, { useEffect, useId, useState } from 'react';

/**
 * Animated SVG circular score indicator with gradient stroke for transparent match scores (0-100).
 */
export default function ScoreRing({ score = 0, size = 48, strokeWidth = 4.5, label }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const [animatedScore, setAnimatedScore] = useState(0);
  const gradId = useId().replace(/:/g, '');

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setAnimatedScore(clamped);
    });
    return () => cancelAnimationFrame(frame);
  }, [clamped]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  const [startColor, endColor] =
    clamped >= 70
      ? ['#16a34a', '#10b981']
      : clamped >= 45
        ? ['#2563eb', '#6366f1']
        : clamped >= 25
          ? ['#3b82f6', '#2563eb']
          : ['#94a3b8', '#64748b'];

  return (
    <div
      className="score-ring-wrap"
      style={{ width: size, height: size }}
      title={label || `Match score: ${clamped}%`}
      aria-label={`Match score ${clamped} percent`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={startColor} />
            <stop offset="100%" stopColor={endColor} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="score-ring-arc"
        />
      </svg>
      <span className="score-ring-text" style={{ fontSize: size >= 54 ? '0.84rem' : '0.74rem' }}>
        {clamped}%
      </span>
    </div>
  );
}
