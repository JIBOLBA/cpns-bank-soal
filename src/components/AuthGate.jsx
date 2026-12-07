import React, { useState } from 'react';
import { Eye, EyeOff, GraduationCap, LogIn, Moon, ShieldCheck, Sun, UserPlus } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

async function hashPassword(password) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(unescape(encodeURIComponent(password)));
}

const ADMIN_EMAIL = 'admin@siapcpns.id';
const ADMIN_DEFAULT_PASS = 'Alugoreng12';

async function loadUsers() {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem('cpns_users') || '[]');
  } catch {
    users = [];
  }
  const adminHash = await hashPassword(ADMIN_DEFAULT_PASS);
  const existingIndex = users.findIndex((u) => u.email === ADMIN_EMAIL);
  if (existingIndex === -1) {
    users = [
      {
        id: 'admin-default',
        name: 'Administrator SiapCPNS',
        email: ADMIN_EMAIL,
        targetInstansi: 'Admin Pengelola',
        role: 'admin',
        passwordHash: adminHash,
        createdAt: new Date().toISOString(),
      },
      ...users,
    ];
    saveUsers(users);
  } else if (users[existingIndex].passwordHash !== adminHash) {
    users[existingIndex] = {
      ...users[existingIndex],
      role: 'admin',
      passwordHash: adminHash,
    };
    saveUsers(users);
  }
  return users;
}

function saveUsers(users) {
  localStorage.setItem('cpns_users', JSON.stringify(users));
}

export default function AuthGate({ onAuthenticated, onClose, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [targetInstansi, setTargetInstansi] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError('Mohon isi email dan kata sandi.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: authErr } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (authErr) {
          setError(
            authErr.message === 'Invalid login credentials'
              ? 'Email atau kata sandi salah.'
              : authErr.message
          );
          setSubmitting(false);
          return;
        }
        const authUser = data.user;
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, email, target_instansi, role')
          .eq('id', authUser.id)
          .maybeSingle();

        onAuthenticated({
          id: authUser.id,
          name: profile?.name || authUser.user_metadata?.name || 'Pejuang CASN',
          email: profile?.email || authUser.email,
          role: profile?.role || 'user',
          targetInstansi: profile?.target_instansi || authUser.user_metadata?.target_instansi || '',
        });
        return;
      }

      const users = await loadUsers();
      const user = users.find((u) => u.email === normalizedEmail);
      if (!user) {
        setError('Email belum terdaftar. Silakan daftar akun terlebih dahulu.');
        setSubmitting(false);
        return;
      }
      const hashed = await hashPassword(password);
      if (user.passwordHash !== hashed) {
        setError('Kata sandi salah. Periksa kembali kata sandi Anda.');
        setSubmitting(false);
        return;
      }

      const sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || (user.email === ADMIN_EMAIL ? 'admin' : 'user'),
        targetInstansi: user.targetInstansi || '',
      };
      onAuthenticated(sessionUser);
    } catch {
      setError('Terjadi kendala saat memproses login.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Format email tidak valid.');
      return;
    }
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              name: cleanName,
              target_instansi: targetInstansi.trim(),
            },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          setSubmitting(false);
          return;
        }
        if (data.user && !data.session) {
          setError('Pendaftaran berhasil! Silakan cek inbox email Anda untuk verifikasi sebelum login.');
          setMode('login');
          setSubmitting(false);
          return;
        }
        if (data.user) {
          onAuthenticated({
            id: data.user.id,
            name: cleanName,
            email: normalizedEmail,
            role: 'user',
            targetInstansi: targetInstansi.trim(),
          });
        }
        return;
      }

      const users = await loadUsers();
      if (users.some((u) => u.email === normalizedEmail)) {
        setError('Email sudah terdaftar. Silakan masuk menggunakan akun Anda.');
        setSubmitting(false);
        return;
      }

      const passwordHash = await hashPassword(password);
      const newUser = {
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
        name: cleanName,
        email: normalizedEmail,
        targetInstansi: targetInstansi.trim(),
        role: 'user',
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      saveUsers([...users, newUser]);
      onAuthenticated({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        targetInstansi: newUser.targetInstansi,
      });
    } catch {
      setError('Gagal menyimpan pendaftaran. Pastikan penyimpanan browser aktif.');
    } finally {
      setSubmitting(false);
    }
  };

  const bgUrl = `${import.meta.env.BASE_URL}login-bg.jpg`;
  const overlay =
    theme === 'dark'
      ? 'linear-gradient(rgba(11, 17, 32, 0.78), rgba(11, 17, 32, 0.85))'
      : 'linear-gradient(rgba(15, 23, 42, 0.48), rgba(15, 23, 42, 0.62))';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px 16px',
        backgroundColor: 'var(--bg)',
        backgroundImage: `${overlay}, url("${bgUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div style={{ position: 'fixed', top: 16, right: 16, display: 'flex', gap: 8 }}>
        {onClose && (
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            Kembali ke Website
          </button>
        )}
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
        </button>
      </div>

      <div className="card" style={{ maxWidth: 460, width: '100%', padding: 28, boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            className="brand-icon"
            style={{ width: 48, height: 48, margin: '0 auto 12px', borderRadius: 14 }}
          >
            <GraduationCap size={26} />
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 4 }}>
            SiapCPNS
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Bank Soal 1.020+ SKD, Simulasi CAT, & 21.429 Formasi CASN 2026
          </p>
        </div>

        {/* Mode Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            background: 'var(--surface-muted)',
            padding: 5,
            borderRadius: 12,
            marginBottom: 18,
          }}
        >
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : ''}`}
            style={mode !== 'login' ? { background: 'transparent', color: 'var(--text-muted)' } : undefined}
            onClick={() => switchMode('login')}
          >
            <LogIn size={15} />
            Masuk
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : ''}`}
            style={mode !== 'register' ? { background: 'transparent', color: 'var(--text-muted)' } : undefined}
            onClick={() => switchMode('register')}
          >
            <UserPlus size={15} />
            Daftar Akun
          </button>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--danger-soft)',
              color: 'var(--danger)',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={mode === 'login' ? handleLogin : handleRegister}>
          {mode === 'register' && (
            <div style={{ marginBottom: 12 }}>
              <label htmlFor="auth-name" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                Nama Lengkap
              </label>
              <input
                id="auth-name"
                type="text"
                className="input"
                required
                placeholder="Masukkan nama lengkap Anda"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="auth-email" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
              Alamat Email
            </label>
            <input
              id="auth-email"
              type="email"
              className="input"
              required
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {mode === 'register' && (
            <div style={{ marginBottom: 12 }}>
              <label htmlFor="auth-instansi" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                Target Instansi (Opsional)
              </label>
              <input
                id="auth-instansi"
                type="text"
                className="input"
                placeholder="Mis. Kementerian Keuangan, Kejaksaan RI..."
                value={targetInstansi}
                onChange={(e) => setTargetInstansi(e.target.value)}
              />
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="auth-password" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
              Kata Sandi
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="auth-password"
                type={showPass ? 'text' : 'password'}
                className="input"
                required
                placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan kata sandi'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-light)',
                  display: 'flex',
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="auth-confirm" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
                Konfirmasi Kata Sandi
              </label>
              <input
                id="auth-confirm"
                type={showPass ? 'text' : 'password'}
                className="input"
                required
                placeholder="Ulangi kata sandi"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 4 }} disabled={submitting}>
            {mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
            {submitting
              ? 'Memproses...'
              : mode === 'login'
              ? 'Masuk ke SiapCPNS'
              : 'Daftar & Mulai Belajar'}
          </button>
        </form>

        <div
          style={{
            marginTop: 16,
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
            fontSize: '0.78rem',
            color: 'var(--text-light)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <ShieldCheck size={14} color="var(--success)" style={{ flexShrink: 0 }} />
          <span>
            {isSupabaseConfigured
              ? 'Terhubung ke Cloud Database. Progres & skor tersimpan aman lintas perangkat.'
              : 'Mode Lokal (Browser). Tambahkan Supabase URL & Key untuk sinkronisasi lintas perangkat.'}
          </span>
        </div>
      </div>
    </div>
  );
}
