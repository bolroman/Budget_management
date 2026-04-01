import { Outlet, NavLink } from 'react-router-dom';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar } from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Receipt as ReceiptIcon,
  Assessment as AssessmentIcon,
  Savings as SavingsIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';

const drawerWidth = 240;

const Layout = () => {
  const navItems = [
    { text: 'Dashboard', to: '/', icon: <DashboardIcon /> },
    { text: 'Transactions', to: '/transactions', icon: <ReceiptIcon /> },
    { text: 'Reports', to: '/monthly-report', icon: <AssessmentIcon /> },
    { text: 'Savings Goal', to: '/savings-goal-planner', icon: <SavingsIcon /> },
    { text: 'Net Worth', to: '/net-worth-calculator', icon: <AccountBalanceIcon /> },
  ];

  return (
    <Box sx={{ display: 'flex' }}>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton component={NavLink} to={item.to} end={item.to === '/'}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
