import React, { useState } from 'react';

const DoctorManagement = () => {
  // Mock data for doctors
  const [doctors, setDoctors] = useState([
    {
      id: 1,
      doctorId: 'DOC001',
      name: 'Dr. Sarah Johnson',
      specialization: 'Cardiology',
      contact: '+1 (555) 123-4567',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      shiftTiming: '09:00 - 17:00',
      status: 'Available',
      onLeave: false
    },
    {
      id: 2,
      doctorId: 'DOC002',
      name: 'Dr. Michael Chen',
      specialization: 'Neurology',
      contact: '+1 (555) 234-5678',
      availableDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
      shiftTiming: '10:00 - 18:00',
      status: 'Busy',
      onLeave: false
    },
    {
      id: 3,
      doctorId: 'DOC003',
      name: 'Dr. Emily Davis',
      specialization: 'Pediatrics',
      contact: '+1 (555) 345-6789',
      availableDays: ['Mon', 'Wed', 'Fri'],
      shiftTiming: '08:00 - 16:00',
      status: 'On Leave',
      onLeave: true
    },
    {
      id: 4,
      doctorId: 'DOC004',
      name: 'Dr. James Wilson',
      specialization: 'Orthopedics',
      contact: '+1 (555) 456-7890',
      availableDays: ['Tue', 'Thu', 'Sat'],
      shiftTiming: '12:00 - 20:00',
      status: 'Available',
      onLeave: false
    },
    {
      id: 5,
      doctorId: 'DOC005',
      name: 'Dr. Lisa Anderson',
      specialization: 'Dermatology',
      contact: '+1 (555) 567-8901',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      shiftTiming: '09:00 - 17:00',
      status: 'Available',
      onLeave: false
    }
  ]);

  // State for new doctor form
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialization: '',
    contact: '',
    availableDays: [],
    shiftTiming: '09:00 - 17:00',
    status: 'Available'
  });

  // State for editing doctor
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Available days options
  const dayOptions = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Specialization options
  const specializationOptions = [
    'Cardiology',
    'Neurology',
    'Pediatrics',
    'Orthopedics',
    'Dermatology',
    'General Medicine',
    'Psychiatry',
    'Radiology'
  ];

  // Shift timing options
  const shiftOptions = [
    '08:00 - 16:00',
    '09:00 - 17:00',
    '10:00 - 18:00',
    '11:00 - 19:00',
    '12:00 - 20:00',
    '13:00 - 21:00'
  ];

  // Handle input change for new doctor form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewDoctor(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle day selection for new doctor
  const handleDayToggle = (day) => {
    setNewDoctor(prev => {
      const updatedDays = prev.availableDays.includes(day)
        ? prev.availableDays.filter(d => d !== day)
        : [...prev.availableDays, day];
      return {
        ...prev,
        availableDays: updatedDays
      };
    });
  };

  // Add new doctor
  const addDoctor = () => {
    if (newDoctor.name && newDoctor.specialization && newDoctor.contact && newDoctor.availableDays.length > 0) {
      const doctor = {
        id: doctors.length + 1,
        doctorId: `DOC${String(doctors.length + 1).padStart(3, '0')}`,
        ...newDoctor,
        onLeave: newDoctor.status === 'On Leave'
      };
      setDoctors([...doctors, doctor]);
      
      // Reset form
      setNewDoctor({
        name: '',
        specialization: '',
        contact: '',
        availableDays: [],
        shiftTiming: '09:00 - 17:00',
        status: 'Available'
      });
    }
  };

  // Delete doctor
  const deleteDoctor = (id) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      setDoctors(doctors.filter(doctor => doctor.id !== id));
    }
  };

  // Edit doctor
  const editDoctor = (doctor) => {
    setEditingDoctor({ ...doctor });
    setShowEditModal(true);
  };

  // Update doctor
  const updateDoctor = () => {
    if (editingDoctor) {
      setDoctors(doctors.map(doctor => 
        doctor.id === editingDoctor.id 
          ? { ...editingDoctor, onLeave: editingDoctor.status === 'On Leave' }
          : doctor
      ));
      setShowEditModal(false);
      setEditingDoctor(null);
    }
  };

  // Update doctor status
  const updateDoctorStatus = (id, newStatus) => {
    setDoctors(doctors.map(doctor =>
      doctor.id === id
        ? { ...doctor, status: newStatus, onLeave: newStatus === 'On Leave' }
        : doctor
    ));
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch(status) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'Busy': return 'bg-yellow-100 text-yellow-800';
      case 'On Leave': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Medinet+ Doctor Management</h1>
        <p className="text-gray-600 mt-2">Manage doctors, schedules, and availability</p>
      </div>

      {/* Add New Doctor Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Doctor</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Doctor Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Doctor Name</label>
            <input
              type="text"
              name="name"
              value={newDoctor.name}
              onChange={handleInputChange}
              placeholder="Enter doctor name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Specialization */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Specialization</label>
            <select
              name="specialization"
              value={newDoctor.specialization}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Specialization</option>
              {specializationOptions.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>

          {/* Contact Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
            <input
              type="text"
              name="contact"
              value={newDoctor.contact}
              onChange={handleInputChange}
              placeholder="Enter contact number"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Shift Timing */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Shift Timing</label>
            <select
              name="shiftTiming"
              value={newDoctor.shiftTiming}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {shiftOptions.map(shift => (
                <option key={shift} value={shift}>{shift}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Available Days */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Available Days</label>
          <div className="flex flex-wrap gap-2">
            {dayOptions.map(day => (
              <button
                key={day}
                type="button"
                onClick={() => handleDayToggle(day)}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  newDoctor.availableDays.includes(day)
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* Add Button */}
        <button
          onClick={addDoctor}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Add Doctor
        </button>
      </div>

      {/* Doctor List Table */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Doctor List</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available Days</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shift</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {doctors.map((doctor) => (
                <tr key={doctor.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{doctor.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{doctor.doctorId}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{doctor.specialization}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{doctor.contact}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <div className="flex flex-wrap gap-1">
                      {doctor.availableDays.map(day => (
                        <span key={day} className="px-2 py-1 bg-gray-100 rounded text-xs">
                          {day}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{doctor.shiftTiming}</td>
                  <td className="px-4 py-3 text-sm">
                    <select
                      value={doctor.status}
                      onChange={(e) => updateDoctorStatus(doctor.id, e.target.value)}
                      className={`px-2 py-1 text-xs rounded-full ${getStatusColor(doctor.status)} border-0 focus:ring-2 focus:ring-blue-500`}
                    >
                      <option value="Available">Available</option>
                      <option value="Busy">Busy</option>
                      <option value="On Leave">On Leave</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      onClick={() => editDoctor(doctor)}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteDoctor(doctor.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Doctor Schedule Management - Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-bold text-gray-800 mb-3">Working Days Overview</h3>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Monday - Friday: 12 doctors</p>
            <p className="text-sm text-gray-600">Saturday: 8 doctors</p>
            <p className="text-sm text-gray-600">Sunday: 4 doctors</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-bold text-gray-800 mb-3">Shift Distribution</h3>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Morning Shift (8AM - 4PM): 6 doctors</p>
            <p className="text-sm text-gray-600">Day Shift (9AM - 5PM): 8 doctors</p>
            <p className="text-sm text-gray-600">Evening Shift (12PM - 8PM): 4 doctors</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-bold text-gray-800 mb-3">Status Summary</h3>
          <div className="space-y-2">
            <p className="text-sm text-green-600">Available: {doctors.filter(d => d.status === 'Available').length} doctors</p>
            <p className="text-sm text-yellow-600">Busy: {doctors.filter(d => d.status === 'Busy').length} doctors</p>
            <p className="text-sm text-red-600">On Leave: {doctors.filter(d => d.status === 'On Leave').length} doctors</p>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && editingDoctor && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Edit Doctor</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={editingDoctor.name}
                  onChange={(e) => setEditingDoctor({...editingDoctor, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Specialization</label>
                <select
                  value={editingDoctor.specialization}
                  onChange={(e) => setEditingDoctor({...editingDoctor, specialization: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  {specializationOptions.map(spec => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact</label>
                <input
                  type="text"
                  value={editingDoctor.contact}
                  onChange={(e) => setEditingDoctor({...editingDoctor, contact: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Shift Timing</label>
                <select
                  value={editingDoctor.shiftTiming}
                  onChange={(e) => setEditingDoctor({...editingDoctor, shiftTiming: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  {shiftOptions.map(shift => (
                    <option key={shift} value={shift}>{shift}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={editingDoctor.status}
                  onChange={(e) => setEditingDoctor({...editingDoctor, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={updateDoctor}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorManagement;