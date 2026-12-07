import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  Users,
  Wallet,
} from 'lucide-react';
import { FORMASI_SOURCE } from '../data/formasi2026';

const PAGE_SIZE = 20;

function formatRupiah(num) {
  if (typeof num !== 'number' || Number.isNaN(num)) return '-';
  return `Rp ${num.toLocaleString('id-ID')}`;
}

export default function FormasiView({ savedFormasi, toggleSaveFormasi, onGoToCat }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [items, setItems] = useState([]);
  const [reqDict, setReqDict] = useState({});

  const [instansiFilter, setInstansiFilter] = useState('ALL');
  const [jabatanSearch, setJabatanSearch] = useState('');
  const [lokasiSearch, setLokasiSearch] = useState('');
  const [jenisFilter, setJenisFilter] = useState('ALL');
  const [pendidikanSearch, setPendidikanSearch] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${import.meta.env.BASE_URL}data/formasi2026.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Gagal memuat data formasi (HTTP ${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const loadedItems = data.items || [];
        setItems(loadedItems);
        setReqDict(data.reqDict || {});
        if (loadedItems.length > 0) {
          setSelectedId(loadedItems[0].id);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const instansiList = useMemo(() => {
    return [...new Set(items.map((f) => f.instansi).filter(Boolean))].sort();
  }, [items]);

  const jenisList = useMemo(() => {
    return [...new Set(items.map((f) => f.jenisFormasi).filter(Boolean))].sort();
  }, [items]);

  const filtered = useMemo(() => {
    const jkw = jabatanSearch.trim().toLowerCase();
    const lkw = lokasiSearch.trim().toLowerCase();
    const pkw = pendidikanSearch.trim().toLowerCase();

    return items.filter((f) => {
      if (instansiFilter !== 'ALL' && f.instansi !== instansiFilter) return false;
      if (jenisFilter !== 'ALL' && f.jenisFormasi !== jenisFilter) return false;
      if (onlySaved && !savedFormasi.includes(f.id)) return false;
      if (jkw && !f.jabatan.toLowerCase().includes(jkw) && !f.instansi.toLowerCase().includes(jkw)) {
        return false;
      }
      if (lkw && !f.penempatan.toLowerCase().includes(lkw)) return false;
      if (pkw && !f.pendidikan.toLowerCase().includes(pkw)) return false;
      return true;
    });
  }, [items, instansiFilter, jabatanSearch, lokasiSearch, jenisFilter, pendidikanSearch, onlySaved, savedFormasi]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const selectedFormasi = useMemo(() => {
    return filtered.find((f) => f.id === selectedId) || paginated[0] || null;
  }, [filtered, paginated, selectedId]);

  const resetFilters = () => {
    setInstansiFilter('ALL');
    setJabatanSearch('');
    setLokasiSearch('');
    setJenisFilter('ALL');
    setPendidikanSearch('');
    setOnlySaved(false);
    setPage(1);
  };

  if (loading) {
    return (
      <div style={{ marginTop: 24 }}>
        <div className="card" style={{ textAlign: 'center', padding: '56px 20px' }}>
          <Loader2 size={28} color="var(--accent)" style={{ marginBottom: 10 }} />
          <p style={{ fontWeight: 700, marginBottom: 4 }}>Memuat 21.429 Data Formasi Resmi SSCASN 2026...</p>
          <p style={{ color: 'var(--text-light)', fontSize: '0.88rem' }}>
            Data diambil dari arsip resmi SSCASN BKN (Seleksi CASN Nasional 2026).
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ marginTop: 24 }}>
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <p style={{ fontWeight: 700, color: 'var(--danger)', marginBottom: 6 }}>Gagal Memuat Data Formasi</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 14 }}>{loadError}</p>
          <a href={FORMASI_SOURCE.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
            Buka SSCASN BKN <ExternalLink size={14} />
          </a>
        </div>
      </div>
    );
  }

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
            <span className="badge badge-neutral">
              {items.length.toLocaleString('id-ID')} Formasi • {instansiList.length} Instansi
            </span>
          </div>
          <h2 className="section-title" style={{ marginBottom: 4 }}>
            Cari Formasi yang Dicari
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Data lengkap seluruh <strong>{items.length.toLocaleString('id-ID')} formasi</strong> Seleksi CASN Nasional
            2026 dari portal{' '}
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
          onClick={() => {
            setOnlySaved((v) => !v);
            setPage(1);
          }}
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
              onChange={(e) => {
                setInstansiFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">-- Semua Instansi ({instansiList.length}) --</option>
              {instansiList.map((inst) => (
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
                onChange={(e) => {
                  setJabatanSearch(e.target.value);
                  setPage(1);
                }}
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
              onChange={(e) => {
                setLokasiSearch(e.target.value);
                setPage(1);
              }}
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
              onChange={(e) => {
                setJenisFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">-- Semua Jenis Formasi --</option>
              {jenisList.map((jf) => (
                <option key={jf} value={jf}>
                  {jf}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: 4 }}>
              Nama Pendidikan / Jurusan
            </label>
            <input
              type="text"
              className="input"
              placeholder="Mis. S-1 TEKNIK INFORMATIKA, S-1 HUKUM..."
              value={pendidikanSearch}
              onChange={(e) => {
                setPendidikanSearch(e.target.value);
                setPage(1);
              }}
            />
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
        Menampilkan <strong>{paginated.length}</strong> (Halaman {safePage} dari {totalPages.toLocaleString('id-ID')}) •{' '}
        Total cocok: <strong>{filtered.length.toLocaleString('id-ID')}</strong> dari{' '}
        {items.length.toLocaleString('id-ID')} formasi
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <p style={{ fontWeight: 700, marginBottom: 6 }}>Tidak ada formasi yang cocok dengan filter</p>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: 14 }}>
            Coba ubah kata kunci pencarian atau reset filter.
          </p>
          <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="formasi-layout">
          {/* Left Column: Cards + Pagination */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {paginated.map((item) => {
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
                    background: isSelected ? 'var(--primary-soft)' : 'var(--surface)',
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

            {totalPages > 1 && (
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Sebelumnya
                </button>
                <span className="tabular-nums" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                  Hal. {safePage} / {totalPages.toLocaleString('id-ID')}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Berikutnya
                </button>
              </div>
            )}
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
                  <div style={{ fontWeight: 700 }}>
                    {selectedFormasi.usiaMin} – {selectedFormasi.usiaMax} tahun
                  </div>
                </div>
                <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 10 }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Wallet size={13} /> Estimasi Gaji
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    {formatRupiah(selectedFormasi.gajiMin)} – {formatRupiah(selectedFormasi.gajiMax)}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} color="var(--accent)" /> Lokasi Penempatan
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{selectedFormasi.penempatan}</p>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <GraduationCap size={15} color="var(--accent)" /> Kualifikasi Pendidikan
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedFormasi.pendidikan
                    .split('|')
                    .map((p) => p.trim())
                    .filter(Boolean)
                    .map((p) => (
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

              {selectedFormasi.reqRefs?.length > 0 && (
                <div style={{ marginBottom: 18 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileCheck2 size={15} color="var(--success)" /> Persyaratan Administrasi
                  </div>
                  <ol style={{ paddingLeft: 18, fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {selectedFormasi.reqRefs.map((refIdx) => {
                      const req = reqDict[refIdx];
                      if (!req) return null;
                      return (
                        <li key={refIdx}>
                          {req.nama}{' '}
                          {req.mandatory && (
                            <span className="badge badge-success" style={{ marginLeft: 4 }}>
                              Wajib
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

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
