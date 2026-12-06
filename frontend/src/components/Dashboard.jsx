import { CATEGORIES, CATEGORY_COLORS, formatMoney, monthLabel, monthShort } from '../constants.js';

// Top of the page: this month's spend with a 6-month trend, headline stats and category summary.
export default function Dashboard({ summary }) {
  if (!summary) return <section className="panel">Loading dashboard…</section>;

  const maxMonth = Math.max(...summary.monthly.map((m) => Number(m.total)), 1);
  const totalForShare = Number(summary.totalExpense);

  return (
    <div className="dashboard">
      <section className="hero panel" aria-label="This month">
        <div>
          <p className="hero-label">Spent in {monthLabel(summary.month)}</p>
          <p className="hero-amount">{formatMoney(summary.monthlyExpense)}</p>
        </div>
        <div className="trend" role="img" aria-label="Spending over the last 6 months">
          {summary.monthly.map((m) => (
            <div className="trend-col" key={m.month}>
              <div className="trend-bar-wrap">
                <div
                  className={'trend-bar' + (m.month === summary.month ? ' current' : '')}
                  style={{ height: `${Math.max((Number(m.total) / maxMonth) * 100, 3)}%` }}
                  title={`${monthLabel(m.month)}: ${formatMoney(m.total)}`}
                />
              </div>
              <span className="trend-label">{monthShort(m.month)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="stats" aria-label="Statistics">
        <div className="stat panel">
          <span className="stat-label">Total spent</span>
          <span className="stat-value">{formatMoney(summary.totalExpense)}</span>
        </div>
        <div className="stat panel">
          <span className="stat-label">Expenses recorded</span>
          <span className="stat-value">{summary.expenseCount}</span>
        </div>
        <div className="stat panel">
          <span className="stat-label">Average expense</span>
          <span className="stat-value">{formatMoney(summary.averageExpense)}</span>
        </div>
      </section>

      <section className="panel" aria-label="Spending by category">
        <h2>Spending by category</h2>
        <div className="share-bar" aria-hidden="true">
          {CATEGORIES.map((c) => {
            const v = Number(summary.byCategory[c] || 0);
            if (v <= 0 || totalForShare <= 0) return null;
            return (
              <span
                key={c}
                style={{ width: `${(v / totalForShare) * 100}%`, background: CATEGORY_COLORS[c] }}
              />
            );
          })}
        </div>
        <ul className="category-list">
          {CATEGORIES.map((c) => {
            const v = Number(summary.byCategory[c] || 0);
            const pct = totalForShare > 0 ? Math.round((v / totalForShare) * 100) : 0;
            return (
              <li key={c}>
                <span className="dot" style={{ background: CATEGORY_COLORS[c] }} />
                <span className="cat-name">{c}</span>
                <span className="cat-pct">{pct}%</span>
                <span className="cat-amount">{formatMoney(v)}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
