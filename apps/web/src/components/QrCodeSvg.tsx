'use client';

import React, { useMemo } from 'react';
import { buildQrSvgData } from '@/lib/qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  id?: string;
}

export function QrCodeSvg({
  value,
  size = 148,
  darkColor = '#070b12',
  lightColor = '#ffffff',
  id,
}: QrCodeSvgProps) {
  const { viewSize, pathData } = useMemo(() => buildQrSvgData(value, 2), [value]);

  return (
    <svg
      id={id}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR Code for ${value}`}
    >
      <rect width="100%" height="100%" fill={lightColor} rx="0.8" />
      <path d={pathData} fill={darkColor} />
    </svg>
  );
}
