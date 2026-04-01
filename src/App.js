import { Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './App.css';
import Transactions from './Transactions';
import Layout from './Layout';
import MonthlyReport from './MonthlyReport';
import Dashboard from './Dashboard';
import SavingsGoalPlanner from './SavingsGoalPlanner';
import NetWorthCalculator from './NetWorthCalculator';

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('transactions');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Error reading from localStorage', error);
      return [];
    }
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    try {
      const saved = localStorage.getItem('monthlyBudget');
      return saved ? parseFloat(saved) : 0;
    } catch (error) {
      return 0;
    }
  });

  const [inflationRate, setInflationRate] = useState(() => {
    try {
      const saved = localStorage.getItem('inflationRate');
      return saved ? parseFloat(saved) : 2.5;
    } catch (error) {
      return 2.5;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('transactions', JSON.stringify(transactions));
    } catch (error) {
      console.error('Error writing to localStorage', error);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('monthlyBudget', String(monthlyBudget));
    } catch (error) {
      console.error('Error writing budget to localStorage', error);
    }
  }, [monthlyBudget]);

  useEffect(() => {
    try {
      localStorage.setItem('inflationRate', String(inflationRate));
    } catch (error) {
      console.error('Error writing inflation rate to localStorage', error);
    }
  }, [inflationRate]);

  const addTransaction = (transaction) => {
    setTransactions((prev) => [...prev, transaction]);
  };

  const removeTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTransaction = (id, updatedTransaction) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedTransaction } : t))
    );
  };

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route
          index
          element={
            <Dashboard
              transactions={transactions}
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
              inflationRate={inflationRate}
              setInflationRate={setInflationRate}
            />
          }
        />
        <Route
          path="transactions"
          element={
            <Transactions
              transactions={transactions}
              addTransaction={addTransaction}
              removeTransaction={removeTransaction}
              updateTransaction={updateTransaction}
              setTransactions={setTransactions}
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
            />
          }
        />
        <Route
          path="monthly-report"
          element={
            <MonthlyReport
              transactions={transactions}
              monthlyBudget={monthlyBudget}
              inflationRate={inflationRate}
            />
          }
        />
        <Route path="savings-goal-planner" element={<SavingsGoalPlanner />} />
        <Route path="net-worth-calculator" element={<NetWorthCalculator />} />
      </Route>
    </Routes>
  );
}

export default App;
