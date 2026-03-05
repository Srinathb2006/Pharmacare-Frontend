import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { toast } from 'sonner';

const PrescriptionContext = createContext(undefined);

export function PrescriptionProvider({ children }) {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPrescriptions();
    }, []);

    const fetchPrescriptions = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/prescriptions');
            setPrescriptions(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch prescriptions:', error);
            setPrescriptions([]);
        } finally {
            setLoading(false);
        }
    };

    const uploadPrescription = async (file, userId, patientInfo) => {
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('userId', userId);
            formData.append('patientName', patientInfo.patientName);
            formData.append('patientId', patientInfo.patientId);
            formData.append('doctorName', patientInfo.doctorName);
            
            // Send medicines as individual entries for Spring List<String> binding
            patientInfo.medicines.forEach(m => formData.append('medicines', m));

            const savedPrescription = await api.postMultipart('/api/prescriptions/upload', formData);
            setPrescriptions((prev) => [...prev, savedPrescription]);
            toast.success('Prescription uploaded successfully');
            return savedPrescription;
        } catch (error) {
            toast.error(error.message || 'Failed to upload prescription');
            throw error;
        }
    };

    const updatePrescriptionStatus = async (id, status) => {
        // Update locally first for better UX
        const normalizedStatus = status.toUpperCase();
        setPrescriptions((prev) =>
            prev.map((rx) => (rx.id === id ? { ...rx, status: normalizedStatus } : rx))
        );

        try {
            // Using @RequestParam: @PutMapping("/{id}/status")
            // This sends status as a query parameter: /api/prescriptions/{id}/status?status=VERIFIED
            await api.put(`/api/prescriptions/${id}/status?status=${normalizedStatus}`, {});
            toast.success(`Prescription ${status.toLowerCase()} successfully`);
        } catch (error) {
            console.error('Backend status update failed:', error);
            toast.error(error.message || 'Failed to sync status with server');
        }
    };

    return (
        <PrescriptionContext.Provider value={{
            prescriptions,
            loading,
            uploadPrescription,
            updatePrescriptionStatus,
            refreshPrescriptions: fetchPrescriptions
        }}>
            {children}
        </PrescriptionContext.Provider>
    );
}

export function usePrescriptions() {
    const context = useContext(PrescriptionContext);
    if (context === undefined) {
        throw new Error('usePrescriptions must be used within a PrescriptionProvider');
    }
    return context;
}

