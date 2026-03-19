
import { useState } from 'react';
import Sidebar from './sidebar';
import DashboardOverview from './dashboard-overview';
import HospitalManagement from './hospital-management';
import DoctorManagement from './doctor-management';
import FinancialDashboard from './financial-dashboard';
import SecuritySettings from './security-settings';
import SupportCenter from './support-center';
import Alerts from './alert';
import NetworkSecurity from './Networksecurity.tsx';

export default function Page() {
  const [activeModule, setActiveModule] = useState('overview');

  const renderContent = () => {
    switch (activeModule) {
      case 'overview':
        return <DashboardOverview />;
      case 'hospitals':
        return <HospitalManagement />;
      case 'doctors':
        return <DoctorManagement />;
      case 'financial':
        return <FinancialDashboard />;
      case 'security':
        return <SecuritySettings />;
      case 'support':
        return <SupportCenter />;
      case 'alert':
        return <Alerts />;
      case 'network-security':
        return <NetworkSecurity />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  );
}
