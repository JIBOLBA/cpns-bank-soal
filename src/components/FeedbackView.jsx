import React, { useState } from 'react';
import { CheckCircle2, Mail, MessageSquarePlus, Send, Star, Trash2 } from 'lucide-react';
import { SUPPORT_CONFIG } from '../data/supportConfig';

const CATEGORIES = ['Reviu Umum', 'Saran Fitur', 'Koreksi Soal', 'Laporan Bug'];

export default function FeedbackView({ feedbacks, onAddFeedback, onClearFeedbacks }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Reviu Umum');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || submitting) return;

    setSubmitError('');
    setSubmitted(false);
    setSubmitting(true);

    const entry = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      name: name.trim() || 'Pejuang CASN',
      category,
      rating,
      message: message.trim(),
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    try {
      await onAddFeedback(entry);
      setSubmitted(true);
      setMessage('');
    } catch (err) {
      setSubmitError(err?.message || 'Gagal mengirim reviu. Silakan coba lagi atau kirim via Email.');
    } finally {
      setSubmitting(false);
    }
  };

  const buildMailtoUrl = () => {
    const subject = `[SiapCPNS - ${category}] ${rating}/5 Bintang — ${name.trim() || 'Pejuang CASN'}`;
    const body = [
      `Kategori: ${category}`,
      `Rating: ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} (${rating}/5)`,
      `Nama: ${name.trim() || 'Pejuang CASN'}`,
      '',
      'Saran / Reviu:',
      message.trim() || '(Tulis saran atau reviu Anda di sini)',
    ].join('\n');
    return `mailto:${SUPPORT_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((sum, f) => sum + (f.rating || 5), 0) / feedbacks.length).toFixed(1)
      : null;

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span className="badge badge-TWK">KOTAK SARAN & REVIU</span>
          {avgRating && (
            <span className="badge badge-neutral" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
              ★ {avgRating} / 5 ({feedbacks.length} ulasan tersimpan)
            </span>
          )}
        </div>
        <h2 className="section-title" style={{ marginBottom: 4 }}>
          Kotak Saran & Reviu Pengguna
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Bagikan pengalaman belajar Anda, laporkan soal yang perlu koreksi, atau usulkan fitur baru untuk SiapCPNS.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Form Kotak Saran */}
        <form className="card" onSubmit={handleSubmit}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquarePlus size={18} color="var(--accent)" />
            Tulis Saran atau Reviu
          </h3>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
              Rating Pengalaman Anda
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Beri ${star} bintang`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 2,
                      display: 'inline-flex',
                    }}
                  >
                    <Star
                      size={24}
                      color={active ? '#f59e0b' : '#cbd5e1'}
                      fill={active ? '#f59e0b' : 'none'}
                    />
                  </button>
                );
              })}
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginLeft: 6 }}>
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 10, marginBottom: 12 }}>
            <div>
              <label htmlFor="fb-name" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                Nama / Inisial (Opsional)
              </label>
              <input
                id="fb-name"
                type="text"
                maxLength={80}
                className="input"
                placeholder="Mis. Andi / Pejuang NIP"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="fb-cat" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                Kategori
              </label>
              <select
                id="fb-cat"
                className="select"
                style={{ width: '100%' }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="fb-msg" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
              Pesan Saran / Reviu
            </label>
            <textarea
              id="fb-msg"
              rows={4}
              maxLength={1000}
              required
              className="input"
              placeholder="Tuliskan reviu, saran fitur, atau nomor soal yang perlu diperiksa..."
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (submitted) setSubmitted(false);
              }}
              style={{ resize: 'vertical' }}
            />
          </div>

          {submitError && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                fontSize: '0.86rem',
                fontWeight: 600,
                marginBottom: 12,
              }}
            >
              {submitError}
            </div>
          )}

          {submitted && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 10,
                background: 'var(--success-soft)',
                color: 'var(--success)',
                fontSize: '0.86rem',
                fontWeight: 600,
                marginBottom: 12,
              }}
            >
              <CheckCircle2 size={16} />
              Terima kasih! Reviu Anda berhasil dikirim dan tersimpan.
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
              <Send size={15} />
              {submitting ? 'Mengirim...' : 'Simpan & Kirim Reviu'}
            </button>

            <a
              href={buildMailtoUrl()}
              className="btn btn-outline"
              title="Kirim saran/reviu langsung ke email admin"
            >
              <Mail size={15} />
              Kirim via Email
            </a>
          </div>
        </form>

        {/* Daftar Reviu Tersimpan */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              Daftar Reviu Anda ({feedbacks.length})
            </h3>
            {feedbacks.length > 0 && (
              <button type="button" className="btn btn-outline btn-sm" onClick={onClearFeedbacks}>
                <Trash2 size={14} />
                Bersihkan
              </button>
            )}
          </div>

          {feedbacks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 14px', color: 'var(--text-light)', fontSize: '0.9rem' }}>
              Belum ada reviu yang disimpan di perangkat ini. Jadilah yang pertama memberikan masukan!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: '0.92rem' }}>{fb.name}</strong>
                      <span className="badge badge-neutral">{fb.category}</span>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{fb.date}</span>
                  </div>

                  <div style={{ color: '#f59e0b', fontSize: '0.9rem', marginBottom: 6 }}>
                    {'★'.repeat(Math.min(5, Math.max(1, Number(fb.rating) || 5)))}
                    {'☆'.repeat(5 - Math.min(5, Math.max(1, Number(fb.rating) || 5)))}
                  </div>

                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{fb.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
