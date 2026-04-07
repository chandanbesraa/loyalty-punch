import React, { useEffect, useRef } from 'react';
import './QRCodeDisplay.css';

/**
 * QRCodeDisplay — Generates and renders a QR code for a given value
 * Uses the `qrcode` npm library (canvas-based)
 *
 * Props:
 *   value — string to encode (customer ID)
 *   size  — pixel size (default 180)
 */
export default function QRCodeDisplay({ value, size = 180 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!value || !canvasRef.current) return;

    // Dynamically import qrcode to avoid SSR issues
    import('qrcode').then((QRCode) => {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 2,
        color: {
          dark:  '#1a1a2e',  // dot color
          light: '#ffffff',  // background
        },
        errorCorrectionLevel: 'H',
      }).catch((err) => {
        console.error('QR generation error:', err);
      });
    });
  }, [value, size]);

  return (
    <div className="qr-display-wrap">
      <canvas ref={canvasRef} className="qr-canvas" />
    </div>
  );
}
