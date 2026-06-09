import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import SplashScreen from "./components/SplashScreen";
import LoginScreen from "./components/LoginScreen";
import RegisterScreen from "./components/RegisterScreen";
import DashboardScreen from "./components/DashboardScreen";
import AddTransactionScreen from "./components/AddTransactionScreen";
import TransactionsScreen from "./components/TransactionsScreen";
import ReportsScreen from "./components/ReportsScreen";
import SettingsScreen from "./components/SettingsScreen";
import authService from "./services/authService";
import databaseService from "./services/databaseService";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem("splash_shown");
  });

  const checkAuthStatus = () => {
    const authStatus = authService.isAuthenticated();
    if (authStatus !== isAuthenticated) {
      setIsAuthenticated(authStatus);
    }
  };

  useEffect(() => {
    const initApp = async () => {
      await databaseService.initDatabase();
      checkAuthStatus();
      setIsReady(true);
    };
    initApp();
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      checkAuthStatus();
    };

    window.addEventListener("storage", handleStorageChange);

    const interval = setInterval(() => {
      checkAuthStatus();
    }, 1000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  const handleSplashFinish = () => {
    sessionStorage.setItem("splash_shown", "true");
    setShowSplash(false);
  };

  if (!isReady) {
    if (sessionStorage.getItem("splash_shown")) {
      return (
        <div className="w-full h-full min-h-screen bg-white dark:bg-slate-900" />
      );
    }
    return <SplashScreen onFinish={handleSplashFinish} duration={2000} />;
  }

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} duration={2000} />;
  }

  return (
    <div className="w-full h-full min-h-screen md:flex md:items-center md:justify-center md:bg-gray-100">
      <div className="w-full h-full md:h-[85vh] md:max-w-md md:shadow-2xl md:rounded-3xl md:border md:border-gray-200 overflow-hidden bg-white flex flex-col relative">
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                !isAuthenticated ? <LoginScreen /> : <Navigate to="/" replace />
              }
            />
            <Route
              path="/register"
              element={
                !isAuthenticated ? (
                  <RegisterScreen />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/"
              element={
                isAuthenticated ? (
                  <DashboardScreen />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/add-transaction"
              element={
                isAuthenticated ? (
                  <AddTransactionScreen />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/transactions"
              element={
                isAuthenticated ? (
                  <TransactionsScreen />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/reports"
              element={
                isAuthenticated ? (
                  <ReportsScreen />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/settings"
              element={
                isAuthenticated ? (
                  <SettingsScreen />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>
        </BrowserRouter>
      </div>
    </div>
  );
}

export default App;
