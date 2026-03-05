import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { toast } from 'sonner';

const InventoryContext = createContext(undefined);

export function InventoryProvider({ children }) {
    const [inventoryData, setInventoryData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/medicines');
            setInventoryData(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch inventory:', error);
            toast.error('Failed to load inventory data');
        } finally {
            setLoading(false);
        }
    };

    const addBatch = async (newBatch) => {
        try {
            const addedMedicine = await api.post('/api/medicines', newBatch);
            await fetchInventory(); // Refresh to get the correct structure from backend
            toast.success('Medicine added successfully');
            return addedMedicine;
        } catch (error) {
            toast.error(error.message || 'Failed to add medicine');
            throw error;
        }
    };

    const deductStock = async (items) => {
        try {
            // Processing items one by one or via a bulk endpoint if available
            // Based on your controller, deductStock takes one item at a time or a request
            for (const item of items) {
                await api.post('/api/medicines/deduct', {
                    medicineId: item.id,
                    quantity: item.quantity
                });
            }
            await fetchInventory();
        } catch (error) {
            console.error('Failed to deduct stock:', error);
        }
    };

    const deleteBatch = async (batchNo) => {
        try {
            await api.delete(`/api/medicines/batch/${batchNo}`);
            setInventoryData(prev => prev.filter(item => item.batchNo !== batchNo));
            toast.success('Batch removed');
        } catch (error) {
            toast.error(error.message || 'Failed to delete batch');
        }
    };

    return (
        <InventoryContext.Provider value={{
            inventoryData,
            loading,
            addBatch,
            deductStock,
            deleteBatch,
            refreshInventory: fetchInventory
        }}>
            {children}
        </InventoryContext.Provider>
    );
}

export function useInventory() {
    const context = useContext(InventoryContext);
    if (context === undefined) {
        throw new Error('useInventory must be used within an InventoryProvider');
    }
    return context;
}

