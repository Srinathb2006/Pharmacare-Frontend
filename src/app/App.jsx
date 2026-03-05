import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Pill } from 'lucide-react';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import { PrescriptionProvider } from './contexts/PrescriptionContext.jsx';
import { InventoryProvider } from './contexts/InventoryContext.jsx';
import { SalesProvider } from './contexts/SalesContext.jsx';
import { NotificationProvider, useNotifications } from './contexts/NotificationContext.jsx';
import { LandingPage } from './components/LandingPage.jsx';
import { LoginPage } from './components/LoginPage.jsx';
import { ChangePassword } from './components/ChangePassword.jsx';
import { ForgotPassword } from './components/ForgotPassword.jsx';
import { ResetPassword } from './components/ResetPassword.jsx';
import { setLogoutCallback } from './services/api.js';
import { Sidebar } from './components/Sidebar.jsx';
import { Bell, Trash2, CheckCircle, Clock } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { POSInterface } from './components/POSInterface.jsx';
import { InventoryDashboard } from './components/InventoryDashboard.jsx';
import { SupplierManagement } from './components/SupplierManagement.jsx';
import { PrescriptionManagement } from './components/PrescriptionManagement.jsx';
import { AddPrescription } from './components/AddPrescription.jsx';
import { AddBatch } from './components/AddBatch.jsx';
import { ReportsAnalytics } from './components/ReportsAnalytics.jsx';
import { SettingsPage } from './components/SettingsPage.jsx';
import { StaffManagement } from './components/StaffManagement.jsx';
function Layout() {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, deleteNotification } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const isLandingPage = location.pathname === '/';
  const isLoginPage = location.pathname === '/login';
  const isChangePasswordPage = location.pathname === '/change-password';


  if (isLandingPage || isLoginPage || isChangePasswordPage) {
    return <Outlet />;
  }

  const getCurrentView = () => {
    const path = location.pathname.substring(1);
    if (path === 'admin') return 'dashboard';
    return path;
  };

  const handleViewChange = (viewId) => {
    if (viewId === 'dashboard') {
      navigate('/admin');
    } else {
      navigate(`/${viewId}`);
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden font-sans relative">
      <Sidebar
        currentView={getCurrentView()}
        onViewChange={(viewId) => {
          handleViewChange(viewId);
          setIsMobileSidebarOpen(false);
        }}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Universal Header with Notifications */}
        <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-200 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="hidden lg:flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                <Pill size={16} />
              </div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight capitalize">{getCurrentView()}</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all relative group"
              >
                <Bell size={20} className="group-hover:rotate-12 transition-transform" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 max-h-[32rem] bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-[100] animate-in slide-in-from-top-2 duration-200">
                  <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">Notifications</h3>
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                      {unreadCount} New
                    </span>
                  </div>
                  <div className="overflow-y-auto max-h-[24rem] p-2 space-y-1">
                    {notifications.length === 0 ? (
                      <div className="py-12 text-center">
                        <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Bell size={24} />
                        </div>
                        <p className="text-xs font-bold text-slate-400">All caught up!</p>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`p-4 rounded-2xl transition-all group relative ${!n.read ? 'bg-emerald-50/50' : 'hover:bg-slate-50'}`}
                        >
                          <div className="flex gap-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${!n.read ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                              <Bell size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className={`text-xs font-bold truncate ${!n.read ? 'text-slate-900' : 'text-slate-500'}`}>{n.title}</h4>
                                <span className="text-[10px] font-medium text-slate-400 shrink-0 text-right">
                                  {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : 'Just now'}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed line-clamp-2">{n.message}</p>
                              <div className="flex items-center gap-3 mt-3">
                                {!n.read && (
                                  <button 
                                    onClick={() => markAsRead(n.id)}
                                    className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                                  >
                                    <CheckCircle size={12} /> Mark as read
                                  </button>
                                )}
                                <button 
                                  onClick={() => deleteNotification(n.id)}
                                  className="text-[10px] font-bold text-rose-400 hover:text-rose-600 flex items-center gap-1"
                                >
                                  <Trash2 size={12} /> Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
              <div className="w-9 h-9 bg-slate-900 text-white rounded-xl flex items-center justify-center font-bold text-sm shadow-lg shadow-slate-200">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-slate-900 leading-none">{user?.name || 'User'}</p>
                <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-1">{user?.role || 'Staff'}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>

      {/* Click away listener for notifications */}
      {showNotifications && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowNotifications(false)}
        />
      )}
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'pharmacist') return <Navigate to="/pos" replace />;
    if (user.role === 'inventory') return <Navigate to="/inventory" replace />;
    return <Navigate to="/" replace />;
  }

  return children ? children : <Outlet />;
}

function MainApp() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setLogoutCallback(() => {
      logout();
      navigate('/login', { replace: true });
    });
  }, [logout, navigate]);

  useEffect(() => {
    if (isAuthenticated && (location.pathname === '/' || location.pathname === '/login')) {
      if (user?.role === 'admin') navigate('/admin');
      else if (user?.role === 'pharmacist') navigate('/pos');
      else if (user?.role === 'inventory') navigate('/inventory');
    }
  }, [isAuthenticated, user, navigate, location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<LandingPage onNavigateToLogin={() => navigate('/login')} />} />
      <Route path="/login" element={<LoginPage onNavigateBack={() => navigate('/')} />} />
      <Route path="/change-password" element={<ChangePassword />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/staff" element={<StaffManagement />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>


          <Route element={<ProtectedRoute allowedRoles={['pharmacist']} />}>
            <Route path="/pos" element={<POSInterface />} />
            <Route path="/prescriptions" element={<PrescriptionManagement />} />
            <Route path="/prescriptions/add" element={<AddPrescription />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['inventory']} />}>
            <Route path="/inventory" element={<InventoryDashboard />} />
            <Route path="/inventory/add-batch" element={<AddBatch />} />
            <Route path="/suppliers" element={<SupplierManagement />} />
          </Route>

          <Route path="/reports" element={<ReportsAnalytics />} />

        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <PrescriptionProvider>
          <InventoryProvider>
            <SalesProvider>
              <Toaster position="top-right" richColors />
              <MainApp />
            </SalesProvider>
          </InventoryProvider>
        </PrescriptionProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
