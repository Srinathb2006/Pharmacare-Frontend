import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { toast } from 'sonner';

const SalesContext = createContext(undefined);

export function SalesProvider({ children }) {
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
            // Mapping to your Dashboard and Reports controllers
            const summary = await api.get('/api/dashboard/summary');
            // Mocking the chart data if not available in summary, or you can fetch specifically
            setSalesData(summary.monthlySales || []);
            setTotalSales(summary.totalSales || 0);
            setTotalTransactions(summary.totalTransactions || 0);
            setStaffSales(summary.staffSales || {});
        } catch (error) {
            console.error('Failed to fetch sales stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const addSale = async (amount, userId, items, customerInfo) => {
        try {
            // Matching your BillingController.checkout(CheckoutRequest)
            const checkoutData = {
                customerName: customerInfo.name,
                customerPhone: customerInfo.phone,
                items: items.map(item => ({
                    medicineId: String(item.id),
                    medicineName: item.name,
                    price: Number(item.unitPrice || item.price || 0),
                    quantity: Number(item.quantity)
                }))
            };

            console.log("Sending checkoutData:", JSON.stringify(checkoutData, null, 2));
            const bill = await api.post('/api/billing/checkout', checkoutData);
            
            await fetchSalesStats();
            toast.success(`Bill generated: #${bill.id}`);
            return bill;
        } catch (error) {
            toast.error(error.message || 'Failed to process checkout');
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
