import React, { useEffect } from 'react';
import { Download, Heart, QrCode, X } from 'lucide-react';
import { SUPPORT_CONFIG } from '../data/supportConfig';

export default function SupportModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const qrisSrc = `${import.meta.env.BASE_URL}${SUPPORT_CONFIG.qrisImagePath}`;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex: 120,
      }}
    >
      <div
        className="card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-modal-title"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 440, width: '100%', padding: 24, position: 'relative', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal dukungan"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            background: 'var(--surface-muted)',
            border: 'none',
            borderRadius: 8,
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
          }}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: '#fef2f2',
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Heart size={20} fill="#dc2626" />
          </span>
          <h3 id="support-modal-title" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
            {SUPPORT_CONFIG.headline}
          </h3>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>
          {SUPPORT_CONFIG.description}
        </p>

        <div
          style={{
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 16,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700,
              fontSize: '0.88rem',
              marginBottom: 10,
              color: 'var(--primary)',
            }}
          >
            <QrCode size={16} />
            {SUPPORT_CONFIG.qrisMerchantName}
          </div>

          <div>
            <img
              src={qrisSrc}
              alt="QRIS JIBOLBA DEV - BOOK & STATIONERY"
              style={{
                maxWidth: 280,
                width: '100%',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'white',
              }}
            />
          </div>

          <a
            href={qrisSrc}
            download="QRIS-SiapCPNS.jpg"
            className="btn btn-outline btn-sm"
            style={{ marginTop: 12 }}
          >
            <Download size={14} />
            Unduh Gambar QRIS
          </a>
        </div>
      </div>
    </div>
  );
}
