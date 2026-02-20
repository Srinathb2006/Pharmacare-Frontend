import React, { useState } from "react";
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  Printer,
  ShoppingCart,
  Info,
  X,
} from "lucide-react";
import { Pagination } from "./Pagination.jsx";
import { useSales } from "../contexts/SalesContext.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useInventory } from "../contexts/InventoryContext.jsx";
import { toast } from "sonner";
import { paymentService } from "../services/api.js";
import { loadRazorpay } from "../utils/razorpay.js";

export function POSInterface() {
  const { user } = useAuth();
  const { addSale } = useSales();
  const { inventoryData, deductStock } = useInventory();
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showReceipt, setShowReceipt] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentBill, setCurrentBill] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filteredMedicines = inventoryData.filter(
    (m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.batchNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (medicine) => {
    const existing = cart.find((i) => i.id === medicine.id);
    if (existing) {
      if (existing.quantity < medicine.quantity) {
        setCart(
          cart.map((i) =>
            i.id === medicine.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        );
      } else {
        toast.error("Stock limit reached for this item");
      }
    } else {
      setCart([...cart, { ...medicine, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, delta) => {
    const item = cart.find(i => i.id === id);
    const medicine = inventoryData.find(m => m.id === id);

    if (delta > 0 && item.quantity >= medicine.quantity) {
      toast.error("Stock limit reached");
      return;
    }

    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((i) => i.id !== id));
  };

  const subtotal = cart.reduce((s, i) => s + Number(i.unitPrice || i.price || 0) * i.quantity, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const generateBill = async () => {
    if (!cart.length) {
      toast.error("Empty transaction details");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      toast.error("Customer info required");
      return;
    }

    setIsProcessing(true);
    try {
      const res = await loadRazorpay();
      if (!res) {
        toast.error("Razorpay SDK failed to load. Are you online?");
        setIsProcessing(false);
        return;
      }

      // 1. Create bill first to get reference ID
      const bill = await addSale(total, user?.id, cart, { name: customerName, phone: customerPhone });

      // 2. Create Razorpay Order on backend
      const order = await paymentService.createOrder({
        amount: total,
        currency: "INR",
        referenceId: bill.id.toString(),
        type: "CUSTOMER"
      });

      const options = {
        key: "rzp_test_SHGySvKW6ccU4C",
        amount: order.amount * 100, // Amount in paise
        currency: order.currency || "INR",
        name: "PharmaCare",
        description: `Bill Payment - #${bill.id}`,
        order_id: order.razorpayOrderId,
        handler: async (response) => {
          try {
            // 3. Verify payment on backend
            await paymentService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });

            toast.success("Payment Successful!");
            await deductStock(cart);
            setCurrentBill(bill);
            setShowReceipt(true);
          } catch (err) {
            toast.error("Payment verification failed: " + err.message);
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: customerName,
          contact: customerPhone
        },
        theme: {
          color: "#10b981"
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            toast.info("Payment cancelled");
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      toast.error(error.message || "Failed to process payment");
      setIsProcessing(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const resetCart = () => {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setShowReceipt(false);
  };

  const pagedMedicines = filteredMedicines.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className="p-4 md:p-8 bg-slate-50 min-h-screen text-slate-700 font-sans flex flex-col gap-6 md:gap-10">


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10 items-start">
        <div className="lg:col-span-2 flex flex-col gap-6 md:gap-10">
          <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/40">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Medicine Search</h3>
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-80">
                  <Search size={18} className="absolute top-1/2 left-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by Name or batch number..."
                    className="w-full h-14 pl-14 pr-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all placeholder:text-slate-300"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button className="h-14 px-6 bg-slate-900 text-white rounded-2xl flex items-center gap-3 font-bold text-[0.65rem] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">
                  <Barcode size={20} />
                  Scanner
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-[2rem] border border-slate-50">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-6 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Medicine Name</th>
                    <th className="px-8 py-6 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest text-center whitespace-nowrap">Price</th>
                    <th className="px-8 py-6 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest text-center whitespace-nowrap">Stock</th>
                    <th className="px-8 py-6 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest text-center whitespace-nowrap">Expiry</th>
                    <th className="px-8 py-6 text-[0.7rem] font-bold text-slate-400 uppercase tracking-widest text-right whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {pagedMedicines.map((m) => (
                    <tr key={m.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="font-bold text-slate-900">{m.name}</div>
                        <div className="text-[0.6rem] font-bold text-blue-500 uppercase tracking-widest mt-1">Batch: {m.batchNo}</div>
                      </td>
                      <td className="px-8 py-6 text-center text-sm font-bold text-slate-900 uppercase">₹{Number(m.unitPrice || m.price || 0).toFixed(2)}</td>
                      <td className="px-8 py-6 text-center">
                        <span className={`px-3 py-1 rounded-xl text-[0.65rem] font-bold uppercase tracking-widest border whitespace-nowrap ${m.quantity < 50 ? "bg-rose-50 text-rose-500 border-rose-100" : "bg-blue-50 text-blue-500 border-blue-100"
                          }`}>
                          {m.quantity} Unit
                        </span>
                      </td>
                      <td className="px-8 py-6 text-center text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{m.expiryDate || m.expiry}</td>
                      <td className="px-8 py-6 text-right">
                        <button
                          className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all active:scale-90 shadow-sm shadow-emerald-50 ml-auto"
                          onClick={() => addToCart(m)}
                        >
                          <Plus size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 border-t border-slate-50 pt-8">
              <Pagination
                currentPage={currentPage}
                totalItems={filteredMedicines.length}
                rowsPerPage={rowsPerPage}
                onPageChange={setCurrentPage}
                onRowsPerPageChange={(rows) => {
                  setRowsPerPage(rows);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 md:gap-10">
          <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight mb-8">Customer Details</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest ml-1">Customer Name</label>
                <input
                  className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all placeholder:text-slate-300"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter Customer Name..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest ml-1">Customer Phone</label>
                <input
                  type="tel"
                  className="w-full h-14 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all placeholder:text-slate-300"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91-00000-00000"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40 flex flex-col min-h-[400px] md:min-h-[500px]">
            <div className="flex justify-between items-center mb-10">

              <span className="px-4 py-1.5 text-black  text-[1.2rem] font-bold uppercase tracking-widest whitespace-nowrap">  Cart Items({cart.length}) </span>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-2 max-h-[400px] scrollbar-hide">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300 border-2 border-dashed border-slate-100 rounded-[2rem]">
                  <ShoppingCart size={60} className="mb-4 opacity-10" />
                  <div className="text-[0.65rem] font-bold uppercase tracking-[0.2em]">Empty Cart</div>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="p-5 bg-slate-50 border border-slate-100 rounded-[2rem] group hover:border-emerald-200 transition-all flex flex-col gap-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate uppercase tracking-tight">{item.name}</div>
                        <div className="text-[0.6rem] font-bold text-slate-400 uppercase tracking-widest mt-1">₹{Number(item.unitPrice || item.price || 0).toFixed(2)} / Unit</div>
                      </div>
                      <button
                        className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 bg-white p-1.5 rounded-xl border border-slate-100">
                        <button
                          className="w-10 h-10 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-all"
                          onClick={() => updateQuantity(item.id, -1)}
                        >
                          <Minus size={18} />
                        </button>
                        <span className="w-10 text-center text-sm font-bold text-slate-900 tabular-nums">{item.quantity}</span>
                        <button
                          className="w-10 h-10 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-all"
                          onClick={() => updateQuantity(item.id, 1)}
                        >
                          <Plus size={18} />
                        </button>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-700">₹{(Number(item.unitPrice || item.price || 0) * item.quantity).toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="mt-10 space-y-4 pt-10 border-t-4 border-double border-slate-50">
                <div className="flex justify-between text-[0.65rem] font-bold text-slate-400 uppercase tracking-[0.2em]">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[0.65rem] font-bold text-slate-400 uppercase tracking-[0.2em]">
                  <span> Tax (5%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 mt-6 shadow-sm shadow-emerald-50">
                  <span className="text-[0.7rem] font-bold text-emerald-600 uppercase tracking-[0.3em]">Total Amount</span>
                  <span className="text-2xl font-bold text-emerald-700 tracking-tighter">₹{total.toFixed(2)}</span>
                </div>
              </div>
            )}

            <button
              className={`mt-10 w-full h-16 flex items-center justify-center rounded-2xl font-bold text-[0.7rem] uppercase tracking-[0.3em] transition-all active:scale-[0.98] ${!cart.length || !customerName || !customerPhone || isProcessing
                ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                : 'bg-slate-900 text-white hover:bg-slate-800 shadow-2xl shadow-slate-200'
                }`}
              onClick={generateBill}
              disabled={!cart.length || !customerName || !customerPhone || isProcessing}
            >
              {isProcessing ? "Processing..." : "Generate Bill"}
            </button>
          </div>
        </div>
      </div>

      {showReceipt && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-6 animate-in fade-in duration-200">
          <div id="printable-receipt" className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-50 bg-slate-50/50">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                    <Printer size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">Bill Receipt</h2>
                    <p className="text-[0.65rem] font-bold text-emerald-500 tracking-widest uppercase mt-0.5">PharmaCare</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Bill ID</span>
                  <div className="text-sm font-bold text-slate-900">#{currentBill?.id || "N/A"}</div>
                </div>
              </div>
            </div>

            <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto print:max-h-none print:overflow-visible">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Customer Name</span>
                  <div className="text-base font-bold text-slate-900">{customerName}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Customer Phone</span>
                  <div className="text-base font-bold text-slate-900">{customerPhone}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Handling Staff</span>
                  <div className="text-base font-bold text-slate-900">{user?.name || "Pharmacist"}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Payment Mode</span>
                  <div className="text-base font-bold text-emerald-600">Razorpay (Online)</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Date & Time</span>
                  <div className="text-base font-bold text-slate-900">
                    {currentBill?.paymentDate 
                      ? new Date(currentBill.paymentDate).toLocaleString() 
                      : new Date().toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Items Purchased</span>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between items-start">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-400 font-bold mt-1">₹{Number(item.unitPrice || item.price || 0).toFixed(2)} × {item.quantity}</div>
                      </div>
                      <span className="text-sm font-bold text-slate-900">₹{(Number(item.unitPrice || item.price || 0) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm font-bold text-slate-400">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-400">
                  <span>Tax (5%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                  <span className="text-sm font-bold text-emerald-600 uppercase tracking-wide">Total Amount</span>
                  <span className="text-2xl font-bold text-emerald-700">₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-50 flex gap-4 print:hidden">
              <button
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200"
                onClick={printReceipt}
              >
                <Printer size={20} />
                Print Receipt
              </button>
              <button
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl"
                onClick={resetCart}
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