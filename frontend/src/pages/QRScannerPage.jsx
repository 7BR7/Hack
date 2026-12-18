import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode } from 'lucide-react';
import api from '../services/api';
import { useToastStore } from '../store/toastStore';

export default function QRScannerPage() {
  const [manualId, setManualId] = useState('');
  const [resolved, setResolved] = useState(null);
  const scannerRef = useRef(null);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const resolveCode = async (code) => {
    try {
      const { data } = await api.get(`/qr/resolve/${encodeURIComponent(code)}`);
      setResolved(data.data.classroom);
      addToast(`Resolved room ${data.data.classroom.roomNumber}`, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Invalid QR code', 'error');
    }
  };

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );
    scanner.render(
      (decodedText) => {
        scanner.clear().catch(() => {});
        resolveCode(decodedText);
      },
      () => {}
    );
    scannerRef.current = scanner;
    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <QrCode className="h-6 w-6 text-navy-700" />
        <h2 className="text-xl font-bold text-slate-900">Classroom QR Scanner</h2>
      </div>

      <div className="card-enterprise p-6 space-y-4">
        <div id="qr-reader" className="w-full" />

        <div className="border-t pt-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Or enter QR Identifier manually
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="input-field"
              placeholder="e.g. CIQ-RM-..."
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
            />
            <button onClick={() => resolveCode(manualId)} className="btn-primary">
              Resolve
            </button>
          </div>
        </div>
      </div>

      {resolved && (
        <div className="card-enterprise p-6 space-y-3">
          <h3 className="text-lg font-bold text-slate-900">Room: {resolved.roomNumber}</h3>
          <p className="text-sm text-slate-600">
            Building: {resolved.building?.name} • Floor: {resolved.floor?.floorName}
          </p>
          <p className="text-sm text-slate-600">Capacity: {resolved.capacity}</p>
          <button
            onClick={() => navigate(`/report-issue?classroom=${resolved._id}`)}
            className="btn-primary"
          >
            Report Maintenance Issue for this Room
          </button>
        </div>
      )}
    </div>
  );
}
