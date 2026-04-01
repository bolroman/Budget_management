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
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
} from '@mui/material';

const NetWorthCalculator = () => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('netWorthItems');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      return [];
    }
  });

  const [itemName, setItemName] = useState('');
  const [itemValue, setItemValue] = useState('');
  const [itemType, setItemType] = useState('asset');

  useEffect(() => {
    try {
      localStorage.setItem('netWorthItems', JSON.stringify(items));
    } catch (error) {
      console.error('Error writing net worth items to localStorage', error);
    }
  }, [items]);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (itemName && itemValue > 0) {
      setItems([
        ...items,
        {
          id: Date.now(),
          name: itemName,
          value: parseFloat(itemValue),
          type: itemType,
        },
      ]);
      setItemName('');
      setItemValue('');
    }
  };

  const totalAssets = items
    .filter((item) => item.type === 'asset')
    .reduce((acc, item) => acc + item.value, 0);

  const totalLiabilities = items
    .filter((item) => item.type === 'liability')
    .reduce((acc, item) => acc + item.value, 0);

  const netWorth = totalAssets - totalLiabilities;

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Net Worth Calculator
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary">
                Total Assets
              </Typography>
              <Typography variant="h4" color="success.main">
                ₪{totalAssets.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary">
                Total Liabilities
              </Typography>
              <Typography variant="h4" color="error.main">
                ₪{totalLiabilities.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary">
                Net Worth
              </Typography>
              <Typography
                variant="h4"
                color={netWorth >= 0 ? 'primary.main' : 'error.main'}
              >
                ₪{netWorth.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Add Asset or Liability
        </Typography>
        <Box component="form" onSubmit={handleAddItem}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                label="Item Name"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Value (₪)"
                type="number"
                value={itemValue}
                onChange={(e) => setItemValue(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={itemType}
                  onChange={(e) => setItemType(e.target.value)}
                  label="Type"
                >
                  <MenuItem value="asset">Asset</MenuItem>
                  <MenuItem value="liability">Liability</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={2}>
              <Button type="submit" variant="contained" fullWidth>
                Add Item
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            Assets
          </Typography>
          <List>
            {items
              .filter((item) => item.type === 'asset')
              .map((item) => (
                <ListItem key={item.id} sx={{ borderBottom: '1px solid #eee' }}>
                  <ListItemText primary={item.name} />
                  <Typography variant="body1" color="success.main">
                    ₪{item.value.toFixed(2)}
                  </Typography>
                </ListItem>
              ))}
          </List>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="h6" gutterBottom>
            Liabilities
          </Typography>
          <List>
            {items
              .filter((item) => item.type === 'liability')
              .map((item) => (
                <ListItem key={item.id} sx={{ borderBottom: '1px solid #eee' }}>
                  <ListItemText primary={item.name} />
                  <Typography variant="body1" color="error.main">
                    - ₪{item.value.toFixed(2)}
                  </Typography>
                </ListItem>
              ))}
          </List>
        </Grid>
      </Grid>
    </Box>
  );
};

export default NetWorthCalculator;
