import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Heart,
  History,
  Home,
  Layers,
  LogOut,
  MessageSquare,
  Moon,
  QrCode,
  Shield,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, QUESTIONS } from './data/questions';
import { TIMELINE_2026, getStageStatus } from './data/timeline2026';
import BankSoalView from './components/BankSoalView';
import PracticeView from './components/PracticeView';
import CatSimulationView from './components/CatSimulationView';
import TimelineView from './components/TimelineView';
import FormasiView from './components/FormasiView';
import SupportModal from './components/SupportModal';
import FeedbackView from './components/FeedbackView';
import AuthGate from './components/AuthGate';
import AdminView from './components/AdminView';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  addFeedbackEntry,
  clearUserCatResults,
  deleteFeedbackEntry,
  loadFeedbacksList,
  loadUserData,
  saveUserCatResult,
  toggleUserBookmark,
  toggleUserFormasi,
} from './lib/userStorage';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [supportOpen, setSupportOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cpns_current_user') || 'null');
    } catch {
      return null;
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('cpns_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // Abaikan
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('cpns_theme', theme);
    } catch {
      // Abaikan
    }
  }, [theme]);
  const [bookmarks, setBookmarks] = useState([]);
  const [history, setHistory] = useState([]);
  const [savedFormasi, setSavedFormasi] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  // Pulihkan sesi Supabase saat halaman dimuat
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const authUser = data?.session?.user;
      if (authUser) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, email, target_instansi, role')
          .eq('id', authUser.id)
          .maybeSingle();
        if (!active) return;
        setCurrentUser({
          id: authUser.id,
          name: profile?.name || authUser.user_metadata?.name || 'Pejuang CASN',
          email: profile?.email || authUser.email,
          role: profile?.role || 'user',
          targetInstansi: profile?.target_instansi || authUser.user_metadata?.target_instansi || '',
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Muat data belajar (pengunjung langsung memakai kunci 'guest', atau userId jika login)
  const storageUserId = currentUser?.id || 'guest';

  useEffect(() => {
    let active = true;
    loadUserData(storageUserId).then((data) => {
      if (!active) return;
      setBookmarks(data.bookmarks);
      setHistory(data.history);
      setSavedFormasi(data.savedFormasi);
    });
    loadFeedbacksList().then((list) => {
      if (active) setFeedbacks(list);
    });
    return () => {
      active = false;
    };
  }, [storageUserId]);

  const handleAddFeedback = async (entry) => {
    const next = [entry, ...feedbacks].slice(0, 50);
    setFeedbacks(next);
    await addFeedbackEntry(storageUserId, entry, next);
  };

  const toggleSaveFormasi = (id) => {
    const next = savedFormasi.includes(id)
      ? savedFormasi.filter((item) => item !== id)
      : [...savedFormasi, id];
    setSavedFormasi(next);
    toggleUserFormasi(storageUserId, id, next);
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_title: `SiapCPNS - ${activeTab}`,
        page_path: `${import.meta.env.BASE_URL}${activeTab === 'home' ? '' : activeTab}`,
      });
    }
  }, [activeTab]);

  const toggleBookmark = (id) => {
    const next = bookmarks.includes(id)
      ? bookmarks.filter((item) => item !== id)
      : [...bookmarks, id];
    setBookmarks(next);
    toggleUserBookmark(storageUserId, id, next);
  };

  const handleSaveResult = (result) => {
    const uid = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    const item = { ...result, id: uid };
    const next = [item, ...history].slice(0, 30);
    setHistory(next);
    saveUserCatResult(storageUserId, item, next);
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setAdminLoginOpen(false);
    setActiveTab(user.role === 'admin' ? 'admin' : 'home');
    if (!isSupabaseConfigured) {
      try {
        localStorage.setItem('cpns_current_user', JSON.stringify(user));
      } catch {
        // Abaikan
      }
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setActiveTab('home');
    try {
      localStorage.removeItem('cpns_current_user');
    } catch {
      // Abaikan
    }
  };

  if (adminLoginOpen) {
    return (
      <AuthGate
        onAuthenticated={handleLogin}
        onClose={() => setAdminLoginOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  const navItems = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'bank', label: 'Bank Soal', icon: BookOpen },
    { id: 'practice', label: 'Mode Latihan', icon: Layers },
    { id: 'cat', label: 'Simulasi CAT', icon: ClipboardCheck },
    { id: 'formasi', label: 'Formasi', icon: Briefcase },
    { id: 'timeline', label: 'Jadwal 2026', icon: Calendar },
    { id: 'history', label: 'Riwayat Skor', icon: History },
    { id: 'feedback', label: 'Saran & Reviu', icon: MessageSquare },
    ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: 'Admin', icon: Shield }] : []),
  ];

  const appBgUrl = `${import.meta.env.BASE_URL}app-bg.jpg`;
  const appBgOverlay =
    theme === 'dark'
      ? 'linear-gradient(rgba(11, 17, 32, 0.90), rgba(11, 17, 32, 0.94))'
      : 'linear-gradient(rgba(248, 250, 252, 0.92), rgba(248, 250, 252, 0.96))';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--bg)',
        backgroundImage: `${appBgOverlay}, url("${appBgUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <header className="navbar">
        <div className="container navbar-inner">
          <button type="button" className="brand" onClick={() => setActiveTab('home')}>
            <span className="brand-icon">
              <GraduationCap size={20} />
            </span>
            <span>SiapCPNS</span>
          </button>

          <nav className="nav-links" aria-label="Navigasi Utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-current={activeTab === item.id ? 'page' : undefined}
                  className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'var(--danger-soft)', color: 'var(--danger)', borderColor: 'transparent' }}
              onClick={() => setSupportOpen(true)}
            >
              <Heart size={15} fill="currentColor" />
              <span>Dukung</span>
            </button>
            {currentUser && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
                title={`Keluar (${currentUser.email})`}
                aria-label="Keluar dari akun"
              >
                <LogOut size={15} />
                <span>Keluar</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="container" style={{ flex: 1 }}>
        {activeTab === 'home' && (
          <>
            <section className="hero">
              <div className="hero-badge">
                <ShieldCheck size={15} />
                {currentUser
                  ? `Halo, ${currentUser.name} • Persiapan SKD CPNS`
                  : 'Persiapan Seleksi Kompetensi Dasar (SKD) CPNS'}
              </div>
              <h1>Kuasai Bank Soal CPNS & Simulasi CAT BKN dalam Satu Platform</h1>
              <p>
                Pelajari soal-soal terkurasi TWK, TIU, dan TKP lengkap dengan kunci jawaban, bobot penilaian resmi,
                pembahasan mendalam, serta simulasi ujian CAT berwaktu.
              </p>
              <div className="hero-actions">
                <button type="button" className="btn btn-white" onClick={() => setActiveTab('cat')}>
                  <ClipboardCheck size={17} />
                  Mulai Simulasi CAT
                </button>
                <button type="button" className="btn btn-outline-light" onClick={() => setActiveTab('bank')}>
                  <BookOpen size={17} />
                  Jelajahi Bank Soal ({QUESTIONS.length} Soal)
                </button>
              </div>
            </section>

            <section style={{ marginTop: 28 }}>
              <h2 className="section-title">Struktur Materi & Nilai Ambang Batas SKD Resmi</h2>
              <div className="grid-3">
                {Object.values(CATEGORIES).map((cat) => {
                  const available = QUESTIONS.filter((q) => q.category === cat.id).length;
                  return (
                    <div key={cat.id} className="card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span className={`badge badge-${cat.id}`}>{cat.shortName}</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-light)' }}>
                          {available} Soal Tersedia
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 6 }}>{cat.name}</h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                        {cat.description}
                      </p>
                      <div
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: 'var(--bg)',
                          fontSize: '0.83rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>Ambang Batas Ujian Asli:</span>
                        <strong>
                          {cat.passingGradeFull} ({cat.fullCount} soal)
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section style={{ marginTop: 28 }}>
              <div className="grid-2">
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <CheckCircle2 size={20} color="#059669" />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Mode Belajar Fleksibel</h3>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                    Gunakan <strong>Bank Soal</strong> untuk mencari topik spesifik (misalnya Pancasila, Deret Angka, atau
                    Pelayanan Publik) dan simpan soal sulit ke daftar bookmark Anda.
                  </p>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveTab('practice')}>
                    Coba Mode Latihan
                  </button>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <Award size={20} color="#2563eb" />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Evaluasi Passing Grade Otomatis</h3>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                    Setiap sesi Simulasi CAT otomatis menghitung skor per subtes (TWK, TIU, TKP) dan menyimpannya ke
                    riwayat perkembangan belajar Anda di browser.
                  </p>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveTab('history')}>
                    Lihat Riwayat Skor ({history.length})
                  </button>
                </div>
              </div>
            </section>

            <section style={{ marginTop: 22 }}>
              <div
                className="card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 16,
                  background: 'var(--primary-soft)',
                  borderColor: 'var(--border)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span className="badge badge-TWK">TIMELINE SSCASN 2026</span>
                    {(() => {
                      const active = TIMELINE_2026.find(
                        (t) => getStageStatus(t.startDate, t.endDate).code === 'active'
                      );
                      return active ? (
                        <span className="badge badge-neutral" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
                          Aktif: {active.title} ({active.displayDate})
                        </span>
                      ) : null;
                    })()}
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 4 }}>
                    Jadwal Pengadaan Seleksi CASN Nasional 2026
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    Pendaftaran: <strong>27 Nov – 21 Des 2026</strong> • Pelaksanaan SKD/Selkom:{' '}
                    <strong>2 – 21 Feb 2027</strong> • Pengisian DRH: <strong>3 – 17 Mei 2027</strong>.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveTab('formasi')}>
                    <Briefcase size={16} />
                    Cari Formasi 2026
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveTab('timeline')}>
                    <Calendar size={16} />
                    Lihat 15 Tahapan Lengkap
                  </button>
                </div>
              </div>
            </section>

            <section style={{ marginTop: 18 }}>
              <div
                className="card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 14,
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: 'var(--danger-soft)',
                      color: 'var(--danger)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Heart size={20} fill="#dc2626" />
                  </span>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 2 }}>
                      100% Gratis untuk Pejuang CASN
                    </h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                      Terbantu dengan SiapCPNS? Anda bisa mendukung pengembangan & pembaruan soal melalui QRIS.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                  onClick={() => setSupportOpen(true)}
                >
                  <QrCode size={15} />
                  Dukung via QRIS
                </button>
              </div>
            </section>
          </>
        )}

        {activeTab === 'bank' && (
          <BankSoalView bookmarks={bookmarks} toggleBookmark={toggleBookmark} />
        )}

        {activeTab === 'practice' && <PracticeView />}

        {activeTab === 'cat' && <CatSimulationView onSaveResult={handleSaveResult} />}

        {activeTab === 'formasi' && (
          <FormasiView
            savedFormasi={savedFormasi}
            toggleSaveFormasi={toggleSaveFormasi}
            onGoToCat={() => setActiveTab('cat')}
          />
        )}

        {activeTab === 'timeline' && <TimelineView onGoToCat={() => setActiveTab('cat')} />}

        {activeTab === 'feedback' && (
          <FeedbackView
            feedbacks={feedbacks}
            onAddFeedback={handleAddFeedback}
            onClearFeedbacks={() => setFeedbacks([])}
          />
        )}

        {activeTab === 'admin' && currentUser?.role === 'admin' && (
          <AdminView
            currentUser={currentUser}
            feedbacks={feedbacks}
            onDeleteFeedback={(id) => {
              const next = feedbacks.filter((f) => f.id !== id);
              setFeedbacks(next);
              deleteFeedbackEntry(id, next);
            }}
          />
        )}

        {activeTab === 'history' && (
          <div style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h2 className="section-title" style={{ marginBottom: 4 }}>
                  Riwayat Skor Simulasi CAT
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                  Pantau perkembangan skor TWK, TIU, dan TKP Anda dari waktu ke waktu.
                </p>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setHistory([]);
                    clearUserCatResults(storageUserId);
                  }}
                >
                  <Trash2 size={15} />
                  Hapus Riwayat
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
                <p style={{ fontWeight: 700, marginBottom: 6 }}>Belum ada riwayat simulasi</p>
                <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: 16 }}>
                  Selesaikan minimal satu kali Simulasi CAT untuk melihat rekaman skor Anda di sini.
                </p>
                <button type="button" className="btn btn-primary" onClick={() => setActiveTab('cat')}>
                  Mulai Simulasi Sekarang
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="card"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 14,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span className={`badge ${item.passedAll ? 'badge-success' : 'badge-danger'}`}>
                          {item.passedAll ? 'LULUS PG' : 'BELUM LULUS PG'}
                        </span>
                        <span style={{ fontSize: '0.84rem', color: 'var(--text-light)' }}>{item.date}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                        Total Skor: <span className="tabular-nums">{item.total}</span> / {item.maxTotal}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <span className="badge badge-TWK">TWK: {item.scores.TWK}</span>
                      <span className="badge badge-TIU">TIU: {item.scores.TIU}</span>
                      <span className="badge badge-TKP">TKP: {item.scores.TKP}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>SiapCPNS — Bank Soal & Simulasi CAT SKD CPNS (100% Gratis)</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              type="button"
              onClick={() => setActiveTab('feedback')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <MessageSquare size={14} />
              Kotak Saran & Reviu
            </button>
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#dc2626',
                fontWeight: 600,
                fontSize: '0.85rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Heart size={14} fill="#dc2626" />
              Dukung via QRIS
            </button>
            {!currentUser && (
              <button
                type="button"
                onClick={() => setAdminLoginOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-light)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Shield size={13} />
                Login Admin
              </button>
            )}
          </div>
        </div>
      </footer>

      <SupportModal isOpen={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
}
