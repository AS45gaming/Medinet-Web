import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useServiceAuth } from '../../../pages/ServiceAuthProvider';

const AccountsPage: React.FC = () => {
  const { adminId } = useParams<{ adminId: string }>();
  const { provider } = useServiceAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="px-3 h-10 rounded-lg border hover:bg-slate-50">← Back</button>
            <h1 className="text-2xl font-semibold text-slate-800">
              {provider?.organizationName || 'Hospital'} • Accounts
            </h1>
          </div>
        </div>
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <p className="text-slate-600 mb-2">Admin ID: <span className="font-mono">{adminId}</span></p>
          <p className="text-slate-600">This is a placeholder page. Load accounts/users tied to this hospital from your database.</p>
        </div>
      </div>
    </div>
  );
};

export default AccountsPage;
