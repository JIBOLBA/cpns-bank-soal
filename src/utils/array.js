export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function sampleByCategory(questions, category, count) {
  const pool = shuffle(questions.filter((q) => q.category === category));
  return pool.slice(0, Math.min(count, pool.length));
}
