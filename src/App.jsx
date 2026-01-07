import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CssBaseline } from '@mui/material';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CustomerSetup from './pages/CustomerSetup';
import BrandSetup from './pages/BrandSetup';
import ArrivalVoucher from './pages/ArrivalVoucher';
import ArrivalVoucherListing from './pages/ArrivalVoucherListing';
function App() {
    return (
        <AuthProvider>
            <CssBaseline />
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/*"
                        element={
                            <PrivateRoute>
                                <Layout>
                                    <Routes>
                                        <Route path="/dashboard" element={<Dashboard />} />
                                        <Route path="/customers" element={<CustomerSetup />} />
                                        <Route path="/brands" element={<BrandSetup />} />
                                    <Route path="/arrival-voucher" element={<ArrivalVoucher />} />
<Route path="/arrival-voucher-listing" element={<ArrivalVoucherListing />} />
                                        <Route path="/" element={<Navigate to="/dashboard" />} />
                                    </Routes>
                                </Layout>
                            </PrivateRoute>
                        }
                    />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;