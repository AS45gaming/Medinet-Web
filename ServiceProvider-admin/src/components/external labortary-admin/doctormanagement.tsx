import React, { useState } from 'react';

// Define TypeScript interfaces
interface Doctor {
  id: number;
  doctorId: string;
  name: string;
  specialization: string;
  contactInfo: {
    phone: string;
    email: string;
  };
  assignedPatients: number;
  assignedTests: number;
  availability: 'Available' | 'Busy' | 'On Leave' | 'Off Duty';
  joinDate: string;
}

const DoctorManagementPage: React.FC = () => {
  // Mock data for doctors
  const [doctors, setDoctors] = useState<Doctor[]>([
    {
      id: 1,
      doctorId: 'DOC-2024-001',
      name: 'Dr. Sarah Wilson',
      specialization: 'Clinical Pathologist',
      contactInfo: {
        phone: '+1 (212) 555-1234',
        email: 'sarah.wilson@medinetplus.com'
      },
      assignedPatients: 45,
      assignedTests: 128,
      availability: 'Available',
      joinDate: '2020-03-15'
    },
    {
      id: 2,
      doctorId: 'DOC-2024-002',
      name: 'Dr. Michael Chen',
      specialization: 'Hematologist',
      contactInfo: {
        phone: '+1 (212) 555-2345',
        email: 'michael.chen@medinetplus.com'
      },
      assignedPatients: 38,
      assignedTests: 95,
      availability: 'Busy',
      joinDate: '2019-11-20'
    },
    {
      id: 3,
      doctorId: 'DOC-2024-003',
      name: 'Dr. Emily Rodriguez',
      specialization: 'Microbiologist',
      contactInfo: {
        phone: '+1 (212) 555-3456',
        email: 'emily.rodriguez@medinetplus.com'
      },
      assignedPatients: 52,
      assignedTests: 156,
      availability: 'Available',
      joinDate: '2021-01-10'
    },
    {
      id: 4,
      doctorId: 'DOC-2024-004',
      name: 'Dr. James Anderson',
      specialization: 'Immunologist',
      contactInfo: {
        phone: '+1 (212) 555-4567',
        email: 'james.anderson@medinetplus.com'
      },
      assignedPatients: 41,
      assignedTests: 112,
      availability: 'On Leave',
      joinDate: '2018-06-05'
    },
    {
      id: 5,
      doctorId: 'DOC-2024-005',
      name: 'Dr. Lisa Thompson',
      specialization: 'Biochemist',
      contactInfo: {
        phone: '+1 (212) 555-5678',
        email: 'lisa.thompson@medinetplus.com'
      },
      assignedPatients: 33,
      assignedTests: 87,
      availability: 'Available',
      joinDate: '2022-02-28'
    },
    {
      id: 6,
      doctorId: 'DOC-2024-006',
      name: 'Dr. Robert Martinez',
      specialization: 'Molecular Biologist',
      contactInfo: {
        phone: '+1 (212) 555-6789',
        email: 'robert.martinez@medinetplus.com'
      },
      assignedPatients: 29,
      assignedTests: 76,
      availability: 'Off Duty',
      joinDate: '2021-09-12'
    }
  ]);

  // State for new doctor form
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    doctorId: '',
    specialization: '',
    phone: '',
    email: '',
    assignedPatients: 0,
    assignedTests: 0,
    availability: 'Available' as const
  });

  // State for editing doctor
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  // State for form validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  // State for edit form validation errors
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});

  // Specializations list for dropdown
  const specializations = [
    'Clinical Pathologist',
    'Hematologist',
    'Microbiologist',
    'Immunologist',
    'Biochemist',
    'Molecular Biologist',
    'Cytologist',
    'Virologist',
    'Toxicologist'
  ];

  // Handle input change for new doctor form
  const handleNewDoctorChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewDoctor({
      ...newDoctor,
      [name]: value
    });
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  // Validate new doctor form
  const validateNewDoctorForm = (doctor: any): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!doctor.name.trim()) newErrors.name = 'Name is required';
    if (!doctor.doctorId.trim()) newErrors.doctorId = 'Doctor ID is required';
    if (!doctor.specialization) newErrors.specialization = 'Specialization is required';
    if (!doctor.phone.trim()) newErrors.phone = 'Phone is required';
    if (!doctor.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(doctor.email)) newErrors.email = 'Email is invalid';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate edit doctor form
  const validateEditDoctorForm = (doctor: Doctor): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!doctor.name.trim()) newErrors.name = 'Name is required';
    if (!doctor.doctorId.trim()) newErrors.doctorId = 'Doctor ID is required';
    if (!doctor.specialization) newErrors.specialization = 'Specialization is required';
    if (!doctor.contactInfo.phone.trim()) newErrors.phone = 'Phone is required';
    if (!doctor.contactInfo.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(doctor.contactInfo.email)) newErrors.email = 'Email is invalid';
    
    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle add new doctor
  const handleAddDoctor = () => {
    if (!validateNewDoctorForm(newDoctor)) return;

    const doctorToAdd: Doctor = {
      id: doctors.length + 1,
      doctorId: newDoctor.doctorId,
      name: newDoctor.name,
      specialization: newDoctor.specialization,
      contactInfo: {
        phone: newDoctor.phone,
        email: newDoctor.email
      },
      assignedPatients: 0,
      assignedTests: 0,
      availability: 'Available',
      joinDate: new Date().toISOString().split('T')[0]
    };

    setDoctors([...doctors, doctorToAdd]);
    console.log('New doctor added:', doctorToAdd);
    
    // Reset form
    setNewDoctor({
      name: '',
      doctorId: '',
      specialization: '',
      phone: '',
      email: '',
      assignedPatients: 0,
      assignedTests: 0,
      availability: 'Available'
    });
    setErrors({});
  };

  // Handle edit doctor
  const handleEditClick = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setShowEditForm(true);
    setEditErrors({});
  };

  // Handle update doctor - FIXED VERSION
  const handleUpdateDoctor = () => {
    if (!editingDoctor) return;
    
    // Validate the form
    if (!validateEditDoctorForm(editingDoctor)) return;

    // Update the doctors array
    setDoctors(doctors.map(doc => 
      doc.id === editingDoctor.id ? editingDoctor : doc
    ));
    
    console.log('Doctor updated:', editingDoctor);
    
    // Close the modal and clear editing state
    setShowEditForm(false);
    setEditingDoctor(null);
    setEditErrors({});
  };

  // Handle delete doctor
  const handleDeleteDoctor = (id: number) => {
    if (window.confirm('Are you sure you want to remove this doctor?')) {
      setDoctors(doctors.filter(doc => doc.id !== id));
      console.log('Doctor deleted with ID:', id);
    }
  };

  // Handle edit form change
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!editingDoctor) return;
    
    const { name, value } = e.target;
    
    if (name === 'phone' || name === 'email') {
      setEditingDoctor({
        ...editingDoctor,
        contactInfo: {
          ...editingDoctor.contactInfo,
          [name]: value
        }
      });
    } else {
      setEditingDoctor({
        ...editingDoctor,
        [name]: value
      });
    }
    
    // Clear error for this field
    if (editErrors[name]) {
      setEditErrors({
        ...editErrors,
        [name]: ''
      });
    }
  };

  // Get availability badge color
  const getAvailabilityColor = (status: string): string => {
    switch(status) {
      case 'Available': return '#27ae60';
      case 'Busy': return '#e67e22';
      case 'On Leave': return '#e74c3c';
      case 'Off Duty': return '#95a5a6';
      default: return '#7f8c8d';
    }
  };

  // Styles
  const styles = {
    container: {
      padding: '24px',
      backgroundColor: '#f5faff',
      minHeight: '100vh',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    header: {
      marginBottom: '24px'
    },
    headerTitle: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#1a4b5e',
      margin: 0
    },
    headerSubtitle: {
      color: '#2d6b82',
      fontSize: '14px',
      marginTop: '4px'
    },
    sectionTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#1a4b5e',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      borderBottom: '2px solid rgba(119, 181, 217, 0.3)',
      paddingBottom: '8px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '24px',
      boxShadow: '0 4px 12px rgba(26, 75, 94, 0.08)',
      marginBottom: '24px',
      border: '1px solid rgba(119, 181, 217, 0.3)'
    },
    tableContainer: {
      overflowX: 'auto' as const,
      borderRadius: '12px',
      border: '1px solid rgba(119, 181, 217, 0.2)'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse' as const,
      minWidth: '1000px'
    },
    th: {
      backgroundColor: '#e1f0fa',
      padding: '14px 12px',
      textAlign: 'left' as const,
      fontSize: '13px',
      fontWeight: '600',
      color: '#1a4b5e',
      borderBottom: '2px solid rgba(119, 181, 217, 0.3)'
    },
    td: {
      padding: '14px 12px',
      borderBottom: '1px solid rgba(119, 181, 217, 0.2)',
      fontSize: '13px',
      color: '#2d6b82'
    },
    tr: {
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    availabilityBadge: {
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '600',
      color: 'white',
      display: 'inline-block'
    },
    actionButton: {
      padding: '6px 12px',
      margin: '0 4px',
      border: 'none',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    editButton: {
      backgroundColor: '#3498db',
      color: 'white'
    },
    deleteButton: {
      backgroundColor: '#e74c3c',
      color: 'white'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px',
      marginBottom: '20px'
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '6px'
    },
    label: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#1a4b5e',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.5px'
    },
    input: {
      padding: '10px 12px',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      borderRadius: '8px',
      fontSize: '13px',
      color: '#1a4b5e',
      backgroundColor: 'white',
      transition: 'border-color 0.2s'
    },
    select: {
      padding: '10px 12px',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      borderRadius: '8px',
      fontSize: '13px',
      color: '#1a4b5e',
      backgroundColor: 'white',
      cursor: 'pointer'
    },
    errorText: {
      color: '#e74c3c',
      fontSize: '11px',
      marginTop: '4px'
    },
    addButton: {
      backgroundColor: '#1a4b5e',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    modal: {
      position: 'fixed' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '24px',
      width: '90%',
      maxWidth: '600px',
      maxHeight: '80vh',
      overflowY: 'auto' as const
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px'
    },
    modalTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#1a4b5e',
      margin: 0
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#2d6b82'
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end',
      marginTop: '20px'
    },
    saveButton: {
      backgroundColor: '#1a4b5e',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '500',
      cursor: 'pointer'
    },
    cancelButton: {
      backgroundColor: 'transparent',
      color: '#2d6b82',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      padding: '10px 20px',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '500',
      cursor: 'pointer'
    },
    footer: {
      textAlign: 'center' as const,
      color: '#2d6b82',
      fontSize: '12px',
      marginTop: '32px',
      paddingTop: '16px',
      borderTop: '1px solid rgba(119, 181, 217, 0.3)'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>Doctor Management</h1>
        <p style={styles.headerSubtitle}>Manage referring doctors and their information</p>
      </div>

      {/* Add New Doctor Section */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>
          <span>➕</span> Add New Doctor
        </h2>
        
        <div style={styles.formGrid}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Doctor Name</label>
            <input
              type="text"
              name="name"
              value={newDoctor.name}
              onChange={handleNewDoctorChange}
              placeholder="Enter full name"
              style={{
                ...styles.input,
                borderColor: errors.name ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
              }}
            />
            {errors.name && <div style={styles.errorText}>{errors.name}</div>}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Doctor ID</label>
            <input
              type="text"
              name="doctorId"
              value={newDoctor.doctorId}
              onChange={handleNewDoctorChange}
              placeholder="e.g., DOC-2024-001"
              style={{
                ...styles.input,
                borderColor: errors.doctorId ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
              }}
            />
            {errors.doctorId && <div style={styles.errorText}>{errors.doctorId}</div>}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Specialization</label>
            <select
              name="specialization"
              value={newDoctor.specialization}
              onChange={handleNewDoctorChange}
              style={{
                ...styles.select,
                borderColor: errors.specialization ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
              }}
            >
              <option value="">Select specialization</option>
              {specializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
            {errors.specialization && <div style={styles.errorText}>{errors.specialization}</div>}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Phone Number</label>
            <input
              type="text"
              name="phone"
              value={newDoctor.phone}
              onChange={handleNewDoctorChange}
              placeholder="Enter phone number"
              style={{
                ...styles.input,
                borderColor: errors.phone ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
              }}
            />
            {errors.phone && <div style={styles.errorText}>{errors.phone}</div>}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              name="email"
              value={newDoctor.email}
              onChange={handleNewDoctorChange}
              placeholder="Enter email address"
              style={{
                ...styles.input,
                borderColor: errors.email ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
              }}
            />
            {errors.email && <div style={styles.errorText}>{errors.email}</div>}
          </div>
        </div>

        <button 
          style={styles.addButton}
          onClick={handleAddDoctor}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d3b4a'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a4b5e'}
        >
          Add New Doctor
        </button>
      </div>

      {/* Doctor List Table */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>
          <span>👨‍⚕️</span> Doctor List ({doctors.length})
        </h2>
        
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Doctor ID</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Specialization</th>
                <th style={styles.th}>Contact Info</th>
                <th style={styles.th}>Assigned Patients</th>
                <th style={styles.th}>Assigned Tests</th>
                <th style={styles.th}>Availability</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr 
                  key={doctor.id} 
                  style={styles.tr}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f9ff'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <td style={styles.td}>{doctor.doctorId}</td>
                  <td style={styles.td}>{doctor.name}</td>
                  <td style={styles.td}>{doctor.specialization}</td>
                  <td style={styles.td}>
                    <div>{doctor.contactInfo.phone}</div>
                    <div style={{ fontSize: '11px', color: '#4a6b8a' }}>{doctor.contactInfo.email}</div>
                  </td>
                  <td style={styles.td}>{doctor.assignedPatients}</td>
                  <td style={styles.td}>{doctor.assignedTests}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.availabilityBadge,
                      backgroundColor: getAvailabilityColor(doctor.availability)
                    }}>
                      {doctor.availability}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button
                      style={{ ...styles.actionButton, ...styles.editButton }}
                      onClick={() => handleEditClick(doctor)}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                    >
                      Edit
                    </button>
                    <button
                      style={{ ...styles.actionButton, ...styles.deleteButton }}
                      onClick={() => handleDeleteDoctor(doctor.id)}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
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

      {/* Edit Doctor Modal */}
      {showEditForm && editingDoctor && (
        <div style={styles.modal} onClick={() => setShowEditForm(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Edit Doctor Information</h3>
              <button style={styles.closeButton} onClick={() => setShowEditForm(false)}>×</button>
            </div>

            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Doctor Name</label>
                <input
                  type="text"
                  name="name"
                  value={editingDoctor.name}
                  onChange={handleEditChange}
                  style={{
                    ...styles.input,
                    borderColor: editErrors.name ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
                  }}
                />
                {editErrors.name && <div style={styles.errorText}>{editErrors.name}</div>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Doctor ID</label>
                <input
                  type="text"
                  name="doctorId"
                  value={editingDoctor.doctorId}
                  onChange={handleEditChange}
                  style={{
                    ...styles.input,
                    borderColor: editErrors.doctorId ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
                  }}
                />
                {editErrors.doctorId && <div style={styles.errorText}>{editErrors.doctorId}</div>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Specialization</label>
                <select
                  name="specialization"
                  value={editingDoctor.specialization}
                  onChange={handleEditChange}
                  style={{
                    ...styles.select,
                    borderColor: editErrors.specialization ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
                  }}
                >
                  <option value="">Select specialization</option>
                  {specializations.map(spec => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
                {editErrors.specialization && <div style={styles.errorText}>{editErrors.specialization}</div>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={editingDoctor.contactInfo.phone}
                  onChange={handleEditChange}
                  style={{
                    ...styles.input,
                    borderColor: editErrors.phone ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
                  }}
                />
                {editErrors.phone && <div style={styles.errorText}>{editErrors.phone}</div>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={editingDoctor.contactInfo.email}
                  onChange={handleEditChange}
                  style={{
                    ...styles.input,
                    borderColor: editErrors.email ? '#e74c3c' : 'rgba(119, 181, 217, 0.5)'
                  }}
                />
                {editErrors.email && <div style={styles.errorText}>{editErrors.email}</div>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Availability</label>
                <select
                  name="availability"
                  value={editingDoctor.availability}
                  onChange={handleEditChange}
                  style={styles.select}
                >
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Off Duty">Off Duty</option>
                </select>
              </div>
            </div>

            <div style={styles.buttonGroup}>
              <button style={styles.cancelButton} onClick={() => setShowEditForm(false)}>
                Cancel
              </button>
              <button 
                style={styles.saveButton} 
                onClick={handleUpdateDoctor}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d3b4a'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#1a4b5e'}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={styles.footer}>
        Medinet+ Laboratory Information System • Total Doctors: {doctors.length} • Last updated: {new Date().toLocaleDateString()}
      </div>
    </div>
  );
};

export default DoctorManagementPage;