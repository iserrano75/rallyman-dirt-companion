import React from 'react';
import { CAR_COLOR_MAP } from '../constants';
import type { CarColor } from '../types';

interface CarIconProps {
  color: CarColor;
  size?: number;
}

/** Crisp top-down rally car SVG silhouette echoing the 6 game cars (rulebook p. 3) */
export const CarIcon: React.FC<CarIconProps> = ({ color, size = 28 }) => {
  const meta = CAR_COLOR_MAP[color];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      {/* Wheels */}
      <rect x="6" y="7" width="4" height="7" rx="1.5" fill="#1e211c" />
      <rect x="26" y="7" width="4" height="7" rx="1.5" fill="#1e211c" />
      <rect x="6" y="22" width="4" height="7" rx="1.5" fill="#1e211c" />
      <rect x="26" y="22" width="4" height="7" rx="1.5" fill="#1e211c" />
      {/* Body */}
      <path
        d="M11 4.5C11 3.4 13.8 2.5 18 2.5C22.2 2.5 25 3.4 25 4.5L26.5 9.5L27 25.5L25.5 31.5C25.2 32.6 22 33.5 18 33.5C14 33.5 10.8 32.6 10.5 31.5L9 25.5L9.5 9.5L11 4.5Z"
        fill={meta.hex}
        stroke={meta.darkHex}
        strokeWidth="1.4"
      />
      {/* Racing stripe */}
      <rect x="16.5" y="3.2" width="3" height="29.6" fill="rgba(255,255,255,0.28)" />
      {/* Windshield */}
      <path d="M11.6 10.2C14.5 9.1 21.5 9.1 24.4 10.2L23.2 15.2H12.8L11.6 10.2Z" fill="#232822" />
      {/* Rear window */}
      <path d="M12.6 23.2H23.4L24.2 26.8C21.2 27.6 14.8 27.6 11.8 26.8L12.6 23.2Z" fill="#232822" />
      {/* Roof */}
      <rect x="12.7" y="15.2" width="10.6" height="8" rx="1.8" fill={meta.lightBg} fillOpacity="0.32" />
      {/* Rear wing */}
      <rect x="9.8" y="29.2" width="16.4" height="2.4" rx="1" fill={meta.darkHex} />
      {/* Headlights */}
      <rect x="11.5" y="3.8" width="3.5" height="1.8" rx="0.8" fill="#fff9d6" />
      <rect x="21" y="3.8" width="3.5" height="1.8" rx="0.8" fill="#fff9d6" />
    </svg>
  );
};
