import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  MapPin,
  RotateCcw,
  Search,
  Users,
  Wallet,
} from 'lucide-react';
import {
  FORMASI_2026,
  FORMASI_SOURCE,
  INSTANSI_2026,
  JENIS_FORMASI_LIST,
} from '../data/formasi2026';

export default function FormasiView({ savedFormasi, toggleSaveFormasi, onGoToCat }) {
  const [instansiFilter, setInstansiFilter] = useState('ALL');
  const [jabatanSearch, setJabatanSearch] = useState('');
  const [lokasiSearch, setLokasiSearch] = useState('');
  const [jenisFilter, setJenisFilter] = useState('ALL');
  const [pendidikanFilter, setPendidikanFilter] = useState('ALL');
  const [onlySaved, setOnlySaved] = useState(false);

  const allEducations = useMemo(() => {
    const set = new Set();
    FORMASI_2026.forEach((f) => f.pendidikan.forEach((p) => set.add(p)));
    return [...set].sort();
  }, []);

  const filtered = useMemo(() => {
    return FORMASI_2026.filter((f) => {
      if (instansiFilter !== 'ALL' && f.instansi !== instansiFilter) return false;
      if (jenisFilter !== 'ALL' && f.jenisFormasi !== jenisFilter) return false;
      if (pendidikanFilter !== 'ALL' && !f.pendidikan.includes(pendidikanFilter)) return false;
      if (onlySaved && !savedFormasi.includes(f.id)) return false;
      if (jabatanSearch.trim()) {
        const kw = jabatanSearch.toLowerCase();
        if (
          !f.jabatan.toLowerCase().includes(kw) &&
          !f.instansi.toLowerCase().includes(kw) &&
          !f.penempatan.toLowerCase().includes(kw)
        ) {
          return false;
        }
      }
      if (lokasiSearch.trim()) {
        const lkw = lokasiSearch.toLowerCase();
        if (!f.lokasi.toLowerCase().includes(lkw) && !f.penempatan.toLowerCase().includes(lkw)) {
          return false;
        }
      }
      return true;
    });
  }, [instansiFilter, jabatanSearch, lokasiSearch, jenisFilter, pendidikanFilter, onlySaved, savedFormasi]);

  const [selectedId, setSelectedId] = useState(FORMASI_2026[0]?.id || null);
  const selectedFormasi = useMemo(() => {
    return filtered.find((f) => f.id === selectedId) || filtered[0] || null;
  }, [filtered, selectedId]);

  const resetFilters = () => {
    setInstansiFilter('ALL');
    setJabatanSearch('');
    setLokasiSearch('');
    setJenisFilter('ALL');
    setPendidikanFilter('ALL');
    setOnlySaved(false);
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 16,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span className="badge badge-TWK">DAFTAR FORMASI CASN 2026</span>
            <span className="badge badge-neutral">22 Instansi Nasional</span>
          </div>
          <h2 className="section-title" style={{ marginBottom: 4 }}>
            Cari Formasi yang Dicari
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Telusuri formasi CASN 2026 berdasarkan instansi, nama jabatan, lokasi, jenis formasi, dan kualifikasi
            pendidikan. Untuk {FORMASI_SOURCE.totalNasional}+ formasi lengkap & pendaftaran langsung, kunjungi{' '}
            <a
              href={FORMASI_SOURCE.url}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--accent)', fontWeight: 600 }}
            >
              SSCASN BKN <ExternalLink size={13} style={{ verticalAlign: 'middle' }} />
            </a>
            .
          </p>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${onlySaved ? 'btn-warning' : 'btn-outline'}`}
          onClick={() => setOnlySaved((v) => !v)}
        >
          <Bookmark size={15} fill={onlySaved ? 'currentColor' : 'none'} />
          Target Saya ({savedFormasi.length})
        </button>
      </div>

      {/* Filter Panel */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="grid-3" style={{ gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 4 }}>
              Instansi
            </label>
            <select
              className="select"
              style={{ width: '100%' }}
              value={instansiFilter}
              onChange={(e) => setInstansiFilter(e.target.value)}
            >
              <option value="ALL">-- Semua Instansi ({INSTANSI_2026.length}) --</option>
              {INSTANSI_2026.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 4 }}>
              Nama Jabatan
            </label>
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                className="input"
                placeholder="Mis. Penelaah, Auditor, Jaksa..."
                value={jabatanSearch}
                onChange={(e) => setJabatanSearch(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 4 }}>
              Lokasi Formasi
            </label>
            <input
              type="text"
              className="input"
              placeholder="Mis. Jakarta, Kalimantan, Papua..."
              value={lokasiSearch}
              onChange={(e) => setLokasiSearch(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 4 }}>
              Jenis Formasi
            </label>
            <select
              className="select"
              style={{ width: '100%' }}
              value={jenisFilter}
              onChange={(e) => setJenisFilter(e.target.value)}
            >
              <option value="ALL">-- Semua Jenis Formasi --</option>
              {JENIS_FORMASI_LIST.map((jf) => (
                <option key={jf} value={jf}>
                  {jf}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 4 }}>
              Nama Pendidikan
            </label>
            <select
              className="select"
              style={{ width: '100%' }}
              value={pendidikanFilter}
              onChange={(e) => setPendidikanFilter(e.target.value)}
            >
              <option value="ALL">-- Semua Kualifikasi Pendidikan --</option>
              {allEducations.map((edu) => (
                <option key={edu} value={edu}>
                  {edu}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" style={{ width: '100%' }} onClick={resetFilters}>
              <RotateCcw size={15} />
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Summary Bar */}
      <div style={{ marginBottom: 14, fontSize: '0.88rem', color: 'var(--text-light)' }}>
        Menampilkan <strong>{filtered.length}</strong> sampel formasi representatif (dari total{' '}
        <strong>{FORMASI_SOURCE.totalNasional}</strong> formasi di portal resmi SSCASN).
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <p style={{ fontWeight: 700, marginBottom: 6 }}>Tidak ada formasi yang cocok dengan filter</p>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: 14 }}>
            Coba ubah filter atau telusuri seluruh {FORMASI_SOURCE.totalNasional} formasi langsung di portal SSCASN BKN.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
              Reset Filter
            </button>
            <a href={FORMASI_SOURCE.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
              Buka SSCASN BKN <ExternalLink size={14} />
            </a>
          </div>
        </div>
      ) : (
        <div className="formasi-layout">
          {/* Left Column: Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((item) => {
              const isSelected = selectedFormasi?.id === item.id;
              const isSaved = savedFormasi.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="card"
                  style={{
                    textAlign: 'left',
                    width: '100%',
                    borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                    boxShadow: isSelected ? '0 0 0 2px rgba(37, 99, 235, 0.18)' : 'var(--shadow-sm)',
                    background: isSelected ? '#f8fbff' : 'var(--surface)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--primary)' }}>
                      {item.jabatan}
                    </h3>
                    {isSaved && <Bookmark size={16} color="#d97706" fill="#d97706" />}
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Building2 size={14} color="var(--text-light)" />
                    {item.instansi}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: 10 }}>
                    {item.penempatan}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <span className="badge badge-TWK">{item.tipe}</span>
                    <span className="badge badge-neutral">{item.jenisFormasi}</span>
                    <span className="badge badge-TKP">{item.kebutuhan} kebutuhan</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Detail Panel */}
          {selectedFormasi && (
            <div className="card" style={{ position: 'sticky', top: 86 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className="badge badge-TWK">{selectedFormasi.pengadaan}</span>
                    <span className="badge badge-TKP">{selectedFormasi.tipe}</span>
                  </div>
                  <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--primary)' }}>
                    {selectedFormasi.jabatan}
                  </h3>
                  <div style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--text-muted)' }}>
                    {selectedFormasi.instansi}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => toggleSaveFormasi(selectedFormasi.id)}
                >
                  <Bookmark
                    size={15}
                    color={savedFormasi.includes(selectedFormasi.id) ? '#d97706' : 'currentColor'}
                    fill={savedFormasi.includes(selectedFormasi.id) ? '#d97706' : 'none'}
                  />
                  {savedFormasi.includes(selectedFormasi.id) ? 'Ditargetkan' : 'Tandai Target'}
                </button>
              </div>

              <div className="grid-2" style={{ gap: 10, marginBottom: 16 }}>
                <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Users size={13} /> Kebutuhan
                  </div>
                  <div style={{ fontWeight: 700 }}>{selectedFormasi.kebutuhan} Formasi</div>
                </div>
                <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Briefcase size={13} /> Jenis Formasi
                  </div>
                  <div style={{ fontWeight: 700 }}>{selectedFormasi.jenisFormasi}</div>
                </div>
                <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-light)' }}>Rentang Usia</div>
                  <div style={{ fontWeight: 700 }}>{selectedFormasi.rentangUsia}</div>
                </div>
                <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Wallet size={13} /> Estimasi Gaji
                  </div>
                  <div style={{ fontWeight: 700 }}>{selectedFormasi.estimasiGaji}</div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} color="var(--accent)" /> Lokasi Penempatan
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {selectedFormasi.penempatan} ({selectedFormasi.lokasi})
                </p>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <GraduationCap size={15} color="var(--accent)" /> Kualifikasi Pendidikan
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedFormasi.pendidikan.map((p) => (
                    <span key={p} className="badge badge-neutral">
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>Deskripsi Pekerjaan</div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{selectedFormasi.deskripsi}</p>
              </div>

              <div style={{ marginBottom: 18 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FileCheck2 size={15} color="var(--success)" /> Persyaratan Administrasi
                </div>
                <ul style={{ paddingLeft: 18, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  {selectedFormasi.persyaratan.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <a
                  href={FORMASI_SOURCE.loginUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Daftar di SSCASN <ExternalLink size={15} />
                </a>
                {onGoToCat && (
                  <button type="button" className="btn btn-outline" onClick={onGoToCat}>
                    <ClipboardCheck size={16} />
                    Latihan SKD
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
