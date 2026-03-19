import React, { useState } from 'react';

// Define TypeScript interfaces
interface Patient {
  id: number;
  patientId: string;
  patientName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  testName: string;
  testType: string;
  appointmentDate: string;
  appointmentTime: string;
  assignedDoctor: string;
  assignedTechnician: string;
  sampleType: string;
  testInstructions: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  reportStatus: 'Not Started' | 'In Progress' | 'Ready' | 'Delivered';
  sampleCollected: boolean;
  priority: 'Normal' | 'Urgent' | 'STAT';
}

const PatientManagementPage: React.FC = () => {
  // Mock data for patients
  const [patients, setPatients] = useState<Patient[]>([
    {
      id: 1,
      patientId: 'PT-2024-001',
      patientName: 'John Smith',
      age: 45,
      gender: 'Male',
      testName: 'Complete Blood Count',
      testType: 'Hematology',
      appointmentDate: '2024-01-15',
      appointmentTime: '09:00 AM',
      assignedDoctor: 'Dr. Sarah Wilson',
      assignedTechnician: 'Mike Ross',
      sampleType: 'Blood',
      testInstructions: 'Fasting required. Collect in purple top tube.',
      status: 'Completed',
      reportStatus: 'Ready',
      sampleCollected: true,
      priority: 'Normal'
    },
    {
      id: 2,
      patientId: 'PT-2024-002',
      patientName: 'Emma Johnson',
      age: 32,
      gender: 'Female',
      testName: 'Lipid Profile',
      testType: 'Clinical Chemistry',
      appointmentDate: '2024-01-15',
      appointmentTime: '09:30 AM',
      assignedDoctor: 'Dr. Michael Chen',
      assignedTechnician: 'Lisa Brown',
      sampleType: 'Blood',
      testInstructions: 'Fasting for 12 hours required.',
      status: 'In Progress',
      reportStatus: 'In Progress',
      sampleCollected: true,
      priority: 'Normal'
    },
    {
      id: 3,
      patientId: 'PT-2024-003',
      patientName: 'Robert Brown',
      age: 58,
      gender: 'Male',
      testName: 'Thyroid Function',
      testType: 'Immunology',
      appointmentDate: '2024-01-15',
      appointmentTime: '10:00 AM',
      assignedDoctor: 'Dr. Emily Davis',
      assignedTechnician: 'John Davis',
      sampleType: 'Blood',
      testInstructions: 'No special instructions.',
      status: 'Pending',
      reportStatus: 'Not Started',
      sampleCollected: false,
      priority: 'Urgent'
    },
    {
      id: 4,
      patientId: 'PT-2024-004',
      patientName: 'Maria Garcia',
      age: 29,
      gender: 'Female',
      testName: 'HbA1c',
      testType: 'Clinical Chemistry',
      appointmentDate: '2024-01-15',
      appointmentTime: '10:30 AM',
      assignedDoctor: 'Dr. James Wilson',
      assignedTechnician: 'Sarah Connor',
      sampleType: 'Blood',
      testInstructions: 'No fasting required.',
      status: 'Pending',
      reportStatus: 'Not Started',
      sampleCollected: false,
      priority: 'Normal'
    },
    {
      id: 5,
      patientId: 'PT-2024-005',
      patientName: 'David Lee',
      age: 52,
      gender: 'Male',
      testName: 'Vitamin D',
      testType: 'Immunology',
      appointmentDate: '2024-01-15',
      appointmentTime: '11:00 AM',
      assignedDoctor: 'Dr. Lisa Anderson',
      assignedTechnician: 'Mike Ross',
      sampleType: 'Blood',
      testInstructions: 'Protect from light after collection.',
      status: 'In Progress',
      reportStatus: 'In Progress',
      sampleCollected: true,
      priority: 'Normal'
    },
    {
      id: 6,
      patientId: 'PT-2024-006',
      patientName: 'Patricia White',
      age: 41,
      gender: 'Female',
      testName: 'Liver Function',
      testType: 'Clinical Chemistry',
      appointmentDate: '2024-01-15',
      appointmentTime: '11:30 AM',
      assignedDoctor: 'Dr. Robert Taylor',
      assignedTechnician: 'Lisa Brown',
      sampleType: 'Blood',
      testInstructions: 'Fasting recommended.',
      status: 'Pending',
      reportStatus: 'Not Started',
      sampleCollected: false,
      priority: 'Normal'
    },
    {
      id: 7,
      patientId: 'PT-2024-007',
      patientName: 'Thomas Wright',
      age: 63,
      gender: 'Male',
      testName: 'Urinalysis',
      testType: 'Urinalysis',
      appointmentDate: '2024-01-15',
      appointmentTime: '14:00 PM',
      assignedDoctor: 'Dr. Sarah Wilson',
      assignedTechnician: 'John Davis',
      sampleType: 'Urine',
      testInstructions: 'Mid-stream clean catch.',
      status: 'Pending',
      reportStatus: 'Not Started',
      sampleCollected: false,
      priority: 'Normal'
    },
    {
      id: 8,
      patientId: 'PT-2024-008',
      patientName: 'Susan Miller',
      age: 37,
      gender: 'Female',
      testName: 'COVID-19 PCR',
      testType: 'Molecular Diagnostics',
      appointmentDate: '2024-01-15',
      appointmentTime: '14:30 PM',
      assignedDoctor: 'Dr. Michael Chen',
      assignedTechnician: 'Sarah Connor',
      sampleType: 'Nasal Swab',
      testInstructions: 'Use viral transport medium.',
      status: 'Completed',
      reportStatus: 'Ready',
      sampleCollected: true,
      priority: 'Urgent'
    },
    {
      id: 9,
      patientId: 'PT-2024-009',
      patientName: 'James Cooper',
      age: 49,
      gender: 'Male',
      testName: 'Blood Culture',
      testType: 'Microbiology',
      appointmentDate: '2024-01-15',
      appointmentTime: '15:00 PM',
      assignedDoctor: 'Dr. Emily Davis',
      assignedTechnician: 'Mike Ross',
      sampleType: 'Blood',
      testInstructions: 'Collect in aerobic and anaerobic bottles.',
      status: 'In Progress',
      reportStatus: 'In Progress',
      sampleCollected: true,
      priority: 'Urgent'
    }
  ]);

  // State for selected patient
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // State for search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [testTypeFilter, setTestTypeFilter] = useState<string>('All');

  // Get unique test types for filter dropdown
  const testTypes = ['All', ...new Set(patients.map(p => p.testType))];

  // Filter patients based on search and filters
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = 
      patient.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.patientId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || patient.status === statusFilter;
    const matchesTestType = testTypeFilter === 'All' || patient.testType === testTypeFilter;
    
    return matchesSearch && matchesStatus && matchesTestType;
  });

  // Handle status update
  const handleStatusUpdate = (patientId: number, newStatus: 'Pending' | 'In Progress' | 'Completed') => {
    setPatients(patients.map(patient => 
      patient.id === patientId 
        ? { 
            ...patient, 
            status: newStatus,
            reportStatus: newStatus === 'Completed' ? 'Ready' : 
                         newStatus === 'In Progress' ? 'In Progress' : 'Not Started'
          } 
        : patient
    ));

    // Update selected patient if it's the one being modified
    if (selectedPatient && selectedPatient.id === patientId) {
      setSelectedPatient({
        ...selectedPatient,
        status: newStatus,
        reportStatus: newStatus === 'Completed' ? 'Ready' : 
                     newStatus === 'In Progress' ? 'In Progress' : 'Not Started'
      });
    }

    console.log(`Patient ${patientId} status updated to: ${newStatus}`);
  };

  // Handle patient selection
  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
  };

  // Get status badge color
  const getStatusColor = (status: string): string => {
    switch(status) {
      case 'Pending': return '#f39c12';
      case 'In Progress': return '#3498db';
      case 'Completed': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  // Get priority badge color
  const getPriorityColor = (priority: string): string => {
    switch(priority) {
      case 'STAT': return '#e74c3c';
      case 'Urgent': return '#e67e22';
      case 'Normal': return '#27ae60';
      default: return '#95a5a6';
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
    statsRow: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '16px',
      border: '1px solid rgba(119, 181, 217, 0.3)',
      textAlign: 'center' as const
    },
    statValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#1a4b5e',
      marginBottom: '4px'
    },
    statLabel: {
      fontSize: '12px',
      color: '#2d6b82'
    },
    searchFilterSection: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '20px',
      marginBottom: '24px',
      border: '1px solid rgba(119, 181, 217, 0.3)'
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1a4b5e',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    filterGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px'
    },
    searchInput: {
      padding: '12px 16px',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      borderRadius: '8px',
      fontSize: '14px',
      width: '100%',
      color: '#1a4b5e'
    },
    select: {
      padding: '12px 16px',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      borderRadius: '8px',
      fontSize: '14px',
      width: '100%',
      color: '#1a4b5e',
      backgroundColor: 'white',
      cursor: 'pointer'
    },
    mainGrid: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '24px'
    },
    tableContainer: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '20px',
      border: '1px solid rgba(119, 181, 217, 0.3)',
      overflowX: 'auto' as const
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse' as const,
      minWidth: '800px'
    },
    th: {
      textAlign: 'left' as const,
      padding: '12px 8px',
      borderBottom: '2px solid rgba(119, 181, 217, 0.3)',
      color: '#1a4b5e',
      fontWeight: '600',
      fontSize: '12px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.5px'
    },
    td: {
      padding: '12px 8px',
      borderBottom: '1px solid rgba(119, 181, 217, 0.2)',
      fontSize: '13px',
      color: '#2d6b82'
    },
    tr: {
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    selectedRow: {
      backgroundColor: '#e1f0fa'
    },
    statusBadge: {
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '600',
      color: 'white',
      display: 'inline-block'
    },
    priorityBadge: {
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '10px',
      fontWeight: '600',
      color: 'white',
      display: 'inline-block',
      marginLeft: '4px'
    },
    patientDetailsPanel: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '20px',
      border: '1px solid rgba(119, 181, 217, 0.3)',
      height: 'fit-content'
    },
    patientName: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#1a4b5e',
      marginBottom: '4px'
    },
    patientId: {
      fontSize: '13px',
      color: '#2d6b82',
      marginBottom: '16px'
    },
    detailGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px',
      marginBottom: '20px'
    },
    detailItem: {
      marginBottom: '12px'
    },
    detailLabel: {
      fontSize: '11px',
      color: '#2d6b82',
      marginBottom: '2px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.5px'
    },
    detailValue: {
      fontSize: '14px',
      color: '#1a4b5e',
      fontWeight: '500'
    },
    instructionsBox: {
      backgroundColor: '#f8fcff',
      padding: '16px',
      borderRadius: '8px',
      marginBottom: '20px',
      border: '1px solid rgba(119, 181, 217, 0.2)'
    },
    statusUpdateSection: {
      borderTop: '1px solid rgba(119, 181, 217, 0.3)',
      paddingTop: '20px',
      marginTop: '20px'
    },
    statusButtons: {
      display: 'flex',
      gap: '10px',
      marginTop: '12px',
      flexWrap: 'wrap' as const
    },
    statusButton: {
      padding: '10px 16px',
      border: 'none',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s',
      flex: 1,
      minWidth: '100px'
    },
    noSelection: {
      textAlign: 'center' as const,
      padding: '40px 20px',
      color: '#2d6b82',
      fontSize: '14px'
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

  // Calculate stats
  const totalPatients = patients.length;
  const pendingTests = patients.filter(p => p.status === 'Pending').length;
  const inProgressTests = patients.filter(p => p.status === 'In Progress').length;
  const completedTests = patients.filter(p => p.status === 'Completed').length;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>Patient Management</h1>
        <p style={styles.headerSubtitle}>Manage patient tests and track laboratory results</p>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{totalPatients}</div>
          <div style={styles.statLabel}>Total Patients</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{pendingTests}</div>
          <div style={styles.statLabel}>Pending Tests</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{inProgressTests}</div>
          <div style={styles.statLabel}>In Progress</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{completedTests}</div>
          <div style={styles.statLabel}>Completed</div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div style={styles.searchFilterSection}>
        <h2 style={styles.sectionTitle}>
          <span>🔍</span> Search & Filter Patients
        </h2>
        <div style={styles.filterGrid}>
          <input
            type="text"
            placeholder="Search by patient name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={styles.select}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <select
            value={testTypeFilter}
            onChange={(e) => setTestTypeFilter(e.target.value)}
            style={styles.select}
          >
            {testTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content Grid */}
      <div style={styles.mainGrid}>
        {/* Patient List Table */}
        <div style={styles.tableContainer}>
          <h2 style={styles.sectionTitle}>
            <span>📋</span> Patient List ({filteredPatients.length})
          </h2>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Patient ID</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Test Name</th>
                <th style={styles.th}>Appointment</th>
                <th style={styles.th}>Doctor</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient) => (
                <tr
                  key={patient.id}
                  style={{
                    ...styles.tr,
                    ...(selectedPatient?.id === patient.id ? styles.selectedRow : {})
                  }}
                  onClick={() => handlePatientSelect(patient)}
                  onMouseEnter={(e) => {
                    if (selectedPatient?.id !== patient.id) {
                      e.currentTarget.style.backgroundColor = '#f0f9ff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedPatient?.id !== patient.id) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <td style={styles.td}>
                    {patient.patientId}
                    {patient.priority !== 'Normal' && (
                      <span style={{
                        ...styles.priorityBadge,
                        backgroundColor: getPriorityColor(patient.priority)
                      }}>
                        {patient.priority}
                      </span>
                    )}
                  </td>
                  <td style={styles.td}>{patient.patientName}</td>
                  <td style={styles.td}>{patient.testName}</td>
                  <td style={styles.td}>
                    {patient.appointmentDate}<br />
                    <span style={{ fontSize: '11px', color: '#4a6b8a' }}>{patient.appointmentTime}</span>
                  </td>
                  <td style={styles.td}>{patient.assignedDoctor}</td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(patient.status)
                    }}>
                      {patient.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Patient Details Panel */}
        <div style={styles.patientDetailsPanel}>
          {selectedPatient ? (
            <>
              <div style={styles.patientName}>{selectedPatient.patientName}</div>
              <div style={styles.patientId}>
                Patient ID: {selectedPatient.patientId} • Age: {selectedPatient.age} • {selectedPatient.gender}
              </div>

              <div style={styles.detailGrid}>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>Test Name</div>
                  <div style={styles.detailValue}>{selectedPatient.testName}</div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>Test Type</div>
                  <div style={styles.detailValue}>{selectedPatient.testType}</div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>Sample Type</div>
                  <div style={styles.detailValue}>{selectedPatient.sampleType}</div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>Assigned Technician</div>
                  <div style={styles.detailValue}>{selectedPatient.assignedTechnician}</div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>Appointment</div>
                  <div style={styles.detailValue}>
                    {selectedPatient.appointmentDate} at {selectedPatient.appointmentTime}
                  </div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>Report Status</div>
                  <div style={styles.detailValue}>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: 
                        selectedPatient.reportStatus === 'Ready' ? '#27ae60' :
                        selectedPatient.reportStatus === 'In Progress' ? '#3498db' : '#f39c12'
                    }}>
                      {selectedPatient.reportStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div style={styles.instructionsBox}>
                <div style={{ ...styles.detailLabel, marginBottom: '8px' }}>Test Instructions</div>
                <div style={{ color: '#1a4b5e', fontSize: '13px' }}>
                  {selectedPatient.testInstructions}
                </div>
              </div>

              <div style={styles.statusUpdateSection}>
                <div style={styles.detailLabel}>Update Test Status</div>
                <div style={styles.statusButtons}>
                  <button
                    style={{
                      ...styles.statusButton,
                      backgroundColor: selectedPatient.status === 'Pending' ? '#f39c12' : '#f0f0f0',
                      color: selectedPatient.status === 'Pending' ? 'white' : '#2d6b82'
                    }}
                    onClick={() => handleStatusUpdate(selectedPatient.id, 'Pending')}
                    onMouseEnter={(e) => {
                      if (selectedPatient.status !== 'Pending') {
                        e.currentTarget.style.backgroundColor = '#f39c12';
                        e.currentTarget.style.color = 'white';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedPatient.status !== 'Pending') {
                        e.currentTarget.style.backgroundColor = '#f0f0f0';
                        e.currentTarget.style.color = '#2d6b82';
                      }
                    }}
                  >
                    Pending
                  </button>
                  <button
                    style={{
                      ...styles.statusButton,
                      backgroundColor: selectedPatient.status === 'In Progress' ? '#3498db' : '#f0f0f0',
                      color: selectedPatient.status === 'In Progress' ? 'white' : '#2d6b82'
                    }}
                    onClick={() => handleStatusUpdate(selectedPatient.id, 'In Progress')}
                    onMouseEnter={(e) => {
                      if (selectedPatient.status !== 'In Progress') {
                        e.currentTarget.style.backgroundColor = '#3498db';
                        e.currentTarget.style.color = 'white';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedPatient.status !== 'In Progress') {
                        e.currentTarget.style.backgroundColor = '#f0f0f0';
                        e.currentTarget.style.color = '#2d6b82';
                      }
                    }}
                  >
                    In Progress
                  </button>
                  <button
                    style={{
                      ...styles.statusButton,
                      backgroundColor: selectedPatient.status === 'Completed' ? '#27ae60' : '#f0f0f0',
                      color: selectedPatient.status === 'Completed' ? 'white' : '#2d6b82'
                    }}
                    onClick={() => handleStatusUpdate(selectedPatient.id, 'Completed')}
                    onMouseEnter={(e) => {
                      if (selectedPatient.status !== 'Completed') {
                        e.currentTarget.style.backgroundColor = '#27ae60';
                        e.currentTarget.style.color = 'white';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedPatient.status !== 'Completed') {
                        e.currentTarget.style.backgroundColor = '#f0f0f0';
                        e.currentTarget.style.color = '#2d6b82';
                      }
                    }}
                  >
                    Completed
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div style={styles.noSelection}>
              <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>👤</span>
              <p>Select a patient from the list to view details</p>
              <p style={{ fontSize: '12px', marginTop: '8px' }}>Click on any patient row to see their test information</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        Medinet+ Laboratory Information System • Total Patients: {totalPatients} • Last updated: {new Date().toLocaleDateString()}
      </div>
    </div>
  );
};

export default PatientManagementPage;