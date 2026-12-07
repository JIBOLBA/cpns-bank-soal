import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, GraduationCap, LogIn, Moon, Shield, Sun } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

async function hashPassword(password) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return '';
}

const ADMIN_EMAIL = 'admin@siapcpns.id';
const ADMIN_PASS_SHA256 = '98a49dcabcca6c49c21358546aa5fd8b60fa8252ee91d07e98b1a86300ce8166';

export default function AuthGate({ onAuthenticated, onClose, theme, onToggleTheme }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError('Mohon isi email dan kata sandi admin.');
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
          setError('Email atau kata sandi salah.');
          setSubmitting(false);
          return;
        }
        const authUser = data.user;
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, email, role')
          .eq('id', authUser.id)
          .maybeSingle();

        if (profile?.role !== 'admin') {
          await supabase.auth.signOut();
          setError('Akun ini tidak memiliki akses Administrator.');
          setSubmitting(false);
          return;
        }

        onAuthenticated({
          id: authUser.id,
          name: profile.name || 'Administrator',
          email: profile.email || authUser.email,
          role: 'admin',
        });
        return;
      }

      const hashed = await hashPassword(password);
      if (normalizedEmail !== ADMIN_EMAIL || hashed !== ADMIN_PASS_SHA256) {
        setError('Email atau kata sandi admin salah.');
        setSubmitting(false);
        return;
      }

      onAuthenticated({
        id: 'admin-default',
        name: 'Administrator SiapCPNS',
        email: ADMIN_EMAIL,
        role: 'admin',
      });
    } catch {
      setError('Terjadi kendala saat memproses login admin.');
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
        padding: '64px 16px 24px',
        backgroundColor: 'var(--bg)',
        backgroundImage: `${overlay}, url("${bgUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div style={{ position: 'fixed', top: 16, right: 16, display: 'flex', gap: 8, zIndex: 10 }}>
        {onClose && (
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <ArrowLeft size={15} />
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

      <div className="card" style={{ maxWidth: 420, width: '100%', padding: 28, boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            className="brand-icon"
            style={{ width: 48, height: 48, margin: '0 auto 12px', borderRadius: 14 }}
          >
            <GraduationCap size={26} />
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span className="badge badge-TWK">
              <Shield size={12} /> PORTAL ADMIN
            </span>
          </div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 4 }}>
            Login Administrator SiapCPNS
          </h1>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Masuk untuk mengelola bank soal draf & moderasi saran pengguna.
          </p>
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

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="admin-email" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
              Email Admin
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              className="input"
              required
              placeholder="admin@siapcpns.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="admin-password" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: 4 }}>
              Kata Sandi
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-password"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                className="input"
                required
                placeholder="Masukkan kata sandi admin"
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

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            <LogIn size={16} />
            {submitting ? 'Memeriksa...' : 'Masuk sebagai Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
