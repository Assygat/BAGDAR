// Подсчёты для страницы исследования (research.html).

// SUS: у нечётных вопросов балл минус 1, у чётных 5 минус балл, сумма умножается на 2,5.
export function sus(scores) {
  if (scores.length !== 10 || scores.some((x) => !(x >= 1 && x <= 5))) return null;
  return scores.reduce((sum, x, i) => sum + (i % 2 === 0 ? x - 1 : 5 - x), 0) * 2.5;
}

export function median(numbers) {
  if (!numbers.length) return null;
  const s = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
