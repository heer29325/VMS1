import React from 'react';
import { Box, AppBar, Toolbar, Typography, IconButton, Avatar, Drawer, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { Dashboard, People, Approval, Report, Logout } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { logout } from '../../store/authSlice';
import { Outlet, useNavigate } from 'react-router-dom';
const drawerWidth = 240;
export const DashboardLayout: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };
  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            VMS Enterprise
          </Typography>
          <IconButton color="inherit"><Avatar /></IconButton>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" sx={{ width: drawerWidth, '& .MuiDrawer-paper': { width: drawerWidth } }}>
        <Toolbar />
        <List>
          <ListItem button onClick={() => navigate('/dashboard')}>
            <ListItemIcon><Dashboard /></ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItem>
          <ListItem button onClick={() => navigate('/visitors')}>
            <ListItemIcon><People /></ListItemIcon>
            <ListItemText primary="Visitors" />
          </ListItem>
          <ListItem button onClick={() => navigate('/approvals')}>
            <ListItemIcon><Approval /></ListItemIcon>
            <ListItemText primary="Approvals" />
          </ListItem>
          <ListItem button onClick={() => navigate('/reports')}>
            <ListItemIcon><Report /></ListItemIcon>
            <ListItemText primary="Reports" />
          </ListItem>
          <ListItem button onClick={handleLogout}>
            <ListItemIcon><Logout /></ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        </List>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
};