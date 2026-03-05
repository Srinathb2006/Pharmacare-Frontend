import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, api } from '../services/api';
import { notifySuccess, notifyError, notifyInfo } from '../../utils/notification.jsx';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('pharmacare_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const data = await api.get('/api/users');
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUsers([]);
    }
  };

  const login = async (email, password) => {
    try {
      // Clear old tokens before new login attempt
      localStorage.removeItem('token');
      localStorage.removeItem('pharmacare_user');

      const response = await authService.login({ email, password });
      
      if (response.firstLogin) {
        return { firstLogin: true, email };
      }
      
      const { token, role, name, id } = response;
      
      const userData = {
        id,
        name,
        email,
        role: String(role).toLowerCase()
      };
      
      localStorage.setItem('token', token);
      localStorage.setItem('pharmacare_user', JSON.stringify(userData));
      setUser(userData);
      
      notifySuccess(`Welcome back, ${userData.name}!`);
      return userData;
    } catch (error) {
      console.error("Login error:", error);
      throw new Error(error.message || "Invalid email or password");
    }
  };

  const changePassword = async (email, newPassword) => {
    try {
      await api.post('/api/users/change-password', {
        email,
        newPassword
      });
      return true;
    } catch (error) {
      console.error("Change password error:", error);
      throw new Error(error.message || "Failed to change password");
    }
  };

  const forgotPassword = async (email) => {
    try {
      const response = await api.post('/api/auth/forgot-password', { email });
      return response;
    } catch (error) {
      console.error("Forgot password error:", error);
      throw new Error(error.message || "Failed to process forgot password request");
    }
  };

  const resetPassword = async (token, newPassword) => {
    try {
      const response = await api.post('/api/auth/reset-password', {
        token,
        newPassword
      });
      return response;
    } catch (error) {
      console.error("Reset password error:", error);
      throw new Error(error.message || "Failed to reset password");
    }
  };

  const registerStaff = async (staffData) => {
    try {
      await authService.register(staffData);
      await fetchUsers(); // Refresh list to get real user objects with IDs
      notifySuccess("Staff member registered successfully");
    } catch (error) {
      notifyError(error.message || "Failed to register staff");
      throw error;
    }
  };

  const deleteStaff = async (id) => {
    try {
      await api.delete(`/api/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      notifySuccess("Staff member removed");
    } catch (error) {
      notifyError(error.message || "Failed to delete staff");
    }
  };

  const updateStaffStatus = async (id, targetStatus) => {
    try {
      // Your backend uses name().equals("Inactive") which implies CamelCase constants like "Active" and "Inactive"
      // Ensure targetStatus is passed correctly as a query param
      await api.patch(`/api/users/${id}/status`, { status: targetStatus });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: targetStatus } : u));
      notifySuccess(`Status updated to ${targetStatus}`);
    } catch (error) {
      notifyError(error.message || "Failed to update status");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pharmacare_user');
    localStorage.removeItem('token');
    notifyInfo("Logged out successfully");
  };

  return (
    <AuthContext.Provider value={{
      user,
      users,
      login,
      logout,
      changePassword,
      forgotPassword,
      resetPassword,
      registerStaff,
      deleteStaff,
      updateStaffStatus,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
