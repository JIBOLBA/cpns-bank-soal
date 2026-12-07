import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { TIMELINE_2026, TIMELINE_SOURCE, getStageStatus } from '../data/timeline2026';

const PHASES = ['ALL', 'Pendaftaran & Administrasi', 'Tahap SKD', 'Tahap SKB', 'Kelulusan & DRH'];

export default function TimelineView({ onGoToCat }) {
  const [phaseFilter, setPhaseFilter] = useState('ALL');
  const now = new Date();

  const filtered = TIMELINE_2026.filter(
    (item) => phaseFilter === 'ALL' || item.phase === phaseFilter
  );

  const activeStages = TIMELINE_2026.filter(
    (item) => getStageStatus(item.startDate, item.endDate, now).code === 'active'
  );

  return (
    <div style={{ marginTop: 24 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 18,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span className="badge badge-TWK">TIMELINE PENGADAAN</span>
            <span className="badge badge-neutral">{TIMELINE_SOURCE.category}</span>
          </div>
          <h2 className="section-title" style={{ marginBottom: 4 }}>
            Jadwal Seleksi CASN Nasional 2026
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem' }}>
            Acuan jadwal resmi dari portal{' '}
            <a
              href={TIMELINE_SOURCE.url}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--accent)', fontWeight: 600 }}
            >
              SSCASN BKN <ExternalLink size={13} style={{ verticalAlign: 'middle' }} />
            </a>{' '}
            (diperiksa {TIMELINE_SOURCE.checkedAt}).
          </p>
        </div>

        {onGoToCat && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoToCat}>
            <ClipboardCheck size={16} />
            Persiapkan SKD: Simulasi CAT
          </button>
        )}
      </div>

      {activeStages.length > 0 && (
        <div
          className="card"
          style={{
            marginBottom: 18,
            background: 'var(--warning-soft)',
            borderColor: 'var(--warning)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: 'var(--warning)', marginBottom: 6 }}>
            <Sparkles size={17} />
            Tahapan Sedang Berlangsung Saat Ini
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {activeStages.map((st) => {
              const status = getStageStatus(st.startDate, st.endDate, now);
              return (
                <div
                  key={st.id}
                  style={{
                    background: 'var(--surface)',
                    color: 'var(--text)',
                    border: '1px solid var(--warning)',
                    borderRadius: 10,
                    padding: '8px 12px',
                    fontSize: '0.88rem',
                  }}
                >
                  <strong>{st.title}</strong> • {st.displayDate}{' '}
                  <span style={{ color: 'var(--warning)', fontWeight: 700 }}>({status.label})</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="filter-bar" style={{ marginBottom: 18 }}>
        <Calendar size={17} color="var(--text-light)" />
        <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          Filter Tahap:
        </span>
        {PHASES.map((phase) => (
          <button
            key={phase}
            type="button"
            className={`btn btn-sm ${phaseFilter === phase ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setPhaseFilter(phase)}
          >
            {phase === 'ALL' ? `Semua (${TIMELINE_2026.length})` : phase}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((item) => {
          const status = getStageStatus(item.startDate, item.endDate, now);
          const isActive = status.code === 'active';
          const isDone = status.code === 'done';

          return (
            <div
              key={item.id}
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 14,
                borderColor: isActive ? 'var(--warning)' : item.highlightSkd ? 'var(--accent)' : 'var(--border)',
                background: isActive ? 'var(--warning-soft)' : item.highlightSkd ? 'var(--primary-soft)' : 'var(--surface)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flex: 1, minWidth: 250 }}>
                <div
                  className="tabular-nums"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: isActive
                      ? 'var(--warning-soft)'
                      : isDone
                      ? 'var(--success-soft)'
                      : 'var(--surface-muted)',
                    color: isActive ? 'var(--warning)' : isDone ? 'var(--success)' : 'var(--text-muted)',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {item.id}
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
                    <span style={{ fontWeight: 700, fontSize: '1rem' }}>{item.title}</span>
                    {item.highlightSkd && (
                      <span className="badge badge-TWK">Fokus Utama SiapCPNS</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-light)' }}>
                    {item.phase}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'right' }}>
                  <div className="tabular-nums" style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                    {item.displayDate}
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      color: isActive ? 'var(--warning)' : isDone ? 'var(--success)' : 'var(--text-light)',
                    }}
                  >
                    {isDone ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                    {status.label}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p style={{ marginTop: 16, fontSize: '0.83rem', color: 'var(--text-light)' }}>
        Catatan: Jadwal di atas merujuk pada informasi pengadaan nasional di portal{' '}
        <a href={TIMELINE_SOURCE.url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
          sscasn.bkn.go.id
        </a>{' '}
        dan dapat disesuaikan sewaktu-waktu sesuai pengumuman resmi Panselnas/instansi.
      </p>
    </div>
  );
}
