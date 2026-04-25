import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import '../../styles/common_css/header.css';

const Header = ({ isLoggedIn, onLogout }) => {
  const getProfilePath = () => {
    const userRole = localStorage.getItem('userRole');
    const farmerId = localStorage.getItem('logId');

    switch (userRole) {
      case 'farmer':
        return farmerId ? `/farmer/${farmerId}` : '/profiletype';
      case 'dealer':
        return '/profileDealer';
      case 'lab':
        return '/labProfile';
      case 'admin':
        return '/admin/home';
      case 'manager':
        return '/managerdashboard';
      default:
        return '/profiletype';
    }
  };

  return (
    <AppBar style={{ position: 'fixed',  zIndex: 1000 }} sx={{ backgroundColor: '#0f5132' }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
      <Typography variant="h6" component={Link} to="/" color="inherit" className="site-name">
          AgroNest
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button color="inherit" component={Link} to="/inquiryCategory">Help</Button>
          <Button color="inherit" component={Link} to="/soiltest">Soil Test</Button>
          <Button color="inherit" component={Link} to="/Itemlist">Shop</Button>
          {isLoggedIn ? (
            <>
              <Button variant="contained" color="success" sx={{ marginLeft: 2 }} component={Link} to={getProfilePath()}>Profile</Button>
              <Button variant="contained" color="error" sx={{ marginLeft: 1 }} onClick={onLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Button variant="contained" color="success" sx={{ marginLeft: 2 }} component={Link} to="/logintype">Login</Button>
              <Button variant="contained" color="success" sx={{ marginLeft: 1 }} component={Link} to="/signuptype">Sign Up</Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
