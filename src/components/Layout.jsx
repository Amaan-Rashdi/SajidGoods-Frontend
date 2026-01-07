import React from 'react';
import { Box, AppBar, Toolbar, Typography, IconButton, Avatar } from '@mui/material';
import { Logout as LogoutIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';

const drawerWidth = 260;

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <Sidebar />
            
            <Box component="main" sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: '#f5f7fa' }}>
                <AppBar 
                    position="sticky" 
                    elevation={0}
                    sx={{ 
                        width: `calc(100% - ${drawerWidth}px)`,
                        ml: `${drawerWidth}px`,
                        bgcolor: 'white',
                        color: 'text.primary',
                        borderBottom: '1px solid #e0e0e0'
                    }}
                >
                    <Toolbar sx={{ minHeight: '56px !important' }}>
                        <Typography variant="body1" sx={{ flexGrow: 1, fontWeight: 600, fontSize: '0.95rem' }}>
                            Welcome, {user?.full_name || user?.username}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ bgcolor: '#1e3c72', width: 35, height: 35, fontSize: '0.9rem' }}>
                                {user?.full_name?.charAt(0) || 'A'}
                            </Avatar>
                            <IconButton onClick={handleLogout} color="error" size="small">
                                <LogoutIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    </Toolbar>
                </AppBar>
                
                <Box sx={{ p: 2.5 }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
};

export default Layout;