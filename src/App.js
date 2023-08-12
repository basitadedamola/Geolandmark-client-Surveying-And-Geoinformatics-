import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Index from "./pages/landing/Index";
import AppSignUp from "./pages/auth/AppSignUp";
import Prompt from "./pages/auth/Prompt";
import MarketIndex from "./pages/marketplace/Index";
import Property from "./pages/marketplace/Property";
import { PropertyProvider } from "./contexts/propertyContext";
import { AuthProvider } from "./contexts/authContext";
import AppSignIn from "./pages/auth/AppSignIn";
import { useAuth } from "./contexts/authContext";
import ProductDescription from "./pages/marketplace/ProductDescription";
import Dashboard from "./pages/dashboard/Dashboard";
import Home from "./pages/dashboard/Home";
import Market from "./pages/dashboard/MarketIndex";
import RegisterLand from "./pages/dashboard/RegisterLand";
import Rent from "./pages/dashboard/Rent";
import History from "./pages/dashboard/History";
import Settings from "./pages/dashboard/Settings";
import { DashboardProvider } from "./contexts/dashboardContext";
import BaseMap from "./pages/map/BaseMap";

function App() {
  const [fetchingUser, setFetchingUser] = useState(true);
  const auth = useAuth();
  useEffect(() => {
    const { initUser, user, setUser, logout } = auth;
    const userObj = JSON.parse(localStorage.getItem("user"));
    if (userObj) {
      let expiryDate = new Date(userObj.auth?.expiryDate);
      let todaysDate = new Date();
      if (!user) {
        setUser(userObj);
      }

      if (todaysDate > expiryDate) {
        logout();
      }
    } else {
    }
    setFetchingUser(false);
  }, [auth.user]);

  return (
    <DashboardProvider>
      <Router>
        <div className="font-whyte">
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/register" element={<AppSignUp />} />
            <Route path="/login" element={<AppSignIn />} />
            <Route path="/prompt" element={<Prompt />} />
            <Route path="/marketplace" element={<MarketIndex />} />
            <Route path="/map" element={<BaseMap/>} />
            <Route
              path="/marketplace/:id"
              element={<ProductDescription />}
            />
            <Route
              path="/dashboard/1"
              element={
                <Dashboard>
                  <RegisterLand />
                </Dashboard>
              }
            />
            <Route
              path="/dashboard/2"
              element={
                <Dashboard>
                  <Rent />
                </Dashboard>
              }
            />
          </Routes>
        </div>
      </Router>
    </DashboardProvider>
  );
}

export default App;
