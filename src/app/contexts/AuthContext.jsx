import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { authService, api } from '../services/api';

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
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const login = async (email, password) => {
    try {
      // Clear old tokens before new login attempt
      localStorage.removeItem('token');
      localStorage.removeItem('pharmacare_user');

      const response = await authService.login({ email, password });
      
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
      
      toast.success(`Welcome back, ${userData.name}!`);
      return userData;
    } catch (error) {
      console.error("Login error:", error);
      throw new Error(error.message || "Invalid email or password");
    }
  };

  const registerStaff = async (staffData) => {
    try {
      await authService.register(staffData);
      await fetchUsers(); // Refresh list to get real user objects with IDs
      toast.success("Staff member registered successfully");
    } catch (error) {
      toast.error(error.message || "Failed to register staff");
      throw error;
    }
  };

  const deleteStaff = async (id) => {
    try {
      await api.delete(`/api/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success("Staff member removed");
    } catch (error) {
      toast.error(error.message || "Failed to delete staff");
    }
  };

  const updateStaffStatus = async (id, targetStatus) => {
    try {
      // Your backend uses name().equals("Inactive") which implies CamelCase constants like "Active" and "Inactive"
      // Ensure targetStatus is passed correctly as a query param
      await api.patch(`/api/users/${id}/status`, { status: targetStatus });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: targetStatus } : u));
      toast.success(`Status updated to ${targetStatus}`);
    } catch (error) {
      toast.error(error.message || "Failed to update status");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pharmacare_user');
    localStorage.removeItem('token');
    toast.info("Logged out successfully");
  };

  return (
    <AuthContext.Provider value={{
      user,
      users,
      login,
      logout,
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
