const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Transactions
export const api = {
  getTransactions: () => request<import('../types').Transaction[]>('/transactions'),

  addTransaction: (tx: import('../types').Transaction) =>
    request<{ id: string }>('/transactions', { method: 'POST', body: JSON.stringify(tx) }),

  updateTransaction: (id: string, data: Omit<import('../types').Transaction, 'id' | 'createdAt'>) =>
    request<{ ok: boolean }>(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteTransaction: (id: string) =>
    request<{ ok: boolean }>(`/transactions/${id}`, { method: 'DELETE' }),

  bulkAddTransactions: (txs: import('../types').Transaction[]) =>
    request<{ count: number }>('/transactions/bulk', { method: 'POST', body: JSON.stringify(txs) }),

  // Categories
  getCategories: () => request<{ expense: string[]; income: string[] }>('/categories'),

  addCategory: (type: string, name: string) =>
    request<{ ok: boolean }>('/categories', { method: 'POST', body: JSON.stringify({ type, name }) }),

  // Subscriptions
  getSubscriptions: () => request<import('../types').Subscription[]>('/subscriptions'),

  addSubscription: (sub: import('../types').Subscription) =>
    request<{ id: string }>('/subscriptions', { method: 'POST', body: JSON.stringify(sub) }),

  deleteSubscription: (id: string) =>
    request<{ ok: boolean }>(`/subscriptions/${id}`, { method: 'DELETE' }),

  // Budgets
  getBudgets: () => request<import('../types').Budget[]>('/budgets'),

  setBudget: (category: string, amount: number) =>
    request<{ ok: boolean }>(`/budgets/${encodeURIComponent(category)}`, { method: 'PUT', body: JSON.stringify({ amount }) }),

  deleteBudget: (category: string) =>
    request<{ ok: boolean }>(`/budgets/${encodeURIComponent(category)}`, { method: 'DELETE' }),
};
