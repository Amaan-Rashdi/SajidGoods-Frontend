import React, { useState } from 'react';
import {
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Divider,
    Box,
    Typography,
    Collapse,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    Inventory as InventoryIcon,
    ExpandLess,
    ExpandMore,
    Settings as SettingsIcon,
    LocalShipping,
    Add
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 260;

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [openSetup, setOpenSetup] = useState(true);

    const handleSetupClick = () => {
        setOpenSetup(!openSetup);
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    background: 'linear-gradient(180deg, #1e3c72 0%, #2a5298 100%)',
                    color: 'white',
                },
            }}
        >
            <Toolbar>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5 }}>
                    <img src="/images/logo2.png" alt="Logo" style={{ width: 45, height: 45 }} />
                    <Typography variant="h6" fontWeight="bold" fontSize="1rem">
                        Billty Management
                    </Typography>
                </Box>
            </Toolbar>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)' }} />
            
            <Box sx={{ mt: 2 }}>
                {/* Dashboard */}
                <List>
                    <ListItem disablePadding>
                        <ListItemButton
                            onClick={() => navigate('/dashboard')}
                            selected={location.pathname === '/dashboard'}
                            sx={{
                                mx: 1.5,
                                borderRadius: 2,
                                mb: 0.5,
                                py: 1,
                                '&.Mui-selected': {
                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                    '&:hover': {
                                        backgroundColor: 'rgba(255,255,255,0.3)',
                                    },
                                },
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                },
                            }}
                        >
                            <ListItemIcon sx={{ color: 'white', minWidth: 38 }}>
                                <DashboardIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText 
                                primary="Dashboard" 
                                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.9rem' }}
                            />
                        </ListItemButton>
                    </ListItem>
                </List>

{/* Voucher Section */}
<Typography 
    variant="caption" 
    sx={{ px: 3, py: 1, display: 'block', opacity: 0.8, fontWeight: 700, fontSize: '0.75rem' }}
>
    VOUCHER
</Typography>

<List>
    <ListItem disablePadding>
        <ListItemButton
            onClick={() => navigate('/arrival-voucher')}
            selected={location.pathname === '/arrival-voucher'}
            sx={{
                mx: 1.5,
                borderRadius: 2,
                mb: 0.5,
                py: 1,
                '&.Mui-selected': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    '&:hover': {
                        backgroundColor: 'rgba(255,255,255,0.3)',
                    },
                },
                '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                },
            }}
        >
            <ListItemIcon sx={{ color: 'white', minWidth: 38 }}>
                <Add fontSize="small" />
            </ListItemIcon>
            <ListItemText 
                primary="Create Voucher" 
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.9rem' }}
            />
        </ListItemButton>
    </ListItem>

    <ListItem disablePadding>
        <ListItemButton
            onClick={() => navigate('/arrival-voucher-listing')}
            selected={location.pathname === '/arrival-voucher-listing'}
            sx={{
                mx: 1.5,
                borderRadius: 2,
                mb: 0.5,
                py: 1,
                '&.Mui-selected': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    '&:hover': {
                        backgroundColor: 'rgba(255,255,255,0.3)',
                    },
                },
                '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                },
            }}
        >
            <ListItemIcon sx={{ color: 'white', minWidth: 38 }}>
                <LocalShipping fontSize="small" />
            </ListItemIcon>
            <ListItemText 
                primary="Voucher Listing" 
                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.9rem' }}
            />
        </ListItemButton>
    </ListItem>
</List>

                {/* Master Section */}
                <Typography 
                    variant="caption" 
                    sx={{ px: 3, py: 1, display: 'block', opacity: 0.8, fontWeight: 700, fontSize: '0.75rem' }}
                >
                    MASTER
                </Typography>

                {/* Setup Configuration */}
                <List>
                    <ListItem disablePadding>
                        <ListItemButton
                            onClick={handleSetupClick}
                            sx={{
                                mx: 1.5,
                                borderRadius: 2,
                                mb: 0.5,
                                py: 0.8,
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                },
                            }}
                        >
                            <ListItemIcon sx={{ color: 'white', minWidth: 38 }}>
                                <SettingsIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText 
                                primary="Setup Configuration" 
                                primaryTypographyProps={{ fontWeight: 500, fontSize: '0.85rem' }}
                            />
                            {openSetup ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                        </ListItemButton>
                    </ListItem>

                    {/* Nested Items */}
                    <Collapse in={openSetup} timeout="auto" unmountOnExit>
                        <List component="div" disablePadding>
                            <ListItem disablePadding>
                                <ListItemButton
                                    onClick={() => navigate('/customers')}
                                    selected={location.pathname === '/customers'}
                                    sx={{
                                        pl: 5,
                                        mx: 1.5,
                                        borderRadius: 2,
                                        mb: 0.3,
                                        py: 0.7,
                                        '&.Mui-selected': {
                                            backgroundColor: 'rgba(255,255,255,0.2)',
                                            '&:hover': {
                                                backgroundColor: 'rgba(255,255,255,0.3)',
                                            },
                                        },
                                        '&:hover': {
                                            backgroundColor: 'rgba(255,255,255,0.1)',
                                        },
                                    }}
                                >
                                    <ListItemIcon sx={{ color: 'white', minWidth: 35 }}>
                                        <PeopleIcon sx={{ fontSize: '1.1rem' }} />
                                    </ListItemIcon>
                                    <ListItemText 
                                        primary="Customer Setup" 
                                        primaryTypographyProps={{ fontSize: '0.85rem' }}
                                    />
                                </ListItemButton>
                            </ListItem>

                            <ListItem disablePadding>
                                <ListItemButton
                                    onClick={() => navigate('/brands')}
                                    selected={location.pathname === '/brands'}
                                    sx={{
                                        pl: 5,
                                        mx: 1.5,
                                        borderRadius: 2,
                                        mb: 0.3,
                                        py: 0.7,
                                        '&.Mui-selected': {
                                            backgroundColor: 'rgba(255,255,255,0.2)',
                                            '&:hover': {
                                                backgroundColor: 'rgba(255,255,255,0.3)',
                                            },
                                        },
                                        '&:hover': {
                                            backgroundColor: 'rgba(255,255,255,0.1)',
                                        },
                                    }}
                                >
                                    <ListItemIcon sx={{ color: 'white', minWidth: 35 }}>
                                        <InventoryIcon sx={{ fontSize: '1.1rem' }} />
                                    </ListItemIcon>
                                    <ListItemText 
                                        primary="Brand Setup" 
                                        primaryTypographyProps={{ fontSize: '0.85rem' }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        </List>
                    </Collapse>
                </List>
            </Box>
        </Drawer>
    );
};

export default Sidebar;