import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  LinearProgress,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { EXPENSE_CATEGORIES } from './constants';
import SummaryChart from './SummaryChart';
import MonthlyPieChart from './MonthlyPieChart';
import { adjustForInflation } from './economics';

const getTransactionDate = (t) => {
  if (t.date) return new Date(t.date).getTime();
  return typeof t.id === 'number' ? t.id : new Date(t.id).getTime();
};

const mapOldCategory = (cat) => {
  if (!cat) return 'variable';
  if (cat === 'fixed') return 'fixed';
  return cat;
};

const MonthlyReport = ({ transactions, monthlyBudget, inflationRate }) => {
  const [adjustForInflationOn, setAdjustForInflationOn] = useState(false);

  const maybeAdjusted = (amount, date) => {
    if (!adjustForInflationOn) return amount;
    return adjustForInflation(amount, date, inflationRate);
  };

  const getMonthYear = (timestamp) => {
    const date = new Date(timestamp);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        '0'
      )}`,
      name: date.toLocaleString('default', {
        month: 'long',
        year: 'numeric',
      }),
    };
  };

  const reports = transactions.reduce((acc, transaction) => {
    const month = getMonthYear(getTransactionDate(transaction));
    if (!acc[month.key]) {
      acc[month.key] = {
        name: month.name,
        income: 0,
        payments: 0,
        byCategory: {},
        transactions: [],
      };
    }

    acc[month.key].transactions.push(transaction);
    if (transaction.type === 'income') {
      acc[month.key].income += maybeAdjusted(
        transaction.amount,
        getTransactionDate(transaction)
      );
    } else if (transaction.type === 'payment') {
      const adjustedAmount = maybeAdjusted(
        transaction.amount,
        getTransactionDate(transaction)
      );
      acc[month.key].payments += adjustedAmount;
      const cat = mapOldCategory(transaction.category);
      acc[month.key].byCategory[cat] =
        (acc[month.key].byCategory[cat] || 0) + adjustedAmount;
    }

    return acc;
  }, {});

  if (transactions.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Monthly Reports
        </Typography>
        <Typography color="text.secondary">
          No transactions yet. Add some on the Transactions page to see reports.
        </Typography>
      </Paper>
    );
  }

  const sortedKeys = Object.keys(reports).sort().reverse();
  const adjustedTransactions = transactions.map((t) => ({
    ...t,
    amount: maybeAdjusted(t.amount, getTransactionDate(t)),
  }));

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4" component="h1" gutterBottom>
          Monthly Reports
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={adjustForInflationOn}
              onChange={(e) => setAdjustForInflationOn(e.target.checked)}
            />
          }
          label="Adjust for Inflation"
        />
      </Box>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Income and spending by month{' '}
        {adjustForInflationOn && '(Inflation Adjusted)'}
      </Typography>

      <Paper sx={{ p: 2, mb: 3 }}>
        <SummaryChart transactions={adjustedTransactions} />
      </Paper>

      <Grid container spacing={3}>
        {sortedKeys.map((key) => {
          const r = reports[key];
          const balance =
            monthlyBudget > 0
              ? monthlyBudget - r.payments
              : r.income - r.payments;
          const overBudget = monthlyBudget > 0 && r.payments > monthlyBudget;
          const budgetUsed =
            monthlyBudget > 0 ? (r.payments / monthlyBudget) * 100 : 0;

          return (
            <Grid item xs={12} md={6} key={key}>
              <Card>
                <CardContent>
                  <Typography variant="h5" component="div" gutterBottom>
                    {r.name}
                  </Typography>
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={4}>
                      <Typography variant="h6" color="text.secondary">
                        {monthlyBudget > 0 ? 'Budget Rem.' : 'Balance'}
                      </Typography>
                      <Typography
                        variant="h5"
                        color={balance >= 0 ? 'success.main' : 'error.main'}
                      >
                        ₪{balance.toFixed(2)}
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="h6" color="text.secondary">
                        Income
                      </Typography>
                      <Typography variant="h5" color="success.main">
                        ₪{r.income.toFixed(2)}
                      </Typography>
                    </Grid>
                    <Grid item xs={4}>
                      <Typography variant="h6" color="text.secondary">
                        Expenses
                      </Typography>
                      <Typography variant="h5" color="error.main">
                        ₪{r.payments.toFixed(2)}
                      </Typography>
                    </Grid>
                  </Grid>

                  {monthlyBudget > 0 && (
                    <Box sx={{ mb: 2 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(budgetUsed, 100)}
                        color={
                          budgetUsed > 100
                            ? 'error'
                            : budgetUsed > 90
                            ? 'warning'
                            : 'primary'
                        }
                        sx={{ height: 10, borderRadius: 5, mb: 0.5 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {overBudget
                          ? `Over by ₪${(
                              r.payments - monthlyBudget
                            ).toFixed(2)}`
                          : `₪${(monthlyBudget - r.payments).toFixed(
                              2
                            )} remaining`}
                      </Typography>
                    </Box>
                  )}

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle1" gutterBottom>
                        By Category
                      </Typography>
                      <List dense>
                        {Object.entries(r.byCategory)
                          .sort((a, b) => b[1] - a[1])
                          .map(([cat, amt]) => {
                            const info =
                              EXPENSE_CATEGORIES.find(
                                (c) => c.value === cat
                              ) || {
                                label: cat,
                                icon: '📦',
                              };
                            return (
                              <ListItem key={cat} disableGutters>
                                <ListItemText
                                  primary={info.label}
                                  primaryTypographyProps={{
                                    variant: 'body2',
                                  }}
                                />
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  ₪{amt.toFixed(2)}
                                </Typography>
                              </ListItem>
                            );
                          })}
                      </List>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ height: 200 }}>
                        <MonthlyPieChart
                          transactions={r.transactions.map((t) => ({
                            ...t,
                            amount: maybeAdjusted(
                              t.amount,
                              getTransactionDate(t)
                            ),
                          }))}
                        />
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default MonthlyReport;
