'use client';

import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { BucketDto } from '@/types/fleetbucket';
import { QrCodeSvg } from './QrCodeSvg';
import { formatStatusLabel } from '@/lib/csv';

interface QrTagModalProps {
  bucket: BucketDto | null;
  onClose: () => void;
}

export function QrTagModal({ bucket, onClose }: QrTagModalProps) {
  if (!bucket) return null;

  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://fleetbucket.vercel.app';
  const scanUrl = `${originUrl}/?bucket=${encodeURIComponent(bucket.bucketCode)}`;

  const handleDownloadSvg = () => {
    const svgEl = document.getElementById('printable-qr-svg');
    if (!svgEl) return;
    const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bucket.bucketCode}-qr-tag.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
      <div className="w-full max-w-[540px] rounded-2xl bg-panel border border-hullBorderStrong shadow-2xl overflow-hidden print:border-none print:shadow-none print:bg-white">
        <div className="px-5 py-4 bg-deck border-b border-hullBorder flex items-center justify-between print:hidden">
          <h2 className="text-base font-bold text-white">Printable QR &amp; Maritime Asset Tag</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded bg-panel hover:bg-panelHover border border-hullBorder text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 print:p-2">
          <div className="bg-white text-slate-950 border-[3px] border-slate-950 rounded-lg p-5 max-w-[460px] mx-auto">
            <div className="flex items-center justify-between border-b-2 border-slate-950 pb-2.5 mb-3.5">
              <span className="font-mono font-black text-sm tracking-wider">
                FLEETBUCKET // ASSET TAG
              </span>
              <span className="font-mono text-[11px] font-bold">ISO-QR FIELD ID</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center">
              <div>
                <div className="font-mono text-3xl font-black tracking-tight text-slate-950">
                  {bucket.bucketCode}
                </div>
                <div className="font-mono text-xs font-bold text-slate-700 mt-0.5">
                  {bucket.serialTag}
                </div>
                <div className="mt-2.5 text-xs font-bold text-slate-900">{bucket.bucketType}</div>
                <div className="font-mono text-xs text-slate-700 mt-0.5">
                  CAP: {bucket.capacityM3.toFixed(1)} m³ | TARE:{' '}
                  {bucket.tareWeightKg.toLocaleString()} kg
                </div>
              </div>

              <div className="justify-self-center">
                <QrCodeSvg id="printable-qr-svg" value={scanUrl} size={148} />
              </div>
            </div>

            <table className="w-full border-collapse mt-4 text-xs">
              <tbody>
                <tr>
                  <td className="border border-slate-400 p-2">
                    <strong>Active Location:</strong>
                    <br />
                    {bucket.currentLocationDisplay}
                    {bucket.companyName ? ` (${bucket.companyName})` : ''}
                  </td>
                  <td className="border border-slate-400 p-2">
                    <strong>Condition / Status:</strong>
                    <br />
                    {bucket.condition} ({formatStatusLabel(bucket.status)})
                  </td>
                </tr>
                <tr>
                  <td colSpan={2} className="border border-slate-400 p-1.5 font-mono text-[10px] text-slate-600">
                    Scan Lookup: {scanUrl}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-5 py-3.5 bg-deck border-t border-hullBorder flex items-center justify-end gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-panel hover:bg-panelHover border border-hullBorder text-slate-200"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download QR SVG</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Asset Tag</span>
          </button>
        </div>
      </div>
    </div>
  );
}
