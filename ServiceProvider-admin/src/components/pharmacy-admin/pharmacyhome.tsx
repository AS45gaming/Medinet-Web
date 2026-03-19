import React, { useState } from "react";
import Pharmacysidebar from "./pharmacysidebar";
import { PharmacyProvider, usePharmacyContext } from "./PharmacyContext";
import { User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import Pharmacydashboard from "../../components/pharmacy-admin/dashboard";
import PharmacyProfilePage from "../../components/pharmacy-admin/pharmacyprofile";
import ProductBookingDashboard from "../../components/pharmacy-admin/productbookingdashboard";
import ProductUpdatePage from "../../components/pharmacy-admin/productupdate";

const navLinkClasses = (path: string, currentPath: string) =>
  `text-sm font-medium transition-colors ${
    currentPath === path
      ? "text-indigo-600 font-semibold"
      : "text-gray-600 hover:text-indigo-500"
  }`;

const PharmacyAdminContent = () => {
  const { activeItem } = usePharmacyContext();
  const location = useLocation();

  const renderActiveSection = () => {
    switch (activeItem) {
      case "Dashboard":
        return <Pharmacydashboard />;
      case "Product Booking":
        return <ProductBookingDashboard />;
      case "Product Update":
        return <ProductUpdatePage />;
      case "Profile":
        return <PharmacyProfilePage />;
      default:
        return <Pharmacydashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Pharmacysidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-64">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {activeItem === "Dashboard"
                  ? "Pharmacy Dashboard"
                  : activeItem}
              </h1>
              <p className="text-gray-600 text-sm">
                {activeItem === "Dashboard" &&
                  "Manage your pharmacy dashboard"}
                {activeItem === "Product Booking" &&
                  "Manage pharmacy product bookings"}
                {activeItem === "Product Update" &&
                  "Update pharmacy products and inventory"}
                {activeItem === "Profile" &&
                  "Manage pharmacy profile and settings"}
              </p>
            </div>

            <div className="flex items-center space-x-6">
              {/* Navigation Links */}
              <Link
                to="/service-provider-login"
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors duration-200"
              >
                BACK TO HOME
              </Link>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-6">{renderActiveSection()}</main>
      </div>
    </div>
  );
};

const PharmacyAdmin = () => {
  return (
    <PharmacyProvider>
      <PharmacyAdminContent />
    </PharmacyProvider>
  );
};

export default PharmacyAdmin;