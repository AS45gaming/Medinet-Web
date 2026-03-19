import React, { useState, useEffect } from 'react';

const PatientManagement = () => {
  // Mock data for patients
  const [patients, setPatients] = useState([
    {
      id: 1,
      patientId: 'PAT001',
      name: 'John Smith',
      age: 45,
      gender: 'Male',
      contact: '+1 (555) 123-4567',
      assignedDoctor: 'Dr. Sarah Johnson',
      visitStatus: 'Waiting',
      visitReason: 'Chest pain and shortness of breath',
      diagnosisSummary: 'Preliminary assessment suggests possible angina. ECG recommended.',
      prescriptionNotes: 'Nitroglycerin 0.4mg as needed for chest pain. Rest and avoid strenuous activity.',
      followUpDate: '2024-02-24',
      lastVisit: '2024-02-10'
    },
    {
      id: 2,
      patientId: 'PAT002',
      name: 'Emma Wilson',
      age: 32,
      gender: 'Female',
      contact: '+1 (555) 234-5678',
      assignedDoctor: 'Dr. Michael Chen',
      visitStatus: 'In Consultation',
      visitReason: 'Severe headache and blurred vision',
      diagnosisSummary: 'Migraine with aura. Patient reports sensitivity to light.',
      prescriptionNotes: 'Sumatriptan 50mg at onset of migraine. Rest in dark room.',
      followUpDate: '2024-02-20',
      lastVisit: '2024-02-01'
    },
    {
      id: 3,
      patientId: 'PAT003',
      name: 'Robert Brown',
      age: 58,
      gender: 'Male',
      contact: '+1 (555) 345-6789',
      assignedDoctor: 'Dr. Emily Davis',
      visitStatus: 'Waiting',
      visitReason: 'Follow-up on blood pressure medication',
      diagnosisSummary: 'Hypertension - stable on current medication. BP 125/85.',
      prescriptionNotes: 'Continue Lisinopril 10mg daily. Monitor BP at home.',
      followUpDate: '2024-03-01',
      lastVisit: '2024-02-05'
    },
    {
      id: 4,
      patientId: 'PAT004',
      name: 'Lisa Anderson',
      age: 29,
      gender: 'Female',
      contact: '+1 (555) 456-7890',
      assignedDoctor: 'Dr. James Wilson',
      visitStatus: 'Completed',
      visitReason: 'Annual physical examination',
      diagnosisSummary: 'Overall health good. Mild vitamin D deficiency.',
      prescriptionNotes: 'Vitamin D3 2000 IU daily. Continue regular exercise.',
      followUpDate: '2025-02-10',
      lastVisit: '2024-02-10'
    },
    {
      id: 5,
      patientId: 'PAT005',
      name: 'David Taylor',
      age: 41,
      gender: 'Male',
      contact: '+1 (555) 567-8901',
      assignedDoctor: 'Dr. Sarah Johnson',
      visitStatus: 'In Consultation',
      visitReason: 'Persistent cough and fever',
      diagnosisSummary: 'Upper respiratory infection, possible bronchitis.',
      prescriptionNotes: 'Amoxicillin 500mg twice daily for 7 days. Rest and fluids.',
      followUpDate: '2024-02-18',
      lastVisit: '2024-02-08'
    },
    {
      id: 6,
      patientId: 'PAT006',
      name: 'Maria Garcia',
      age: 35,
      gender: 'Female',
      contact: '+1 (555) 678-9012',
      assignedDoctor: 'Dr. Michael Chen',
      visitStatus: 'Waiting',
      visitReason: 'Back pain after lifting',
      diagnosisSummary: 'Muscle strain in lower back. No nerve involvement.',
      prescriptionNotes: 'Ibuprofen 600mg three times daily. Apply heat. Gentle stretching.',
      followUpDate: '2024-02-22',
      lastVisit: '2024-01-15'
    },
    {
      id: 7,
      patientId: 'PAT007',
      name: 'Thomas Lee',
      age: 52,
      gender: 'Male',
      contact: '+1 (555) 789-0123',
      assignedDoctor: 'Dr. Emily Davis',
      visitStatus: 'Completed',
      visitReason: 'Diabetes management review',
      diagnosisSummary: 'Type 2 Diabetes - HbA1c 7.2%, improved from last visit.',
      prescriptionNotes: 'Continue Metformin 1000mg twice daily. Diet and exercise plan reviewed.',
      followUpDate: '2024-05-10',
      lastVisit: '2024-02-10'
    }
  ]);

  // State for selected patient
  const [selectedPatient, setSelectedPatient] = useState(null);

  // State for search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('All Doctors');
  const [statusFilter, setStatusFilter] = useState('All Statuses');

  // State for filtered patients
  const [filteredPatients, setFilteredPatients] = useState(patients);

  // Get unique doctors for filter dropdown
  const doctors = ['All Doctors', ...new Set(patients.map(p => p.assignedDoctor))];
  const statuses = ['All Statuses', 'Waiting', 'In Consultation', 'Completed'];

  // Effect to apply filters
  useEffect(() => {
    let filtered = patients;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(patient => 
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.patientId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply doctor filter
    if (doctorFilter !== 'All Doctors') {
      filtered = filtered.filter(patient => patient.assignedDoctor === doctorFilter);
    }

    // Apply status filter
    if (statusFilter !== 'All Statuses') {
      filtered = filtered.filter(patient => patient.visitStatus === statusFilter);
    }

    setFilteredPatients(filtered);
    
    // Clear selected patient if not in filtered list
    if (selectedPatient && !filtered.find(p => p.id === selectedPatient.id)) {
      setSelectedPatient(null);
    }
  }, [searchTerm, doctorFilter, statusFilter, patients]);

  // Get status badge color
  const getStatusColor = (status) => {
    switch(status) {
      case 'Waiting': return 'bg-yellow-100 text-yellow-800';
      case 'In Consultation': return 'bg-blue-100 text-blue-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Handle patient selection
  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setDoctorFilter('All Doctors');
    setStatusFilter('All Statuses');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Medinet+ Patient Management</h1>
        <p className="text-gray-600 mt-2">Manage patient records, visits, and medical information</p>
      </div>

      {/* Search & Filter Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Search & Filter Patients</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search by name or ID */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search by patient name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 pl-10"
              />
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
            </div>
          </div>

          {/* Filter by doctor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Doctor</label>
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {doctors.map(doctor => (
                <option key={doctor} value={doctor}>{doctor}</option>
              ))}
            </select>
          </div>

          {/* Filter by status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter summary and clear button */}
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {filteredPatients.length} of {patients.length} patients
          </p>
          {(searchTerm || doctorFilter !== 'All Doctors' || statusFilter !== 'All Statuses') && (
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid - Patient Table and Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient List Table - Takes 2/3 of the space */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Patient List</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age/Gender</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Doctor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    onClick={() => handlePatientSelect(patient)}
                    className={`hover:bg-gray-50 cursor-pointer transition duration-150 ${
                      selectedPatient?.id === patient.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{patient.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{patient.patientId}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{patient.age} / {patient.gender}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{patient.contact}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{patient.assignedDoctor}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(patient.visitStatus)}`}>
                        {patient.visitStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* No results message */}
            {filteredPatients.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">No patients found matching your filters.</p>
              </div>
            )}
          </div>
        </div>

        {/* Patient Visit Details Panel */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Patient Visit Details</h2>
          
          {selectedPatient ? (
            <div className="space-y-4">
              {/* Patient header */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900">{selectedPatient.name}</h3>
                <p className="text-sm text-gray-600">ID: {selectedPatient.patientId}</p>
                <p className="text-sm text-gray-600">Assigned to: {selectedPatient.assignedDoctor}</p>
              </div>

              {/* Visit Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Visit Reason</label>
                <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-800">
                  {selectedPatient.visitReason}
                </div>
              </div>

              {/* Diagnosis Summary */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis Summary</label>
                <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-800">
                  {selectedPatient.diagnosisSummary}
                </div>
              </div>

              {/* Prescription Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prescription Notes</label>
                <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-800">
                  {selectedPatient.prescriptionNotes}
                </div>
              </div>

              {/* Follow-up Date and Last Visit */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Follow-up Date</label>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900">📅 {selectedPatient.followUpDate}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Last Visit</label>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900">{selectedPatient.lastVisit}</span>
                  </div>
                </div>
              </div>

              {/* Status badge */}
              <div className="pt-2">
                <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(selectedPatient.visitStatus)}`}>
                  Current Status: {selectedPatient.visitStatus}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <span className="text-4xl mb-3">👤</span>
              <p className="text-gray-500">Select a patient from the table to view their visit details</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Footer */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Total Patients</p>
          <p className="text-2xl font-bold text-gray-800">{patients.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Waiting</p>
          <p className="text-2xl font-bold text-yellow-600">{patients.filter(p => p.visitStatus === 'Waiting').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">In Consultation</p>
          <p className="text-2xl font-bold text-blue-600">{patients.filter(p => p.visitStatus === 'In Consultation').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600">Completed Today</p>
          <p className="text-2xl font-bold text-green-600">{patients.filter(p => p.visitStatus === 'Completed').length}</p>
        </div>
      </div>
    </div>
  );
};

export default PatientManagement;