import React, { useState } from "react";

import Nurshingsidebar from "./Nurshingsidebar";
import NurshingAdminDashboard from "./dashboard";
import { NursingProvider, useNursingContext } from "./NursingContext";
import Nurshingmanagement from "./nurshingManagement";
import Appointment from "./Appointment";

import { User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navLinkClasses = (path: string, currentPath: string) =>
  `text-sm font-medium transition-colors ${
    currentPath === path
      ? "text-indigo-600 font-semibold"
      : "text-gray-600 hover:text-indigo-500"
  }`;

const NursingAdminContent = () => {
  const { activeItem } = useNursingContext();
  const location = useLocation();

  const renderActiveSection = () => {
    switch (activeItem) {
      case "Dashboard":
        return <NurshingAdminDashboard />;
      case "Nursing Management":
        return <Nurshingmanagement />;
      case "Appointments":
        return <Appointment />;
      default:
        return <NurshingAdminDashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Nurshingsidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-64">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {activeItem === "Dashboard"
                  ? "Nursing Dashboard"
                  : activeItem}
              </h1>
              <p className="text-gray-600 text-sm">
                {activeItem === "Dashboard" &&
                  "Manage your nursing dashboard"}
                {activeItem === "Nursing Management" &&
                  "View and manage nursing staff"}
                {activeItem === "Appointments" &&
                  "Manage nursing appointments"}
              </p>
            </div>

            <div className="flex items-center space-x-6">
              {/* Navigation Links */}
              <Link
                to="/home"
                className={`px-4 py-2 rounded-lg ${
                  location.pathname === "/home"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "hover:bg-indigo-500/10 text-indigo-200 hover:text-black"
                } transition-colors duration-200`}
              >
               BACK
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

const NursingAdmin = () => {
  return (
    <NursingProvider>
      <NursingAdminContent />
    </NursingProvider>
  );
};

export default NursingAdmin  ;
