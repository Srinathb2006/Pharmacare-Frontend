import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

const SalesContext = createContext(undefined);

export function SalesProvider({ children }) {
    const { user } = useAuth();
    const [salesData, setSalesData] = useState([]);
    const [totalSales, setTotalSales] = useState(0);
    const [totalTransactions, setTotalTransactions] = useState(0);
    const [staffSales, setStaffSales] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSalesStats();
    }, []);

    const fetchSalesStats = async () => {
        setLoading(true);
        try {
            let totalTxns = 0;

            try {
                const summary = await api.get('/api/dashboard/summary');
                setSalesData(Array.isArray(summary.monthlySales) ? summary.monthlySales : []);
                setTotalSales(summary.totalSales || 0);
                setTotalTransactions(summary.totalTransactions || 0);
                setStaffSales(summary.staffSales || {});
            } catch (summaryError) {
                console.warn('Dashboard summary endpoint not available, fetching from reports:', summaryError);

                try {
                    const staffData = await api.get('/api/reports/staff-performance');
                    if (Array.isArray(staffData) && staffData.length > 0) {
                        const totalStaffSales = staffData.reduce((sum, staff) => sum + staff.totalSales, 0);
                        const totalBills = staffData.reduce((sum, staff) => sum + (staff.billCount || 0), 0);

                        setTotalSales(totalStaffSales);
                        setTotalTransactions(totalBills);
                        setSalesData([]);
                        setStaffSales({});
                    }
                } catch (error) {
                    console.error('Failed to fetch from reports:', error);
                    setTotalSales(0);
                    setTotalTransactions(0);
                }
            }
        } finally {
            setLoading(false);
        }
    };

    const addSale = async (amount, userId, items, customerInfo) => {
        try {
            const checkoutData = {
                customerName: customerInfo.name,
                customerPhone: customerInfo.phone,
                staffName: user?.name,
                staffId: String(user?.id),
                items: items.map(item => ({
                    medicineId: String(item.id),
                    medicineName: item.name,
                    price: Number(item.unitPrice || item.price || 0),
                    quantity: Number(item.quantity)
                }))
            };

            console.log("Sending checkoutData:", JSON.stringify(checkoutData, null, 2));
            const bill = await api.post('/api/billing/checkout', checkoutData);

            const addedAmount = Number(amount);
            setTotalSales(prev => prev + addedAmount);
            setTotalTransactions(prev => prev + 1);

            try {
                const summary = await api.get('/api/dashboard/summary');
                setTotalSales(prev => Math.max(prev, summary.totalSales || 0));
                setTotalTransactions(prev => Math.max(prev, summary.totalTransactions || 0));
                setSalesData(Array.isArray(summary.monthlySales) ? summary.monthlySales : []);
                setStaffSales(summary.staffSales || {});
            } catch (summaryError) {
                console.warn('Dashboard summary update failed, staying with local tally:', summaryError);
            }
            toast.success(`Bill generated: #${bill.id}`);
            return bill;
        } catch (error) {
            const errorMessage = error.message || 'Failed to process checkout';
            if (errorMessage.includes('401') || errorMessage.includes('Unauthorized') || errorMessage.includes('Auth')) {
                toast.error('Session expired. Please login again to continue.');
                localStorage.removeItem('token');
                localStorage.removeItem('pharmacare_user');
            } else {
                toast.error(errorMessage);
            }
            throw error;
        }
    };

    const avgTicket = totalTransactions > 0 ? totalSales / totalTransactions : 0;

    return (
        <SalesContext.Provider value={{
            salesData,
            totalSales,
            totalTransactions,
            staffSales,
            avgTicket,
            loading,
            addSale,
            refreshSales: fetchSalesStats
        }}>
            {children}
        </SalesContext.Provider>
    );
}

export function useSales() {
    const context = useContext(SalesContext);
    if (context === undefined) {
        throw new Error('useSales must be used within a SalesProvider');
    }
    return context;
}
