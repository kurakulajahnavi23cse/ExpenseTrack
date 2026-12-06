// All calls to the Spring Boot backend live here.
const BASE = '/api/expenses';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (status ${res.status})`;
    try {
      const body = await res.json();
      if (body.message) message = body.message;
    } catch {
      // response had no JSON body; keep the default message
    }
    throw new Error(message);
  }
  return res.status === 204 ? null : res.json();
}

export const getExpenses = () => request(BASE);
export const getSummary = () => request(`${BASE}/summary`);
export const createExpense = (data) =>
  request(BASE, { method: 'POST', body: JSON.stringify(data) });
export const updateExpense = (id, data) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteExpense = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
