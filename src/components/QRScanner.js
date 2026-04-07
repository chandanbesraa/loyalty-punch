import React, { useEffect, useRef, useState, useCallback } from 'react';
import Button from './Button';
import './QRScanner.css';

/**
 * QRScanner — Live camera QR code scanner
 * Uses the html5-qrcode library
 *
 * Props:
 *   onScan — callback(decodedText: string) called on each successful scan
 */
export default function QRScanner({ onScan }) {
  const scannerRef = useRef(null);   // holds the Html5Qrcode instance
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState('');
  const [hasCameraPermission, setHasCameraPermission] = useState(null); // null = unknown

  // Start the camera scanner
  const startScanner = useCallback(() => {
    setError('');

    if (!window.Html5Qrcode) {
      setError('QR scanner library not loaded. Please refresh the page.');
      return;
    }

    const html5QrCode = new window.Html5Qrcode('qr-reader-container');
    scannerRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: 'environment' }, // use back camera on mobile
        {
          fps: 10,
          qrbox: { width: 230, height: 230 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          // Pause briefly after a successful scan to avoid double-scanning
          html5QrCode.pause();
          onScan(decodedText);
          setTimeout(() => {
            if (scannerRef.current) {
              try { html5QrCode.resume(); } catch (_) {}
            }
          }, 2000);
        },
        () => {} // per-frame error — ignore
      )
      .then(() => {
        setIsRunning(true);
        setHasCameraPermission(true);
      })
      .catch((err) => {
        console.error('Scanner start error:', err);
        setHasCameraPermission(false);
        setIsRunning(false);
        if (err.toString().includes('NotAllowedError') || err.toString().includes('Permission')) {
          setError('Camera access denied. Please allow camera permission in your browser settings and try again.');
        } else if (err.toString().includes('NotFoundError')) {
          setError('No camera found on this device.');
        } else {
          setError('Could not start camera. Please try again or use manual entry below.');
        }
      });
  }, [onScan]);

  // Stop the scanner cleanly
  const stopScanner = useCallback(() => {
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {});
      scannerRef.current = null;
    }
    setIsRunning(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="qr-scanner">
      {/* Camera viewfinder area */}
      <div className="scanner-frame">
        {/* html5-qrcode mounts its video element here */}
        <div id="qr-reader-container" className="scanner-inner" />

        {/* Overlay shown before camera starts */}
        {!isRunning && (
          <div className="scanner-overlay">
            <span className="scanner-icon">📷</span>
            <p className="scanner-hint">
              {hasCameraPermission === false
                ? 'Camera access denied'
                : 'Camera not started'}
            </p>
            <Button variant="primary" onClick={startScanner}>
              {hasCameraPermission === false ? '🔄 Retry Camera' : 'Start Camera'}
            </Button>
          </div>
        )}

        {/* Animated corner guides when running */}
        {isRunning && (
          <div className="scanner-corners" aria-hidden="true">
            <div className="corner corner-tl" />
            <div className="corner corner-tr" />
            <div className="corner corner-bl" />
            <div className="corner corner-br" />
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="scanner-error">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {/* Stop button when running */}
      {isRunning && (
        <Button
          variant="secondary"
          full
          onClick={stopScanner}
          style={{ marginTop: 12 }}
        >
          ⏹ Stop Camera
        </Button>
      )}
    </div>
  );
}
