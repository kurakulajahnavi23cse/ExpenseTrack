export const CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Bills',
  'Entertainment',
  'Other',
];

export const CATEGORY_COLORS = {
  Food: '#D9731A',
  Travel: '#2B7BD6',
  Shopping: '#B0489A',
  Education: '#0E7C7B',
  Bills: '#C23B31',
  Entertainment: '#7556D0',
  Other: '#6B7A84',
};

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});
export const formatMoney = (n) => money.format(Number(n || 0));

// "2026-12" -> "December 2026"
export const monthLabel = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
};

// "2026-12" -> "Dec"
export const monthShort = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'short' });
};

// Today as yyyy-MM-dd in the user's local time zone
export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

// "2026-12-06" -> "06 Dec 2026"
export const formatDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};
