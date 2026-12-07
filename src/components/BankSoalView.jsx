import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CATEGORIES, QUESTIONS } from '../data/questions';

export default function BankSoalView({ bookmarks, toggleBookmark }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [openExplanations, setOpenExplanations] = useState({});
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const filteredQuestions = useMemo(() => {
    return QUESTIONS.filter((q) => {
      if (categoryFilter !== 'ALL' && q.category !== categoryFilter) return false;
      if (difficultyFilter !== 'ALL' && q.difficulty !== difficultyFilter) return false;
      if (onlyBookmarked && !bookmarks.includes(q.id)) return false;
      if (search.trim()) {
        const keyword = search.toLowerCase();
        const inQuestion = q.question.toLowerCase().includes(keyword);
        const inSubtopic = q.subtopic.toLowerCase().includes(keyword);
        const inId = q.id.toLowerCase().includes(keyword);
        if (!inQuestion && !inSubtopic && !inId) return false;
      }
      return true;
    });
  }, [search, categoryFilter, difficultyFilter, onlyBookmarked, bookmarks]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedQuestions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  const handleSelectOption = (questionId, key) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: key }));
    setOpenExplanations((prev) => ({ ...prev, [questionId]: true }));
  };

  const toggleExplanation = (questionId) => {
    setOpenExplanations((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ marginBottom: 18 }}>
        <h2 className="section-title" style={{ marginBottom: 4 }}>
          Bank Soal SKD CPNS
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
          Telusuri seluruh koleksi soal TWK, TIU, dan TKP lengkap dengan kunci jawaban, bobot poin, serta pembahasan detail.
        </p>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            className="input"
            placeholder="Cari kata kunci soal, subtopik (mis. Pancasila, Deret)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="select"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter kategori"
        >
          <option value="ALL">Semua Kategori ({QUESTIONS.length})</option>
          {Object.values(CATEGORIES).map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.shortName} — {cat.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={difficultyFilter}
          onChange={(e) => {
            setDifficultyFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter tingkat kesulitan"
        >
          <option value="ALL">Semua Kesulitan</option>
          <option value="Mudah">Mudah</option>
          <option value="Sedang">Sedang</option>
          <option value="Sulit">Sulit</option>
        </select>

        <button
          type="button"
          className={`btn btn-sm ${onlyBookmarked ? 'btn-warning' : 'btn-outline'}`}
          onClick={() => {
            setOnlyBookmarked((v) => !v);
            setPage(1);
          }}
        >
          <Bookmark size={15} fill={onlyBookmarked ? 'currentColor' : 'none'} />
          Tersimpan ({bookmarks.length})
        </button>
      </div>

      <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, fontSize: '0.88rem', color: 'var(--text-light)' }}>
        <span>
          Menampilkan <strong>{paginatedQuestions.length}</strong> (Halaman {safePage} dari {totalPages}) • Total cocok:{' '}
          <strong>{filteredQuestions.length}</strong> dari {QUESTIONS.length} soal
        </span>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <p style={{ fontWeight: 600, marginBottom: 6 }}>Tidak ada soal yang cocok dengan filter</p>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: 16 }}>
            Coba ubah kata kunci pencarian atau reset filter kategori.
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSearch('');
              setCategoryFilter('ALL');
              setDifficultyFilter('ALL');
              setOnlyBookmarked(false);
            }}
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {paginatedQuestions.map((q) => {
            const chosen = selectedAnswers[q.id];
            const isOpen = !!openExplanations[q.id];
            const isBookmarked = bookmarks.includes(q.id);
            const isTKP = q.category === 'TKP';

            return (
              <div key={q.id} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`badge badge-${q.category}`}>{q.category}</span>
                    <span className="badge badge-neutral">{q.subtopic}</span>
                    <span className="badge badge-neutral">{q.difficulty}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-light)', fontWeight: 600 }}>
                      #{q.id}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => toggleBookmark(q.id)}
                    title="Simpan soal ini"
                  >
                    <Bookmark
                      size={15}
                      color={isBookmarked ? '#d97706' : 'currentColor'}
                      fill={isBookmarked ? '#d97706' : 'none'}
                    />
                    {isBookmarked ? 'Tersimpan' : 'Simpan'}
                  </button>
                </div>

                <p style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text)' }}>
                  {q.question}
                </p>

                <div className="option-list">
                  {q.options.map((opt) => {
                    const isSelected = chosen === opt.key;
                    let statusClass = '';
                    if (chosen) {
                      if (isTKP) {
                        const score = q.optionScores[opt.key];
                        if (score === 5) statusClass = 'correct';
                        else if (isSelected) statusClass = 'selected';
                      } else {
                        if (opt.key === q.correctKey) statusClass = 'correct';
                        else if (isSelected) statusClass = 'wrong';
                      }
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        className={`option-item ${statusClass}`}
                        onClick={() => handleSelectOption(q.id, opt.key)}
                      >
                        <span className="option-key">{opt.key}</span>
                        <span style={{ flex: 1, fontSize: '0.94rem' }}>{opt.text}</span>
                        {chosen && isTKP && (
                          <span className="badge badge-neutral">
                            Poin {q.optionScores[opt.key]}
                          </span>
                        )}
                        {chosen && !isTKP && opt.key === q.correctKey && (
                          <CheckCircle2 size={18} color="#059669" />
                        )}
                        {chosen && !isTKP && isSelected && opt.key !== q.correctKey && (
                          <XCircle size={18} color="#dc2626" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => toggleExplanation(q.id)}
                  >
                    <Sparkles size={15} />
                    {isOpen ? 'Tutup Pembahasan' : 'Lihat Kunci & Pembahasan'}
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {chosen && (
                    <button
                      type="button"
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '0.84rem',
                        color: 'var(--text-light)',
                        textDecoration: 'underline',
                      }}
                      onClick={() => {
                        setSelectedAnswers((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        });
                        setOpenExplanations((prev) => ({ ...prev, [q.id]: false }));
                      }}
                    >
                      Ulangi soal ini
                    </button>
                  )}
                </div>

                {isOpen && (
                  <div className="explanation-box">
                    <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--primary)' }}>
                      {isTKP
                        ? `Jawaban Poin Tertinggi (5): ${Object.entries(q.optionScores).find(([, v]) => v === 5)?.[0]}`
                        : `Kunci Jawaban: ${q.correctKey}`}
                    </div>
                    <p>{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}

          {totalPages > 1 && (
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Halaman Sebelumnya
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                <span>Halaman</span>
                <select
                  className="select"
                  value={safePage}
                  onChange={(e) => {
                    setPage(Number(e.target.value));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      {p} / {totalPages}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Halaman Berikutnya
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
