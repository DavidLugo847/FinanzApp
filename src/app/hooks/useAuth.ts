import { useState, useEffect } from "react";
import authService from "../services/authService";
import { User } from "../models/User";

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    setIsAuthenticated(authService.isAuthenticated());
    setUser(authService.getCurrentUser());
    setLoading(false);
  };

  const login = async (correo: string, password: string) => {
    const success = await authService.login(correo, password);
    if (success) {
      setIsAuthenticated(true);
      setUser(authService.getCurrentUser());
    }
    return success;
  };

  const register = async (nombre: string, correo: string, password: string) => {
    const success = await authService.register(nombre, correo, password);
    if (success) {
      return await login(correo, password);
    }
    return false;
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  return { isAuthenticated, user, loading, login, register, logout };
};
