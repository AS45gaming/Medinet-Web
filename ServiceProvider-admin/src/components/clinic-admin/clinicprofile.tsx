import React, { useState } from 'react';

const ClinicProfile = () => {
  // Mock data for clinic profile
  const [clinicData, setClinicData] = useState({
    // Clinic Details
    clinicName: 'Medinet+ Healthcare Center',
    address: '123 Medical Plaza, Healthcare District, New York, NY 10001',
    contactNumber: '+1 (555) 123-4567',
    email: 'info@medinetplus.com',
    registrationNumber: 'MC123456789',
    
    // Operating Details
    openingTime: '08:00 AM',
    closingTime: '08:00 PM',
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    emergencyAvailability: 'Yes',
    
    // Services Offered
    consultation: true,
    diagnostics: true,
    pharmacyAvailable: true,
    specialtyServices: [
      'Cardiology',
      'Neurology',
      'Pediatrics',
      'Orthopedics',
      'Dermatology',
      'Gynecology'
    ],
    
    // Additional Details
    establishedYear: 2015,
    totalDoctors: 15,
    totalStaff: 32,
    accreditations: ['ISO 9001:2015', 'NABH Accredited', 'HIPAA Compliant']
  });

  // State for edit mode
  const [isEditing, setIsEditing] = useState(false);
  
  // State for edited data
  const [editedData, setEditedData] = useState({ ...clinicData });

  // State for active tab
  const [activeTab, setActiveTab] = useState('overview');

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditedData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle working days selection
  const handleWorkingDayToggle = (day) => {
    setEditedData(prev => {
      const updatedDays = prev.workingDays.includes(day)
        ? prev.workingDays.filter(d => d !== day)
        : [...prev.workingDays, day];
      return {
        ...prev,
        workingDays: updatedDays
      };
    });
  };

  // Handle specialty services
  const handleSpecialtyChange = (e) => {
    const specialties = e.target.value.split(',').map(s => s.trim());
    setEditedData(prev => ({
      ...prev,
      specialtyServices: specialties
    }));
  };

  // Save changes
  const handleSave = () => {
    setClinicData({ ...editedData });
    setIsEditing(false);
  };

  // Cancel edit
  const handleCancel = () => {
    setEditedData({ ...clinicData });
    setIsEditing(false);
  };

  // Days of week for working days selection
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Clinic Profile</h1>
          <p className="text-gray-600 mt-2">Manage clinic information and services</p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center"
          >
            <span className="mr-2">✏️</span>
            Edit Profile
          </button>
        ) : (
          <div className="space-x-3">
            <button
              onClick={handleCancel}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('operating')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'operating'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Operating Hours
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'services'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Services
          </button>
          <button
            onClick={() => setActiveTab('accreditations')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'accreditations'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Accreditations
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Clinic Details Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <span className="mr-2">🏥</span>
                Clinic Details
              </h2>
              
              {!isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Clinic Name</label>
                    <p className="text-lg font-semibold text-gray-900">{clinicData.clinicName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Address</label>
                    <p className="text-gray-800">{clinicData.address}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Contact Number</label>
                      <p className="text-gray-800">{clinicData.contactNumber}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <p className="text-gray-800">{clinicData.email}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Registration Number</label>
                    <p className="text-gray-800">{clinicData.registrationNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Established</label>
                    <p className="text-gray-800">{clinicData.establishedYear}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Clinic Name</label>
                    <input
                      type="text"
                      name="clinicName"
                      value={editedData.clinicName}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <textarea
                      name="address"
                      value={editedData.address}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                      <input
                        type="text"
                        name="contactNumber"
                        value={editedData.contactNumber}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={editedData.email}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Registration Number</label>
                    <input
                      type="text"
                      name="registrationNumber"
                      value={editedData.registrationNumber}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Stats Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <span className="mr-2">📊</span>
                Quick Statistics
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-blue-600">{clinicData.totalDoctors}</p>
                  <p className="text-sm text-gray-600">Total Doctors</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-green-600">{clinicData.totalStaff}</p>
                  <p className="text-sm text-gray-600">Total Staff</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-purple-600">{new Date().getFullYear() - clinicData.establishedYear}</p>
                  <p className="text-sm text-gray-600">Years of Service</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-yellow-600">{clinicData.specialtyServices.length}</p>
                  <p className="text-sm text-gray-600">Specialties</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Operating Hours Tab */}
        {activeTab === 'operating' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2">⏰</span>
              Operating Details
            </h2>
            
            {!isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-500">Opening Time</label>
                    <p className="text-lg font-semibold text-gray-900">{clinicData.openingTime}</p>
                  </div>
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-500">Closing Time</label>
                    <p className="text-lg font-semibold text-gray-900">{clinicData.closingTime}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Emergency Availability</label>
                    <p className="text-lg">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        clinicData.emergencyAvailability === 'Yes' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {clinicData.emergencyAvailability}
                      </span>
                    </p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500 mb-2 block">Working Days</label>
                  <div className="flex flex-wrap gap-2">
                    {clinicData.workingDays.map(day => (
                      <span key={day} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Opening Time</label>
                    <input
                      type="time"
                      name="openingTime"
                      value={editedData.openingTime}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Closing Time</label>
                    <input
                      type="time"
                      name="closingTime"
                      value={editedData.closingTime}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Availability</label>
                    <select
                      name="emergencyAvailability"
                      value={editedData.emergencyAvailability}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Working Days</label>
                  <div className="space-y-2">
                    {daysOfWeek.map(day => (
                      <label key={day} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={editedData.workingDays.includes(day)}
                          onChange={() => handleWorkingDayToggle(day)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{day}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2">🛠️</span>
              Services Offered
            </h2>
            
            {!isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-700 mb-3">Basic Services</h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="w-32 text-gray-600">Consultation:</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        clinicData.consultation ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {clinicData.consultation ? 'Available' : 'Not Available'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-32 text-gray-600">Diagnostics:</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        clinicData.diagnostics ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {clinicData.diagnostics ? 'Available' : 'Not Available'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-32 text-gray-600">Pharmacy:</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        clinicData.pharmacyAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {clinicData.pharmacyAvailable ? 'Available' : 'Not Available'}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700 mb-3">Specialty Services</h3>
                  <div className="flex flex-wrap gap-2">
                    {clinicData.specialtyServices.map(specialty => (
                      <span key={specialty} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-700 mb-3">Basic Services</h3>
                  <div className="space-y-3">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="consultation"
                        checked={editedData.consultation}
                        onChange={handleInputChange}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Consultation</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="diagnostics"
                        checked={editedData.diagnostics}
                        onChange={handleInputChange}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Diagnostics</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="pharmacyAvailable"
                        checked={editedData.pharmacyAvailable}
                        onChange={handleInputChange}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Pharmacy</span>
                    </label>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700 mb-3">Specialty Services</h3>
                  <textarea
                    name="specialtyServices"
                    value={editedData.specialtyServices.join(', ')}
                    onChange={handleSpecialtyChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter specialties separated by commas"
                  />
                  <p className="text-xs text-gray-500 mt-1">Separate specialties with commas</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Accreditations Tab */}
        {activeTab === 'accreditations' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2">🏆</span>
              Accreditations & Certifications
            </h2>
            
            {!isEditing ? (
              <div className="space-y-3">
                {clinicData.accreditations.map((accreditation, index) => (
                  <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-green-500 mr-3">✓</span>
                    <span className="text-gray-800">{accreditation}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Accreditations</label>
                <textarea
                  name="accreditations"
                  value={editedData.accreditations.join(', ')}
                  onChange={(e) => setEditedData({
                    ...editedData,
                    accreditations: e.target.value.split(',').map(s => s.trim())
                  })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter accreditations separated by commas"
                />
                <p className="text-xs text-gray-500 mt-1">Separate accreditations with commas</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClinicProfile;