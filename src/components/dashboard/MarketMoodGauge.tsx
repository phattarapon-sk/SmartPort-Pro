'use client';

import { useEffect, useState } from 'react';

interface MarketMoodGaugeProps {
  score: number; // 0-100
  size?: number;
}

function getMoodData(score: number) {
  if (score < 30) return { text: 'กลัวสุดขีด', color: '#ef4444', gradient: 'url(#redGradient)' };
  if (score < 45) return { text: 'กลัว', color: '#f87171', gradient: 'url(#redGradient)' };
  if (score < 55) return { text: 'เป็นกลาง', color: '#eab308', gradient: 'url(#yellowGradient)' };
  if (score < 75) return { text: 'โลภ', color: '#34d399', gradient: 'url(#greenGradient)' };
  return { text: 'โลภมาก', color: '#10b981', gradient: 'url(#greenGradient)' };
}

export function MarketMoodGauge({ score, size = 220 }: MarketMoodGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const clampedScore = Math.max(0, Math.min(100, score));

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(clampedScore), 100);
    return () => clearTimeout(timer);
  }, [clampedScore]);

  const needleAngle = (animatedScore / 100) * 180 - 180;
  const mood = getMoodData(clampedScore);

  const cx = size / 2;
  const cy = size * 0.52; 
  const r = size * 0.42;
  const strokeWidth = size * 0.1;

  const describeArc = (startAngle: number, endAngle: number, radius: number) => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(toRad(startAngle));
    const y1 = cy + radius * Math.sin(toRad(startAngle));
    const x2 = cx + radius * Math.cos(toRad(endAngle));
    const y2 = cy + radius * Math.sin(toRad(endAngle));
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  return (
    <div className="gauge-container flex flex-col items-center group relative p-4" style={{ width: size + 60 }}>
      <svg width={size + 40} height={size * 1.3} viewBox={`-20 -20 ${size + 40} ${size * 1.3}`} className="overflow-visible">
        <defs>
          {/* Main Gradients */}
          <linearGradient id="redGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <linearGradient id="yellowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>

          {/* Glass Effect Defs */}
          <filter id="glassInner" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feOffset dx="0" dy="2" />
            <feComposite in="SourceGraphic" in2="blur" operator="out" />
          </filter>
          
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <radialGradient id="hubGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={mood.color} stopOpacity="0.8" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        {/* Outer Glow Ring (Subtle) */}
        <path
          d={describeArc(-180, 0, r)}
          fill="none"
          stroke={mood.color}
          strokeWidth={strokeWidth + 4}
          strokeLinecap="round"
          opacity="0.1"
          filter="url(#softGlow)"
        />

        {/* Main Arc Tracks with Glass Styling */}
        <g className="arc-tracks">
          <path
            d={describeArc(-180, -126, r)}
            fill="none"
            stroke="url(#redGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className="transition-all duration-700"
          />
          <path
            d={describeArc(-126, -54, r)}
            fill="none"
            stroke="url(#yellowGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="butt"
          />
          <path
            d={describeArc(-54, 0, r)}
            fill="none"
            stroke="url(#greenGrad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className="transition-all duration-700"
          />
        </g>

        {/* Inner Highlight for 3D Look */}
        <path
          d={describeArc(-178, -2, r - strokeWidth / 4)}
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.3"
        />

        {/* Needle Hub Area */}
        <circle cx={cx} cy={cy} r={size * 0.08} fill="url(#hubGrad)" opacity="0.3" />
        <circle cx={cx} cy={cy} r={size * 0.04} fill="var(--bg-secondary)" stroke="var(--border)" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={size * 0.015} fill={mood.color} className="animate-pulse" />

        {/* Premium Needle Design */}
        <g
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            transform: `rotate(${needleAngle}deg)`,
            transition: 'transform 2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Needle Base shadow */}
          <path d={`M ${cx} ${cy - 5} L ${cx + r * 0.95} ${cy} L ${cx} ${cy + 5} Z`} fill="black" opacity="0.2" transform="translate(0, 2)" />
          {/* Main Needle Body */}
          <path d={`M ${cx} ${cy - 4} L ${cx + r * 0.9} ${cy} L ${cx} ${cy + 4} Z`} fill={mood.color} />
          {/* Sharp Tip Highlight */}
          <path d={`M ${cx + r * 0.4} ${cy - 2} L ${cx + r * 0.88} ${cy} L ${cx + r * 0.4} ${cy + 2} Z`} fill="white" opacity="0.4" />
        </g>

        {/* Status Area */}
        <g transform={`translate(0, ${cy + size * 0.15})`}>
          {/* Mood Badge Background */}
          <rect
            x={cx - size * 0.25}
            y={-size * 0.06}
            width={size * 0.5}
            height={size * 0.12}
            rx={size * 0.06}
            fill={mood.color}
            opacity="0.1"
          />
          
          <text
            x={cx}
            y={size * 0.03}
            textAnchor="middle"
            className="font-body font-black uppercase tracking-[0.15em]"
            style={{ fontSize: size * 0.09, fill: mood.color }}
          >
            {mood.text}
          </text>

          {/* Score - Extra Bold & Large */}
          <text
            x={cx}
            y={size * 0.3}
            textAnchor="middle"
            className="fill-[var(--text-primary)] font-sans font-black"
            style={{ fontSize: size * 0.25, letterSpacing: '-0.02em' }}
          >
            {animatedScore.toFixed(0)}
          </text>

          {/* Mini Scale Labels */}
          <text x={cx - size * 0.38} y={size * 0.02} textAnchor="end" className="fill-red-500/50 font-body font-bold" style={{ fontSize: size * 0.045 }}>กลัว</text>
          <text x={cx + size * 0.38} y={size * 0.02} textAnchor="start" className="fill-emerald-500/50 font-body font-bold" style={{ fontSize: size * 0.045 }}>โลภ</text>

          {/* Final Subtitle */}
          <text
            x={cx}
            y={size * 0.44}
            textAnchor="middle"
            className="fill-[var(--text-muted)] font-body font-bold uppercase tracking-[0.2em]"
            style={{ fontSize: size * 0.04, opacity: 0.5 }}
          >
            Market Sentiment
          </text>
        </g>
      </svg>
    </div>
  );
}