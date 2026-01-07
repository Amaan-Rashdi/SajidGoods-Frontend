import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Paper,
    TextField,
    IconButton,
    Alert,
    Snackbar,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import { Add, Edit, Delete, Visibility, PictureAsPdf, TableChart } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import API from '../api/axios';

const ArrivalVoucherListing = () => {
    const navigate = useNavigate();
    const [vouchers, setVouchers] = useState([]);
    const [filteredVouchers, setFilteredVouchers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [selectedVoucher, setSelectedVoucher] = useState(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchVouchers();
    }, []);

    useEffect(() => {
        filterVouchers();
    }, [searchTerm, dateFilter, vouchers]);

    const fetchVouchers = async () => {
        try {
            const response = await API.get('/arrival-vouchers');
            console.log("date",JSON.stringify(response.data))
            setVouchers(response.data);
        } catch (error) {
            showSnackbar('Failed to fetch vouchers', 'error');
        }
    };

    const filterVouchers = () => {
        let filtered = [...vouchers];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(v =>
                v.lot_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                v.party_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                v.brand_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                v.voucher_number?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Date filter
        if (dateFilter) {
            filtered = filtered.filter(v => v.voucher_date === dateFilter);
        }

        setFilteredVouchers(filtered);
    };

    const handleView = async (id) => {
        try {
            const response = await API.get(`/arrival-vouchers/${id}`);
            setSelectedVoucher(response.data);
            setPreviewOpen(true);
        } catch (error) {
            showSnackbar('Failed to load voucher details', 'error');
        }
    };

    const handleEdit = (id) => {
        navigate(`/arrival-voucher?edit=${id}`);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this voucher?')) {
            try {
                await API.delete(`/arrival-vouchers/${id}`);
                showSnackbar('Voucher deleted successfully', 'success');
                fetchVouchers();
            } catch (error) {
                showSnackbar('Delete failed', 'error');
            }
        }
    };

    const handlePrint = () => {
        window.print();
    };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Arrival Vouchers List', 14, 15);
    doc.autoTable({
        head: [['#', 'Date', 'Lot No', 'Party', 'Brand', 'Quantity', 'Grams']],
        body: filteredVouchers.map((voucher, index) => [
            index + 1,
            voucher.voucher_date ? new Date(voucher.voucher_date).toLocaleDateString('en-GB') : 'N/A',
            voucher.lot_number,
            voucher.party_name,
            voucher.brand_name,
            voucher.total_quantity,
            parseFloat(voucher.total_grams || 0).toFixed(2)
        ]),
        startY: 25,
    });
    doc.save('arrival_vouchers.pdf');
    showSnackbar('PDF exported successfully', 'success');
};

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
        filteredVouchers.map((voucher, index) => ({
            '#': index + 1,
            'Date': voucher.voucher_date ? new Date(voucher.voucher_date).toLocaleDateString('en-GB') : 'N/A',
            'Voucher No': voucher.voucher_number,
            'Lot No': voucher.lot_number,
            'Party': voucher.party_name,
            'Brand': voucher.brand_name,
            'Quantity': voucher.total_quantity,
            'Grams': parseFloat(voucher.total_grams || 0).toFixed(2),
        }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Arrival Vouchers');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, 'arrival_vouchers.xlsx');
    showSnackbar('Excel exported successfully', 'success');
};

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

  const columns = [
    { field: 'sno', headerName: '#', width: 70 },
    { 
        field: 'voucher_date', 
        headerName: 'Date', 
        width: 120,
        renderCell: (params) => {
            if (!params.value) return 'N/A';
            try {
                const date = new Date(params.value);
                if (isNaN(date.getTime())) return 'Invalid Date';
                return date.toLocaleDateString('en-GB'); // DD/MM/YYYY
            } catch (error) {
                return 'Invalid Date';
            }
        }
    },
    { field: 'lot_number', headerName: 'Lot No', width: 120 },
    { field: 'party_name', headerName: 'Party', width: 180, flex: 1 },
    { field: 'brand_name', headerName: 'Brand', width: 150 },
    { 
        field: 'total_grams', 
        headerName: 'Gram', 
        width: 100, 
        align: 'right',
        renderCell: (params) => parseFloat(params.value || 0).toFixed(2)
    },
    { 
        field: 'total_quantity', 
        headerName: 'Quantity', 
        width: 100, 
        align: 'right' 
    },
    {
        field: 'actions',
        headerName: 'Actions',
        width: 150,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
            <Box>
                <IconButton
                    color="success"
                    size="small"
                    onClick={() => handleView(params.row.id)}
                    title="View"
                >
                    <Visibility fontSize="small" />
                </IconButton>
                <IconButton
                    color="primary"
                    size="small"
                    onClick={() => handleEdit(params.row.id)}
                    title="Edit"
                >
                    <Edit fontSize="small" />
                </IconButton>
                <IconButton
                    color="error"
                    size="small"
                    onClick={() => handleDelete(params.row.id)}
                    title="Delete"
                >
                    <Delete fontSize="small" />
                </IconButton>
            </Box>
        ),
    },
];

    const rows = filteredVouchers.map((voucher, index) => ({
        ...voucher,
        sno: index + 1,
    }));

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" fontWeight="bold">
                    Arrival Vouchers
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
                        onClick={() => navigate('/arrival-voucher')}
                        sx={{
                            background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                        }}
                    >
                        Add Voucher
                    </Button>
                </Box>
            </Box>

            {/* Filters */}
            <Paper elevation={2} sx={{ p: 2, mb: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        size="small"
                        placeholder="Search by Lot No, Party, Brand..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        sx={{ flexGrow: 1 }}
                    />
                    <TextField
                        type="date"
                        size="small"
                        label="Filter by Date"
                        InputLabelProps={{ shrink: true }}
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        sx={{ width: 200 }}
                    />
                    {(searchTerm || dateFilter) && (
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                                setSearchTerm('');
                                setDateFilter('');
                            }}
                        >
                            Clear
                        </Button>
                    )}
                </Box>
            </Paper>

            {/* Data Grid */}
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

            {/* Preview Dialog */}
            {selectedVoucher && (
                <Dialog 
                    open={previewOpen} 
                    onClose={() => setPreviewOpen(false)} 
                    maxWidth="md" 
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: 2,
                            '@media print': {
                                boxShadow: 'none',
                                margin: 0,
                                maxWidth: '100%',
                            }
                        }
                    }}
                >
                    <Box sx={{ '@media print': { padding: 2 } }}>
                        <DialogTitle sx={{ 
                            textAlign: 'center', 
                            fontWeight: 'bold', 
                            fontSize: '1.5rem',
                            borderBottom: '2px solid #1e3c72',
                            pb: 2,
                            '@media print': { fontSize: '2rem' }
                        }}>
                            Sajid Goods
                        </DialogTitle>
                        
                        <DialogContent sx={{ mt: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Typography variant="h6" fontWeight="bold">
                                    Arrival Voucher Preview
                                </Typography>
                                <Button
                                    variant="contained"
                                    size="small"
                                    onClick={handlePrint}
                                    sx={{ 
                                        bgcolor: '#424242',
                                        '@media print': { display: 'none' }
                                    }}
                                >
                                    Print
                                </Button>
                            </Box>

                            {/* Voucher Details */}
                            <Box sx={{ 
                                display: 'grid', 
                                gridTemplateColumns: '1fr 1fr 1fr',
                                gap: 2,
                                mb: 3,
                                p: 2,
                                bgcolor: '#f5f7fa',
                                borderRadius: 2
                            }}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight="bold">
                                        Voucher No:
                                    </Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {selectedVoucher.voucher_number}
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight="bold">
                                        Lot No:
                                    </Typography>
                                    <Typography variant="body2" fontWeight="bold" color="#1e3c72">
                                        {selectedVoucher.lot_number}
                                    </Typography>
                                </Box>
                               <Box>
    <Typography variant="caption" color="text.secondary" fontWeight="bold">
        Date:
    </Typography>
    <Typography variant="body2" fontWeight="bold">
        {selectedVoucher.voucher_date 
            ? new Date(selectedVoucher.voucher_date).toLocaleDateString('en-GB')
            : 'N/A'
        }
    </Typography>
</Box>
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight="bold">
                                        Brand:
                                    </Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {selectedVoucher.brand_name}
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="caption" color="text.secondary" fontWeight="bold">
                                        Party:
                                    </Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {selectedVoucher.party_name}
                                    </Typography>
                                </Box>
                            </Box>

                            {selectedVoucher.description && (
                                <Box sx={{ mb: 3, p: 2, bgcolor: '#fff3e0', borderRadius: 2 }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight="bold">
                                        Description:
                                    </Typography>
                                    <Typography variant="body2">
                                        {selectedVoucher.description}
                                    </Typography>
                                </Box>
                            )}

                            {/* Items Table */}
                            <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#1e3c72', color: 'white' }}>
                                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>#</th>
                                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Size</th>
                                            <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #ddd' }}>Gram</th>
                                            <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #ddd' }}>Qty</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedVoucher.items?.map((item, index) => (
                                            <tr key={item.id} style={{ backgroundColor: index % 2 === 0 ? '#f5f7fa' : 'white' }}>
                                                <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{index + 1}</td>
                                                <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{item.size}</td>
                                                <td style={{ padding: '10px', textAlign: 'right', borderBottom: '1px solid #ddd' }}>
                                                    {parseFloat(item.gram).toFixed(2)}
                                                </td>
                                                <td style={{ padding: '10px', textAlign: 'right', borderBottom: '1px solid #ddd' }}>
                                                    {item.quantity}
                                                </td>
                                            </tr>
                                        ))}
                                        <tr style={{ backgroundColor: '#e3f2fd', fontWeight: 'bold' }}>
                                            <td colSpan={2} style={{ padding: '12px', textAlign: 'right', borderTop: '2px solid #1e3c72' }}>
                                                Total
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'right', borderTop: '2px solid #1e3c72', color: '#1e3c72' }}>
                                                {parseFloat(selectedVoucher.total_grams).toFixed(2)}
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'right', borderTop: '2px solid #1e3c72', color: '#1e3c72' }}>
                                                {selectedVoucher.total_quantity}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </Paper>

                            {/* Footer Signatures */}
                            <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                mt: 6,
                                pt: 3,
                                borderTop: '1px dashed #ccc'
                            }}>
                                <Box>
                                    <Typography variant="body2" color="text.secondary">
                                        Prepared By: ___________________
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="body2" color="text.secondary">
                                        Authorized Sign: ___________________
                                    </Typography>
                                </Box>
                            </Box>
                        </DialogContent>

                        <DialogActions sx={{ '@media print': { display: 'none' } }}>
                            <Button onClick={() => setPreviewOpen(false)}>Close</Button>
                        </DialogActions>
                    </Box>
                </Dialog>
            )}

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

            {/* Print Styles */}
            <style>
                {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                        .MuiDialog-root, .MuiDialog-root * {
                            visibility: visible;
                        }
                        .MuiDialog-root {
                            position: absolute;
                            left: 0;
                            top: 0;
                        }
                    }
                `}
            </style>
        </Box>
    );
};

export default ArrivalVoucherListing;