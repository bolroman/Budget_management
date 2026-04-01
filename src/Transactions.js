import React, { useState, useRef, useEffect } from 'react';
import { EXPENSE_CATEGORIES } from './constants';
import './Transactions.css';

const getTransactionDate = (t) => {
  if (t.date) return new Date(t.date).getTime();
  return typeof t.id === 'number' ? t.id : new Date(t.id).getTime();
};

const mapOldCategory = (cat) => {
  if (!cat) return 'variable';
  if (cat === 'fixed') return 'fixed';
  return cat;
};

function Transactions({
  transactions,
  addTransaction,
  removeTransaction,
  updateTransaction,
  setTransactions,
  monthlyBudget,
  setMonthlyBudget,
}) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('income');
  const [category, setCategory] = useState('variable');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showBudgetInput, setShowBudgetInput] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget || ''));
  const fileInputRef = useRef(null);
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description || !amount) {
      alert('Please fill in description and amount');
      return;
    }

    const transactionData = {
      description: description.trim(),
      amount: parseFloat(amount),
      type,
      date: date ? new Date(date).getTime() : Date.now(),
    };

    if (type === 'payment') {
      transactionData.category = category;
    }

    if (editingId) {
      updateTransaction(editingId, transactionData);
    } else {
      addTransaction({ ...transactionData, id: Date.now() });
    }

    setEditingId(null);
    setDescription('');
    setAmount('');
    setType('income');
    setCategory('variable');
    setDate(new Date().toISOString().slice(0, 10));
  };

  useEffect(() => {
    if (editingId) {
      const t = transactions.find((x) => x.id === editingId);
      if (t) {
        setDescription(t.description);
        setAmount(String(t.amount));
        setType(t.type);
        setCategory(mapOldCategory(t.category));
        setDate(
          t.date
            ? new Date(t.date).toISOString().slice(0, 10)
            : new Date(getTransactionDate(t)).toISOString().slice(0, 10)
        );
      }
    }
  }, [editingId, transactions]);

  const handleCancelEdit = () => {
    setEditingId(null);
    setDescription('');
    setAmount('');
    setType('income');
    setCategory('variable');
    setDate(new Date().toISOString().slice(0, 10));
  };

  const handleSaveBudget = () => {
    const val = parseFloat(budgetInput);
    if (!isNaN(val) && val >= 0) {
      setMonthlyBudget(val);
      setShowBudgetInput(false);
    }
  };

  const handleExport = () => {
    if (transactions.length === 0) {
      alert('No transactions to export.');
      return;
    }
    const dataStr = JSON.stringify(transactions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'transactions.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions to export.');
      return;
    }
    const headers = 'Date,Description,Type,Category,Amount';
    const rows = transactions
      .sort((a, b) => getTransactionDate(a) - getTransactionDate(b))
      .map((t) => {
        const d = new Date(getTransactionDate(t)).toLocaleDateString();
        const amt = t.type === 'income' ? t.amount : -t.amount;
        const cat = t.type === 'payment' ? (t.category || '') : '';
        return `${d},"${(t.description || '').replace(/"/g, '""')}",${t.type},${cat},${amt}`;
      });
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'transactions.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (
      !window.confirm(
        'Import will overwrite all current transactions. Continue?'
      )
    ) {
      e.target.value = null;
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = ev.target.result;
        const parsed = file.name.endsWith('.csv') ? parseCSV(data) : JSON.parse(data);
        if (Array.isArray(parsed)) {
          setTransactions(parsed);
        } else {
          alert('Invalid format. Expected array of transactions.');
        }
      } catch (err) {
        alert('Error parsing file.');
      }
    };
    reader.readAsText(file);
    e.target.value = null;
  };

  const parseCSV = (text) => {
    const lines = text.split('\n').filter(Boolean);
    if (lines.length < 2) return [];
    const rows = lines.slice(1);
    return rows.map((row, i) => {
      const match = row.match(/("(?:[^"]|"")*"|[^,]*)/g);
      const parts = (match || []).map((s) => s.replace(/^"|"$/g, '').trim());
      const [dateStr, desc, type, category, amt] = parts;
      const amount = parseFloat(amt) || 0;
      const txType = (type || 'payment').toLowerCase();
      const d = dateStr ? new Date(dateStr).getTime() : Date.now() + i;
      return {
        id: d + i,
        date: d,
        description: desc || 'Imported',
        type: txType === 'income' ? 'income' : 'payment',
        category: category || 'variable',
        amount: Math.abs(amount),
      };
    });
  };

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalPayments = transactions
    .filter((t) => t.type === 'payment')
    .reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalPayments;

  const filtered = transactions.filter((t) => {
    const descMatch =
      !search ||
      (t.description || '')
        .toLowerCase()
        .includes(search.toLowerCase());
    const typeMatch =
      filterType === 'all' ||
      (filterType === 'income' && t.type === 'income') ||
      (filterType === 'payment' && t.type === 'payment');
    const catMatch =
      filterCategory === 'all' ||
      (t.type === 'payment' && mapOldCategory(t.category) === filterCategory);
    return descMatch && typeMatch && catMatch;
  });

  const sortedFiltered = [...filtered].sort(
    (a, b) => getTransactionDate(b) - getTransactionDate(a)
  );

  return (
    <div className="transactions-page">
      <header className="transactions-header">
        <h1>Transactions</h1>
        <p className="transactions-subtitle">Track income and expenses</p>
      </header>

      <div className="summary-cards">
        <div className="summary-card balance">
          <span className="summary-label">Balance</span>
          <span className={`summary-value ${balance >= 0 ? 'positive' : 'negative'}`}>
            ₪{balance.toFixed(2)}
          </span>
        </div>
        <div className="summary-card income">
          <span className="summary-label">Income</span>
          <span className="summary-value positive">₪{totalIncome.toFixed(2)}</span>
        </div>
        <div className="summary-card expenses">
          <span className="summary-label">Expenses</span>
          <span className="summary-value negative">₪{totalPayments.toFixed(2)}</span>
        </div>
        <div className="summary-card budget">
          <span className="summary-label">Monthly Budget</span>
          {showBudgetInput ? (
            <div className="budget-edit">
              <input
                type="number"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="Set budget"
                min="0"
                step="100"
              />
              <button type="button" onClick={handleSaveBudget} className="btn-sm">
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBudgetInput(false);
                  setBudgetInput(String(monthlyBudget || ''));
                }}
                className="btn-sm btn-ghost"
              >
                Cancel
              </button>
            </div>
          ) : (
            <span
              className="summary-value budget-val"
              onClick={() => setShowBudgetInput(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setShowBudgetInput(true)}
            >
              {monthlyBudget > 0 ? `₪${monthlyBudget.toFixed(2)}` : 'Set budget'}
            </span>
          )}
        </div>
      </div>

      <section className="add-section">
        <h2>{editingId ? 'Edit Transaction' : 'Add Transaction'}</h2>
        <form onSubmit={handleSubmit} className="transaction-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <input
                id="description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Groceries, Salary"
              />
            </div>
            <div className="form-group">
              <label htmlFor="amount">Amount (₪)</label>
              <input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="type">Type</label>
              <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="income">Income</option>
                <option value="payment">Expense</option>
              </select>
            </div>
            {type === 'payment' && (
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.icon} {c.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="form-actions">
            {editingId ? (
              <>
                <button type="submit" className="btn btn-primary">
                  Update
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button type="submit" className="btn btn-primary">
                Add Transaction
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="history-section">
        <div className="history-header">
          <h2>Transaction History</h2>
          <div className="history-actions">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              style={{ display: 'none' }}
              accept=".json,.csv"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-outline"
            >
              Import
            </button>
            <button onClick={handleExport} className="btn btn-outline">
              Export JSON
            </button>
            <button onClick={handleExportCSV} className="btn btn-outline">
              Export CSV
            </button>
          </div>
        </div>

        <div className="filters">
          <input
            type="search"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="filter-select"
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="payment">Expense</option>
          </select>
          {filterType !== 'income' && (
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="all">All categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.icon} {c.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <ul className="transaction-list">
          {sortedFiltered.length === 0 ? (
            <li className="empty-list">
              {transactions.length === 0
                ? 'No transactions yet. Add one above.'
                : 'No transactions match your filters.'}
            </li>
          ) : (
            sortedFiltered.map((t) => (
              <li
                key={t.id}
                className={`transaction-item ${t.type === 'income' ? 'income' : 'expense'}`}
              >
                <div className="transaction-main">
                  <span className="transaction-desc">{t.description}</span>
                  <span className="transaction-meta">
                    {new Date(getTransactionDate(t)).toLocaleDateString()}
                    {t.type === 'payment' && t.category && (
                      <span className="transaction-cat">
                        {' · '}
                        {EXPENSE_CATEGORIES.find((c) => c.value === mapOldCategory(t.category))
                          ?.label || mapOldCategory(t.category)}
                      </span>
                    )}
                  </span>
                </div>
                <div className="transaction-right">
                  <span className={`transaction-amount ${t.type === 'income' ? 'positive' : 'negative'}`}>
                    {t.type === 'income' ? '+' : '−'}₪{Math.abs(t.amount).toFixed(2)}
                  </span>
                  <div className="transaction-actions">
                    <button
                      onClick={() => setEditingId(t.id)}
                      className="icon-btn edit"
                      aria-label="Edit"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => removeTransaction(t.id)}
                      className="icon-btn delete"
                      aria-label="Delete"
                    >
                      ×
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}

export default Transactions;
