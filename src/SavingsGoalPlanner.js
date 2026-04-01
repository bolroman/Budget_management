import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  Grid,
} from '@mui/material';

const SavingsGoalPlanner = () => {
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('savingsGoals');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      return [];
    }
  });

  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('savingsGoals', JSON.stringify(goals));
    } catch (error) {
      console.error('Error writing savings goals to localStorage', error);
    }
  }, [goals]);

  const handleAddGoal = (e) => {
    e.preventDefault();
    if (goalName && targetAmount > 0 && targetDate) {
      setGoals([
        ...goals,
        {
          id: Date.now(),
          name: goalName,
          targetAmount: parseFloat(targetAmount),
          targetDate,
          currentAmount: 0, // Assuming initial amount is 0
        },
      ]);
      setGoalName('');
      setTargetAmount('');
      setTargetDate('');
    }
  };

  const calculateMonthsRemaining = (targetDate) => {
    const today = new Date();
    const target = new Date(targetDate);
    const months = (target.getFullYear() - today.getFullYear()) * 12;
    return months - today.getMonth() + target.getMonth();
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Savings Goal Planner
      </Typography>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Add a New Goal
        </Typography>
        <Box component="form" onSubmit={handleAddGoal}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                label="Goal Name"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Target Amount (₪)"
                type="number"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Target Date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Button type="submit" variant="contained" fullWidth>
                Add Goal
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      <Typography variant="h6" gutterBottom>
        Your Goals
      </Typography>
      {goals.length === 0 ? (
        <Typography color="text.secondary">
          You haven't set any savings goals yet.
        </Typography>
      ) : (
        <List>
          {goals.map((goal) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            const monthsRemaining = calculateMonthsRemaining(goal.targetDate);
            const requiredMonthlySavings =
              monthsRemaining > 0
                ? (goal.targetAmount - goal.currentAmount) / monthsRemaining
                : 0;

            return (
              <Paper key={goal.id} sx={{ p: 2, mb: 2 }}>
                <ListItem>
                  <ListItemText
                    primary={goal.name}
                    secondary={`Target: ₪${goal.targetAmount.toFixed(
                      2
                    )} by ${new Date(goal.targetDate).toLocaleDateString()}`}
                  />
                </ListItem>
                <Box sx={{ px: 2 }}>
                  <LinearProgress
                    variant="determinate"
                    value={progress}
                    sx={{ height: 10, borderRadius: 5, mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {`₪${goal.currentAmount.toFixed(
                      2
                    )} / ₪${goal.targetAmount.toFixed(2)} (${progress.toFixed(
                      1
                    )}%)`}
                  </Typography>
                  {requiredMonthlySavings > 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Required Monthly Savings: ₪
                      {requiredMonthlySavings.toFixed(2)}
                    </Typography>
                  )}
                </Box>
              </Paper>
            );
          })}
        </List>
      )}
    </Box>
  );
};

export default SavingsGoalPlanner;
