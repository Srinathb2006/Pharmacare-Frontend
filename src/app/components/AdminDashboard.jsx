import React from "react";
import {
  DollarSign,
  Package,
  AlertTriangle,
  TrendingDown,
  Users,
  Activity,
  TrendingUp,
  ArrowUpRight,
  MoreVertical,
  Calendar,
  Filter,
  Download
} from "lucide-react";
import { useSales } from "../contexts/SalesContext.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useInventory } from "../contexts/InventoryContext.jsx";
import { api } from "../services/api.js";
import { useState, useEffect, useMemo } from "react";
import { RevenueChart } from "./RevenueChart.jsx";

export function AdminDashboard() {
  const { users: rawUsers } = useAuth();
  const users = Array.isArray(rawUsers) ? rawUsers : [];
  const { salesData: contextSalesData } = useSales();
  const { inventoryData } = useInventory();
  const [expiringMedicines, setExpiringMedicines] = useState([]);
  const [bills, setBills] = useState([]);
  const [billsLoading, setBillsLoading] = useState(false);

  const sampleSalesData = [
    { month: 'Jan', sales: 45000 },
    { month: 'Feb', sales: 52000 },
    { month: 'Mar', sales: 48000 },
    { month: 'Apr', sales: 61000 },
    { month: 'May', sales: 55000 },
    { month: 'Jun', sales: 67000 },
    { month: 'Jul', sales: 72000 },
    { month: 'Aug', sales: 68000 },
    { month: 'Sep', sales: 75000 },
    { month: 'Oct', sales: 82000 },
    { month: 'Nov', sales: 88000 },
    { month: 'Dec', sales: 95000 }
  ];

  const salesData = contextSalesData && contextSalesData.length > 0 ? contextSalesData : sampleSalesData;

  const { totalSalesAmount, totalTransactionCount, avgTicketValue } = useMemo(() => {
    const paidBills = bills.filter(bill => {
      const status = (bill.status || '').toUpperCase();
      return status === 'PAID' || status === '';
    });

    const sales = paidBills.reduce((sum, bill) => {
      const amount = bill.totalAmount || bill.amount || bill.total || 0;
      return sum + Number(amount);
    }, 0);
    const txnCount = paidBills.length;
    const avgTicket = txnCount > 0 ? sales / txnCount : 0;

    console.log('Metrics Calculated:', { paidBills: txnCount, totalSales: sales, avgTicket });

    return {
      totalSalesAmount: sales,
      totalTransactionCount: txnCount,
      avgTicketValue: avgTicket
    };
  }, [bills]);

  const totalProducts = inventoryData.length;

  const fetchBills = async () => {
    setBillsLoading(true);
    try {
      const billsData = await api.get('/api/billing');
      console.log('Bills fetched:', billsData);
      setBills(Array.isArray(billsData) ? billsData : []);
    } catch (error) {
      console.error('Error fetching bills:', error);
      setBills([]);
    } finally {
      setBillsLoading(false);
    }
  };

  const fetchExpiringMedicines = async () => {
    try {
      const expiryData = await api.get('/api/medicines/expiring-soon');
      console.log('Expiring medicines:', expiryData);
      setExpiringMedicines(Array.isArray(expiryData) ? expiryData : []);
    } catch (error) {
      console.error('Error fetching expiring medicines:', error);
      setExpiringMedicines([]);
    }
  };

  useEffect(() => {
    fetchBills();
    fetchExpiringMedicines();

    const interval = setInterval(() => {
      fetchBills();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const nearExpiryCount = expiringMedicines.length;

  const revenueChartData = useMemo(() => {
    return (salesData || []).map(item => ({
      month: item.month,
      amount: item.sales || 0
    }));
  }, [salesData]);

  console.log('Dashboard Metrics:', { totalSalesAmount, totalTransactionCount, avgTicketValue, nearExpiryCount });

  return (
    <div className="p-4 md:p-6 bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100/50 min-h-screen flex flex-col gap-8 text-slate-800">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Pharmacy Overview</h1>
          <p className="text-slate-500 text-[0.95rem] tracking-wide">Welcome back, Admin. Here's what's happening today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="group bg-white p-6 rounded-[1.25rem] border border-slate-200/80 flex items-center gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-200/50 cursor-pointer">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100/50 text-emerald-600 shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
            <DollarSign size={24} className="group-hover:scale-110 transition-transform duration-300" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-500 mb-1 tracking-wide">Total Revenue</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">₹{totalSalesAmount.toLocaleString()}</span>
              <span className="text-[0.75rem] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 bg-emerald-100 text-emerald-700 shadow-sm">
                <ArrowUpRight size={14} /> 12%
              </span>
            </div>
          </div>
        </div>

        <div className="group bg-white p-6 rounded-[1.25rem] border border-slate-200/80 flex items-center gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10 hover:border-blue-200/50 cursor-pointer">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100/50 text-blue-600 shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
            <Package size={24} className="group-hover:scale-110 transition-transform duration-300" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-500 mb-1 tracking-wide">Total Products</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">{totalProducts.toLocaleString()}</span>
              <span className="text-[0.75rem] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 bg-emerald-100 text-emerald-700 shadow-sm">
                <ArrowUpRight size={14} /> {((totalProducts / 100) * 4).toFixed(0)}%
              </span>
            </div>
          </div>
        </div>

        <div className="group bg-white p-6 rounded-[1.25rem] border border-slate-200/80 flex items-center gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 hover:border-amber-200/50 cursor-pointer">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100/50 text-amber-600 shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
            <AlertTriangle size={24} className="group-hover:scale-110 transition-transform duration-300" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-500 mb-1 tracking-wide">Near Expiry</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">{nearExpiryCount}</span>
              <span className="text-[0.75rem] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 bg-red-100 text-red-700 shadow-sm">
                {nearExpiryCount > 0 ? 'Action Required' : 'All Clear'}
              </span>
            </div>
          </div>
        </div>

        <div className="group bg-white p-6 rounded-[1.25rem] border border-slate-200/80 flex items-center gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 hover:border-violet-200/50 cursor-pointer">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-violet-50 to-violet-100/50 text-violet-600 shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-300">
            <Users size={24} className="group-hover:scale-110 transition-transform duration-300" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-500 mb-1 tracking-wide">Total Users</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">{users.length}</span>
              <span className="text-[0.75rem] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 bg-emerald-100 text-emerald-700 shadow-sm">
                +{users.filter(u => u.status === "Active").length} Active
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <RevenueChart revenueData={revenueChartData} />
      </div>

      <div className="bg-white rounded-[1.25rem] border border-slate-200/80 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="p-6 flex justify-between items-center border-b border-slate-100">
          <h3 className="text-[1.125rem] font-bold text-slate-800 tracking-tight">Staff Management</h3>
        </div>

        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-left px-6 py-3.5 bg-gradient-to-r from-slate-50 to-slate-100/50 text-slate-600 text-[0.75rem] font-bold uppercase tracking-wider">Member</th>
                <th className="text-left px-6 py-3.5 bg-gradient-to-r from-slate-50 to-slate-100/50 text-slate-600 text-[0.75rem] font-bold uppercase tracking-wider">Role</th>
                <th className="text-left px-6 py-3.5 bg-gradient-to-r from-slate-50 to-slate-100/50 text-slate-600 text-[0.75rem] font-bold uppercase tracking-wider">Joined</th>
                <th className="text-left px-6 py-3.5 bg-gradient-to-r from-slate-50 to-slate-100/50 text-slate-600 text-[0.75rem] font-bold uppercase tracking-wider">Status</th>
                <th className="px-6 py-3.5 bg-gradient-to-r from-slate-50 to-slate-100/50"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((staff) => (
                <tr key={staff.id} className="group hover:bg-slate-50/70 transition-all duration-200 hover:shadow-sm cursor-pointer">
                  <td className="px-6 py-4 border-b border-slate-100/50 align-middle">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all duration-200">{staff.name[0]}</div>
                      <div className="flex flex-col">
                        <div className="font-bold text-slate-900 text-sm tracking-wide">{staff.name}</div>
                        <div className="text-slate-500 text-[0.8125rem] tracking-wide">{staff.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 border-b border-slate-100/50 align-middle">
                    <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-[0.75rem] font-semibold tracking-wide shadow-sm">
                      {staff.role.charAt(0).toUpperCase() + staff.role.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 border-b border-slate-100/50 align-middle">
                    <div className="text-slate-500 text-sm tracking-wide">{staff.joinDate || 'Jan 2024'}</div>
                  </td>
                  <td className="px-6 py-4 border-b border-slate-100/50 align-middle">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-[0.75rem] font-bold tracking-wide shadow-sm ${(staff.status || 'Active').toLowerCase() === 'active'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                      }`}>
                      {staff.status || 'Active'}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

