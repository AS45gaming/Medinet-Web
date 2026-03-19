import React, { useState } from "react";
import Sidebar from "../../../components/patient/Insurance/sidebar";
import Dashboard from "../../../components/patient/Insurance/dashboard";
import Policies from "../../../components/patient/Insurance/policies";
import Claims from "../../../components/patient/Insurance/claim";
import Billing from "../../../components/patient/Insurance/billing";
import Support from "../../../components/patient/Insurance/support";
import { User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import Footer from "./Footer";

type ActiveSection =
  | "dashboard"
  | "policies"
  | "claims"
  | "billing"
  | "support";

const navLinkClasses = (path: string, currentPath: string) =>
  `text-sm font-medium transition-colors ${
    currentPath === path
      ? "text-indigo-600 font-semibold"
      : "text-gray-600 hover:text-indigo-500"
  }`;

const InsurancePage = () => {
  const [activeSection, setActiveSection] =
    useState<ActiveSection>("dashboard");
  const location = useLocation();

  const renderActiveSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard />;
      case "policies":
        return <Policies />;
      case "claims":
        return <Claims />;
      case "billing":
        return <Billing />;
      case "support":
        return <Support />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 capitalize">
                {activeSection === "dashboard"
                  ? "Insurance Dashboard"
                  : activeSection}
              </h1>
              <p className="text-gray-600 text-sm">
                {activeSection === "dashboard" &&
                  "Manage your insurance policies and explore new plans"}
                {activeSection === "policies" &&
                  "View and manage your active insurance policies"}
                {activeSection === "claims" &&
                  "Track and manage your insurance claims"}
                {activeSection === "billing" &&
                  "View billing history and make payments"}
                {activeSection === "support" &&
                  "Get help and support for your insurance needs"}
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
             

              {/* User Icon */}
             
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">{renderActiveSection()}</main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default InsurancePage;
