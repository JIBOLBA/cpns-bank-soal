import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { CATEGORIES, QUESTIONS } from '../data/questions';
import { sampleByCategory } from '../utils/array';

const SESSION_KEY = 'cpns_cat_active_session';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const EXAM_PACKAGES = {
  bkn: {
    id: 'bkn',
    label: 'Standar BKN (110 Soal • 100 Menit)',
    counts: { TWK: 30, TIU: 35, TKP: 45 },
    defaultMinutes: 100,
  },
  medium: {
    id: 'medium',
    label: 'Tryout Menengah (60 Soal • 60 Menit)',
    counts: { TWK: 20, TIU: 20, TKP: 20 },
    defaultMinutes: 60,
  },
  quick: {
    id: 'quick',
    label: 'Tryout Cepat (30 Soal • 30 Menit)',
    counts: { TWK: 10, TIU: 10, TKP: 10 },
    defaultMinutes: 30,
  },
};

function restoreSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.questionIds) || !parsed.endTime) return null;
    const qMap = new Map(QUESTIONS.map((q) => [q.id, q]));
    const restoredQuestions = parsed.questionIds.map((id) => qMap.get(id)).filter(Boolean);
    if (restoredQuestions.length === 0) return null;
    return {
      ...parsed,
      questions: restoredQuestions,
    };
  } catch {
    return null;
  }
}

export default function CatSimulationView({ onSaveResult }) {
  const saved = useRef(restoreSession()).current;

  const [stage, setStage] = useState(() => (saved ? 'running' : 'setup'));
  const [packageId, setPackageId] = useState(() => saved?.packageId || 'bkn');
  const [durationMinutes, setDurationMinutes] = useState(() => saved?.durationMinutes || 100);
  const [timeLeft, setTimeLeft] = useState(() =>
    saved ? Math.max(0, Math.ceil((saved.endTime - Date.now()) / 1000)) : 100 * 60
  );
  const [examQuestions, setExamQuestions] = useState(() => saved?.questions || []);
  const [currentIndex, setCurrentIndex] = useState(() => saved?.currentIndex || 0);
  const [answers, setAnswers] = useState(() => saved?.answers || {});
  const [flagged, setFlagged] = useState(() => saved?.flagged || {});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const endTimeRef = useRef(saved?.endTime || null);
  const finishedRef = useRef(false);

  // Simpan sesi ujian berjalan ke sessionStorage agar aman saat pindah tab atau refresh
  useEffect(() => {
    if (stage !== 'running' || examQuestions.length === 0 || !endTimeRef.current) return;
    try {
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          packageId,
          durationMinutes,
          endTime: endTimeRef.current,
          questionIds: examQuestions.map((q) => q.id),
          currentIndex,
          answers,
          flagged,
        })
      );
    } catch {
      // Abaikan
    }
  }, [stage, packageId, durationMinutes, examQuestions, currentIndex, answers, flagged]);

  // Peringatan browser jika menutup tab saat ujian berlangsung
  useEffect(() => {
    if (stage !== 'running') return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'running') return;
    const timer = setInterval(() => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 600) setLiveAnnouncement('Sisa waktu ujian 10 menit lagi.');
      else if (remaining === 300) setLiveAnnouncement('Sisa waktu ujian 5 menit lagi.');
      else if (remaining === 60) setLiveAnnouncement('Sisa waktu ujian 1 menit lagi.');
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage === 'running' && timeLeft === 0) {
      finishExam();
    }
  }, [stage, timeLeft]);

  useEffect(() => {
    if (!showConfirmModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowConfirmModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirmModal]);

  const startExam = (mins) => {
    const pkg = EXAM_PACKAGES[packageId];
    const sampled = [
      ...sampleByCategory(QUESTIONS, 'TWK', pkg.counts.TWK),
      ...sampleByCategory(QUESTIONS, 'TIU', pkg.counts.TIU),
      ...sampleByCategory(QUESTIONS, 'TKP', pkg.counts.TKP),
    ];
    finishedRef.current = false;
    setExamQuestions(sampled);
    setDurationMinutes(mins);
    endTimeRef.current = Date.now() + mins * 60 * 1000;
    setTimeLeft(mins * 60);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setLiveAnnouncement('');
    setShowConfirmModal(false);
    setStage('running');
  };

  const evaluateResults = () => {
    const scores = { TWK: 0, TIU: 0, TKP: 0 };
    const maxScores = { TWK: 0, TIU: 0, TKP: 0 };

    examQuestions.forEach((q) => {
      maxScores[q.category] += 5;
      const ans = answers[q.id];
      if (!ans) return;
      if (q.category === 'TKP') {
        scores.TKP += q.optionScores[ans] || 0;
      } else if (ans === q.correctKey) {
        scores[q.category] += 5;
      }
    });

    const passingTarget = {
      TWK: Math.ceil((CATEGORIES.TWK.passingGradeFull / 150) * maxScores.TWK),
      TIU: Math.ceil((CATEGORIES.TIU.passingGradeFull / 175) * maxScores.TIU),
      TKP: Math.ceil((CATEGORIES.TKP.passingGradeFull / 225) * maxScores.TKP),
    };

    const passedAll =
      scores.TWK >= passingTarget.TWK &&
      scores.TIU >= passingTarget.TIU &&
      scores.TKP >= passingTarget.TKP;

    const total = scores.TWK + scores.TIU + scores.TKP;
    const maxTotal = maxScores.TWK + maxScores.TIU + maxScores.TKP;

    return { scores, maxScores, passingTarget, passedAll, total, maxTotal };
  };

  const finishExam = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Abaikan
    }
    setShowConfirmModal(false);
    setStage('result');
    if (onSaveResult) {
      const res = evaluateResults();
      onSaveResult({
        id: Date.now(),
        date: new Date().toLocaleString('id-ID'),
        packageId,
        durationMinutes,
        total: res.total,
        maxTotal: res.maxTotal,
        scores: res.scores,
        passedAll: res.passedAll,
        answeredCount: Object.keys(answers).length,
        totalQuestions: examQuestions.length,
      });
    }
  };

  if (stage === 'setup') {
    const pkg = EXAM_PACKAGES[packageId];
    const countByCat = pkg.counts;
    const totalPkgQuestions = countByCat.TWK + countByCat.TIU + countByCat.TKP;
    const pgByCat = {
      TWK: Math.ceil((CATEGORIES.TWK.passingGradeFull / 150) * (countByCat.TWK * 5)),
      TIU: Math.ceil((CATEGORIES.TIU.passingGradeFull / 175) * (countByCat.TIU * 5)),
      TKP: Math.ceil((CATEGORIES.TKP.passingGradeFull / 225) * (countByCat.TKP * 5)),
    };

    return (
      <div style={{ marginTop: 24, maxWidth: 820, marginLeft: 'auto', marginRight: 'auto' }}>
        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <span className="badge badge-TWK">SIMULASI CAT BKN</span>
            <span className="badge badge-neutral">Bank {QUESTIONS.length} Soal</span>
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 8 }}>
            Simulasi Ujian CAT SKD CPNS
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Uji kesiapan Anda menghadapi ujian Computer Assisted Test (CAT) sesungguhnya. Soal diambil secara acak dari{' '}
            <strong>{QUESTIONS.length} koleksi soal</strong>. Paket terpilih berisi{' '}
            <strong>{totalPkgQuestions} soal</strong> ({countByCat.TWK} TWK, {countByCat.TIU} TIU, {countByCat.TKP} TKP)
            lengkap dengan penghitung waktu mundur dan estimasi Nilai Ambang Batas.
          </p>

          <div className="grid-3" style={{ marginBottom: 22 }}>
            <div style={{ background: 'var(--bg)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 2 }}>TWK ({countByCat.TWK} Soal)</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Benar +5, Salah 0. Estimasi PG: {pgByCat.TWK} / {countByCat.TWK * 5} (resmi 65/150).
              </div>
            </div>
            <div style={{ background: 'var(--bg)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, color: '#a78bfa', marginBottom: 2 }}>TIU ({countByCat.TIU} Soal)</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Benar +5, Salah 0. Estimasi PG: {pgByCat.TIU} / {countByCat.TIU * 5} (resmi 80/175).
              </div>
            </div>
            <div style={{ background: 'var(--bg)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, color: 'var(--success)', marginBottom: 2 }}>TKP ({countByCat.TKP} Soal)</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Skala 1–5 tiap opsi. Estimasi PG: {pgByCat.TKP} / {countByCat.TKP * 5} (resmi 166/225).
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <select
                className="select"
                aria-label="Pilih paket simulasi"
                value={packageId}
                onChange={(e) => {
                  const id = e.target.value;
                  setPackageId(id);
                  setDurationMinutes(EXAM_PACKAGES[id].defaultMinutes);
                }}
              >
                {Object.values(EXAM_PACKAGES).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>

              <select
                className="select"
                aria-label="Pilih durasi ujian"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
              >
                <option value={30}>30 Menit</option>
                <option value={60}>60 Menit</option>
                <option value={100}>100 Menit (Standar BKN)</option>
              </select>
            </div>

            <button type="button" className="btn btn-primary" onClick={() => startExam(durationMinutes)}>
              <Play size={16} />
              Mulai Simulasi CAT
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'result') {
    const res = evaluateResults();

    return (
      <div style={{ marginTop: 24 }}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span className={`badge ${res.passedAll ? 'badge-success' : 'badge-danger'}`}>
                  {res.passedAll ? 'LULUS AMBANG BATAS (PG)' : 'BELUM MEMENUHI AMBANG BATAS'}
                </span>
              </div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Hasil Simulasi CAT SKD CPNS</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Total Skor Anda: <strong className="tabular-nums">{res.total}</strong> dari maksimal {res.maxTotal} poin.
              </p>
            </div>

            <button type="button" className="btn btn-primary" onClick={() => setStage('setup')}>
              <RotateCcw size={16} />
              Simulasi Ulang
            </button>
          </div>

          <div className="grid-3" style={{ marginTop: 20 }}>
            {['TWK', 'TIU', 'TKP'].map((cat) => {
              const score = res.scores[cat];
              const target = res.passingTarget[cat];
              const max = res.maxScores[cat];
              const passed = score >= target;
              return (
                <div
                  key={cat}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    border: `1.5px solid ${passed ? 'var(--success)' : 'var(--danger)'}`,
                    background: passed ? 'var(--success-soft)' : 'var(--danger-soft)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span className={`badge badge-${cat}`}>{cat}</span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: passed ? 'var(--success)' : 'var(--danger)' }}>
                      {passed ? 'MEMENUHI PG' : 'DI BAWAH PG'}
                    </span>
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '1.65rem', fontWeight: 800 }}>
                    {score} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-light)' }}>/ {max}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Estimasi ambang batas: <strong>{target}</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <h3 className="section-title">Pembahasan Jawaban Simulasi</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {examQuestions.map((q, idx) => {
            const userAns = answers[q.id];
            const isTKP = q.category === 'TKP';
            const userTkpPoints = isTKP && userAns ? q.optionScores[userAns] : 0;
            const isCorrect = isTKP ? userTkpPoints === 5 : userAns === q.correctKey;

            return (
              <div key={q.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 800 }}>No. {idx + 1}</span>
                    <span className={`badge badge-${q.category}`}>{q.category}</span>
                    <span className="badge badge-neutral">{q.subtopic}</span>
                  </div>
                  {isTKP ? (
                    <span className="badge badge-neutral">
                      Jawaban Anda: {userAns || 'Kosong'} ({userTkpPoints} poin)
                    </span>
                  ) : isCorrect ? (
                    <span className="badge badge-success">
                      <CheckCircle2 size={14} /> Benar (+5)
                    </span>
                  ) : (
                    <span className="badge badge-danger">
                      <XCircle size={14} /> {userAns ? `Salah (${userAns})` : 'Tidak Dijawab'} • Kunci: {q.correctKey}
                    </span>
                  )}
                </div>

                <p style={{ fontWeight: 600, marginBottom: 10 }}>{q.question}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                  {q.options.map((opt) => {
                    const picked = userAns === opt.key;
                    const best = isTKP ? q.optionScores[opt.key] === 5 : opt.key === q.correctKey;
                    return (
                      <div
                        key={opt.key}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 8,
                          fontSize: '0.88rem',
                          border: '1px solid var(--border)',
                          background: best ? 'var(--success-soft)' : picked ? 'var(--danger-soft)' : 'var(--bg)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <span>
                          <strong>{opt.key}.</strong> {opt.text}
                        </span>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, flexShrink: 0 }}>
                          {isTKP ? `Poin ${q.optionScores[opt.key]}` : best ? 'Kunci' : picked ? 'Pilihan Anda' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="explanation-box" style={{ marginTop: 8 }}>
                  <p>{q.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Stage === 'running'
  const currentQ = examQuestions[currentIndex];
  if (!currentQ) {
    return (
      <div style={{ marginTop: 24 }}>
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p style={{ marginBottom: 12 }}>Sesi simulasi tidak memiliki soal yang tersedia.</p>
          <button type="button" className="btn btn-outline" onClick={() => setStage('setup')}>
            Kembali ke Pengaturan
          </button>
        </div>
      </div>
    );
  }

  const chosen = answers[currentQ.id];
  const isFlagged = !!flagged[currentQ.id];
  const answeredCount = Object.keys(answers).length;

  return (
    <div style={{ marginTop: 20 }}>
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Top Bar */}
      <div
        className="card cat-topbar"
        style={{
          marginBottom: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          padding: '14px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={20} color="var(--primary)" />
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.98rem' }}>Simulasi CAT SKD CPNS</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
              Terjawab {answeredCount} dari {examQuestions.length} soal
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className="tabular-nums"
            aria-label={`Sisa waktu ${formatTime(timeLeft)}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 10,
              fontWeight: 800,
              background: timeLeft < 120 ? 'var(--danger-soft)' : 'var(--primary-soft)',
              color: timeLeft < 120 ? 'var(--danger)' : 'var(--primary)',
            }}
          >
            <Clock size={16} />
            {formatTime(timeLeft)}
          </div>

          <button type="button" className="btn btn-success btn-sm" onClick={() => setShowConfirmModal(true)}>
            Selesai Ujian
          </button>
        </div>
      </div>

      <div className="cat-layout">
        {/* Main Question Area */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 800, fontSize: '1.05rem' }}>Soal No. {currentIndex + 1}</span>
              <span className={`badge badge-${currentQ.category}`}>{currentQ.category}</span>
              <span className="badge badge-neutral">{currentQ.subtopic}</span>
            </div>

            <button
              type="button"
              className={`btn btn-sm ${isFlagged ? 'btn-warning' : 'btn-outline'}`}
              aria-pressed={isFlagged}
              onClick={() => setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
            >
              <Flag size={14} />
              {isFlagged ? 'Ditandai Ragu' : 'Ragu-ragu'}
            </button>
          </div>

          <p style={{ fontSize: '1.03rem', fontWeight: 600 }}>{currentQ.question}</p>

          <div className="option-list" role="radiogroup" aria-label="Pilihan jawaban">
            {currentQ.options.map((opt) => {
              const isSelected = chosen === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`option-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.key }))}
                >
                  <span className="option-key">{opt.key}</span>
                  <span style={{ flex: 1, fontSize: '0.95rem' }}>{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <button
              type="button"
              className="btn btn-outline"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft size={16} />
              Sebelumnya
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (currentIndex < examQuestions.length - 1) {
                  setCurrentIndex((i) => i + 1);
                } else {
                  setShowConfirmModal(true);
                }
              }}
            >
              {currentIndex < examQuestions.length - 1 ? (
                <>
                  Simpan & Lanjutkan
                  <ArrowRight size={16} />
                </>
              ) : (
                'Kumpulkan Jawaban'
              )}
            </button>
          </div>
        </div>

        {/* Navigation Grid Sidebar */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 12 }}>Navigasi Nomor Soal</div>
          <div className="num-grid">
            {examQuestions.map((q, idx) => {
              const isAns = !!answers[q.id];
              const isFlg = !!flagged[q.id];
              const isCurr = idx === currentIndex;
              const cls = isFlg ? 'flagged' : isAns ? 'answered' : '';
              const statusText = isFlg ? 'ragu-ragu' : isAns ? 'sudah dijawab' : 'belum dijawab';
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-label={`Soal ${idx + 1}, ${statusText}`}
                  aria-current={isCurr ? 'true' : undefined}
                  className={`num-btn ${cls} ${isCurr ? 'current' : ''}`}
                  onClick={() => setCurrentIndex(idx)}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--success-solid)', display: 'inline-block' }} />
              Sudah dijawab ({answeredCount})
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: '#d97706', display: 'inline-block' }} />
              Ragu-ragu ({Object.values(flagged).filter(Boolean).length})
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, border: '1px solid var(--border)', background: 'var(--surface)', display: 'inline-block' }} />
              Belum dijawab ({examQuestions.length - answeredCount})
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 100,
          }}
        >
          <div className="card" role="dialog" aria-modal="true" aria-labelledby="cat-confirm-title" style={{ maxWidth: 440, width: '100%', padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <AlertCircle size={22} color="var(--warning)" />
              <h3 id="cat-confirm-title" style={{ fontSize: '1.15rem', fontWeight: 800 }}>Selesaikan Simulasi CAT?</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: 18 }}>
              Anda telah menjawab <strong>{answeredCount} dari {examQuestions.length} soal</strong>. Setelah dikumpulkan,
              nilai dan status ambang batas akan langsung dihitung.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowConfirmModal(false)}>
                Kembali Kerjakan
              </button>
              <button type="button" className="btn btn-success" onClick={finishExam}>
                Ya, Kumpulkan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
