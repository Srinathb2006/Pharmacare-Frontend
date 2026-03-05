import React, { useState, useEffect, useMemo } from "react";
import {
  BarChart3,
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  Award,
  FileText,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { toast } from "sonner";
import { useSales } from "../contexts/SalesContext.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useInventory } from "../contexts/InventoryContext.jsx";
import { reportService, billingService, api } from "../services/api.js";
import { notifyError } from "../../utils/notification.jsx";
import { CustomDropdown } from "./CustomDropdown.jsx";
import { RevenueChart } from "./RevenueChart.jsx";

export function ReportsAnalytics() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { users } = useAuth();
  const { salesData: contextSalesData, totalTransactions: contextTotalTxns, totalSales: contextTotalSales, staffSales } = useSales();
  const { inventoryData } = useInventory();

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

  const [tab, setTab] = useState("sales");
  const [dateFrom, setDateFrom] = useState("2026-01-01");
  // Use local date instead of UTC to avoid "previous day" bug in early morning
  const getLocalDateString = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  const [dateTo, setDateTo] = useState(getLocalDateString());
  const [reportType, setReportType] = useState("SALES");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState(null);

  const [bills, setBills] = useState([]);
  const [billsLoading, setBillsLoading] = useState(false);
  const [billsError, setBillsError] = useState(null);

  const [expiringMedicines, setExpiringMedicines] = useState([]);
  const [expiryLoading, setExpiryLoading] = useState(false);

  const [staffPerformance, setStaffPerformance] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState(null);
  const [apiTotalSales, setApiTotalSales] = useState(null);

  const salesData = contextSalesData && contextSalesData.length > 0 ? contextSalesData : sampleSalesData;

  const { totalSales, avgTicket, totalTransactionCount, enhancedSalesData } = useMemo(() => {
    const paidBills = bills.filter(bill => {
      const status = (bill.status || '').toUpperCase();
      return !status || status === 'PAID';
    });

    const calculatedSales = paidBills.reduce((sum, bill) => {
      const amount = bill.totalAmount || bill.amount || bill.total || bill.price || 0;
      return sum + Number(amount);
    }, 0);

    // If report range includes today, we can use the context live data as a floor
    const todayStr = getLocalDateString();
    const isTodayInRange = dateTo >= todayStr;

    let finalSales = apiTotalSales !== null ? apiTotalSales : calculatedSales;
    if (isTodayInRange && contextTotalSales > finalSales) {
      finalSales = contextTotalSales;
    }

    const txnCount = Math.max(paidBills.length, isTodayInRange ? contextTotalTxns : 0);
    const avg = txnCount > 0 ? finalSales / txnCount : 0;

    const enhanced = (salesData || []).map(item => ({
      ...item,
      staffTotal: finalSales
    }));

    return {
      totalSales: finalSales,
      avgTicket: avg,
      totalTransactionCount: txnCount,
      enhancedSalesData: enhanced
    };
  }, [bills, salesData, apiTotalSales, contextTotalSales, contextTotalTxns, dateTo]);

  const expiryReport = expiringMedicines.map(item => ({
    medicine: item.name,
    batch: item.batchNo,
    expiry: item.expiryDate || item.expiry || item.expirationDate,
    quantity: item.quantity,
    value: item.quantity * (item.unitPrice || item.price || 0)
  }));

  const revenueChartData = useMemo(() => {
    return (salesData || []).map(item => ({
      month: item.month,
      amount: item.sales || 0
    }));
  }, [salesData]);

  const fetchBills = async () => {
    try {
      setBillsLoading(true);
      setBillsError(null);

      const data = await billingService.getBills();

      console.log('Bills Data:', data);
      if (Array.isArray(data)) {
        setBills(data);
      } else {
        console.warn('Bills response is not an array:', data);
        setBills([]);
      }
    } catch (error) {
      console.error('Error fetching bills:', error);
      if (error?.message?.includes('401')) {
        notifyError('Session expired. Please login again.');
      } else {
        setBillsError(error.message || 'Failed to load bills');
        notifyError('Failed to load bills data');
      }
    } finally {
      setBillsLoading(false);
    }
  };

  const fetchExpiringMedicines = async () => {
    try {
      setExpiryLoading(true);
      const data = await api.get('/api/medicines/expiring-soon');
      console.log('Expiring medicines data:', data);
      if (Array.isArray(data)) {
        setExpiringMedicines(data);
      } else {
        setExpiringMedicines([]);
      }
    } catch (error) {
      console.error('Error fetching expiring medicines:', error);
      setExpiringMedicines([]);
    } finally {
      setExpiryLoading(false);
    }
  };

  const fetchStaffPerformance = async () => {
    try {
      setStaffLoading(true);
      setStaffError(null);
      const data = await reportService.getStaffPerformance();
      console.log('Staff Performance Data:', data);
      if (Array.isArray(data)) {
        setStaffPerformance(data);
      } else {
        setStaffPerformance([]);
      }
    } catch (error) {
      console.error('Error fetching staff performance:', error);
      setStaffError(error.message || 'Failed to load staff performance');
      setStaffPerformance([]);
    } finally {
      setStaffLoading(false);
    }
  };

  useEffect(() => {
  const fetchForRange = async () => {
    try {
      console.log(`Fetching reports for range: ${dateFrom} to ${dateTo}`);

      const billsData = await billingService.getPaidBillsByDate(dateFrom, dateTo);

      console.log("Report Bills received:", billsData);

      if (Array.isArray(billsData)) {
        setBills(billsData);
      } else {
        setBills([]);
      }

    } catch (e) {
      console.error("Range fetch failed:", e);
    }
  };

  fetchForRange();
  fetchExpiringMedicines();
  fetchStaffPerformance();

}, [dateFrom, dateTo]);

  const handleGenerateReport = async () => {
    try {
      setIsGenerating(true);
      setGenerateError(null);

      const fromDate = new Date(dateFrom);
      const toDate = new Date(dateTo);

      if (fromDate > toDate) {
        throw new Error("From date must be before to date");
      }

      // Fetch specific analytics data
      try {
        const totalSalesRes = await reportService.getTotalSales({
          from: dateFrom,
          to: dateTo
        });
        console.log('Total Sales from API:', totalSalesRes);
        if (typeof totalSalesRes === 'number') {
          setApiTotalSales(totalSalesRes);
        }
      } catch (e) {
        console.warn('Failed to fetch total sales directly:', e);
        setApiTotalSales(null); // Fallback to calculation
      }

      // Fetch bills for detail calculation
      const billsData = await billingService.getPaidBillsByDate(dateFrom, dateTo);
      if (Array.isArray(billsData)) {
        setBills(billsData);
      }

      // Also trigger PDF export
      const blob = await reportService.exportReport(reportType, fromDate, toDate);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${reportType.toLowerCase()}-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Report generated and dashboard updated successfully");
    } catch (error) {
      const errorMsg = error.message || 'Failed to generate report';
      setGenerateError(errorMsg);
      toast.error(errorMsg);
      console.error('Generate report error:', error);
      if (errorMsg.includes('403')) {
        toast.error("Internal service access denied. Please contact admin.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const pharmacists = users.filter(u => u.role === "pharmacist");
  const maxSales = Math.max(...Object.values(staffSales), 60000);

  return (
    <div className="p-4 md:p-8 bg-slate-50 min-h-screen text-slate-700 font-sans flex flex-col gap-6 md:gap-10">
      <div className="text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-none">Intelligence Hub</h1>
        <p className="text-slate-500 font-medium mt-3 uppercase tracking-widest text-[0.65rem] leading-none">Precision Analytics & Performance Audits</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50">
        <CustomDropdown
          label="Report Type"
          options={[
            { value: 'SALES', label: 'Sales Report' },
            { value: 'PROFIT', label: 'Profit Report' },
            { value: 'EXPIRY', label: 'Expiry Report' }
          ]}
          value={reportType}
          onChange={setReportType}
        />

        <div className="space-y-2">
          <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Date From</label>
          <input
            type="date"
            className="w-full h-14 px-5 bg-white border-2 border-emerald-500 rounded-2xl text-sm font-bold text-slate-900 cursor-pointer hover:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-lg"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest ml-1">Date To</label>
          <input
            type="date"
            className="w-full h-14 px-5 bg-white border-2 border-emerald-500 rounded-2xl text-sm font-bold text-slate-900 cursor-pointer hover:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-lg"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>

        <div className="flex items-end">
          <button
            onClick={handleGenerateReport}
            disabled={isGenerating}
            className="w-full h-14 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-2xl font-black text-[0.65rem] uppercase tracking-[0.2em] shadow-xl shadow-emerald-200 hover:from-emerald-700 hover:to-emerald-600 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {generateError && (
        <div className="px-6 py-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-700 font-semibold">
          {generateError}
        </div>
      )}

      <div className="flex items-center gap-2 p-1.5 bg-slate-200/50 rounded-xl md:rounded-2xl w-full sm:w-fit overflow-x-auto scrollbar-hide">
        {["sales", "profit", "expiry", isAdmin && "staff"].filter(Boolean).map((t) => (
          <button
            key={t}
            className={`px-6 md:px-8 py-2.5 md:py-3 rounded-lg md:rounded-xl text-[0.65rem] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${tab === t
              ? "bg-white text-emerald-600 shadow-sm shadow-slate-200"
              : "text-slate-500 hover:text-slate-900"
              }`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "sales" && (
        <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 flex items-center gap-6 shadow-sm shadow-slate-200/50 hover:shadow-xl transition-all group">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-50 group-hover:scale-110 transition-transform">
                <DollarSign size={28} />
              </div>
              <div>
                <div className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest leading-none">Total Sales</div>
                <div className="text-2xl font-black text-slate-900 tracking-tight mt-1">₹{totalSales.toLocaleString()}</div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 flex items-center gap-6 shadow-sm shadow-slate-200/50 hover:shadow-xl transition-all group">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-50 group-hover:scale-110 transition-transform">
                <TrendingUp size={28} />
              </div>
              <div>
                <div className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest leading-none">Total Transactions</div>
                <div className="text-2xl font-black text-slate-900 tracking-tight mt-1">{Math.round(totalTransactionCount).toLocaleString()}</div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 flex items-center gap-6 shadow-sm shadow-slate-200/50 hover:shadow-xl transition-all group">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-50 group-hover:scale-110 transition-transform">
                <BarChart3 size={28} />
              </div>
              <div>
                <div className="text-[0.65rem] font-black text-slate-400 uppercase tracking-widest leading-none">Average Ticket</div>
                <div className="text-2xl font-black text-slate-900 tracking-tight mt-1">₹{avgTicket.toFixed(0)}</div>
              </div>
            </div>
          </div>

          <RevenueChart revenueData={revenueChartData} />

          {isAdmin && staffPerformance.length > 0 && (
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/30">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Staff Performance Summary</h3>
                <div className="text-[0.6rem] font-black text-slate-300 uppercase tracking-[0.2em]">All Time Stats</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-200">
                  <div className="text-[0.6rem] font-bold text-emerald-600 uppercase tracking-widest mb-2">All Staff Total Sales</div>
                  <div className="text-2xl font-black text-emerald-700">₹{staffPerformance.reduce((sum, s) => sum + s.totalSales, 0).toFixed(2)}</div>
                </div>
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                  <div className="text-[0.6rem] font-bold text-blue-600 uppercase tracking-widest mb-2">Number of Staff</div>
                  <div className="text-2xl font-black text-blue-700">{staffPerformance.length}</div>
                </div>
                <div className="bg-amber-50 rounded-xl p-6 border border-amber-200">
                  <div className="text-[0.6rem] font-bold text-amber-600 uppercase tracking-widest mb-2">Average Per Staff</div>
                  <div className="text-2xl font-black text-amber-700">₹{(staffPerformance.reduce((sum, s) => sum + s.totalSales, 0) / staffPerformance.length).toFixed(2)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "profit" && (
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/30 animate-in fade-in duration-500">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Profitability Analysis</h3>
            <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[0.6rem] font-black uppercase tracking-widest border border-blue-100">Profit vs Sales</span>
          </div>
          <ResponsiveContainer width="100%" height={450}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#cbd5e1' }} dy={15} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#cbd5e1' }} />
              <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontWeight: 900, textTransform: 'uppercase', fontSize: '10px' }} />
              <Line type="monotone" dataKey="sales" stroke="#059669" strokeWidth={4} dot={false} />
              <Line type="monotone" dataKey="profit" stroke="#0ea5e9" strokeWidth={4} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {tab === "expiry" && (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/30 overflow-hidden animate-in fade-in duration-500">
          <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Medicines Expiring Soon</h3>
            <span className="px-4 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-[0.6rem] font-black uppercase tracking-widest border border-rose-100">Expiry Alert</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="px-10 py-5 text-[0.7rem] font-black text-slate-400 uppercase tracking-widest">Medicine Name</th>
                  <th className="px-10 py-5 text-[0.7rem] font-black text-slate-400 uppercase tracking-widest text-center">Batch Number</th>
                  <th className="px-10 py-5 text-[0.7rem] font-black text-slate-400 uppercase tracking-widest text-center">Expiry Date</th>
                  <th className="px-10 py-5 text-[0.7rem] font-black text-slate-400 uppercase tracking-widest text-center">Quantity</th>
                  <th className="px-10 py-5 text-[0.7rem] font-black text-slate-400 uppercase tracking-widest text-right">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {expiryReport.map((m) => (
                  <tr key={m.batch} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-10 py-6 font-bold text-slate-900">{m.medicine}</td>
                    <td className="px-10 py-6 text-center text-[0.65rem] font-black text-blue-500 uppercase tracking-widest">{m.batch}</td>
                    <td className="px-10 py-6 text-center text-sm font-bold text-rose-500">{m.expiry}</td>
                    <td className="px-10 py-6 text-center text-sm font-bold text-slate-600 underline decoration-slate-200 underline-offset-4">{m.quantity} Unit</td>
                    <td className="px-10 py-6 text-right text-sm font-black text-slate-900">₹{m.value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "staff" && isAdmin && (
        <div className="animate-in fade-in duration-500">
          <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/30 mb-10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Staff Performance Metrics</h3>
                <p className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest mt-2">All Time Staff Performance</p>
              </div>
              <span className="px-4 py-1.5 bg-amber-50 text-amber-600 rounded-xl text-[0.6rem] font-black uppercase tracking-widest border border-amber-100">
                {staffPerformance.length} Staff Members
              </span>
            </div>

            {staffLoading && (
              <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin" />
                  <p className="text-sm font-bold text-slate-500">Loading staff performance data...</p>
                </div>
              </div>
            )}

            {staffError && !staffLoading && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
                <p className="text-sm font-bold text-rose-600">{staffError}</p>
                <button
                  onClick={fetchStaffPerformance}
                  className="mt-4 px-4 py-2 bg-rose-500 text-white rounded-lg text-sm font-bold hover:bg-rose-600 transition-all"
                >
                  Retry
                </button>
              </div>
            )}

            {!staffLoading && !staffError && staffPerformance.length === 0 && (
              <div className="bg-slate-50 rounded-2xl p-10 text-center border border-slate-100">
                <FileText size={32} className="mx-auto text-slate-300 mb-3" />
                <p className="text-sm font-bold text-slate-500">No staff performance data available for this period</p>
              </div>
            )}

            {!staffLoading && !staffError && staffPerformance.length > 0 && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-lg p-8">
                  <h4 className="text-lg font-black text-slate-900 mb-6">Staff Sales Performance Chart</h4>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={staffPerformance}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis
                        dataKey="staffName"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fontWeight: 900, fill: '#cbd5e1' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fontWeight: 900, fill: '#cbd5e1' }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '20px',
                          border: 'none',
                          boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                          padding: '20px'
                        }}
                        formatter={(value) => `₹${value.toFixed(2)}`}
                      />
                      <Legend />
                      <Bar dataKey="totalSales" fill="#059669" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-lg">
                  <h4 className="text-lg font-black text-slate-900 mb-8">Performance Breakdown</h4>
                  <div className="space-y-6">
                    {staffPerformance.map((staff, index) => {
                      const maxSales = Math.max(...staffPerformance.map(s => s.totalSales));
                      const percentage = (staff.totalSales / maxSales) * 100;

                      return (
                        <div key={index} className="bg-gradient-to-r from-slate-50 to-white p-6 rounded-xl border border-slate-100 hover:shadow-lg transition-all">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-black text-sm shadow-lg">
                                {index + 1}
                              </div>
                              <div>
                                <div className="text-sm font-black text-slate-900">{staff.staffName}</div>
                                <div className="text-[0.6rem] font-bold text-slate-400 uppercase tracking-widest">Lifetime Sales</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-black text-emerald-600">₹{staff.totalSales.toFixed(2)}</div>
                              <div className="text-[0.6rem] font-bold text-slate-400 uppercase">{percentage.toFixed(0)}%</div>
                            </div>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700 ease-out shadow-lg"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
