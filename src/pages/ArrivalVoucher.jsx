import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Paper,
    TextField,
    Grid,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Alert,
    Snackbar,
    Divider,
} from '@mui/material';
import { Add, Delete, Save, Receipt } from '@mui/icons-material';
import API from '../api/axios';
import { useSearchParams } from 'react-router-dom';
const ArrivalVoucher = () => {
    const [formData, setFormData] = useState({
        voucher_date: new Date().toISOString().split('T')[0],
        customer_id: '',
        brand_id: '',
        description: '',
    });

    const [customers, setCustomers] = useState([]);
    const [brands, setBrands] = useState([]);
    const [availableSizes, setAvailableSizes] = useState([]);
    const [nextLotNumber, setNextLotNumber] = useState('');
    
    const [items, setItems] = useState([
        {
            size_id: '',
            gram: '',
            quantity: ''
        }
    ]);
const [searchParams] = useSearchParams();
const editId = searchParams.get('edit');
const [isEditMode, setIsEditMode] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchCustomers();
        fetchBrands();
        fetchNextLotNumber();
    }, []);
useEffect(() => {
    if (editId) {
        loadVoucherForEdit(editId);
    }
}, [editId]);

const loadVoucherForEdit = async (id) => {
    try {
        const response = await API.get(`/arrival-vouchers/${id}`);
        const voucher = response.data;
        
        setIsEditMode(true);
        setFormData({
            voucher_date: voucher.voucher_date,
            customer_id: voucher.customer_id,
            brand_id: voucher.brand_id,
            description: voucher.description || '',
        });
        
        // Set brand and load sizes
        const selectedBrand = brands.find(b => b.id === voucher.brand_id);
        const sizes = selectedBrand?.sizes?.filter(s => s.is_active) || [];
        setAvailableSizes(sizes);
        
        // Set items
        const loadedItems = voucher.items.map(item => ({
            id: item.id,
            size_id: item.size_id,
            gram: item.gram,
            quantity: item.quantity
        }));
        setItems(loadedItems);
        
    } catch (error) {
        showSnackbar('Failed to load voucher', 'error');
    }
};
    const fetchCustomers = async () => {
        try {
            const response = await API.get('/customers');
            setCustomers(response.data);
        } catch (error) {
            console.error('Error fetching customers:', error);
        }
    };

    const fetchBrands = async () => {
        try {
            const response = await API.get('/brands');
            setBrands(response.data);
        } catch (error) {
            console.error('Error fetching brands:', error);
        }
    };

    const fetchNextLotNumber = async () => {
        try {
            const response = await API.get('/arrival-vouchers/next-lot');
            setNextLotNumber(response.data.lot_number);
        } catch (error) {
            console.error('Error fetching lot number:', error);
        }
    };

    const handleFormChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
    };

    const handleBrandChange = (brandId) => {
        const selectedBrand = brands.find(b => b.id === parseInt(brandId));
        const sizes = selectedBrand?.sizes?.filter(s => s.is_active) || [];
        
        setFormData({ ...formData, brand_id: brandId });
        setAvailableSizes(sizes);
        
        // Reset items when brand changes
        setItems([{
            size_id: '',
            gram: '',
            quantity: ''
        }]);
    };

    const handleSizeChange = (index, sizeId) => {
        const selectedSize = availableSizes.find(s => s.id === parseInt(sizeId));
        
        const updatedItems = [...items];
        updatedItems[index] = {
            ...updatedItems[index],
            size_id: sizeId,
            gram: selectedSize?.gram || ''
        };
        setItems(updatedItems);
    };

    const handleQuantityChange = (index, quantity) => {
        const updatedItems = [...items];
        updatedItems[index].quantity = quantity;
        setItems(updatedItems);
    };

    const handleAddRow = () => {
        setItems([
            ...items,
            {
                size_id: '',
                gram: '',
                quantity: ''
            }
        ]);
    };

    const handleRemoveRow = (index) => {
        if (items.length > 1) {
            const updatedItems = items.filter((_, i) => i !== index);
            setItems(updatedItems);
        }
    };

    const calculateTotals = () => {
        let totalQuantity = 0;
        let totalGrams = 0;

        items.forEach(item => {
            if (item.quantity && item.gram) {
                totalQuantity += parseInt(item.quantity);
                totalGrams += parseFloat(item.gram) * parseInt(item.quantity);
            }
        });

        return { totalQuantity, totalGrams };
    };

  const handleSubmit = async () => {
    // Validation
    if (!formData.customer_id) {
        showSnackbar('Please select a party', 'error');
        return;
    }

    if (!formData.brand_id) {
        showSnackbar('Please select a brand', 'error');
        return;
    }

    const validItems = items.filter(item => 
        item.size_id && item.quantity
    );

    if (validItems.length === 0) {
        showSnackbar('Please add at least one item', 'error');
        return;
    }

    try {
        const payload = {
            ...formData,
            items: validItems
        };

        if (isEditMode && editId) {
            await API.put(`/arrival-vouchers/${editId}`, payload);
            showSnackbar('Arrival voucher updated successfully', 'success');
            navigate('/arrival-voucher-listing');
        } else {
            await API.post('/arrival-vouchers', payload);
            showSnackbar('Arrival voucher created successfully', 'success');
            
            // Reset form
            setFormData({
                voucher_date: new Date().toISOString().split('T')[0],
                customer_id: '',
                brand_id: '',
                description: '',
            });
            setAvailableSizes([]);
            setItems([
                {
                    size_id: '',
                    gram: '',
                    quantity: ''
                }
            ]);
            fetchNextLotNumber();
        }
    } catch (error) {
        showSnackbar(`Failed to ${isEditMode ? 'update' : 'create'} voucher`, 'error');
    }
};

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const totals = calculateTotals();

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
               <Typography variant="h5" fontWeight="bold">
    {isEditMode ? 'Edit Arrival Voucher' : 'Arrival Voucher'}
</Typography>
                <Receipt sx={{ fontSize: 35, color: '#1e3c72' }} />
            </Box>

            <Paper elevation={3} sx={{ p: 3, borderRadius: 3, background: 'linear-gradient(to bottom, #ffffff 0%, #f5f7fa 100%)' }}>
                {/* Header Section */}
                <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                        <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                            Date
                        </Typography>
                        <TextField
                            fullWidth
                            type="date"
                            size="small"
                            value={formData.voucher_date}
                            onChange={(e) => handleFormChange('voucher_date', e.target.value)}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    height: 36,
                                    bgcolor: 'white',
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#1e3c72',
                                        borderWidth: 2
                                    }
                                }
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                            Party *
                        </Typography>
                        <TextField
                            fullWidth
                            select
                            size="small"
                            value={formData.customer_id}
                            onChange={(e) => handleFormChange('customer_id', e.target.value)}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    height: 36,
                                    bgcolor: '#e3f2fd',
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#1e3c72',
                                        borderWidth: 2
                                    }
                                }
                            }}
                        >
                            <MenuItem value="">Select Party</MenuItem>
                            {customers.map((customer) => (
                                <MenuItem key={customer.id} value={customer.id}>
                                    {customer.customer_name} ({customer.customer_id})
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                            Brand *
                        </Typography>
                        <TextField
                            fullWidth
                            select
                            size="small"
                            value={formData.brand_id}
                            onChange={(e) => handleBrandChange(e.target.value)}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    height: 36,
                                    bgcolor: '#fff3e0',
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#f5576c',
                                        borderWidth: 2
                                    }
                                }
                            }}
                        >
                            <MenuItem value="">Select Brand</MenuItem>
                            {brands.map((brand) => (
                                <MenuItem key={brand.id} value={brand.id}>
                                    {brand.brand_name} ({brand.brand_code})
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                            Lot Number
                        </Typography>
                        <TextField
                            fullWidth
                            size="small"
                            value={nextLotNumber}
                            InputProps={{ 
                                readOnly: true,
                                style: { fontWeight: 'bold', color: '#1e3c72' }
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    height: 36,
                                    bgcolor: '#e8eaf6'
                                }
                            }}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <Typography variant="caption" fontWeight="bold" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                            Description
                        </Typography>
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            size="small"
                            value={formData.description}
                            onChange={(e) => handleFormChange('description', e.target.value)}
                            placeholder="Enter description..."
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    bgcolor: 'white',
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#1e3c72',
                                        borderWidth: 2
                                    }
                                }
                            }}
                        />
                    </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                {/* Items Section */}
                <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontSize="1rem" fontWeight="bold" color="#1e3c72">
                            Items Detail
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<Add />}
                            size="small"
                            onClick={handleAddRow}
                            disabled={!formData.brand_id}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                height: 32,
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                }
                            }}
                        >
                            Add Row
                        </Button>
                    </Box>

                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)' }}>
                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'white', bgcolor: '#1e3c72' }}>Size *</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'white', bgcolor: '#1e3c72' }}>Gram</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'white', bgcolor: '#1e3c72' }}>Quantity *</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'white', bgcolor: '#1e3c72' }}>Total Grams</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'white', bgcolor: '#1e3c72' }}>Action</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {items.map((item, index) => (
                                    <TableRow key={index} hover>
                                        <TableCell sx={{ py: 1 }}>
                                            <TextField
                                                select
                                                size="small"
                                                value={item.size_id}
                                                onChange={(e) => handleSizeChange(index, e.target.value)}
                                                disabled={!formData.brand_id}
                                                sx={{ 
                                                    minWidth: 180,
                                                    '& .MuiOutlinedInput-root': {
                                                        height: 32,
                                                        bgcolor: '#e3f2fd'
                                                    }
                                                }}
                                            >
                                                <MenuItem value="">Select Size</MenuItem>
                                                {availableSizes.map((size) => (
                                                    <MenuItem key={size.id} value={size.id}>
                                                        {size.size}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </TableCell>
                                        <TableCell sx={{ py: 1 }}>
                                            <TextField
                                                size="small"
                                                value={item.gram}
                                                InputProps={{ readOnly: true }}
                                                sx={{ 
                                                    width: 90,
                                                    '& .MuiOutlinedInput-root': {
                                                        height: 32,
                                                        bgcolor: '#f5f5f5',
                                                        fontWeight: 'bold'
                                                    }
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 1 }}>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => handleQuantityChange(index, e.target.value)}
                                                placeholder="0"
                                                sx={{ 
                                                    width: 90,
                                                    '& .MuiOutlinedInput-root': {
                                                        height: 32,
                                                        bgcolor: '#fff3e0'
                                                    }
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 1 }}>
                                            <TextField
                                                size="small"
                                                value={item.quantity && item.gram ? (parseFloat(item.gram) * parseInt(item.quantity)).toFixed(2) : '0.00'}
                                                InputProps={{ readOnly: true }}
                                                sx={{ 
                                                    width: 110,
                                                    '& .MuiOutlinedInput-root': {
                                                        height: 32,
                                                        bgcolor: '#e8f5e9',
                                                        fontWeight: 'bold'
                                                    }
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 1 }}>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => handleRemoveRow(index)}
                                                disabled={items.length === 1}
                                            >
                                                <Delete fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}

                                {/* Totals Row */}
                                <TableRow sx={{ bgcolor: '#1e3c72' }}>
                                    <TableCell colSpan={2} align="right" sx={{ fontWeight: 'bold', color: 'white', fontSize: '0.85rem' }}>
                                        Grand Total:
                                    </TableCell>
                                    <TableCell sx={{ py: 1 }}>
                                        <TextField
                                            size="small"
                                            value={totals.totalQuantity}
                                            InputProps={{ 
                                                readOnly: true,
                                                style: { fontWeight: 'bold', color: '#1e3c72', textAlign: 'center' }
                                            }}
                                            sx={{ 
                                                width: 90,
                                                '& .MuiOutlinedInput-root': {
                                                    height: 32,
                                                    bgcolor: '#fff9c4'
                                                }
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ py: 1 }}>
                                        <TextField
                                            size="small"
                                            value={totals.totalGrams.toFixed(2)}
                                            InputProps={{ 
                                                readOnly: true,
                                                style: { fontWeight: 'bold', color: '#1e3c72', textAlign: 'center' }
                                            }}
                                            sx={{ 
                                                width: 110,
                                                '& .MuiOutlinedInput-root': {
                                                    height: 32,
                                                    bgcolor: '#fff9c4'
                                                }
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell></TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button
                        variant="outlined"
                        onClick={() => {
                            setFormData({
                                voucher_date: new Date().toISOString().split('T')[0],
                                customer_id: '',
                                brand_id: '',
                                description: '',
                            });
                            setAvailableSizes([]);
                            setItems([{ size_id: '', gram: '', quantity: '' }]);
                        }}
                        sx={{ height: 36 }}
                    >
                        Reset
                    </Button>
                  <Button
    variant="contained"
    startIcon={<Save />}
    onClick={handleSubmit}
    sx={{
        background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
        height: 36,
        fontWeight: 'bold',
        '&:hover': {
            background: 'linear-gradient(135deg, #0e8074 0%, #2dd368 100%)',
        }
    }}
>
    {isEditMode ? 'Update Voucher' : 'Save Voucher'}
</Button>
                </Box>
            </Paper>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ArrivalVoucher;