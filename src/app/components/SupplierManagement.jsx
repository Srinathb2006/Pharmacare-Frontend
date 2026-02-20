import React, { useState, useEffect } from "react";
import {
  Truck,
  Plus,
  Phone,
  Mail,
  Trash2,
  Printer,
  X,
  CreditCard
} from "lucide-react";
import { Pagination } from "./Pagination.jsx";
import { toast } from "sonner";
import { api, paymentService } from "../services/api";
import { loadRazorpay } from "../utils/razorpay.js";
import { useAuth } from "../contexts/AuthContext.jsx";

export function SupplierManagement() {
  const { user } = useAuth();
  const [tab, setTab] = useState("suppliers");
  const [showAdd, setShowAdd] = useState(false);
  const [showPO, setShowPO] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [suppliers, setSuppliers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [payments, setPayments] = useState([]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [currentPO, setCurrentPO] = useState(null);
  const [currentPayment, setCurrentPayment] = useState(null);

  useEffect(() => {
    fetchSuppliers();
    fetchOrders();
    fetchPayments();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const data = await api.get('/api/suppliers');
      setSuppliers(data || []);
    } catch (error) {
      console.error("Failed to fetch suppliers:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await api.get('/api/purchase-orders');
      if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      // Fallback to empty if backend is not ready
      setOrders([]);
    }
  };

  const fetchPayments = async () => {
    try {
      const data = await paymentService.getPayments();
      if (Array.isArray(data)) {
        // Only show supplier payments
        setPayments(data.filter(p => p.type === 'SUPPLIER'));
      } else {
        setPayments([]);
      }
    } catch (error) {
      // Gracefully handle if payment service doesn't have a list endpoint yet
      if (!error.message?.includes('404')) {
        console.error("Failed to fetch payments:", error);
      }
      setPayments([]);
    }
  };

  const handlePOPayment = async (po) => {
    setIsProcessing(true);
    try {
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) {
        toast.error("Razorpay SDK failed to load");
        setIsProcessing(false);
        return;
      }

      // Create Razorpay Order
      const order = await paymentService.createOrder({
        amount: po.totalAmount,
        currency: "INR",
        referenceId: po.id.toString(),
        type: "SUPPLIER"
      });

      const supplier = suppliers.find(s => s.id === po.supplierId);

      const options = {
        key: "rzp_test_SHGySvKW6ccU4C",
        amount: order.amount * 100,
        currency: order.currency || "INR",
        name: "PharmaCare Procurement",
        description: `Payment for PO: ${po.poNumber || po.id}`,
        order_id: order.razorpayOrderId,
        handler: async (response) => {
          try {
            await paymentService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });

            // Update PO Status to PAID via PUT /api/purchase-orders/{id}/mark-paid
            try {
              await api.put(`/api/purchase-orders/${po.id}/mark-paid`, {});
            } catch (e) {
              console.error("Status update failed:", e);
              // Fallback to UI update if endpoint missing or failing
              setOrders(prev => prev.map(o => o.id === po.id ? { ...o, status: "PAID" } : o));
            }

            toast.success("Payment successful");
            const paymentDetails = {
              transactionId: response.razorpay_payment_id,
              date: new Date().toLocaleString(),
              amount: po.totalAmount,
              payee: user?.username || user?.name || "Inventory Manager",
              company: supplier?.name || "Unknown Company"
            };
            setCurrentPO(po);
            setCurrentPayment(paymentDetails);
            setShowReceipt(true);
            
            // Proactively update local payments state if fetch might fail
            setPayments(prev => [
              {
                id: response.razorpay_payment_id,
                referenceId: po.id,
                razorpayPaymentId: response.razorpay_payment_id,
                amount: po.totalAmount,
                status: "SUCCESS",
                type: "SUPPLIER",
                createdAt: new Date().toISOString()
              },
              ...prev
            ]);

            fetchOrders();
            fetchPayments();
          } catch (err) {
            toast.error("Verification failed: " + err.message);
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: { color: "#10b981" },
        modal: {
          ondismiss: () => setIsProcessing(false)
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error(error.message || "Failed to initiate payment");
      setIsProcessing(false);
    }
  };

  const handlePrintReceipt = (p, po, supplier) => {
    setCurrentPO(po);
    setCurrentPayment({
      transactionId: p.razorpayPaymentId || p.transactionId || p.id || "PRE-VERIFIED",
      date: p.createdAt ? new Date(p.createdAt).toLocaleString() : (p.date || new Date().toLocaleString()),
      amount: p.amount || po?.totalAmount,
      payee: user?.username || user?.name || "Inventory Manager",
      company: supplier?.name || p.referenceId || "Supplier"
    });
    setShowReceipt(true);
  };
  
  const [newSupplier, setNewSupplier] = useState({ name: "", phone: "", email: "", address: "", margin: "" });
  const [newPO, setNewPO] = useState({ supplierId: "", poNumber: "", totalAmount: "", eta: "", items: "", orderDate: new Date().toISOString().split('T')[0] });

  const handleAddSupplier = async () => {
    if (!newSupplier.name || !newSupplier.phone) {
      toast.error("Please fill required fields");
      return;
    }
    try {
      const added = await api.post('/api/suppliers', {
        ...newSupplier,
        margin: parseFloat(newSupplier.margin) || 0.0,
        status: "Active"
      });
      setSuppliers([...suppliers, added]);
      toast.success("Supplier added successfully");
      setShowAdd(false);
      setNewSupplier({ name: "", phone: "", email: "", address: "", margin: "" });
    } catch (error) {
      toast.error(error.message || "Failed to add supplier");
    }
  };

  const handleCreatePO = async () => {
    if (!newPO.supplierId || !newPO.totalAmount || !newPO.poNumber) {
      toast.error("Please fill required fields");
      return;
    }
    try {
      // Clean totalAmount in case user added ₹ or commas
      const cleanAmount = String(newPO.totalAmount).replace(/[^\d.]/g, '');
      const amount = parseFloat(cleanAmount);
      
      if (isNaN(amount)) {
        toast.error("Invalid amount entered");
        return;
      }

      const order = await api.post('/api/purchase-orders', {
        poNumber: newPO.poNumber,
        supplierId: newPO.supplierId,
        totalAmount: amount,
        orderDate: newPO.orderDate,
        eta: newPO.eta || null,
        items: newPO.items || "", // Back to String as per your entity
        status: "PENDING"
      });
      setOrders([order, ...orders]);
      toast.success("Purchase order created");
      setShowPO(false);
      setNewPO({ supplierId: "", poNumber: "", totalAmount: "", eta: "", items: "", orderDate: new Date().toISOString().split('T')[0] });
    } catch (error) {
      console.error("Failed to create PO:", error);
      const detail = error.message || "Internal server error";
      toast.error(`Creation failed: ${detail}`);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/api/suppliers/${deleteId}`);
      setSuppliers(suppliers.filter(s => s.id !== deleteId));
      toast.success("Supplier deleted");
      setShowDelete(false);
      setDeleteId(null);
    } catch (error) {
      toast.error(error.message || "Failed to delete supplier");
    }
  };

  const handlePay = (paymentId) => {
    setPayments(payments.map(p =>
      p.id === paymentId ? { ...p, status: "Paid", method: "Bank Transfer", date: new Date().toISOString().split('T')[0] } : p
    ));
    toast.success("Payment processed");
  };

  return (
    <div className="p-4 md:p-8 bg-slate-50 min-h-screen text-slate-700 font-sans flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight leading-none">Supplier Hub</h1>
          <p className="text-slate-500 font-medium mt-2">Manage supply chain, procurement, and financial settlements.</p>
        </div>
        <div className="flex items-center gap-1 md:gap-2 p-1 md:p-1.5 bg-slate-200/50 rounded-xl md:rounded-2xl w-full sm:w-fit overflow-x-auto scrollbar-hide">
          {[
            { id: "suppliers", label: "Suppliers" },
            { id: "orders", label: "Purchase Orders" },
            { id: "payments", label: "Payments" }
          ].map(t => (
            <button
              key={t.id}
              className={`px-4 md:px-6 py-2 md:py-2.5 rounded-lg md:rounded-xl text-xs md:text-sm font-bold transition-all whitespace-nowrap ${tab === t.id
                ? "bg-white text-emerald-600 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
                }`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "suppliers" && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-200 group"
              onClick={() => setShowAdd(true)}
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform" />
              Add Supplier
            </button>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden p-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Supplier Name</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Contact Address</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Email</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Margin</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Status</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {suppliers.map(s => (
                    <tr key={s.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                            <Truck size={20} />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 leading-tight">{s.name}</div>
                            <div className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{s.address}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-slate-600">
                        <div className="flex items-center gap-2"><Phone size={14} className="text-slate-300" /> {s.phone || "N/A"}</div>
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-slate-600">
                        <div className="flex items-center gap-2"><Mail size={14} className="text-slate-300" /> {s.email}</div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[0.65rem] font-bold tracking-widest">{(s.margin || 0)}%</span>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <span className={`px-4 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-widest ${(s.status || "Active") === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                          }`}>
                          {s.status || "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-end">
                          <button
                            className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all rounded-xl border border-transparent hover:border-rose-100"
                            onClick={() => {
                              setDeleteId(s.id);
                              setShowDelete(true);
                            }}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-4 pb-4 mt-4">
              <Pagination
                currentPage={1}
                totalItems={suppliers.length}
                rowsPerPage={10}
                onPageChange={() => { }}
                onRowsPerPageChange={() => { }}
              />
            </div>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-200 group"
              onClick={() => setShowPO(true)}
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform" />
              Create Purchase Order
            </button>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden p-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">PO ID</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Supplier Name</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Order Date</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">ETA</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Batch Size</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-right">Total Payable</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Status</th>
                    <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {orders.map(po => {
                    const supplier = suppliers.find(s => s.id === po.supplierId);
                    // Handle both string and array for items
                    const itemCount = Array.isArray(po.items) 
                      ? po.items.length 
                      : (po.items ? po.items.split('\n').filter(line => line.trim()).length : 0);
                    const isPending = String(po.status).toLowerCase() === "pending";
                    return (
                      <tr key={po.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-5 text-[0.65rem] font-bold text-blue-500 uppercase tracking-widest">{po.poNumber || po.id}</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-900">{supplier?.name || "Unknown Supplier"}</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-900 text-center">{po.orderDate}</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-500 text-center italic">{po.eta || "N/A"}</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-600 text-center">{itemCount} Items</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-900 text-right">₹{po.totalAmount?.toLocaleString() || 0}</td>
                        <td className="px-6 py-5 text-center">
                          <span className={`px-4 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-widest ${String(po.status).toLowerCase() === "paid" ? "bg-emerald-100 text-emerald-700" :
                            String(po.status).toLowerCase() === "received" ? "bg-blue-100 text-blue-700" :
                            String(po.status).toLowerCase() === "partial" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"
                            }`}>
                            {po.status || "PENDING"}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-center">
                          {isPending && (
                            <button
                              onClick={() => handlePOPayment(po)}
                              disabled={isProcessing}
                              className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-[0.6rem] font-bold uppercase tracking-widest hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 mx-auto"
                            >
                              <CreditCard size={12} />
                              {isProcessing ? "Processing..." : "Pay Now"}
                            </button>
                          )}
                          {!isPending && String(po.status).toLowerCase() === "paid" && (
                            <button 
                              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all mx-auto flex items-center justify-center"
                              onClick={() => {
                                const p = payments.find(pay => String(pay.referenceId) === String(po.id));
                                handlePrintReceipt(p || {}, po, supplier);
                              }}
                              title="Print Receipt"
                            >
                              <Printer size={16} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "payments" && (
        <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden p-1 md:p-2">
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Transaction ID</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Company Name</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Payee</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Settled On</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-right">Amount</th>
                  <th className="px-6 py-5 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {(() => {
                  // Merge real payments with virtual payments from PAID orders
                  const virtualPayments = orders
                    .filter(o => String(o.status).toLowerCase() === "paid")
                    .map(o => {
                      const exists = payments.some(p => String(p.referenceId) === String(o.id));
                      if (exists) return null;
                      return {
                        id: `v-${o.id}`,
                        referenceId: o.id,
                        razorpayPaymentId: "PRE-VERIFIED",
                        amount: o.totalAmount,
                        status: "SUCCESS",
                        createdAt: o.updatedAt || new Date().toISOString()
                      };
                    })
                    .filter(Boolean);

                  const allPayments = [...payments, ...virtualPayments];

                  return allPayments.map(p => {
                    const po = orders.find(o => String(o.id) === String(p.referenceId));
                    const supplier = suppliers.find(s => s.id === po?.supplierId);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-5 text-[0.6rem] font-bold text-slate-400 uppercase tracking-widest">{p.razorpayPaymentId || p.id}</td>
                        <td className="px-6 py-5 text-sm font-bold text-blue-500">{supplier?.name || p.referenceId}</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-900">{user?.username || user?.name || "Inventory Manager"}</td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-500 text-center">
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "N/A"}
                        </td>
                        <td className="px-6 py-5 text-sm font-bold text-slate-900 text-right">₹{p.amount?.toLocaleString() || 0}</td>
                        <td className="px-6 py-5 text-center">
                          <span className={`px-4 py-1 rounded-full text-[0.6rem] font-bold uppercase tracking-widest ${String(p.status).toLowerCase() === "success" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                            {p.status || "PENDING"}
                          </span>
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10 flex flex-col gap-8 animate-in zoom-in-95 duration-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-none">Register Supplier</h2>
              
            </div>

            <div className="space-y-5">
              <input
                className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                placeholder="Add Supplier Name"
                value={newSupplier.name}
                onChange={e => setNewSupplier({ ...newSupplier, name: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  className="h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                  placeholder="Contact Number"
                  value={newSupplier.phone}
                  onChange={e => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                />
                <input
                  className="h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                  placeholder="Official Email"
                  value={newSupplier.email}
                  onChange={e => setNewSupplier({ ...newSupplier, email: e.target.value })}
                />
              </div>
              <textarea
                className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all resize-none h-32"
                placeholder="Address"
                value={newSupplier.address}
                onChange={e => setNewSupplier({ ...newSupplier, address: e.target.value })}
              />
              <input
                type="number"
                className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                placeholder="Profit margin (%)"
                value={newSupplier.margin}
                onChange={e => setNewSupplier({ ...newSupplier, margin: e.target.value })}
              />
            </div>

            <div className="flex gap-4">
              <button
                className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm shadow-xl shadow-slate-200 transition-all active:scale-95 hover:bg-slate-800"
                onClick={handleAddSupplier}
              >
                Add Supplier
              </button>
              <button
                className="px-8 py-4 bg-white border border-slate-200 text-slate-400 font-bold rounded-2xl transition-all hover:bg-slate-50 active:scale-95"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showPO && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10 flex flex-col gap-8 animate-in zoom-in-95 duration-200">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-none">Create Purchase Order</h2>
             
            </div>

            <div className="space-y-5">
              <input
                className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                placeholder="PO Number (e.g. PO-2024-001)"
                value={newPO.poNumber}
                onChange={e => setNewPO({ ...newPO, poNumber: e.target.value })}
              />
              <select
                className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                value={newPO.supplierId}
                onChange={e => setNewPO({ ...newPO, supplierId: e.target.value })}
              >
                <option value="">Select Supplier</option>
                {suppliers.filter(s => (s.status || "Active") === "Active").map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[0.6rem] font-bold text-slate-400 uppercase ml-2">Order Date</label>
                  <input
                    type="date"
                    className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                    value={newPO.orderDate}
                    onChange={e => setNewPO({ ...newPO, orderDate: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[0.6rem] font-bold text-slate-400 uppercase ml-2">Expected ETA</label>
                  <input
                    type="date"
                    className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                    value={newPO.eta}
                    onChange={e => setNewPO({ ...newPO, eta: e.target.value })}
                  />
                </div>
              </div>
              <textarea
                className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all resize-none h-32"
                placeholder="Enumerate items and required bulk quantities..."
                value={newPO.items}
                onChange={e => setNewPO({ ...newPO, items: e.target.value })}
              />
              <input
                type="number"
                className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                placeholder="Gross PO Value (₹)"
                value={newPO.totalAmount}
                onChange={e => setNewPO({ ...newPO, totalAmount: e.target.value })}
              />
            </div>

            <div className="flex gap-4">
              <button
                className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-emerald-200 transition-all active:scale-95 hover:bg-emerald-700"
                onClick={handleCreatePO}
              >
                Create Order
              </button>
              <button
                className="px-8 py-4 bg-white border border-slate-200 text-slate-400 font-bold rounded-2xl transition-all hover:bg-slate-50 active:scale-95"
                onClick={() => setShowPO(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-200">
          <div className="bg-white max-w-sm rounded-[2.5rem] shadow-2xl p-10 flex flex-col items-center text-center gap-6 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center">
              <Trash2 size={32} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Delete Supplier</h2>
              <p className="text-sm font-medium text-slate-500 mt-2">This action is irreversible and will remove the supplier from central records.</p>
            </div>
            <div className="flex w-full gap-4">
              <button
                className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-rose-200 transition-all active:scale-95 hover:bg-rose-700"
                onClick={confirmDelete}
              >
                Delete
              </button>
              <button
                className="flex-1 py-4 bg-slate-100 text-slate-400 font-bold text-sm rounded-2xl transition-all hover:bg-slate-200 active:scale-95"
                onClick={() => setShowDelete(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {showReceipt && currentPO && currentPayment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[200] p-6 animate-in fade-in duration-200">
          <div id="printable-receipt" className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                    <Printer size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">Procurement Receipt</h2>
                    <p className="text-[0.65rem] font-bold text-emerald-500 tracking-widest uppercase mt-0.5">PharmaCare Inventory</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">PO ID</span>
                  <div className="text-sm font-bold text-slate-900">#{currentPO.poNumber || currentPO.id}</div>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto print:max-h-none print:overflow-visible">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Inventory Manager</span>
                  <div className="text-base font-bold text-slate-900">{currentPayment.payee}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Paid To Company</span>
                  <div className="text-base font-bold text-slate-900">{currentPayment.company}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Payment Mode</span>
                  <div className="text-base font-bold text-emerald-600">Razorpay (Supplier Pay)</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Transaction ID</span>
                  <div className="text-sm font-bold text-slate-900 truncate">{currentPayment.transactionId}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Paid Date & Time</span>
                  <div className="text-base font-bold text-slate-900">{currentPayment.date}</div>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Medicines Received</span>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <pre className="text-sm font-bold text-slate-900 font-sans whitespace-pre-wrap">
                    {currentPO.items || "Bulk Procurement Items"}
                  </pre>
                </div>
              </div>

              <div className="flex justify-between items-center bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                <span className="text-sm font-bold text-emerald-600 uppercase tracking-wide">Total Settlement Amount</span>
                <span className="text-2xl font-bold text-emerald-700">₹{currentPayment.amount.toLocaleString()}</span>
              </div>
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-50 flex gap-4 print:hidden">
              <button
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200"
                onClick={() => window.print()}
              >
                <Printer size={20} />
                Print Receipt
              </button>
              <button
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl"
                onClick={() => setShowReceipt(false)}
              >
                <X size={20} />
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt, #printable-receipt * {
            visibility: visible;
          }
          #printable-receipt {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none !important;
            border: none !important;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}} />
    </div>
  );
}

