import React from 'react';
import { useTheme } from '@mui/material/styles';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { EXPENSE_CATEGORIES } from './constants';
import { Typography, Box } from '@mui/material';

ChartJS.register(ArcElement, Tooltip, Legend);

const mapOldCategory = (cat) => {
  if (!cat) return 'variable';
  if (cat === 'fixed') return 'fixed';
  return cat;
};

const MonthlyPieChart = ({ transactions }) => {
  const theme = useTheme();

  const payments = transactions.filter((t) => t.type === 'payment');
  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  if (payments.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        <Typography color="text.secondary">No expenses for this month.</Typography>
      </Box>
    );
  }

  const grouped = payments.reduce((acc, p) => {
    const cat = mapOldCategory(p.category);
    const label = EXPENSE_CATEGORIES.find((c) => c.value === cat)?.label || cat;
    if (!acc[label]) acc[label] = 0;
    acc[label] += p.amount;
    return acc;
  }, {});

  const labels = Object.keys(grouped);
  const values = labels.map((l) => grouped[l]);

  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.error.main,
    theme.palette.warning.main,
    theme.palette.info.main,
    theme.palette.success.main,
    '#3f51b5',
    '#009688',
    '#ff9800',
    '#9c27b0',
  ];

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: labels.map((_, i) => COLORS[i % COLORS.length]),
        borderColor: theme.palette.background.paper,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          font: {
            family: theme.typography.fontFamily,
          },
          color: theme.palette.text.secondary,
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const pct = ((ctx.raw / total) * 100).toFixed(1);
            return `₪${ctx.raw.toFixed(2)} (${pct}%)`;
          },
        },
      },
    },
  };

  return <Pie data={data} options={options} />;
};

export default MonthlyPieChart;
