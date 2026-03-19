import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle, Clock, Eye, Users } from 'lucide-react';

const AdminPanel = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [showTokenModal, setShowTokenModal] = useState(false);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/auth/admins');
      const result = await response.json();
      
      if (result.success) {
        setAdmins(result.data);
      } else {
        console.error('Failed to fetch admins:', result.message);
      }
    } catch (error) {
      console.error('Failed to fetch admins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAdmin = async (email) => {
    try {
      const response = await fetch(`http://localhost:3002/api/auth/admin/${email}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (result.success) {
        // Refresh the admins list
        fetchAdmins();
        alert('Admin account verified successfully!');
      } else {
        alert(result.message || 'Failed to verify admin account');
      }
    } catch (error) {
      console.error('Verification error:', error);
      alert('Failed to verify admin account');
    }
  };

  const handleViewToken = async (email) => {
    try {
      const response = await fetch(`http://localhost:3002/api/auth/admin/${email}/token`);
      const result = await response.json();
      
      if (result.success) {
        setSelectedAdmin(result.data);
        setShowTokenModal(true);
      } else {
        alert(result.message || 'Failed to fetch admin details');
      }
    } catch (error) {
      console.error('Failed to fetch admin details:', error);
      alert('Failed to fetch admin details');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 px-4 py-2 rounded-xl shadow-md">
              <h1 className="text-xl font-bold text-white">MediNet+</h1>
            </div>
            <h2 className="ml-4 text-xl font-semibold text-slate-800">Admin Verification Panel</h2>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-600" />
            Hospital Admin Registrations
          </h2>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Organization
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {admins.map((admin) => (
                  <tr key={admin._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-slate-900">
                          {admin.organizationName}
                        </div>
                        <div className="text-sm text-slate-500">
                          {admin.workRole}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-slate-900">{admin.email}</div>
                        <div className="text-sm text-slate-500">{admin.phone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {admin.organizationType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        admin.isVerified 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {admin.isVerified ? (
                          <>
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Verified
                          </>
                        ) : (
                          <>
                            <Clock className="h-4 w-4 mr-1" />
                            Pending
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewToken(admin.email)}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Token
                        </button>
                        {!admin.isVerified && (
                          <button
                            onClick={() => handleVerifyAdmin(admin.email)}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Verify
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {admins.length === 0 && (
            <div className="text-center py-8">
              <Shield className="mx-auto h-12 w-12 text-slate-400" />
              <h3 className="mt-2 text-sm font-medium text-slate-900">No registrations</h3>
              <p className="mt-1 text-sm text-slate-500">
                No hospital admin registrations found.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Token Modal */}
      {showTokenModal && selectedAdmin && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Admin Details</h3>
              
              <div className="text-left space-y-3 mb-6">
                <div>
                  <p className="text-sm font-medium text-slate-500">Organization</p>
                  <p className="text-base text-slate-900">{selectedAdmin.organizationName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Email</p>
                  <p className="text-base text-slate-900">{selectedAdmin.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Unique Token</p>
                  <div className="bg-slate-100 p-3 rounded-lg">
                    <p className="text-2xl font-mono font-bold text-slate-800 text-center">
                      {selectedAdmin.uniqueToken}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 text-center">
                    Provide this token to the admin for login
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Status</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    selectedAdmin.isVerified 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {selectedAdmin.isVerified ? 'Verified' : 'Pending Verification'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowTokenModal(false)}
                className="w-full bg-slate-600 hover:bg-slate-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
