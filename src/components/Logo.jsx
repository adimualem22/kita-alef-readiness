import React from 'react';

// App logo: a school backpack with the letter א on a warm sunrise tile (same art as public/logo.svg).
export default function Logo({ size = 48, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} role="img" aria-label="הדרך לכיתה א׳">
      <defs>
        <linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb36b" /><stop offset="1" stopColor="#f9693f" /></linearGradient>
        <linearGradient id="lg-bag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4fd8" /><stop offset="1" stopColor="#2f2853" /></linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="url(#lg-bg)" />
      <path d="M70 470 C150 400 120 330 210 300" fill="none" stroke="#fff3e6" strokeWidth="26" strokeLinecap="round" strokeDasharray="2 44" opacity="0.9" />
      <path d="M206 150 C206 96 306 96 306 150" fill="none" stroke="#2f2853" strokeWidth="24" strokeLinecap="round" />
      <rect x="136" y="142" width="240" height="276" rx="76" fill="url(#lg-bag)" />
      <path d="M136 220 C136 180 166 142 212 142 H300 C346 142 376 180 376 220 V236 H136 Z" fill="#6c74f0" />
      <rect x="178" y="318" width="156" height="76" rx="30" fill="#3cc9a7" />
      <rect x="232" y="306" width="48" height="22" rx="11" fill="#fff3e6" />
      <g fill="none" stroke="#ffffff" strokeWidth="22" strokeLinecap="round">
        <path d="M212 176 L300 282" />
        <path d="M290 228 C312 214 314 196 304 176" />
        <path d="M226 238 C210 252 206 268 214 284" />
      </g>
      <path d="M402 74 l14 30 32 4 -24 22 7 32 -29 -16 -29 16 7 -32 -24 -22 32 -4z" fill="#fff6c9" />
      <circle cx="100" cy="132" r="12" fill="#fff3e6" opacity="0.85" />
      <circle cx="430" cy="236" r="9" fill="#fff3e6" opacity="0.75" />
    </svg>
  );
}
