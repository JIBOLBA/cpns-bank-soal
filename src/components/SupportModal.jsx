import React, { useEffect } from 'react';
import { Coffee, ExternalLink, Heart, X } from 'lucide-react';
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

  const qrSrc = `${import.meta.env.BASE_URL}${SUPPORT_CONFIG.saweriaQrPath}`;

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
        style={{ maxWidth: 460, width: '100%', padding: 24, position: 'relative' }}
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

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 18 }}>
          {SUPPORT_CONFIG.description}
        </p>

        <a
          href={SUPPORT_CONFIG.saweriaUrl}
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary"
          style={{
            width: '100%',
            background: '#d97706',
            marginBottom: 16,
          }}
        >
          <Coffee size={17} />
          Dukung via Saweria (saweria.co/SIAPCPNS)
          <ExternalLink size={15} />
        </a>

        <div
          style={{
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 16,
            textAlign: 'center',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10, color: 'var(--text)' }}>
            Scan QR Saweria SIAPCPNS
          </div>
          <img
            src={qrSrc}
            alt="QR Code Saweria SIAPCPNS"
            style={{
              maxWidth: 220,
              width: '100%',
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'white',
              padding: 8,
            }}
          />
        </div>
      </div>
    </div>
  );
}
