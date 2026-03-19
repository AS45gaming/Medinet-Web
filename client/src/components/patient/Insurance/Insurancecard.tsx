import React from 'react';
import { Calendar, Shield, Users } from 'lucide-react';

interface InsuranceCardProps {
  provider: string;
  logo: string;
  coverage: string;
  premium: string;
  expiry: string;
  status: 'Active' | 'Claimed' | 'Expired' | 'Available';
  members: number;
  onClick: () => void;
}

const InsuranceCard: React.FC<InsuranceCardProps> = ({
  provider,
  logo,
  coverage,
  premium,
  expiry,
  status,
  members,
  onClick
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-blue-100 text-blue-800';
      case 'Claimed':
        return 'bg-green-100 text-green-800';
      case 'Expired':
        return 'bg-red-100 text-red-800';
      case 'Available':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getIconColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'text-blue-600';
      case 'Claimed':
        return 'text-green-600';
      case 'Expired':
        return 'text-red-600';
      case 'Available':
        return 'text-purple-600';
      default:
        return 'text-gray-600';
    }
  };

  const getCardGradient = (status: string) => {
    switch (status) {
      case 'Active':
        return 'hover:from-blue-50 hover:to-blue-100';
      case 'Claimed':
        return 'hover:from-green-50 hover:to-green-100';
      case 'Expired':
        return 'hover:from-red-50 hover:to-red-100';
      case 'Available':
        return 'hover:from-purple-50 hover:to-purple-100';
      default:
        return 'hover:from-gray-50 hover:to-gray-100';
    }
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer p-6 border border-gray-100 group ${getCardGradient(status)}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md">
            {logo}
          </div>
          <div>
            <h3 className="font-bold text-gray-900 group-hover:text-indigo-700 transition-colors">{provider}</h3>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
              {status}
            </span>
          </div>
        </div>
        <Shield className={`w-6 h-6 ${getIconColor(status)} group-hover:scale-110 transition-transform`} />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-600 font-medium">Coverage</span>
          <span className="font-bold text-xl text-gray-900">{coverage}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-600 font-medium">Premium</span>
          <span className="font-semibold text-gray-900">{premium}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center space-x-1 text-gray-600">
            <Users size={16} />
            <span className="text-sm font-medium">{members} Members</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <Calendar size={16} />
            <span className="text-sm font-medium">
              {status === 'Available' ? 'Available Now' : `Expires ${expiry}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceCard;