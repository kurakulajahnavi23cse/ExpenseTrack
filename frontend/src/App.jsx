import { useCallback, useEffect, useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseTable from './components/ExpenseTable.jsx';
import {
  createExpense,
  deleteExpense,
  getExpenses,
  getSummary,
  updateExpense,
} from './api.js';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  // Reload the list and the dashboard numbers from the backend.
  const load = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([getExpenses(), getSummary()]);
      setExpenses(list);
      setSummary(sum);
      setError('');
    } catch (err) {
      setError(`Could not load data from the server. ${err.message}`);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Returns true when saved, so the form knows whether to clear itself.
  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing) {
        await updateExpense(editing.id, data);
        setEditing(null);
      } else {
        await createExpense(data);
      }
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"? This cannot be undone.`)) return;
    try {
      await deleteExpense(expense.id);
      if (editing && editing.id === expense.id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <h1>ExpenseTrack</h1>
        <p>Know where your money goes.</p>
      </header>

      {error && (
        <div className="banner" role="alert">
          <span>{error}</span>
          <button className="btn small" onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      <main>
        <Dashboard summary={summary} />

        <div className="workspace">
          <ExpenseForm
            editing={editing}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
            saving={saving}
          />
          {loaded ? (
            <ExpenseTable
              expenses={expenses}
              onEdit={(e) => {
                setEditing(e);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDelete={handleDelete}
            />
          ) : (
            <section className="panel">Loading expenses…</section>
          )}
        </div>
      </main>
    </div>
  );
}
