import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  LinearProgress,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Divider,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Add as AddIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { adjustForInflation } from './economics';

const getTransactionDate = (t) => {
  if (t.date) return new Date(t.date).getTime();
  return typeof t.id === 'number' ? t.id : new Date(t.id).getTime();
};

const Dashboard = ({
  transactions,
  monthlyBudget,
  setMonthlyBudget,
  inflationRate,
  setInflationRate,
}) => {
  const [budgetInput, setBudgetInput] = useState('');
  const [showBudgetForm, setShowBudgetForm] = useState(!monthlyBudget);
  const [inflationInput, setInflationInput] = useState(String(inflationRate));
  const [showInflationForm, setShowInflationForm] = useState(false);
  const [adjustForInflationOn, setAdjustForInflationOn] = useState(false);

  const handleSetBudget = (e) => {
    e?.preventDefault();
    const val = parseFloat(budgetInput);
    if (!isNaN(val) && val >= 0) {
      setMonthlyBudget(val);
      setShowBudgetForm(false);
      setBudgetInput('');
    }
  };

  const handleSetInflation = (e) => {
    e?.preventDefault();
    const val = parseFloat(inflationInput);
    if (!isNaN(val) && val >= 0) {
      setInflationRate(val);
      setShowInflationForm(false);
    }
  };

  const maybeAdjusted = (amount, date) => {
    if (!adjustForInflationOn) return amount;
    return adjustForInflation(amount, date, inflationRate);
  };

  const monthStart = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  ).getTime();
  const monthEnd = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0,
    23,
    59,
    59
  ).getTime();

  const thisMonthTransactions = transactions.filter((t) => {
    const ts = getTransactionDate(t);
    return ts >= monthStart && ts <= monthEnd;
  });

  const totalIncome = thisMonthTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + maybeAdjusted(t.amount, getTransactionDate(t)), 0);
  const totalSpending = thisMonthTransactions
    .filter((t) => t.type === 'payment')
    .reduce((acc, t) => acc + maybeAdjusted(t.amount, getTransactionDate(t)), 0);
  const balance =
    monthlyBudget > 0
      ? monthlyBudget - totalSpending
      : totalIncome - totalSpending;

  const allIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + maybeAdjusted(t.amount, getTransactionDate(t)), 0);
  const allSpending = transactions
    .filter((t) => t.type === 'payment')
    .reduce((acc, t) => acc + maybeAdjusted(t.amount, getTransactionDate(t)), 0);
  const totalBalance = allIncome - allSpending;

  const budgetUsed =
    monthlyBudget > 0 ? (totalSpending / monthlyBudget) * 100 : 0;
  const budgetRemaining = Math.max(0, monthlyBudget - totalSpending);

  const recentTransactions = [...transactions]
    .sort((a, b) => getTransactionDate(b) - getTransactionDate(a))
    .slice(0, 5);

  const monthName = new Date().toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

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
          Family Budget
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
        Overview for {monthName}{' '}
        {adjustForInflationOn && '(Inflation Adjusted)'}
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                component="div"
                color="text.secondary"
                gutterBottom
              >
                {monthlyBudget > 0 ? 'Budget Remaining' : 'Balance This Month'}
              </Typography>
              <Typography
                variant="h4"
                component="div"
                color={balance >= 0 ? 'success.main' : 'error.main'}
              >
                ₪{balance.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                component="div"
                color="text.secondary"
                gutterBottom
              >
                Income
              </Typography>
              <Typography variant="h4" component="div" color="success.main">
                ₪{totalIncome.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                component="div"
                color="text.secondary"
                gutterBottom
              >
                Expenses
              </Typography>
              <Typography variant="h4" component="div" color="error.main">
                ₪{totalSpending.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          {(monthlyBudget > 0 || showBudgetForm) && (
            <Paper sx={{ p: 2, height: '100%' }}>
              {monthlyBudget > 0 && !showBudgetForm ? (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 1,
                    }}
                  >
                    <Typography variant="h6">Monthly Budget</Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                      ₪{budgetRemaining.toFixed(2)} left
                    </Typography>
                  </Box>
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
                    sx={{ height: 10, borderRadius: 5, mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    ₪{totalSpending.toFixed(2)} of ₪{monthlyBudget.toFixed(2)}{' '}
                    used
                  </Typography>
                  <Button
                    size="small"
                    onClick={() => {
                      setBudgetInput(String(monthlyBudget));
                      setShowBudgetForm(true);
                    }}
                    sx={{ mt: 1 }}
                  >
                    Change budget
                  </Button>
                </>
              ) : (
                <Box component="form" onSubmit={handleSetBudget}>
                  <Typography variant="h6" gutterBottom>
                    {monthlyBudget > 0
                      ? 'Change Monthly Budget'
                      : 'Set Monthly Budget'}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Track spending against your monthly limit.
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                    <TextField
                      type="number"
                      label="Budget"
                      value={budgetInput}
                      onChange={(e) => setBudgetInput(e.target.value)}
                      placeholder="e.g. 10000"
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <Button type="submit" variant="contained">
                      Save
                    </Button>
                    {monthlyBudget > 0 && (
                      <Button
                        onClick={() => {
                          setShowBudgetForm(false);
                          setBudgetInput('');
                        }}
                        sx={{ ml: 1 }}
                      >
                        Cancel
                      </Button>
                    )}
                  </Box>
                </Box>
              )}
            </Paper>
          )}
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: '100%' }}>
            {showInflationForm ? (
              <Box component="form" onSubmit={handleSetInflation}>
                <Typography variant="h6" gutterBottom>
                  Set Annual Inflation Rate
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                  <TextField
                    type="number"
                    label="Inflation Rate (%)"
                    value={inflationInput}
                    onChange={(e) => setInflationInput(e.target.value)}
                    size="small"
                    sx={{ mr: 1 }}
                    inputProps={{ step: '0.1' }}
                  />
                  <Button type="submit" variant="contained">
                    Save
                  </Button>
                  <Button
                    onClick={() => setShowInflationForm(false)}
                    sx={{ ml: 1 }}
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
            ) : (
              <Box>
                <Typography variant="h6">Economic Settings</Typography>
                <Typography variant="body1" color="text.secondary">
                  Annual Inflation Rate: {inflationRate}%
                </Typography>
                <Button
                  size="small"
                  onClick={() => {
                    setInflationInput(String(inflationRate));
                    setShowInflationForm(true);
                  }}
                  sx={{ mt: 1 }}
                >
                  Change
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button
          component={Link}
          to="/transactions"
          variant="contained"
          startIcon={<AddIcon />}
        >
          Add Transaction
        </Button>
        <Button
          component={Link}
          to="/monthly-report"
          variant="outlined"
          startIcon={<AssessmentIcon />}
        >
          View Reports
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="h6">Total Balance (All Time)</Typography>
          <Typography
            variant="h5"
            color={totalBalance >= 0 ? 'success.main' : 'error.main'}
          >
            ₪{totalBalance.toFixed(2)}
          </Typography>
        </Box>
      </Paper>

      {recentTransactions.length > 0 && (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Recent Transactions
          </Typography>
          <List>
            {recentTransactions.map((t, index) => (
              <React.Fragment key={t.id}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor:
                          t.type === 'income'
                            ? 'success.light'
                            : 'error.light',
                      }}
                    >
                      {t.type === 'income' ? (
                        <TrendingUpIcon sx={{ color: 'success.dark' }} />
                      ) : (
                        <TrendingDownIcon sx={{ color: 'error.dark' }} />
                      )}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={t.description}
                    secondary={new Date(
                      getTransactionDate(t)
                    ).toLocaleDateString()}
                  />
                  <Typography
                    variant="body1"
                    color={t.type === 'income' ? 'success.main' : 'error.main'}
                  >
                    {t.type === 'income' ? '+' : '−'}₪
                    {Math.abs(maybeAdjusted(t.amount, getTransactionDate(t))).toFixed(2)}
                  </Typography>
                </ListItem>
                {index < recentTransactions.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
          <Button
            component={Link}
            to="/transactions"
            size="small"
            sx={{ mt: 1 }}
          >
            View all transactions
          </Button>
        </Paper>
      )}

      {transactions.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No transactions yet.
          </Typography>
          <Typography color="text.secondary" gutterBottom>
            Start by adding your first income or expense.
          </Typography>
          <Button
            component={Link}
            to="/transactions"
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ mt: 2 }}
          >
            Add Transaction
          </Button>
        </Paper>
      )}
    </Box>
  );
};

export default Dashboard;
