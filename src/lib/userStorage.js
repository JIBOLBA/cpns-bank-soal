import { isSupabaseConfigured, supabase } from './supabase';

const getLocal = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
};

const setLocal = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika kuota penuh / mode privat
  }
};

export async function loadUserData(userId) {
  if (!userId) return { bookmarks: [], history: [], savedFormasi: [] };

  if (isSupabaseConfigured && supabase) {
    const [bmRes, catRes, frmRes] = await Promise.all([
      supabase.from('user_bookmarks').select('question_id').eq('user_id', userId),
      supabase
        .from('cat_results')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30),
      supabase.from('user_target_formasi').select('formasi_id').eq('user_id', userId),
    ]);

    return {
      bookmarks: (bmRes.data || []).map((r) => r.question_id),
      history: (catRes.data || []).map((r) => ({
        id: r.id,
        date: new Date(r.created_at).toLocaleString('id-ID'),
        total: r.total,
        maxTotal: r.max_total,
        scores: { TWK: r.twk, TIU: r.tiu, TKP: r.tkp },
        passedAll: r.passed_all,
        answeredCount: r.answered_count,
        totalQuestions: r.total_questions,
      })),
      savedFormasi: (frmRes.data || []).map((r) => r.formasi_id),
    };
  }

  return {
    bookmarks: getLocal(`cpns_bookmarks_${userId}`, []),
    history: getLocal(`cpns_cat_history_${userId}`, []),
    savedFormasi: getLocal(`cpns_saved_formasi_${userId}`, []),
  };
}

export async function toggleUserBookmark(userId, questionId, nextList) {
  if (!userId) return;
  if (isSupabaseConfigured && supabase) {
    if (nextList.includes(questionId)) {
      await supabase.from('user_bookmarks').upsert({ user_id: userId, question_id: questionId });
    } else {
      await supabase.from('user_bookmarks').delete().eq('user_id', userId).eq('question_id', questionId);
    }
    return;
  }
  setLocal(`cpns_bookmarks_${userId}`, nextList);
}

export async function toggleUserFormasi(userId, formasiId, nextList) {
  if (!userId) return;
  if (isSupabaseConfigured && supabase) {
    if (nextList.includes(formasiId)) {
      await supabase.from('user_target_formasi').upsert({ user_id: userId, formasi_id: formasiId });
    } else {
      await supabase.from('user_target_formasi').delete().eq('user_id', userId).eq('formasi_id', formasiId);
    }
    return;
  }
  setLocal(`cpns_saved_formasi_${userId}`, nextList);
}

export async function saveUserCatResult(userId, result, nextList) {
  if (!userId) return;
  if (isSupabaseConfigured && supabase) {
    await supabase.from('cat_results').insert({
      user_id: userId,
      total: result.total,
      max_total: result.maxTotal,
      twk: result.scores.TWK,
      tiu: result.scores.TIU,
      tkp: result.scores.TKP,
      passed_all: result.passedAll,
      answered_count: result.answeredCount,
      total_questions: result.totalQuestions,
    });
    return;
  }
  setLocal(`cpns_cat_history_${userId}`, nextList);
}

export async function clearUserCatResults(userId) {
  if (!userId) return;
  if (isSupabaseConfigured && supabase) {
    await supabase.from('cat_results').delete().eq('user_id', userId);
    return;
  }
  setLocal(`cpns_cat_history_${userId}`, []);
}

export async function loadFeedbacksList() {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from('feedbacks')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    return (data || []).map((f) => ({
      id: f.id,
      name: f.name,
      category: f.category,
      rating: f.rating,
      message: f.message,
      date: new Date(f.created_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    }));
  }
  return getLocal('cpns_feedbacks', []);
}

export async function addFeedbackEntry(userId, entry, nextList) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('feedbacks').insert({
      user_id: userId || null,
      name: entry.name,
      category: entry.category,
      rating: entry.rating,
      message: entry.message,
    });
    return;
  }
  setLocal('cpns_feedbacks', nextList);
}

export async function deleteFeedbackEntry(id, nextList) {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('feedbacks').delete().eq('id', id);
    return;
  }
  setLocal('cpns_feedbacks', nextList);
}
