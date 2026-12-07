import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CATEGORIES, QUESTIONS } from '../data/questions';
import { shuffle } from '../utils/array';

export default function PracticeView() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [questionCount, setQuestionCount] = useState(20);
  const [practiceQuestions, setPracticeQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const startPractice = (cat, limit = questionCount) => {
    const pool = shuffle(cat === 'ALL' ? QUESTIONS : QUESTIONS.filter((q) => q.category === cat));
    setPracticeQuestions(pool.slice(0, Math.min(limit, pool.length)));
    setSelectedCategory(cat);
    setCurrentIndex(0);
    setAnswers({});
    setFinished(false);
  };

  if (!selectedCategory) {
    return (
      <div style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div>
            <h2 className="section-title" style={{ marginBottom: 4 }}>Mode Latihan Terarah</h2>
            <p style={{ color: 'var(--text-muted)' }}>
              Pilih kategori materi untuk berlatih soal acak satu per satu dengan pembahasan langsung.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Jumlah Soal/Sesi:</span>
            <select
              className="select"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
            >
              <option value={10}>10 Soal</option>
              <option value={20}>20 Soal</option>
              <option value={30}>30 Soal</option>
              <option value={50}>50 Soal</option>
            </select>
          </div>
        </div>

        <div className="grid-3">
          {Object.values(CATEGORIES).map((cat) => {
            const count = QUESTIONS.filter((q) => q.category === cat.id).length;
            return (
              <div key={cat.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span className={`badge badge-${cat.id}`} style={{ marginBottom: 10 }}>
                    {cat.shortName}
                  </span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>{cat.name}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                    {cat.description}
                  </p>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-light)', marginBottom: 12 }}>
                    Tersedia <strong>{count} soal</strong> latihan
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => startPractice(cat.id)}
                  >
                    <Play size={16} />
                    Mulai Latihan {cat.shortName}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Latihan Campuran (TWK + TIU + TKP)</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Kerjakan {questionCount} soal acak dari seluruh kategori (TWK, TIU, TKP) tanpa batas waktu.
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={() => startPractice('ALL')}>
            <Play size={16} />
            Mulai Semua Soal
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    let totalScore = 0;
    let maxPossible = practiceQuestions.length * 5;
    let correctCount = 0;

    practiceQuestions.forEach((q) => {
      const ans = answers[q.id];
      if (!ans) return;
      if (q.category === 'TKP') {
        const pts = q.optionScores[ans] || 0;
        totalScore += pts;
        if (pts === 5) correctCount += 1;
      } else if (ans === q.correctKey) {
        totalScore += 5;
        correctCount += 1;
      }
    });

    return (
      <div style={{ marginTop: 24 }}>
        <div className="card" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center', padding: 32 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Trophy size={32} />
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 6 }}>Latihan Selesai!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
            Kategori: <strong>{selectedCategory === 'ALL' ? 'Campuran (SKD)' : CATEGORIES[selectedCategory].name}</strong>
          </p>

          <div className="grid-3" style={{ marginBottom: 24 }}>
            <div style={{ background: 'var(--bg)', padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Skor Diperoleh</div>
              <div className="tabular-nums" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
                {totalScore} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-light)' }}>/ {maxPossible}</span>
              </div>
            </div>
            <div style={{ background: 'var(--bg)', padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Jawaban Optimal (Benar / Poin 5)</div>
              <div className="tabular-nums" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)' }}>
                {correctCount} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-light)' }}>/ {practiceQuestions.length}</span>
              </div>
            </div>
            <div style={{ background: 'var(--bg)', padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Persentase Skor</div>
              <div className="tabular-nums" style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                {Math.round((totalScore / maxPossible) * 100)}%
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline" onClick={() => setSelectedCategory(null)}>
              <ArrowLeft size={16} />
              Pilih Kategori Lain
            </button>
            <button type="button" className="btn btn-primary" onClick={() => startPractice(selectedCategory)}>
              <RotateCcw size={16} />
              Ulangi Latihan
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = practiceQuestions[currentIndex];
  if (!currentQ) {
    return (
      <div style={{ marginTop: 24 }}>
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p style={{ marginBottom: 12 }}>Tidak ada soal tersedia untuk kategori ini.</p>
          <button type="button" className="btn btn-outline" onClick={() => setSelectedCategory(null)}>
            Kembali
          </button>
        </div>
      </div>
    );
  }
  const chosen = answers[currentQ.id];
  const isTKP = currentQ.category === 'TKP';
  const progress = Math.round(((currentIndex + 1) / practiceQuestions.length) * 100);

  return (
    <div style={{ marginTop: 24, maxWidth: 820, marginLeft: 'auto', marginRight: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedCategory(null)}>
          <ArrowLeft size={15} />
          Keluar Latihan
        </button>
        <div className="tabular-nums" style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Soal {currentIndex + 1} dari {practiceQuestions.length}
        </div>
      </div>

      <div
        style={{
          height: 8,
          background: 'var(--border)',
          borderRadius: 999,
          overflow: 'hidden',
          marginBottom: 18,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: 'var(--accent)',
            transition: 'width 0.25s ease',
          }}
        />
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <span className={`badge badge-${currentQ.category}`}>{currentQ.category}</span>
          <span className="badge badge-neutral">{currentQ.subtopic}</span>
          <span className="badge badge-neutral">{currentQ.difficulty}</span>
        </div>

        <p style={{ fontSize: '1.05rem', fontWeight: 600 }}>{currentQ.question}</p>

        <div className="option-list">
          {currentQ.options.map((opt) => {
            const isSelected = chosen === opt.key;
            let statusClass = '';
            if (chosen) {
              if (isTKP) {
                if (currentQ.optionScores[opt.key] === 5) statusClass = 'correct';
                else if (isSelected) statusClass = 'selected';
              } else {
                if (opt.key === currentQ.correctKey) statusClass = 'correct';
                else if (isSelected) statusClass = 'wrong';
              }
            }

            return (
              <button
                key={opt.key}
                type="button"
                disabled={!!chosen}
                className={`option-item ${statusClass}`}
                onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.key }))}
              >
                <span className="option-key">{opt.key}</span>
                <span style={{ flex: 1, fontSize: '0.95rem' }}>{opt.text}</span>
                {chosen && isTKP && (
                  <span className="badge badge-neutral">Poin {currentQ.optionScores[opt.key]}</span>
                )}
                {chosen && !isTKP && opt.key === currentQ.correctKey && (
                  <CheckCircle2 size={18} color="#059669" />
                )}
                {chosen && !isTKP && isSelected && opt.key !== currentQ.correctKey && (
                  <XCircle size={18} color="#dc2626" />
                )}
              </button>
            );
          })}
        </div>

        {chosen && (
          <div className="explanation-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
              <Sparkles size={16} />
              {isTKP
                ? `Anda memilih ${chosen} (Poin ${currentQ.optionScores[chosen]}). Poin maksimal (5): ${Object.entries(currentQ.optionScores).find(([, v]) => v === 5)?.[0]}`
                : chosen === currentQ.correctKey
                ? 'Jawaban Anda Benar! (+5 Poin)'
                : `Kurang tepat. Kunci jawaban yang benar adalah ${currentQ.correctKey}.`}
            </div>
            <p>{currentQ.explanation}</p>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={16} />
            Sebelumnya
          </button>

          {currentIndex < practiceQuestions.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCurrentIndex((i) => i + 1)}
            >
              Selanjutnya
              <ArrowRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn btn-success" onClick={() => setFinished(true)}>
              Selesai & Lihat Skor
              <Trophy size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
