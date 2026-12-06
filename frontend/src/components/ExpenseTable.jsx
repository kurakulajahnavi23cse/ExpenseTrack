import { useState } from 'react';
import { CATEGORIES, CATEGORY_COLORS, formatDate, formatMoney } from '../constants.js';

// Expense history with a category filter and Edit / Delete buttons.
export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  const [filter, setFilter] = useState('All');
  const visible = filter === 'All' ? expenses : expenses.filter((e) => e.category === filter);
  const visibleTotal = visible.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <section className="panel" aria-label="Expense history">
      <div className="table-head">
        <h2>Expense history</h2>
        <label className="filter">
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="empty">
          {expenses.length === 0
            ? 'No expenses yet. Add your first one using the form.'
            : `No ${filter} expenses recorded.`}
        </p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th>Description</th>
                <th className="num">Amount</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((e) => (
                <tr key={e.id}>
                  <td className="nowrap">{formatDate(e.date)}</td>
                  <td className="title-cell">{e.title}</td>
                  <td>
                    <span className="pill">
                      <span className="dot" style={{ background: CATEGORY_COLORS[e.category] }} />
                      {e.category}
                    </span>
                  </td>
                  <td className="desc">{e.description}</td>
                  <td className="num nowrap">{formatMoney(e.amount)}</td>
                  <td className="nowrap row-actions">
                    <button className="btn small" onClick={() => onEdit(e)}>Edit</button>
                    <button className="btn small danger" onClick={() => onDelete(e)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4}>{visible.length} {visible.length === 1 ? 'expense' : 'expenses'} shown</td>
                <td className="num nowrap">{formatMoney(visibleTotal)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
