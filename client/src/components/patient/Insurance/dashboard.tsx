import React, { useState } from 'react';
import { Search, TrendingUp, Shield, Users, Clock, Calendar, Award, ChevronRight } from 'lucide-react';
import InsuranceCard from '../../../components/patient/Insurance/Insurancecard';
import PolicyDetailsModal from '../../../components/patient/Insurance/policydetails';
import PaymentDetailsForm from '../../../components/patient/Insurance/paymentdetails';
import ConfirmationModal from '../../../components/patient/Insurance/confirmationmodal';

const Dashboard = () => {
  const [showMore, setShowMore] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const availableInsurance = [
    {
      id: 6,
      provider: 'Tata AIG',
      logo: 'TA',
      coverage: '₹8,00,000',
      premium: '₹16,000/year',
      expiry: 'N/A',
      status: 'Available' as const,
      members: 4,
    },
    {
      id: 7,
      provider: 'Aditya Birla',
      logo: 'AB',
      coverage: '₹4,50,000',
      premium: '₹11,000/year',
      expiry: 'N/A',
      status: 'Available' as const,
      members: 2,
    },
    {
      id: 8,
      provider: 'Manipal Cigna',
      logo: 'MC',
      coverage: '₹9,50,000',
      premium: '₹17,500/year',
      expiry: 'N/A',
      status: 'Available' as const,
      members: 5,
    },
    {
      id: 9,
      provider: 'Reliance General',
      logo: 'RG',
      coverage: '₹5,50,000',
      premium: '₹13,000/year',
      expiry: 'N/A',
      status: 'Available' as const,
      members: 3,
    },
    {
      id: 10,
      provider: 'SBI General',
      logo: 'SB',
      coverage: '₹7,00,000',
      premium: '₹15,000/year',
      expiry: 'N/A',
      status: 'Available' as const,
      members: 4,
    },
    {
      id: 11,
      provider: 'Cholamandalam MS',
      logo: 'CM',
      coverage: '₹6,50,000',
      premium: '₹14,000/year',
      expiry: 'N/A',
      status: 'Available' as const,
      members: 3,
    },
  ];

  const myActivePolicies = [
    {
      id: 1,
      provider: 'Apollo Munich',
      logo: 'AM',
      coverage: '₹5,00,000',
      premium: '₹12,000/year',
      expiry: 'Dec 15, 2024',
      status: 'Active' as const,
      members: 4
    },
    {
      id: 2,
      provider: 'Star Health',
      logo: 'SH',
      coverage: '₹10,00,000',
      premium: '₹18,500/year',
      expiry: 'Mar 22, 2024',
      status: 'Active' as const,
      members: 3
    }
  ];

  const displayedInsurance = showMore ? availableInsurance : availableInsurance.slice(0, 3);

  const handleInsuranceClick = (insurance: any) => {
    setSelectedPolicy(insurance);
    setIsModalOpen(true);
  };

  const handleBookInsurance = (method: string) => {
    setPaymentMethod(method);
    setIsModalOpen(false);
    setShowPaymentForm(true);
  };

  const handlePaymentSubmit = () => {
    setShowPaymentForm(false);
    setShowConfirmation(true);
  };

  const stats = [
    {
      label: 'Active Policies',
      value: '3',
      icon: Shield,
      color: 'text-blue-600',
    },
    {
      label: 'Total Coverage',
      value: '₹25L',
      icon: TrendingUp,
      color: 'text-green-600',
    },
    {
      label: 'Family Members',
      value: '7',
      icon: Users,
      color: 'text-purple-600',
    },
    {
      label: 'Next Premium',
      value: '45 Days',
      icon: Calendar,
      color: 'text-orange-600',
    },
  ];

  return (
    <div className="p-6 space-y-8 bg-ice-blue-50 min-h-screen">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-700 to-blue-800 rounded-2xl p-8 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, John! 👋</h1>
            <p className="text-slate-200 text-lg">Manage your insurance policies and explore new protection options.</p>
          </div>
          <div className="text-right">
            <p className="text-slate-300 text-sm">Premium Member Since</p>
            <p className="text-xl font-bold">2022</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 hover:shadow-xl transition-all duration-300 border border-slate-200 hover:border-slate-300">
            <div className="flex items-center justify-between mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-100 rounded-lg shadow-inner"></div>
                <div className="relative transform transition-transform duration-300 hover:scale-110">
                  <div className="filter drop-shadow-lg">
                    <stat.icon className={`w-8 h-8 ${stat.color}`} style={{ 
                      filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.1))',
                      transform: 'perspective(500px) rotateX(5deg) rotateY(5deg)'
                    }} />
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-2xl font-bold text-slate-800 mb-1">{stat.value}</p>
            <p className="text-slate-600 text-sm font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* My Active Policies */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">My Active Policies</h2>
          <button className="text-slate-700 hover:text-slate-900 font-medium flex items-center space-x-1 transition-colors">
            <span>View All</span>
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myActivePolicies.map((policy) => (
            <InsuranceCard
              key={policy.id}
              provider={policy.provider}
              logo={policy.logo}
              coverage={policy.coverage}
              premium={policy.premium}
              expiry={policy.expiry}
              status={policy.status}
              members={policy.members}
              onClick={() => handleInsuranceClick(policy)}
            />
          ))}
        </div>
      </div>

      {/* Available Insurance Plans */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Recommended for You</h2>
            <p className="text-slate-600">Carefully curated insurance plans based on your profile</p>
          </div>
          <div className="relative">
            <div className="backdrop-blur-md bg-white/30 rounded-lg p-1 shadow-inner border border-white/20">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5 z-10" />
              <input
                type="text"
                placeholder="Search insurance plans..."
                className="pl-12 pr-4 py-3 w-80 bg-white/50 backdrop-blur-sm border border-white/30 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-transparent transition-all duration-300 placeholder-slate-500 text-slate-800"
              />
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedInsurance.map((insurance) => (
            <InsuranceCard
              key={insurance.id}
              provider={insurance.provider}
              logo={insurance.logo}
              coverage={insurance.coverage}
              premium={insurance.premium}
              expiry={insurance.expiry}
              status={insurance.status}
              members={insurance.members}
              onClick={() => handleInsuranceClick(insurance)}
            />
          ))}
        </div>
        
        {availableInsurance.length > 3 && (
          <div className="text-center mt-6">
            <button
              onClick={() => setShowMore(!showMore)}
              className="px-6 py-3 bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-lg hover:from-slate-800 hover:to-slate-900 transition-all duration-300 font-medium shadow-lg hover:shadow-xl"
            >
              {showMore ? 'Show Less' : `Show ${availableInsurance.length - 3} More Plans`}
            </button>
          </div>
        )}
      </div>

      {/* Benefits Section */}
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-8 border border-slate-200">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Why Choose Wellify Insurance?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="relative inline-block mb-4">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full blur-sm opacity-50"></div>
              <div className="relative w-16 h-16 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <Shield className="text-white w-8 h-8" />
              </div>
            </div>
            <h3 className="font-bold text-slate-800 mb-2 text-lg">Comprehensive Coverage</h3>
            <p className="text-slate-600">Get extensive health coverage for your entire family with a wide range of benefits.</p>
          </div>
          <div className="text-center">
            <div className="relative inline-block mb-4">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full blur-sm opacity-50"></div>
              <div className="relative w-16 h-16 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <Clock className="text-white w-8 h-8" />
              </div>
            </div>
            <h3 className="font-bold text-slate-800 mb-2 text-lg">24/7 Support</h3>
            <p className="text-slate-600">Access round-the-clock customer support for any queries or assistance you may need.</p>
          </div>
          <div className="text-center">
            <div className="relative inline-block mb-4">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full blur-sm opacity-50"></div>
              <div className="relative w-16 h-16 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <Award className="text-white w-8 h-8" />
              </div>
            </div>
            <h3 className="font-bold text-slate-800 mb-2 text-lg">Easy Claims Process</h3>
            <p className="text-slate-600">Enjoy a hassle-free claims process with quick approvals and direct settlements.</p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PolicyDetailsModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPolicy(null);
        }}
        provider={selectedPolicy?.provider || ''}
        coverage={selectedPolicy?.coverage || ''}
        premium={selectedPolicy?.premium || ''}
        expiry={selectedPolicy?.expiry || ''}
        onBookInsurance={handleBookInsurance}
      />

      <PaymentDetailsForm
        isOpen={showPaymentForm}
        onClose={() => setShowPaymentForm(false)}
        paymentMethod={paymentMethod}
        provider={selectedPolicy?.provider || ''}
        amount={selectedPolicy?.premium || ''}
        onSubmit={handlePaymentSubmit}
      />

      <ConfirmationModal
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        provider={selectedPolicy?.provider || ''}
        amount={selectedPolicy?.premium || ''}
        paymentMethod={paymentMethod}
      />
    </div>
  );
};

export default Dashboard;