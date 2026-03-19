import React, { useState } from 'react';

// Define TypeScript interfaces
interface LabInfo {
  labName: string;
  licenseNumber: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  operatingHours: OperatingHours;
}

interface OperatingHours {
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

interface TestCategory {
  id: number;
  category: string;
  tests: string[];
}

interface Accreditation {
  id: number;
  name: string;
  number: string;
  expiry: string;
}

interface Equipment {
  id: number;
  name: string;
  type: string;
  count: number;
  status: string;
}

const LaboratoryProfilePage: React.FC = () => {
  // Mock data for laboratory information
  const [labInfo, setLabInfo] = useState<LabInfo>({
    labName: 'Medinet+ Central Laboratory',
    licenseNumber: 'ML-2024-0892-CLIA',
    address: '123 Healthcare Avenue, Medical District, New York, NY 10001',
    phone: '+1 (212) 555-7890',
    email: 'lab.admin@medinetplus.com',
    website: 'www.medinetplus.com/lab',
    operatingHours: {
      monday: '7:00 AM - 9:00 PM',
      tuesday: '7:00 AM - 9:00 PM',
      wednesday: '7:00 AM - 9:00 PM',
      thursday: '7:00 AM - 9:00 PM',
      friday: '7:00 AM - 8:00 PM',
      saturday: '8:00 AM - 5:00 PM',
      sunday: '9:00 AM - 3:00 PM'
    }
  });

  // Mock data for available tests
  const availableTests: TestCategory[] = [
    { id: 1, category: 'Hematology', tests: ['Complete Blood Count (CBC)', 'Prothrombin Time (PT)', 'Partial Thromboplastin Time (PTT)', 'Hemoglobin A1C', 'Erythrocyte Sedimentation Rate (ESR)'] },
    { id: 2, category: 'Clinical Chemistry', tests: ['Basic Metabolic Panel', 'Comprehensive Metabolic Panel', 'Lipid Panel', 'Liver Function Tests', 'Thyroid Function Panel', 'Vitamin D', 'Iron Panel'] },
    { id: 3, category: 'Microbiology', tests: ['Urine Culture', 'Blood Culture', 'Stool Culture', 'Throat Culture', 'Wound Culture', 'Sensitivity Testing'] },
    { id: 4, category: 'Immunology', tests: ['COVID-19 PCR', 'Influenza A/B', 'RSV', 'Streptococcus Test', 'HIV Screening', 'Hepatitis Panel'] },
    { id: 5, category: 'Urinalysis', tests: ['Routine Urinalysis', 'Microalbumin', '24-Hour Urine Collection', 'Urine Pregnancy Test', 'Urine Drug Screen'] },
    { id: 6, category: 'Molecular Diagnostics', tests: ['PCR Testing', 'Genetic Testing', 'Oncology Markers', 'Pharmacogenetic Testing'] }
  ];

  // Mock data for accreditation
  const accreditation: Accreditation[] = [
    { id: 1, name: 'College of American Pathologists (CAP)', number: 'CAP-78432-2024', expiry: 'Dec 2025' },
    { id: 2, name: 'Clinical Laboratory Improvement Amendments (CLIA)', number: 'CLIA-33D1098765', expiry: 'Mar 2026' },
    { id: 3, name: 'The Joint Commission', number: 'TJC-LAB-89234', expiry: 'Aug 2025' },
    { id: 4, name: 'ISO 15189:2022', number: 'ISO-ML-45678', expiry: 'Nov 2025' }
  ];

  // Mock data for major equipment
  const equipment: Equipment[] = [
    { id: 1, name: 'Roche Cobas 8000', type: 'Chemistry Analyzer', count: 2, status: 'Operational' },
    { id: 2, name: 'Sysmex XN-9000', type: 'Hematology Analyzer', count: 3, status: 'Operational' },
    { id: 3, name: 'BD BACTEC FX', type: 'Blood Culture System', count: 1, status: 'Operational' },
    { id: 4, name: 'Abbott Alinity i', type: 'Immunoassay Analyzer', count: 2, status: 'Under Maintenance' },
    { id: 5, name: 'Bio-Rad D-10', type: 'HPLC System', count: 1, status: 'Operational' },
    { id: 6, name: 'Thermo Fisher QuantStudio', type: 'PCR System', count: 3, status: 'Operational' },
    { id: 7, name: 'Olympus BX53', type: 'Microscope', count: 5, status: 'Operational' }
  ];

  // State for edit mode
  const [isEditing, setIsEditing] = useState<boolean>(false);
  
  // State for form data when editing
  const [editFormData, setEditFormData] = useState<LabInfo>({
    labName: labInfo.labName,
    licenseNumber: labInfo.licenseNumber,
    address: labInfo.address,
    phone: labInfo.phone,
    email: labInfo.email,
    website: labInfo.website,
    operatingHours: { ...labInfo.operatingHours }
  });

  // Handle input change for form fields
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setEditFormData({
      ...editFormData,
      [name]: value
    });
  };

  // Handle operating hours change
  const handleHoursChange = (day: keyof OperatingHours, value: string): void => {
    setEditFormData({
      ...editFormData,
      operatingHours: {
        ...editFormData.operatingHours,
        [day]: value
      }
    });
  };

  // Handle save
  const handleSave = (): void => {
    setLabInfo(editFormData);
    setIsEditing(false);
    console.log('Laboratory profile updated:', editFormData);
  };

  // Handle cancel
  const handleCancel = (): void => {
    setEditFormData({
      labName: labInfo.labName,
      licenseNumber: labInfo.licenseNumber,
      address: labInfo.address,
      phone: labInfo.phone,
      email: labInfo.email,
      website: labInfo.website,
      operatingHours: { ...labInfo.operatingHours }
    });
    setIsEditing(false);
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
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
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
    editButton: {
      backgroundColor: '#1a4b5e',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'background-color 0.2s'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '24px',
      boxShadow: '0 4px 12px rgba(26, 75, 94, 0.08)',
      marginBottom: '24px',
      border: '1px solid rgba(119, 181, 217, 0.3)'
    },
    cardTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#1a4b5e',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      borderBottom: '2px solid rgba(119, 181, 217, 0.3)',
      paddingBottom: '12px'
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '20px'
    },
    infoItem: {
      marginBottom: '16px'
    },
    infoLabel: {
      fontSize: '12px',
      color: '#2d6b82',
      marginBottom: '4px',
      fontWeight: '500',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.5px'
    },
    infoValue: {
      fontSize: '16px',
      color: '#1a4b5e',
      fontWeight: '500'
    },
    hoursGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '12px',
      marginTop: '12px'
    },
    hoursItem: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '8px 12px',
      backgroundColor: '#f0f9ff',
      borderRadius: '8px',
      border: '1px solid rgba(119, 181, 217, 0.2)'
    },
    hoursDay: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#1a4b5e'
    },
    hoursTime: {
      fontSize: '14px',
      color: '#2d6b82'
    },
    testsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '20px'
    },
    testCategory: {
      backgroundColor: '#f8fcff',
      borderRadius: '12px',
      padding: '16px',
      border: '1px solid rgba(119, 181, 217, 0.2)'
    },
    categoryTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1a4b5e',
      marginBottom: '12px',
      paddingBottom: '8px',
      borderBottom: '1px solid rgba(119, 181, 217, 0.3)'
    },
    testList: {
      listStyle: 'none',
      padding: 0,
      margin: 0
    },
    testItem: {
      fontSize: '13px',
      color: '#2d6b82',
      padding: '6px 0',
      borderBottom: '1px dashed rgba(119, 181, 217, 0.2)',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    badge: {
      backgroundColor: '#e1f0fa',
      color: '#1a4b5e',
      padding: '4px 8px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '500',
      display: 'inline-block'
    },
    accreditationGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    accreditationCard: {
      backgroundColor: '#f0f9ff',
      borderRadius: '12px',
      padding: '16px',
      border: '1px solid rgba(119, 181, 217, 0.3)'
    },
    accreditationName: {
      fontSize: '15px',
      fontWeight: '600',
      color: '#1a4b5e',
      marginBottom: '8px'
    },
    accreditationDetail: {
      fontSize: '12px',
      color: '#2d6b82',
      marginBottom: '4px'
    },
    equipmentTable: {
      width: '100%',
      borderCollapse: 'collapse' as const,
      marginTop: '12px'
    },
    th: {
      textAlign: 'left' as const,
      padding: '12px 8px',
      borderBottom: '2px solid rgba(119, 181, 217, 0.3)',
      color: '#1a4b5e',
      fontWeight: '600',
      fontSize: '13px'
    },
    td: {
      padding: '12px 8px',
      borderBottom: '1px solid rgba(119, 181, 217, 0.2)',
      color: '#2d6b82',
      fontSize: '13px'
    },
    statusBadge: {
      padding: '4px 8px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '500',
      display: 'inline-block'
    },
    formInput: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      borderRadius: '8px',
      fontSize: '14px',
      color: '#1a4b5e',
      backgroundColor: 'white',
      transition: 'border-color 0.2s'
    },
    formTextarea: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      borderRadius: '8px',
      fontSize: '14px',
      color: '#1a4b5e',
      backgroundColor: 'white',
      minHeight: '80px',
      resize: 'vertical' as const
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      marginTop: '20px'
    },
    saveButton: {
      backgroundColor: '#1a4b5e',
      color: 'white',
      border: 'none',
      padding: '10px 24px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    cancelButton: {
      backgroundColor: 'transparent',
      color: '#2d6b82',
      border: '1px solid rgba(119, 181, 217, 0.5)',
      padding: '10px 24px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s'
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
        <div>
          <h1 style={styles.headerTitle}>Laboratory Profile</h1>
          <p style={styles.headerSubtitle}>Manage your laboratory information and credentials</p>
        </div>
        {!isEditing && (
          <button 
            style={styles.editButton}
            onClick={() => setIsEditing(true)}
            onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => 
              (e.currentTarget.style.backgroundColor = '#0d3b4a')}
            onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => 
              (e.currentTarget.style.backgroundColor = '#1a4b5e')}
          >
            <span>✎</span> Edit Profile
          </button>
        )}
      </div>

      {/* Laboratory Information Section */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>
          <span>🏥</span> Laboratory Information
        </h2>
        
        {!isEditing ? (
          <div style={styles.infoGrid}>
            <div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Lab Name</div>
                <div style={styles.infoValue}>{labInfo.labName}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>License Number</div>
                <div style={styles.infoValue}>{labInfo.licenseNumber}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Address</div>
                <div style={styles.infoValue}>{labInfo.address}</div>
              </div>
            </div>
            <div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Phone</div>
                <div style={styles.infoValue}>{labInfo.phone}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Email</div>
                <div style={styles.infoValue}>{labInfo.email}</div>
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Website</div>
                <div style={styles.infoValue}>{labInfo.website}</div>
              </div>
            </div>
          </div>
        ) : (
          <div style={styles.infoGrid}>
            <div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Lab Name</div>
                <input
                  type="text"
                  name="labName"
                  value={editFormData.labName}
                  onChange={handleInputChange}
                  style={styles.formInput}
                />
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>License Number</div>
                <input
                  type="text"
                  name="licenseNumber"
                  value={editFormData.licenseNumber}
                  onChange={handleInputChange}
                  style={styles.formInput}
                />
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Address</div>
                <textarea
                  name="address"
                  value={editFormData.address}
                  onChange={handleInputChange}
                  style={styles.formTextarea}
                />
              </div>
            </div>
            <div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Phone</div>
                <input
                  type="text"
                  name="phone"
                  value={editFormData.phone}
                  onChange={handleInputChange}
                  style={styles.formInput}
                />
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Email</div>
                <input
                  type="email"
                  name="email"
                  value={editFormData.email}
                  onChange={handleInputChange}
                  style={styles.formInput}
                />
              </div>
              <div style={styles.infoItem}>
                <div style={styles.infoLabel}>Website</div>
                <input
                  type="text"
                  name="website"
                  value={editFormData.website}
                  onChange={handleInputChange}
                  style={styles.formInput}
                />
              </div>
            </div>
          </div>
        )}

        {/* Operating Hours */}
        <div style={{ marginTop: '24px' }}>
          <h3 style={{ ...styles.infoLabel, marginBottom: '16px' }}>Operating Hours</h3>
          {!isEditing ? (
            <div style={styles.hoursGrid}>
              {(Object.entries(labInfo.operatingHours) as [keyof OperatingHours, string][]).map(([day, hours]) => (
                <div key={day} style={styles.hoursItem}>
                  <span style={styles.hoursDay}>{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                  <span style={styles.hoursTime}>{hours}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.hoursGrid}>
              {(Object.keys(editFormData.operatingHours) as Array<keyof OperatingHours>).map((day) => (
                <div key={day} style={styles.hoursItem}>
                  <span style={styles.hoursDay}>{day.charAt(0).toUpperCase() + day.slice(1)}</span>
                  <input
                    type="text"
                    value={editFormData.operatingHours[day]}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                      handleHoursChange(day, e.target.value)}
                    style={{ ...styles.formInput, width: '140px' }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {isEditing && (
          <div style={styles.buttonGroup}>
            <button style={styles.saveButton} onClick={handleSave}>Save Changes</button>
            <button style={styles.cancelButton} onClick={handleCancel}>Cancel</button>
          </div>
        )}
      </div>

      {/* Available Tests Section */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>
          <span>🔬</span> Available Tests
        </h2>
        <div style={styles.testsContainer}>
          {availableTests.map((category) => (
            <div key={category.id} style={styles.testCategory}>
              <h3 style={styles.categoryTitle}>{category.category}</h3>
              <ul style={styles.testList}>
                {category.tests.map((test: string, index: number) => (
                  <li key={index} style={styles.testItem}>
                    <span>•</span> {test}
                  </li>
                ))}
              </ul>
              <span style={styles.badge}>{category.tests.length} tests</span>
            </div>
          ))}
        </div>
      </div>

      {/* Accreditation & Equipment Section */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>
          <span>🏅</span> Accreditation & Equipment
        </h2>
        
        <h3 style={{ ...styles.infoLabel, marginBottom: '12px' }}>Accreditations</h3>
        <div style={styles.accreditationGrid}>
          {accreditation.map((acc) => (
            <div key={acc.id} style={styles.accreditationCard}>
              <div style={styles.accreditationName}>{acc.name}</div>
              <div style={styles.accreditationDetail}>Number: {acc.number}</div>
              <div style={styles.accreditationDetail}>Expiry: {acc.expiry}</div>
            </div>
          ))}
        </div>

        <h3 style={{ ...styles.infoLabel, marginBottom: '12px', marginTop: '24px' }}>Major Equipment</h3>
        <table style={styles.equipmentTable}>
          <thead>
            <tr>
              <th style={styles.th}>Equipment Name</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Count</th>
              <th style={styles.th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((item) => (
              <tr key={item.id}>
                <td style={styles.td}>{item.name}</td>
                <td style={styles.td}>{item.type}</td>
                <td style={styles.td}>{item.count}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: item.status === 'Operational' ? '#e1f7e1' : '#fff3e0',
                    color: item.status === 'Operational' ? '#27ae60' : '#e67e22'
                  }}>
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        Medinet+ Laboratory Information System • Last verified: {new Date().toLocaleDateString()} • Secure • v2.4.0
      </div>
    </div>
  );
};

export default LaboratoryProfilePage;