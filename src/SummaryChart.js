import React from 'react';
import { useTheme } from '@mui/material/styles';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const SummaryChart = ({ transactions }) => {
  const theme = useTheme();

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalPayments = transactions
    .filter((t) => t.type === 'payment')
    .reduce((acc, t) => acc + t.amount, 0);

  const data = {
    labels: ['Income', 'Expenses'],
    datasets: [
      {
        label: 'Amount (₪)',
        data: [totalIncome, totalPayments],
        backgroundColor: [
          theme.palette.success.light,
          theme.palette.error.light,
        ],
        borderColor: [theme.palette.success.main, theme.palette.error.main],
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 2,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Overall Financial Summary',
        font: {
          size: 16,
          family: theme.typography.fontFamily,
        },
        color: theme.palette.text.primary,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: theme.palette.divider },
        ticks: { color: theme.palette.text.secondary },
      },
      x: {
        grid: { display: false },
        ticks: { color: theme.palette.text.secondary },
      },
    },
  };

  return <Bar options={options} data={data} />;
};

export default SummaryChart;
