'use client';

import { Plus, Search, Edit, Trash2 } from 'lucide-react';

export default function HospitalManagement() {
  const hospitals = [
    { id: 1, name: 'City Medical Center', status: 'Active', departments: 12, beds: 250 },
    { id: 2, name: 'Green Valley Hospital', status: 'Active', departments: 8, beds: 180 },
    { id: 3, name: 'Sunrise Clinic', status: 'Pending', departments: 3, beds: 50 },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Hospital Management</h1>
          <p className="text-muted-foreground mt-1">Manage hospitals and their services</p>
        </div>
        <button className="flex items-center gap-2 bg-accent text-background px-4 py-2 rounded-lg hover:bg-accent/90 transition-colors font-medium">
          <Plus size={20} />
          Add Hospital
        </button>
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <input
              type="text"
              placeholder="Search hospitals..."
              className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Hospital Name</th>
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Departments</th>
                <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Beds</th>
                <th className="text-right py-3 px-4 font-semibold text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map((hospital) => (
                <tr key={hospital.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 text-foreground font-medium">{hospital.name}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      hospital.status === 'Active' 
                        ? 'bg-green-500/20 text-green-500' 
                        : 'bg-amber-500/20 text-amber-500'
                    }`}>
                      {hospital.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{hospital.departments}</td>
                  <td className="py-3 px-4 text-muted-foreground">{hospital.beds}</td>
                  <td className="py-3 px-4 flex justify-end gap-2">
                    <button className="p-2 hover:bg-muted rounded transition-colors text-muted-foreground hover:text-foreground">
                      <Edit size={18} />
                    </button>
                    <button className="p-2 hover:bg-muted rounded transition-colors text-muted-foreground hover:text-foreground">
                      <Trash2 size={18} />
                    </button>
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
