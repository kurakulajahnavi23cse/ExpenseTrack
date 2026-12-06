import { useEffect, useState } from 'react';
import { CATEGORIES, todayISO } from '../constants.js';

const emptyForm = () => ({
  title: '',
  amount: '',
  category: 'Food',
  date: todayISO(),
  description: '',
});

// One form used for both adding and editing. "editing" is the expense being edited (or null).
export default function ExpenseForm({ editing, onSave, onCancel, saving }) {
  const [form, setForm] = useState(emptyForm());
  const [formError, setFormError] = useState('');

  // When the user clicks Edit on a row, fill the form with that expense.
  useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title,
        amount: String(editing.amount),
        category: editing.category,
        date: editing.date,
        description: editing.description || '',
      });
    } else {
      setForm(emptyForm());
    }
    setFormError('');
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setFormError('Enter a title.');
    if (!(Number(form.amount) > 0)) return setFormError('Enter an amount greater than 0.');
    if (!form.date) return setFormError('Pick a date.');
    setFormError('');

    const ok = await onSave({
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date,
      description: form.description.trim(),
    });
    if (ok && !editing) setForm(emptyForm());
  };

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>

      <label>
        Title
        <input name="title" value={form.title} onChange={change} maxLength={100} placeholder="e.g. Lunch at canteen" />
      </label>

      <div className="row">
        <label>
          Amount (₹)
          <input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={change} placeholder="0.00" />
        </label>
        <label>
          Date
          <input name="date" type="date" value={form.date} onChange={change} />
        </label>
      </div>

      <label>
        Category
        <select name="category" value={form.category} onChange={change}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Description (optional)
        <textarea name="description" value={form.description} onChange={change} maxLength={500} rows={3} />
      </label>

      {formError && <p className="form-error" role="alert">{formError}</p>}

      <div className="actions">
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel edit
          </button>
        )}
      </div>
    </form>
  );
}
