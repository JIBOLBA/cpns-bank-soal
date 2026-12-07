import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  MessageSquare,
  PlusCircle,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function AdminView({ currentUser, feedbacks, onDeleteFeedback }) {
  const [users, setUsers] = useState([]);
  const [catCountByUser, setCatCountByUser] = useState({});

  useEffect(() => {
    let active = true;
    if (isSupabaseConfigured && supabase) {
      Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('cat_results').select('user_id, total'),
      ]).then(([profRes, catRes]) => {
        if (!active) return;
        setUsers(
          (profRes.data || []).map((p) => ({
            id: p.id,
            name: p.name,
            email: p.email,
            targetInstansi: p.target_instansi,
            role: p.role,
          }))
        );
        const counts = {};
        (catRes.data || []).forEach((r) => {
          if (!counts[r.user_id]) counts[r.user_id] = { count: 0, best: 0 };
          counts[r.user_id].count += 1;
          if (r.total > counts[r.user_id].best) counts[r.user_id].best = r.total;
        });
        setCatCountByUser(counts);
      });
    } else {
      try {
        const localUsers = JSON.parse(localStorage.getItem('cpns_users') || '[]');
        setUsers(localUsers);
        const counts = {};
        localUsers.forEach((u) => {
          try {
            const hist = JSON.parse(localStorage.getItem(`cpns_cat_history_${u.id}`) || '[]');
            counts[u.id] = {
              count: hist.length,
              best: hist.reduce((m, x) => Math.max(m, x.total || 0), 0),
            };
          } catch {
            counts[u.id] = { count: 0, best: 0 };
          }
        });
        setCatCountByUser(counts);
      } catch {
        setUsers([]);
      }
    }
    return () => {
      active = false;
    };
  }, []);

  const [customQuestions, setCustomQuestions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
    } catch {
      return [];
    }
  });

  const [category, setCategory] = useState('TWK');
  const [subtopic, setSubtopic] = useState('Pancasila');
  const [difficulty, setDifficulty] = useState('Sedang');
  const [questionText, setQuestionText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optE, setOptE] = useState('');
  const [correctKey, setCorrectKey] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [notice, setNotice] = useState('');

  const saveUsersList = (next) => {
    setUsers(next);
    try {
      localStorage.setItem('cpns_users', JSON.stringify(next));
    } catch {
      // Abaikan
    }
  };

  const toggleRole = async (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target || target.email === currentUser.email) return;
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    const next = users.map((u) => (u.id === userId ? { ...u, role: nextRole } : u));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('profiles').update({ role: nextRole }).eq('id', userId);
      setUsers(next);
    } else {
      saveUsersList(next);
    }
  };

  const deleteUser = (userId) => {
    const next = users.filter((u) => u.id !== userId || u.email === currentUser.email);
    saveUsersList(next);
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!questionText.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim() || !optE.trim()) {
      return;
    }

    const num = QUESTIONS.length + customQuestions.length + 1;
    const newQ = {
      id: `${category}-CUSTOM-${String(num).padStart(3, '0')}`,
      category,
      subtopic: subtopic.trim() || 'Umum',
      difficulty,
      question: questionText.trim(),
      options: [
        { key: 'A', text: optA.trim() },
        { key: 'B', text: optB.trim() },
        { key: 'C', text: optC.trim() },
        { key: 'D', text: optD.trim() },
        { key: 'E', text: optE.trim() },
      ],
      ...(category === 'TKP'
        ? {
            optionScores: (() => {
              const others = ['A', 'B', 'C', 'D', 'E'].filter((k) => k !== correctKey);
              const scores = { [correctKey]: 5 };
              [4, 3, 2, 1].forEach((val, i) => {
                scores[others[i]] = val;
              });
              return scores;
            })(),
          }
        : { correctKey }),
      explanation: explanation.trim() || 'Ditambahkan melalui Panel Admin.',
    };

    const nextCustom = [newQ, ...customQuestions];
    setCustomQuestions(nextCustom);
    try {
      localStorage.setItem('cpns_custom_questions', JSON.stringify(nextCustom));
    } catch {
      // Abaikan
    }

    setQuestionText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setOptE('');
    setExplanation('');
    setNotice(`Soal ${newQ.id} berhasil disimpan ke draf lokal admin!`);
  };

  const exportCustomJson = () => {
    const blob = new Blob([JSON.stringify(customQuestions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'soal-tambahan-admin.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span className="badge badge-TWK">
            <Shield size={12} /> PANEL ADMIN
          </span>
          <span className="badge badge-neutral">Login sebagai: {currentUser.email}</span>
        </div>
        <h2 className="section-title" style={{ marginBottom: 4 }}>
          Dashboard Pengelola SiapCPNS
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Kelola akun pengguna, pantau saran/reviu, dan susun soal tambahan untuk bank soal.
        </p>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid-3" style={{ marginBottom: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-light)', fontSize: '0.84rem', marginBottom: 4 }}>
            <Users size={16} color="var(--accent)" />
            Pengguna Terdaftar (Browser Ini)
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800 }}>
            {users.length}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-light)', fontSize: '0.84rem', marginBottom: 4 }}>
            <BookOpen size={16} color="var(--success)" />
            Total Bank Soal + Draf Admin
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800 }}>
            {(QUESTIONS.length + customQuestions.length).toLocaleString('id-ID')}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-light)', fontSize: '0.84rem', marginBottom: 4 }}>
            <MessageSquare size={16} color="#d97706" />
            Saran & Reviu Masuk
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800 }}>
            {feedbacks.length}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Manajemen Pengguna */}
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserCheck size={18} color="var(--accent)" />
            Daftar Akun Pengguna ({users.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {users.map((u) => {
              const isSelf = u.email === currentUser.email;
              return (
                <div
                  key={u.id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <strong style={{ fontSize: '0.92rem' }}>{u.name}</strong>
                      <span className={`badge ${u.role === 'admin' ? 'badge-TWK' : 'badge-neutral'}`}>
                        {u.role || 'user'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                      {u.email} {u.targetInstansi ? `• ${u.targetInstansi}` : ''} •{' '}
                      <strong>{catCountByUser[u.id]?.count || 0}x tes</strong>
                      {catCountByUser[u.id]?.best ? ` (Tertinggi: ${catCountByUser[u.id].best})` : ''}
                    </div>
                  </div>

                  {!isSelf && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleRole(u.id)}>
                        {u.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => deleteUser(u.id)}
                        title="Hapus akun"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Tambah Soal Admin */}
        <form className="card" onSubmit={handleAddQuestion}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <PlusCircle size={18} color="var(--success)" />
              Tambah Soal Baru (Draf Admin)
            </h3>
            {customQuestions.length > 0 && (
              <button type="button" className="btn btn-outline btn-sm" onClick={exportCustomJson}>
                <Download size={14} />
                Ekspor JSON ({customQuestions.length})
              </button>
            )}
          </div>

          <div className="grid-3" style={{ gap: 8, marginBottom: 10 }}>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="TWK">TWK</option>
              <option value="TIU">TIU</option>
              <option value="TKP">TKP</option>
            </select>
            <input
              type="text"
              className="input"
              placeholder="Subtopik"
              value={subtopic}
              onChange={(e) => setSubtopic(e.target.value)}
            />
            <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="Mudah">Mudah</option>
              <option value="Sedang">Sedang</option>
              <option value="Sulit">Sulit</option>
            </select>
          </div>

          <textarea
            rows={3}
            required
            className="input"
            placeholder="Tulis pertanyaan soal..."
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            style={{ marginBottom: 8 }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
            <input type="text" required className="input" placeholder="Opsi A" value={optA} onChange={(e) => setOptA(e.target.value)} />
            <input type="text" required className="input" placeholder="Opsi B" value={optB} onChange={(e) => setOptB(e.target.value)} />
            <input type="text" required className="input" placeholder="Opsi C" value={optC} onChange={(e) => setOptC(e.target.value)} />
            <input type="text" required className="input" placeholder="Opsi D" value={optD} onChange={(e) => setOptD(e.target.value)} />
            <input type="text" required className="input" placeholder="Opsi E" value={optE} onChange={(e) => setOptE(e.target.value)} />
          </div>

          <div className="grid-2" style={{ gap: 8, marginBottom: 10 }}>
            <select className="select" value={correctKey} onChange={(e) => setCorrectKey(e.target.value)}>
              {['A', 'B', 'C', 'D', 'E'].map((k) => (
                <option key={k} value={k}>
                  {category === 'TKP' ? `Opsi Poin 5: ${k}` : `Kunci Jawaban: ${k}`}
                </option>
              ))}
            </select>
            <input
              type="text"
              className="input"
              placeholder="Pembahasan singkat"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
            />
          </div>

          {notice && (
            <div style={{ fontSize: '0.84rem', color: 'var(--success)', fontWeight: 600, marginBottom: 10 }}>
              {notice}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <PlusCircle size={16} />
            Simpan Soal ke Draf Admin
          </button>
        </form>
      </div>

      {/* Moderasi Saran & Reviu */}
      {feedbacks.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 12 }}>
            Moderasi Kotak Saran & Reviu ({feedbacks.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {feedbacks.map((fb) => (
              <div
                key={fb.id}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <strong>{fb.name}</strong> ({fb.category} • ★ {fb.rating}/5): {fb.message}
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => onDeleteFeedback(fb.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
