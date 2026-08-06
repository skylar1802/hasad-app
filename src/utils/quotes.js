import i18n from '../i18n';

export function getRandomQuote(category, lastQuote = '') {
  const quotes = i18n.t(`quotes.${category}`, { returnObjects: true });
  if (!Array.isArray(quotes) || quotes.length === 0) return '';
  const filtered = quotes.filter((q) => q !== lastQuote);
  const pool = filtered.length > 0 ? filtered : quotes;
  return pool[Math.floor(Math.random() * pool.length)];
}
