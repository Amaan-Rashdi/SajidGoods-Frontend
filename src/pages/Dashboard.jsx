import React, { useEffect, useState } from 'react';
import { 
    Box, 
    Typography, 
    Grid, 
    Card, 
    CardContent,
    Paper,
    List,
    ListItem,
    ListItemText,
    Divider,
    Chip
} from '@mui/material';
import { 
    People, 
    Inventory,
    TrendingUp,
    AccessTime
} from '@mui/icons-material';
import API from '../api/axios';

const Dashboard = () => {
    const [counts, setCounts] = useState({ customers: 0, brands: 0 });
    const [recentCustomers, setRecentCustomers] = useState([]);
    const [recentBrands, setRecentBrands] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [customersRes, brandsRes] = await Promise.all([
                API.get('/customers'),
                API.get('/brands')
            ]);
            
            const customers = customersRes.data;
            const brands = brandsRes.data;
            
            setCounts({
                customers: customers.length,
                brands: brands.length
            });
            
            // Get recent 5 items
            setRecentCustomers(customers.slice(0, 5));
            setRecentBrands(brands.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Dashboard Overview
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Welcome back! Here's what's happening today.
                </Typography>
            </Box>
            
            {/* Stats Cards */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', 
                        color: 'white',
                        height: '150px',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ opacity: 0.9, fontSize: '0.85rem' }}>
                                        Total Customers
                                    </Typography>
                                    <Typography variant="h3" fontWeight="bold" sx={{ mt: 1 }}>
                                        {counts.customers}
                                    </Typography>
                                </Box>
                                <People sx={{ fontSize: 50, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                                <TrendingUp fontSize="small" sx={{ mr: 0.5 }} />
                                <Typography variant="caption">Active accounts</Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
                        color: 'white',
                        height: '150px',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ opacity: 0.9, fontSize: '0.85rem' }}>
                                        Total Brands
                                    </Typography>
                                    <Typography variant="h3" fontWeight="bold" sx={{ mt: 1 }}>
                                        {counts.brands}
                                    </Typography>
                                </Box>
                                <Inventory sx={{ fontSize: 50, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                                <TrendingUp fontSize="small" sx={{ mr: 0.5 }} />
                                <Typography variant="caption">Available brands</Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', 
                        color: 'white',
                        height: '150px'
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ opacity: 0.9, fontSize: '0.85rem' }}>
                                        Total Sizes
                                    </Typography>
                                    <Typography variant="h3" fontWeight="bold" sx={{ mt: 1 }}>
                                        {recentBrands.reduce((acc, brand) => acc + (brand.sizes?.length || 0), 0)}
                                    </Typography>
                                </Box>
                                <Inventory sx={{ fontSize: 50, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                                <Typography variant="caption">Across all brands</Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', 
                        color: 'white',
                        height: '150px'
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ opacity: 0.9, fontSize: '0.85rem' }}>
                                        System Status
                                    </Typography>
                                    <Typography variant="h5" fontWeight="bold" sx={{ mt: 1 }}>
                                        Active
                                    </Typography>
                                </Box>
                                <AccessTime sx={{ fontSize: 50, opacity: 0.3 }} />
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                                <Chip 
                                    label="All Systems Operational" 
                                    size="small" 
                                    sx={{ 
                                        bgcolor: 'rgba(255,255,255,0.3)',
                                        color: 'white',
                                        fontSize: '0.7rem'
                                    }} 
                                />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Recent Activities */}
            <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ fontSize: '1rem' }}>
                            Recent Customers
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {recentCustomers.length > 0 ? (
                            <List dense>
                                {recentCustomers.map((customer) => (
                                    <ListItem 
                                        key={customer.id}
                                        sx={{ 
                                            px: 0,
                                            '&:hover': { bgcolor: '#f5f7fa' },
                                            borderRadius: 1
                                        }}
                                    >
                                        <ListItemText
                                            primary={
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Chip 
                                                        label={customer.customer_id} 
                                                        size="small" 
                                                        color="primary"
                                                        sx={{ fontSize: '0.7rem' }}
                                                    />
                                                    <Typography variant="body2" fontWeight="500">
                                                        {customer.customer_name}
                                                    </Typography>
                                                </Box>
                                            }
                                            secondary={
                                                <Typography variant="caption" color="text.secondary">
                                                    {customer.contact} • {customer.address}
                                                </Typography>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        ) : (
                            <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
                                No customers yet
                            </Typography>
                        )}
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ fontSize: '1rem' }}>
                            Recent Brands
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {recentBrands.length > 0 ? (
                            <List dense>
                                {recentBrands.map((brand) => (
                                    <ListItem 
                                        key={brand.id}
                                        sx={{ 
                                            px: 0,
                                            '&:hover': { bgcolor: '#f5f7fa' },
                                            borderRadius: 1
                                        }}
                                    >
                                        <ListItemText
                                            primary={
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Chip 
                                                        label={brand.brand_code} 
                                                        size="small" 
                                                        sx={{ 
                                                            bgcolor: '#f5576c',
                                                            color: 'white',
                                                            fontSize: '0.7rem'
                                                        }}
                                                    />
                                                    <Typography variant="body2" fontWeight="500">
                                                        {brand.brand_name}
                                                    </Typography>
                                                </Box>
                                            }
                                            secondary={
                                                <Typography variant="caption" color="text.secondary">
                                                    {brand.sizes?.length || 0} sizes configured
                                                </Typography>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        ) : (
                            <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
                                No brands yet
                            </Typography>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;