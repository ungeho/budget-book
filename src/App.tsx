import { useMemo, useState, useCallback } from 'react';
import type { Transaction, TransactionType, MobileTab } from './types';
import { useTransactions } from './hooks/useTransactions';
import { useCategories } from './hooks/useCategories';
import { useSubscriptions } from './hooks/useSubscriptions';
import { useBudgets, calcBudgetStatuses } from './hooks/useBudgets';
import { useTheme } from './hooks/useTheme';
import {
  filterByMonth,
  calcSummary,
  calcCategoryTotals,
  calcMonthlyBars,
  getAvailableMonths,
  detectSpendingAlerts,
} from './utils/aggregation';
import TransactionForm from './components/TransactionForm';
import Summary from './components/Summary';
import CategoryBreakdown from './components/CategoryBreakdown';
import DonutChart from './components/DonutChart';
import MonthlyChart from './components/MonthlyChart';
import MonthFilter from './components/MonthFilter';
import TransactionList from './components/TransactionList';
import SpendingAlerts from './components/SpendingAlerts';
import SubscriptionManager from './components/SubscriptionManager';
import BudgetManager from './components/BudgetManager';
import DataIO from './components/DataIO';
import ThemeToggle from './components/ThemeToggle';
import './App.css';

export default function App() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction, importTransactions } = useTransactions();
  const { addCategory, getCategories, expenseCategories } = useCategories();
  const { subscriptions, addSubscription, deleteSubscription, monthlyCost } = useSubscriptions();
  const { budgets, setBudget, deleteBudget } = useBudgets();
  const { theme, toggleTheme } = useTheme();
  const [selectedMonth, setSelectedMonth] = useState('');
  const [editTarget, setEditTarget] = useState<Transaction | null>(null);
  const [formType, setFormType] = useState<TransactionType>('支出');
  const [mobileTab, setMobileTab] = useState<MobileTab>('input');

  const months = useMemo(() => getAvailableMonths(transactions), [transactions]);
  const filtered = useMemo(() => filterByMonth(transactions, selectedMonth), [transactions, selectedMonth]);
  const summary = useMemo(() => calcSummary(filtered), [filtered]);
  const categoryTotals = useMemo(() => calcCategoryTotals(filtered), [filtered]);
  const monthlyBars = useMemo(() => calcMonthlyBars(transactions), [transactions]);
  const budgetStatuses = useMemo(() => calcBudgetStatuses(budgets, categoryTotals), [budgets, categoryTotals]);

  const currentMonth = useMemo(() => {
    if (selectedMonth) return selectedMonth;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, [selectedMonth]);
  const spendingAlerts = useMemo(() => detectSpendingAlerts(transactions, currentMonth), [transactions, currentMonth]);

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [filtered],
  );

  const categories = useMemo(() => getCategories(formType), [getCategories, formType]);

  const handleSubmit = useCallback(
    (input: Parameters<typeof addTransaction>[0]) => {
      if (editTarget) {
        updateTransaction(editTarget.id, input);
        setEditTarget(null);
      } else {
        addTransaction(input);
      }
    },
    [editTarget, addTransaction, updateTransaction],
  );

  const handleEdit = useCallback((tx: Transaction) => {
    setEditTarget(tx);
    setMobileTab('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditTarget(null);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <h1>Budget Book</h1>
          <span className="header-sub">家計簿</span>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main className="app-main">
        {/* Left column / Input tab */}
        <div className={`col-left ${mobileTab === 'input' ? 'tab-active' : 'tab-hidden'}`}>
          <section className="card card-form">
            <h2>{editTarget ? 'データ編集' : '新規登録'}</h2>
            <TransactionForm
              categories={categories}
              onSubmit={handleSubmit}
              onTypeChange={setFormType}
              onAddCategory={addCategory}
              editTarget={editTarget}
              onCancelEdit={handleCancelEdit}
            />
          </section>

          <section className="card card-sub">
            <SubscriptionManager
              subscriptions={subscriptions}
              monthlyCost={monthlyCost}
              categories={expenseCategories}
              onAdd={addSubscription}
              onDelete={deleteSubscription}
            />
          </section>

          <section className="card card-io">
            <DataIO transactions={transactions} onImport={importTransactions} />
          </section>
        </div>

        {/* Right column / Stats tab */}
        <div className={`col-right ${mobileTab !== 'input' ? 'tab-active' : 'tab-hidden'}`}>
          <div className={`stats-section ${mobileTab === 'stats' ? 'tab-active' : 'tab-hidden-mobile'}`}>
            <section className="card card-summary">
              <div className="section-header">
                <h2>集計</h2>
                <MonthFilter months={months} selected={selectedMonth} onChange={setSelectedMonth} />
              </div>
              <Summary summary={summary} subscriptionCost={monthlyCost} />

              {budgetStatuses.length > 0 && (
                <BudgetManager
                  budgets={budgets}
                  statuses={budgetStatuses}
                  categories={expenseCategories}
                  onSet={setBudget}
                  onDelete={deleteBudget}
                />
              )}
              {budgetStatuses.length === 0 && (
                <BudgetManager
                  budgets={budgets}
                  statuses={budgetStatuses}
                  categories={expenseCategories}
                  onSet={setBudget}
                  onDelete={deleteBudget}
                />
              )}

              {spendingAlerts.length > 0 && (
                <SpendingAlerts alerts={spendingAlerts} month={currentMonth} />
              )}
            </section>

            <section className="card card-charts">
              <div className="charts-grid">
                <DonutChart categories={categoryTotals} totalExpense={summary.totalExpense} />
                <CategoryBreakdown categories={categoryTotals} />
              </div>
            </section>

            {monthlyBars.length > 1 && (
              <section className="card card-monthly">
                <MonthlyChart data={monthlyBars} />
              </section>
            )}
          </div>

          <div className={`list-section ${mobileTab === 'list' ? 'tab-active' : 'tab-hidden-mobile'}`}>
            <section className="card card-list">
              <h2>明細一覧</h2>
              <TransactionList
                transactions={sorted}
                editingId={editTarget?.id ?? null}
                onEdit={handleEdit}
                onDelete={deleteTransaction}
              />
            </section>
          </div>
        </div>
      </main>

      {/* Mobile bottom tabs */}
      <nav className="mobile-tabs">
        <button
          className={`mobile-tab ${mobileTab === 'input' ? 'active' : ''}`}
          onClick={() => setMobileTab('input')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <span>入力</span>
        </button>
        <button
          className={`mobile-tab ${mobileTab === 'stats' ? 'active' : ''}`}
          onClick={() => setMobileTab('stats')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="12" width="4" height="9"/><rect x="10" y="7" width="4" height="14"/><rect x="17" y="3" width="4" height="18"/></svg>
          <span>集計</span>
        </button>
        <button
          className={`mobile-tab ${mobileTab === 'list' ? 'active' : ''}`}
          onClick={() => setMobileTab('list')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          <span>明細</span>
        </button>
      </nav>
    </div>
  );
}
