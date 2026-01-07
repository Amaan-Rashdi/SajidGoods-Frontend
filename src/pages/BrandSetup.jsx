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
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Switch,
} from '@mui/material';
import { Add, Edit, Delete, Visibility, DeleteOutline, PictureAsPdf, TableChart, Search } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import API from '../api/axios';

const BrandSetup = () => {
    const [brands, setBrands] = useState([]);
    const [open, setOpen] = useState(false);
    const [sizesOpen, setSizesOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [sizeSearchTerm, setSizeSearchTerm] = useState('');
    const [currentBrand, setCurrentBrand] = useState({
        id: null,
        brand_name: '',
        sizes: [],
    });
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [editingSizes, setEditingSizes] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchBrands();
    }, []);

    const fetchBrands = async () => {
        try {
            const response = await API.get('/brands');
            setBrands(response.data);
        } catch (error) {
            showSnackbar('Failed to fetch brands', 'error');
        }
    };

    const handleOpen = () => {
        setEditMode(false);
        setCurrentBrand({
            id: null,
            brand_name: '',
            sizes: [{ size: '', sheets: '', ptks: '', weight: '', gram: '', is_active: true }],
        });
        setOpen(true);
    };

    const handleEdit = (brand) => {
        setEditMode(true);
        setCurrentBrand({
            ...brand,
            sizes: brand.sizes.length > 0 ? brand.sizes : [{ size: '', sheets: '', ptks: '', weight: '', gram: '', is_active: true }],
        });
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setCurrentBrand({ id: null, brand_name: '', sizes: [] });
    };

    const handleViewSizes = (brand) => {
        setSelectedBrand(brand);
        setEditingSizes(brand.sizes || []);
        setSizesOpen(true);
    };

    const handleAddSize = () => {
        setCurrentBrand({
            ...currentBrand,
            sizes: [
                ...currentBrand.sizes,
                { size: '', sheets: '', ptks: '', weight: '', gram: '', is_active: true },
            ],
        });
    };

    const handleAddSizeInView = () => {
        setEditingSizes([
            ...editingSizes,
            { size: '', sheets: '', ptks: '', weight: '', gram: '', is_active: true, brand_id: selectedBrand.id },
        ]);
    };

    const handleSizeChange = (index, field, value) => {
        const updatedSizes = [...currentBrand.sizes];
        updatedSizes[index][field] = value;
        setCurrentBrand({ ...currentBrand, sizes: updatedSizes });
    };

    const handleEditSizeChange = (index, field, value) => {
        const updatedSizes = [...editingSizes];
        updatedSizes[index][field] = value;
        setEditingSizes(updatedSizes);
    };

    const handleRemoveSize = (index) => {
        const updatedSizes = currentBrand.sizes.filter((_, i) => i !== index);
        setCurrentBrand({ ...currentBrand, sizes: updatedSizes });
    };

    const handleRemoveEditingSize = (index) => {
        const updatedSizes = editingSizes.filter((_, i) => i !== index);
        setEditingSizes(updatedSizes);
    };

    const handleSave = async () => {
        try {
            if (editMode) {
                await API.put(`/brands/${currentBrand.id}`, currentBrand);
                showSnackbar('Brand updated successfully', 'success');
            } else {
                await API.post('/brands', currentBrand);
                showSnackbar('Brand created successfully', 'success');
            }
            fetchBrands();
            handleClose();
        } catch (error) {
            showSnackbar('Operation failed', 'error');
        }
    };

    const handleSaveSizes = async () => {
        try {
            await API.put(`/brands/${selectedBrand.id}`, {
                brand_name: selectedBrand.brand_name,
                sizes: editingSizes
            });
            showSnackbar('Sizes updated successfully', 'success');
            fetchBrands();
            setSizesOpen(false);
        } catch (error) {
            showSnackbar('Update failed', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this brand?')) {
            try {
                await API.delete(`/brands/${id}`);
                showSnackbar('Brand deleted successfully', 'success');
                fetchBrands();
            } catch (error) {
                showSnackbar('Delete failed', 'error');
            }
        }
    };

    const handleDeleteSize = async (sizeId) => {
        if (window.confirm('Are you sure you want to delete this size?')) {
            try {
                await API.delete(`/brands/size/${sizeId}`);
                showSnackbar('Size deleted successfully', 'success');
                fetchBrands();
                const updatedSizes = editingSizes.filter(s => s.id !== sizeId);
                setEditingSizes(updatedSizes);
            } catch (error) {
                showSnackbar('Delete failed', 'error');
            }
        }
    };

    const exportBrandsToPDF = () => {
        const doc = new jsPDF();
        doc.text('Brand List', 14, 15);
        doc.autoTable({
            head: [['S.No', 'Brand Code', 'Brand Name', 'Total Sizes']],
            body: brands.map((brand, index) => [
                index + 1,
                brand.brand_code,
                brand.brand_name,
                brand.sizes?.length || 0,
            ]),
            startY: 25,
        });
        doc.save('brands.pdf');
        showSnackbar('PDF exported successfully', 'success');
    };

    const exportBrandsToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(
            brands.map((brand, index) => ({
                'S.No': index + 1,
                'Brand Code': brand.brand_code,
                'Brand Name': brand.brand_name,
                'Total Sizes': brand.sizes?.length || 0,
            }))
        );
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Brands');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(data, 'brands.xlsx');
        showSnackbar('Excel exported successfully', 'success');
    };

    const exportSizesToPDF = () => {
        if (!selectedBrand) return;
        const doc = new jsPDF();
        doc.text(`Sizes for ${selectedBrand.brand_name} (${selectedBrand.brand_code})`, 14, 15);
        doc.autoTable({
            head: [['#', 'Size', 'Sheets', 'Ptks', 'Weight', 'Gram', 'Status']],
            body: editingSizes.map((size, index) => [
                index + 1,
                size.size,
                size.sheets,
                size.ptks,
                size.weight,
                size.gram,
                size.is_active ? 'Active' : 'Inactive',
            ]),
            startY: 25,
        });
        doc.save(`${selectedBrand.brand_code}_sizes.pdf`);
        showSnackbar('PDF exported successfully', 'success');
    };

    const exportSizesToExcel = () => {
        if (!selectedBrand) return;
        const worksheet = XLSX.utils.json_to_sheet(
            editingSizes.map((size, index) => ({
                '#': index + 1,
                'Size': size.size,
                'Sheets': size.sheets,
                'Ptks': size.ptks,
                'Weight': size.weight,
                'Gram': size.gram,
                'Status': size.is_active ? 'Active' : 'Inactive',
            }))
        );
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sizes');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(data, `${selectedBrand.brand_code}_sizes.xlsx`);
        showSnackbar('Excel exported successfully', 'success');
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const columns = [
        { field: 'sno', headerName: 'S.No', width: 80 },
        { field: 'brand_code', headerName: 'Brand Code', width: 130 },
        { field: 'brand_name', headerName: 'Brand Name', width: 250, flex: 1 },
        {
            field: 'sizes_count',
            headerName: 'Sizes',
            width: 120,
            align: 'center',
            renderCell: (params) => (
                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Visibility fontSize="small" />}
                    onClick={() => handleViewSizes(params.row)}
                    sx={{ fontSize: '0.7rem' }}
                >
                    {params.row.sizes?.length || 0}
                </Button>
            ),
        },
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

    const rows = brands.map((brand, index) => ({
        ...brand,
        sno: index + 1,
        sizes_count: brand.sizes?.length || 0,
    }));
const filteredSizes = editingSizes.filter((size) =>
    size.size?.toLowerCase().includes(sizeSearchTerm.toLowerCase()) ||
    size.sheets?.toString().includes(sizeSearchTerm) ||
    size.ptks?.toString().includes(sizeSearchTerm) ||
    size.weight?.toString().includes(sizeSearchTerm) ||
    size.gram?.toString().includes(sizeSearchTerm)
);

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" fontWeight="bold">
                    Brand Setup
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="outlined"
                        startIcon={<PictureAsPdf />}
                        size="small"
                        onClick={exportBrandsToPDF}
                        color="error"
                    >
                        PDF
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<TableChart />}
                        size="small"
                        onClick={exportBrandsToExcel}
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
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                        }}
                    >
                        Add Brand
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

            {/* Add/Edit Brand Dialog */}
            <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
                <DialogTitle sx={{ bgcolor: '#f5576c', color: 'white', fontWeight: 'bold', py: 1.5 }}>
                    {editMode ? 'Edit Brand' : 'Add New Brand'}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <TextField
                        fullWidth
                        label="Brand Name"
                        size="small"
                        value={currentBrand.brand_name}
                        onChange={(e) =>
                            setCurrentBrand({ ...currentBrand, brand_name: e.target.value })
                        }
                        sx={{ mb: 2 }}
                        required
                    />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body1" fontWeight="bold">
                            Sizes
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<Add />}
                            size="small"
                            onClick={handleAddSize}
                        >
                            Add Size
                        </Button>
                    </Box>

                    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>#</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>Size</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>Sheets</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>Ptks</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>Weight</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>Gram</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>Active</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold' }}>Action</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {currentBrand.sizes.map((size, index) => (
                                    <TableRow key={index}>
                                        <TableCell sx={{ fontSize: '0.75rem', py: 0.5 }}>{index + 1}</TableCell>
                                        <TableCell sx={{ py: 0.5 }}>
                                            <TextField
                                                size="small"
                                                placeholder="20x30"
                                                value={size.size}
                                                onChange={(e) =>
                                                    handleSizeChange(index, 'size', e.target.value)
                                                }
                                                sx={{ width: '100px' }}
                                                inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5 }}>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={size.sheets}
                                                onChange={(e) =>
                                                    handleSizeChange(index, 'sheets', e.target.value)
                                                }
                                                sx={{ width: '70px' }}
                                                inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5 }}>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={size.ptks}
                                                onChange={(e) =>
                                                    handleSizeChange(index, 'ptks', e.target.value)
                                                }
                                                sx={{ width: '70px' }}
                                                inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5 }}>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={size.weight}
                                                onChange={(e) =>
                                                    handleSizeChange(index, 'weight', e.target.value)
                                                }
                                                sx={{ width: '70px' }}
                                                inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5 }}>
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={size.gram}
                                                onChange={(e) =>
                                                    handleSizeChange(index, 'gram', e.target.value)
                                                }
                                                sx={{ width: '70px' }}
                                                inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5 }}>
                                            <Switch
                                                checked={size.is_active}
                                                onChange={(e) =>
                                                    handleSizeChange(index, 'is_active', e.target.checked)
                                                }
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell sx={{ py: 0.5 }}>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => handleRemoveSize(index)}
                                            >
                                                <DeleteOutline fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </DialogContent>
                <DialogActions sx={{ p: 1.5 }}>
                    <Button onClick={handleClose} variant="outlined" size="small">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant="contained"
                        size="small"
                        sx={{
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                        }}
                    >
                        {editMode ? 'Update' : 'Save'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* View/Edit Sizes Dialog */}
         {/* View/Edit Sizes Dialog */}
<Dialog open={sizesOpen} onClose={() => {
    setSizesOpen(false);
    setSizeSearchTerm('');
}} maxWidth="lg" fullWidth>
    <DialogTitle sx={{ bgcolor: '#f5576c', color: 'white', fontWeight: 'bold', py: 1.5 }}>
        Sizes for {selectedBrand?.brand_name} ({selectedBrand?.brand_code})
    </DialogTitle>
    <DialogContent sx={{ mt: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, gap: 2 }}>
            <TextField
                size="small"
                placeholder="Search sizes..."
                value={sizeSearchTerm}
                onChange={(e) => setSizeSearchTerm(e.target.value)}
                sx={{ flexGrow: 1, maxWidth: 300 }}
                InputProps={{
                    startAdornment: (
                       <Search fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    ),
                }}
            />
            <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                    variant="outlined"
                    startIcon={<PictureAsPdf />}
                    size="small"
                    onClick={exportSizesToPDF}
                    color="error"
                >
                    PDF
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<TableChart />}
                    size="small"
                    onClick={exportSizesToExcel}
                    color="success"
                >
                    Excel
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<Add />}
                    size="small"
                    onClick={handleAddSizeInView}
                >
                    Add Size
                </Button>
            </Box>
        </Box>

        {editingSizes && editingSizes.length > 0 ? (
            <>
                {filteredSizes.length === 0 ? (
                    <Typography align="center" color="text.secondary" sx={{ py: 4 }}>
                        No sizes match your search
                    </Typography>
                ) : (
                    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 450 }}>
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>#</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>Size</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>Sheets</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>Ptks</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>Weight</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>Gram</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>Active</TableCell>
                                    <TableCell sx={{ fontSize: '0.75rem', py: 0.5, fontWeight: 'bold', bgcolor: '#f5f7fa' }}>Action</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredSizes.map((size, displayIndex) => {
                                    // Get original index for editing
                                    const originalIndex = editingSizes.findIndex(s => s === size);
                                    return (
                                        <TableRow key={originalIndex} hover>
                                            <TableCell sx={{ fontSize: '0.75rem', py: 0.5 }}>{displayIndex + 1}</TableCell>
                                            <TableCell sx={{ py: 0.5 }}>
                                                <TextField
                                                    size="small"
                                                    value={size.size}
                                                    onChange={(e) =>
                                                        handleEditSizeChange(originalIndex, 'size', e.target.value)
                                                    }
                                                    sx={{ width: '100px' }}
                                                    inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5 }}>
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    value={size.sheets}
                                                    onChange={(e) =>
                                                        handleEditSizeChange(originalIndex, 'sheets', e.target.value)
                                                    }
                                                    sx={{ width: '70px' }}
                                                    inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5 }}>
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    value={size.ptks}
                                                    onChange={(e) =>
                                                        handleEditSizeChange(originalIndex, 'ptks', e.target.value)
                                                    }
                                                    sx={{ width: '70px' }}
                                                    inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5 }}>
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    value={size.weight}
                                                    onChange={(e) =>
                                                        handleEditSizeChange(originalIndex, 'weight', e.target.value)
                                                    }
                                                    sx={{ width: '70px' }}
                                                    inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5 }}>
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    value={size.gram}
                                                    onChange={(e) =>
                                                        handleEditSizeChange(originalIndex, 'gram', e.target.value)
                                                    }
                                                    sx={{ width: '70px' }}
                                                    inputProps={{ style: { fontSize: '0.75rem', padding: '4px 8px' } }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5 }}>
                                                <Switch
                                                    checked={size.is_active}
                                                    onChange={(e) =>
                                                        handleEditSizeChange(originalIndex, 'is_active', e.target.checked)
                                                    }
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell sx={{ py: 0.5 }}>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => {
                                                        if (size.id) {
                                                            handleDeleteSize(size.id);
                                                        } else {
                                                            handleRemoveEditingSize(originalIndex);
                                                        }
                                                    }}
                                                >
                                                    <Delete fontSize="small" />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Showing {filteredSizes.length} of {editingSizes.length} sizes
                </Typography>
            </>
        ) : (
            <Typography align="center" color="text.secondary" sx={{ py: 4 }}>
                No sizes added yet
            </Typography>
        )}
    </DialogContent>
    <DialogActions sx={{ p: 1.5 }}>
        <Button onClick={() => {
            setSizesOpen(false);
            setSizeSearchTerm('');
        }} size="small">Close</Button>
        <Button 
            onClick={handleSaveSizes} 
            variant="contained" 
            size="small"
            sx={{
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            }}
        >
            Save Changes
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

export default BrandSetup;