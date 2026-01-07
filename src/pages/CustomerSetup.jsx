import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Alert,
    Snackbar,
    Paper,
} from '@mui/material';
import { Add, Edit, Delete, PictureAsPdf, TableChart } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import API from '../api/axios';

const CustomerSetup = () => {
    const [customers, setCustomers] = useState([]);
    const [open, setOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentCustomer, setCurrentCustomer] = useState({
        id: null,
        customer_name: '',
        contact: '',
        address: '',
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await API.get('/customers');
            setCustomers(response.data);
        } catch (error) {
            showSnackbar('Failed to fetch customers', 'error');
        }
    };

    const handleOpen = () => {
        setEditMode(false);
        setCurrentCustomer({ id: null, customer_name: '', contact: '', address: '' });
        setOpen(true);
    };

    const handleEdit = (customer) => {
        setEditMode(true);
        setCurrentCustomer(customer);
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setCurrentCustomer({ id: null, customer_name: '', contact: '', address: '' });
    };

    const handleSave = async () => {
        try {
            if (editMode) {
                await API.put(`/customers/${currentCustomer.id}`, currentCustomer);
                showSnackbar('Customer updated successfully', 'success');
            } else {
                await API.post('/customers', currentCustomer);
                showSnackbar('Customer created successfully', 'success');
            }
            fetchCustomers();
            handleClose();
        } catch (error) {
            showSnackbar('Operation failed', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            try {
                await API.delete(`/customers/${id}`);
                showSnackbar('Customer deleted successfully', 'success');
                fetchCustomers();
            } catch (error) {
                showSnackbar('Delete failed', 'error');
            }
        }
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text('Customer List', 14, 15);
        doc.autoTable({
            head: [['S.No', 'Customer ID', 'Customer Name', 'Contact', 'Address']],
            body: customers.map((customer, index) => [
                index + 1,
                customer.customer_id,
                customer.customer_name,
                customer.contact,
                customer.address,
            ]),
            startY: 25,
        });
        doc.save('customers.pdf');
        showSnackbar('PDF exported successfully', 'success');
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(
            customers.map((customer, index) => ({
                'S.No': index + 1,
                'Customer ID': customer.customer_id,
                'Customer Name': customer.customer_name,
                'Contact': customer.contact,
                'Address': customer.address,
            }))
        );
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(data, 'customers.xlsx');
        showSnackbar('Excel exported successfully', 'success');
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const columns = [
        { field: 'sno', headerName: 'S.No', width: 80 },
        { field: 'customer_id', headerName: 'Customer ID', width: 130 },
        { field: 'customer_name', headerName: 'Customer Name', width: 200, flex: 1 },
        { field: 'contact', headerName: 'Contact', width: 150 },
        { field: 'address', headerName: 'Address', width: 200, flex: 1 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Box>
                    <IconButton
                        color="primary"
                        size="small"
                        onClick={() => handleEdit(params.row)}
                    >
                        <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                        color="error"
                        size="small"
                        onClick={() => handleDelete(params.row.id)}
                    >
                        <Delete fontSize="small" />
                    </IconButton>
                </Box>
            ),
        },
    ];

    const rows = customers.map((customer, index) => ({
        ...customer,
        sno: index + 1,
    }));

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" fontWeight="bold">
                    Customer Setup
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="outlined"
                        startIcon={<PictureAsPdf />}
                        size="small"
                        onClick={exportToPDF}
                        color="error"
                    >
                        PDF
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<TableChart />}
                        size="small"
                        onClick={exportToExcel}
                        color="success"
                    >
                        Excel
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        size="small"
                        onClick={handleOpen}
                        sx={{
                            background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                        }}
                    >
                        Add Customer
                    </Button>
                </Box>
            </Box>

            <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    pageSize={10}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    disableSelectionOnClick
                    autoHeight
                    density="compact"
                    sx={{
                        border: 'none',
                        '& .MuiDataGrid-cell': {
                            fontSize: '0.85rem',
                        },
                        '& .MuiDataGrid-columnHeaders': {
                            bgcolor: '#f5f7fa',
                            fontSize: '0.85rem',
                            fontWeight: 'bold',
                        },
                    }}
                />
            </Paper>

            {/* Add/Edit Dialog */}
            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: '#1e3c72', color: 'white', fontWeight: 'bold', py: 2 }}>
                    {editMode ? 'Edit Customer' : 'Add New Customer'}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <TextField
                        fullWidth
                        label="Customer Name"
                        size="small"
                        value={currentCustomer.customer_name}
                        onChange={(e) =>
                            setCurrentCustomer({ ...currentCustomer, customer_name: e.target.value })
                        }
                        sx={{ mb: 2 }}
                        required
                    />
                    <TextField
                        fullWidth
                        label="Contact"
                        size="small"
                        value={currentCustomer.contact}
                        onChange={(e) =>
                            setCurrentCustomer({ ...currentCustomer, contact: e.target.value })
                        }
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        fullWidth
                        label="Address"
                        multiline
                        rows={3}
                        size="small"
                        value={currentCustomer.address}
                        onChange={(e) =>
                            setCurrentCustomer({ ...currentCustomer, address: e.target.value })
                        }
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleClose} variant="outlined" size="small">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant="contained"
                        size="small"
                        sx={{
                            background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                        }}
                    >
                        {editMode ? 'Update' : 'Save'}
                    </Button>
                </DialogActions>
            </Dialog>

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

export default CustomerSetup;