
import { Plus, Search, CheckCircle, XCircle } from 'lucide-react';

export default function DoctorManagement() {
  const doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialty: 'Cardiology', status: 'Verified', patients: 145 },
    { id: 2, name: 'Dr. Ahmed Hassan', specialty: 'Neurology', status: 'Verified', patients: 98 },
    { id: 3, name: 'Dr. Emily Brown', specialty: 'Orthopedics', status: 'Pending', patients: 0 },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Doctor Management</h1>
          <p className="text-muted-foreground mt-1">Manage doctors and handle registration requests</p>
        </div>
        <button className="flex items-center gap-2 bg-accent text-background px-4 py-2 rounded-lg hover:bg-accent/90 transition-colors font-medium">
          <Plus size={20} />
          Add Doctor
        </button>
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <input
              type="text"
              placeholder="Search doctors..."
              className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Doctor Name</th>
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Specialty</th>
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Patients</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr key={doctor.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 text-foreground font-medium">{doctor.name}</td>
                  <td className="py-3 px-4 text-muted-foreground">{doctor.specialty}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                      doctor.status === 'Verified' 
                        ? 'bg-green-500/20 text-green-500' 
                        : 'bg-amber-500/20 text-amber-500'
                    }`}>
                      {doctor.status === 'Verified' ? <CheckCircle size={14} /> : null}
                      {doctor.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{doctor.patients}</td>
                  <td className="py-3 px-4 flex justify-end gap-2">
                    {doctor.status === 'Pending' && (
                      <>
                        <button className="flex items-center gap-1 px-3 py-1 bg-green-500/20 text-green-500 rounded text-xs hover:bg-green-500/30 transition-colors">
                          <CheckCircle size={14} />
                          Approve
                        </button>
                        <button className="flex items-center gap-1 px-3 py-1 bg-red-500/20 text-red-500 rounded text-xs hover:bg-red-500/30 transition-colors">
                          <XCircle size={14} />
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
