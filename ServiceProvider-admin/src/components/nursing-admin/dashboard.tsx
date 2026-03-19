// App.js - Complete Nursing Admin Dashboard for Medinet+ with Hospital Selection
import React, { useState } from 'react';

// ==================== STYLES ====================
const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background-color: #f0f4f8;
  color: #1a2e3f;
}

.dashboard-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding: 16px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  flex-wrap: wrap;
  gap: 15px;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
}

.header-title {
  font-size: 28px;
  font-weight: 700;
  color: #0b4f6c;
  letter-spacing: -0.5px;
}

.header-subtitle {
  font-size: 16px;
  color: #5a6f7d;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.date-display {
  font-size: 15px;
  color: #2c3e50;
  font-weight: 500;
}

.hospital-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  padding: 6px 12px;
  border-radius: 30px;
  border: 1px solid #e2e8f0;
}

.hospital-selector label {
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
}

.hospital-dropdown {
  padding: 8px 16px;
  border: none;
  background: white;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  color: #0b4f6c;
  cursor: pointer;
  outline: none;
  border: 1px solid #e2e8f0;
}

.hospital-dropdown:hover {
  border-color: #0b4f6c;
}

.add-hospital-btn {
  background: #0b4f6c;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 30px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background 0.2s;
}

.add-hospital-btn:hover {
  background: #0a3b4f;
}

.dashboard-main {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.dashboard-grid-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 20px;
  padding: 32px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-content h2 {
  font-size: 24px;
  color: #1e293b;
  margin-bottom: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 15px;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #0b4f6c;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
}

.modal-actions button {
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn {
  background: white;
  border: 1px solid #e2e8f0;
  color: #64748b;
}

.cancel-btn:hover {
  background: #f8fafc;
}

.submit-btn {
  background: #0b4f6c;
  border: none;
  color: white;
}

.submit-btn:hover {
  background: #0a3b4f;
}

/* Summary Cards */
.summary-cards-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.summary-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.card-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.card-value {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.card-icon {
  font-size: 40px;
  opacity: 0.8;
}

.card-blue { border-top: 4px solid #0b4f6c; }
.card-green { border-top: 4px solid #10b981; }
.card-teal { border-top: 4px solid #14b8a6; }

/* Hospital Stats */
.hospital-stats {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.hospital-stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.hospital-stats-header h3 {
  font-size: 16px;
  color: #1e293b;
  font-weight: 600;
}

.hospital-bed-occupancy {
  display: flex;
  align-items: center;
  gap: 20px;
}

.occupancy-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.occupancy-label {
  font-size: 12px;
  color: #64748b;
}

.occupancy-value {
  font-size: 18px;
  font-weight: 700;
  color: #0b4f6c;
}

/* Assignments Section */
.assignments-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e9edf2;
}

.assignments-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.assignment-card {
  background: #f8fafc;
  border-radius: 12px;
  padding: 16px;
}

.assignment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.assignment-icon {
  font-size: 28px;
  background: white;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.assignment-info {
  flex: 1;
}

.assignment-title {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  margin-bottom: 4px;
}

.assignment-value {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.assignment-subtitle {
  font-size: 13px;
  color: #5a6f7d;
  margin-bottom: 12px;
  padding-left: 60px;
}

.progress-container {
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: #0b4f6c;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.assignments-summary {
  display: flex;
  justify-content: space-between;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  margin-top: 8px;
}

.summary-item {
  display: flex;
  flex-direction: column;
}

.summary-label {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 4px;
}

.summary-value {
  font-size: 24px;
  font-weight: 700;
  color: #0b4f6c;
}

/* Alerts Section */
.alerts-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.alert-item {
  display: flex;
  background: #fef8f8;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #fee2e2;
  transition: transform 0.2s;
}

.alert-item:hover {
  transform: translateX(4px);
}

.alert-indicator {
  width: 8px;
  background: #ef4444;
}

.alert-critical .alert-indicator { background: #dc2626; }
.alert-high .alert-indicator { background: #f97316; }
.alert-medium .alert-indicator { background: #eab308; }

.alert-content {
  flex: 1;
  padding: 16px;
}

.alert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.alert-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.alert-time {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 8px;
  background: #fee2e2;
  border-radius: 12px;
  color: #b91c1c;
}

.alert-critical .alert-time {
  background: #dc2626;
  color: white;
}

.alert-description {
  font-size: 14px;
  color: #4b5563;
  margin-bottom: 12px;
}

.alert-action {
  background: none;
  border: none;
  color: #0b4f6c;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.alert-action:hover {
  color: #0a3b4f;
}

/* Bookings Section */
.bookings-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.bookings-table-container {
  overflow-x: auto;
  margin-top: 16px;
}

.bookings-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.bookings-table th {
  text-align: left;
  padding: 12px 16px;
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  border-bottom: 2px solid #e2e8f0;
}

.bookings-table td {
  padding: 16px;
  border-bottom: 1px solid #e9edf2;
  color: #1e293b;
}

.bookings-table tbody tr:hover {
  background: #f8fafc;
}

.patient-name {
  font-weight: 600;
  color: #0b4f6c;
}

.booking-time {
  font-weight: 500;
  color: #2c3e50;
}

.location-text {
  color: #5a6f7d;
  font-size: 13px;
}

.nurse-name {
  font-weight: 500;
  color: #10b981;
}

.nurse-name.unassigned {
  color: #ef4444;
  font-style: italic;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.status-confirmed { background: #dbeafe; color: #1e40af; }
.status-in-progress { background: #dcfce7; color: #166534; }
.status-pending { background: #fef3c7; color: #92400e; }

.bookings-footer {
  margin-top: 20px;
  text-align: right;
}

.view-all-btn {
  background: none;
  border: none;
  color: #0b4f6c;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 8px;
  transition: background 0.2s;
}

.view-all-btn:hover {
  background: #e1f0fa;
}

/* Hospital List */
.hospital-list {
  margin-top: 20px;
  background: white;
  border-radius: 12px;
  padding: 16px;
}

.hospital-list h3 {
  font-size: 16px;
  color: #1e293b;
  margin-bottom: 12px;
}

.hospital-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hospital-tag {
  background: #f0f9ff;
  color: #0b4f6c;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.hospital-tag button {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  font-size: 16px;
  padding: 0 4px;
}

.hospital-tag button:hover {
  color: #ef4444;
}

/* Responsive Design */
@media (max-width: 992px) {
  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .dashboard-grid-two {
    grid-template-columns: 1fr;
  }
  
  .hospital-selector {
    width: 100%;
  }
  
  .hospital-dropdown {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 16px;
  }
  
  .header-right {
    width: 100%;
  }
  
  .add-hospital-btn {
    width: 100%;
    justify-content: center;
  }
  
  .summary-cards-container {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .bookings-table {
    font-size: 13px;
  }
  
  .bookings-table th,
  .bookings-table td {
    padding: 12px 8px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .summary-cards-container {
    grid-template-columns: 1fr;
  }
  
  .assignments-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    padding: 20px;
  }
}
`;

// ==================== COMPONENTS ====================

// Add Hospital Modal Component
const AddHospitalModal = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    totalBeds: '',
    icuBeds: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      ...formData,
      id: Date.now(),
      totalBeds: parseInt(formData.totalBeds),
      icuBeds: parseInt(formData.icuBeds)
    });
    setFormData({ name: '', location: '', totalBeds: '', icuBeds: '' });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Add New Hospital</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Hospital Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
              placeholder="e.g., City General Hospital"
            />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={e => setFormData({...formData, location: e.target.value})}
              required
              placeholder="e.g., Downtown"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Total Beds</label>
              <input
                type="number"
                value={formData.totalBeds}
                onChange={e => setFormData({...formData, totalBeds: e.target.value})}
                required
                min="1"
              />
            </div>
            <div className="form-group">
              <label>ICU Beds</label>
              <input
                type="number"
                value={formData.icuBeds}
                onChange={e => setFormData({...formData, icuBeds: e.target.value})}
                required
                min="1"
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Add Hospital
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Summary Card Component
const SummaryCard = ({ title, value, icon, color }) => {
  const getColorClass = () => {
    switch(color) {
      case 'blue': return 'card-blue';
      case 'green': return 'card-green';
      case 'teal': return 'card-teal';
      default: return 'card-blue';
    }
  };

  return (
    <div className={`summary-card ${getColorClass()}`}>
      <div className="card-content">
        <div className="card-info">
          <p className="card-title">{title}</p>
          <p className="card-value">{value}</p>
        </div>
        <div className="card-icon">{icon}</div>
      </div>
    </div>
  );
};

// Assignment Card Component
const AssignmentCard = ({ title, value, subtitle, icon, progress }) => {
  return (
    <div className="assignment-card">
      <div className="assignment-header">
        <div className="assignment-icon">{icon}</div>
        <div className="assignment-info">
          <h3 className="assignment-title">{title}</h3>
          <p className="assignment-value">{value}</p>
        </div>
      </div>
      <p className="assignment-subtitle">{subtitle}</p>
      <div className="progress-container">
        <div className="progress-bar" style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
};

// Nurse Summary Cards Component
const NurseSummaryCards = ({ hospitalData }) => {
  return (
    <div className="summary-cards-container">
      <SummaryCard 
        title="Total Nurses" 
        value={hospitalData.totalNurses} 
        icon="👥"
        color="blue"
      />
      <SummaryCard 
        title="On Duty" 
        value={hospitalData.onDutyNurses} 
        icon="🩺"
        color="green"
      />
      <SummaryCard 
        title="Available" 
        value={hospitalData.availableNurses} 
        icon="✅"
        color="teal"
      />
    </div>
  );
};

// Hospital Stats Component
const HospitalStats = ({ hospital }) => {
  return (
    <div className="hospital-stats">
      <div className="hospital-stats-header">
        <h3>{hospital.name} - {hospital.location}</h3>
        <div className="hospital-bed-occupancy">
          <div className="occupancy-item">
            <span className="occupancy-label">Total Beds</span>
            <span className="occupancy-value">{hospital.totalBeds}</span>
          </div>
          <div className="occupancy-item">
            <span className="occupancy-label">ICU Beds</span>
            <span className="occupancy-value">{hospital.icuBeds}</span>
          </div>
          <div className="occupancy-item">
            <span className="occupancy-label">Occupancy</span>
            <span className="occupancy-value">{hospital.occupancyRate || '78%'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Today's Assignments Component
const TodaysAssignments = ({ hospitalData }) => {
  return (
    <div className="assignments-section">
      <h2 className="section-title">Today's Assignments</h2>
      <div className="assignments-grid">
        <AssignmentCard 
          title="Patient Assignments"
          value={hospitalData.patientAssignments}
          subtitle="In-hospital care"
          icon="🏥"
          progress={65}
        />
        <AssignmentCard 
          title="Home-care Assignments"
          value={hospitalData.homeCareAssignments}
          subtitle="Community visits"
          icon="🏠"
          progress={42}
        />
      </div>
      <div className="assignments-summary">
        <div className="summary-item">
          <span className="summary-label">Total Assignments</span>
          <span className="summary-value">{hospitalData.totalAssignments}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Completed</span>
          <span className="summary-value">{hospitalData.completedAssignments}</span>
        </div>
      </div>
    </div>
  );
};

// Urgent Alerts Component
const UrgentAlerts = ({ hospitalAlerts }) => {
  return (
    <div className="alerts-section">
      <h2 className="section-title">⚠️ Urgent Alerts</h2>
      <div className="alerts-list">
        {hospitalAlerts.map(alert => (
          <div key={alert.id} className={`alert-item alert-${alert.severity}`}>
            <div className="alert-indicator"></div>
            <div className="alert-content">
              <div className="alert-header">
                <h3 className="alert-title">{alert.title}</h3>
                <span className="alert-time">{alert.time}</span>
              </div>
              <p className="alert-description">{alert.description}</p>
              <button className="alert-action">View Details →</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Upcoming Bookings Component
const UpcomingBookings = ({ hospitalBookings }) => {
  return (
    <div className="bookings-section">
      <h2 className="section-title">📅 Upcoming Home Nursing Bookings</h2>
      <div className="bookings-table-container">
        <table className="bookings-table">
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Time</th>
              <th>Location</th>
              <th>Assigned Nurse</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {hospitalBookings.map(booking => (
              <tr key={booking.id}>
                <td className="patient-cell">
                  <span className="patient-name">{booking.patientName}</span>
                </td>
                <td>
                  <span className="booking-time">{booking.time}</span>
                </td>
                <td className="location-cell">
                  <span className="location-text">{booking.location}</span>
                </td>
                <td>
                  <span className={`nurse-name ${booking.nurse === 'Unassigned' ? 'unassigned' : ''}`}>
                    {booking.nurse}
                  </span>
                </td>
                <td>
                  <span className={`status-badge status-${booking.status}`}>
                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bookings-footer">
        <button className="view-all-btn">View All Bookings →</button>
      </div>
    </div>
  );
};

// Hospital List Component
const HospitalList = ({ hospitals, onSelect, onRemove }) => {
  return (
    <div className="hospital-list">
      <h3>Connected Hospitals</h3>
      <div className="hospital-tags">
        {hospitals.map(hospital => (
          <div key={hospital.id} className="hospital-tag">
            <span onClick={() => onSelect(hospital.id)} style={{ cursor: 'pointer' }}>
              {hospital.name}
            </span>
            <button onClick={() => onRemove(hospital.id)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== MAIN APP COMPONENT ====================
const nurshingdashboard = () => {
  const [hospitals, setHospitals] = useState([
    {
      id: 1,
      name: 'City General Hospital',
      location: 'Downtown',
      totalBeds: 450,
      icuBeds: 75,
      occupancyRate: '82%',
      totalNurses: 156,
      onDutyNurses: 98,
      availableNurses: 42,
      patientAssignments: 83,
      homeCareAssignments: 42,
      totalAssignments: 125,
      completedAssignments: 67
    },
    {
      id: 2,
      name: 'St. Mary\'s Medical Center',
      location: 'Westside',
      totalBeds: 320,
      icuBeds: 45,
      occupancyRate: '76%',
      totalNurses: 124,
      onDutyNurses: 78,
      availableNurses: 35,
      patientAssignments: 62,
      homeCareAssignments: 28,
      totalAssignments: 90,
      completedAssignments: 48
    },
    {
      id: 3,
      name: 'Children\'s Health Center',
      location: 'Eastside',
      totalBeds: 180,
      icuBeds: 25,
      occupancyRate: '68%',
      totalNurses: 89,
      onDutyNurses: 52,
      availableNurses: 24,
      patientAssignments: 41,
      homeCareAssignments: 19,
      totalAssignments: 60,
      completedAssignments: 32
    }
  ]);

  const [selectedHospitalId, setSelectedHospitalId] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Alerts data for each hospital
  const hospitalAlerts = {
    1: [
      {
        id: 1,
        title: 'Night Shift Shortage',
        description: '3 nurses needed for ICU night shift',
        severity: 'high',
        time: 'Starts in 2 hours'
      },
      {
        id: 2,
        title: 'Emergency Room Request',
        description: '2 emergency nurses required immediately',
        severity: 'critical',
        time: 'URGENT'
      }
    ],
    2: [
      {
        id: 1,
        title: 'Pediatric Unit Shortage',
        description: '2 nurses needed for pediatric ward',
        severity: 'high',
        time: 'Starts in 4 hours'
      },
      {
        id: 2,
        title: 'Surgery Department',
        description: '1 scrub nurse needed for emergency surgery',
        severity: 'critical',
        time: 'URGENT'
      }
    ],
    3: [
      {
        id: 1,
        title: 'NICU Staffing',
        description: '2 specialized nurses needed for NICU',
        severity: 'high',
        time: 'Starts in 3 hours'
      }
    ]
  };

  // Bookings data for each hospital
  const hospitalBookings = {
    1: [
      {
        id: 1,
        patientName: 'Eleanor Chen',
        time: '09:00 AM',
        location: '123 Maple Street, Apt 4B',
        nurse: 'Sarah Johnson',
        status: 'confirmed'
      },
      {
        id: 2,
        patientName: 'Robert Martinez',
        time: '11:30 AM',
        location: '456 Oak Avenue',
        nurse: 'Michael Park',
        status: 'in-progress'
      },
      {
        id: 3,
        patientName: 'Patricia Williams',
        time: '02:00 PM',
        location: '789 Pine Road',
        nurse: 'Unassigned',
        status: 'pending'
      }
    ],
    2: [
      {
        id: 1,
        patientName: 'James Wilson',
        time: '10:00 AM',
        location: '321 Elm Street',
        nurse: 'Emily Davis',
        status: 'confirmed'
      },
      {
        id: 2,
        patientName: 'Maria Garcia',
        time: '01:30 PM',
        location: '654 Cedar Avenue',
        nurse: 'David Kim',
        status: 'confirmed'
      }
    ],
    3: [
      {
        id: 1,
        patientName: 'Sophie Turner',
        time: '09:30 AM',
        location: '987 Birch Lane',
        nurse: 'Rachel Green',
        status: 'in-progress'
      },
      {
        id: 2,
        patientName: 'Lucas Brown',
        time: '03:00 PM',
        location: '246 Spruce Street',
        nurse: 'Unassigned',
        status: 'pending'
      }
    ]
  };

  const selectedHospital = hospitals.find(h => h.id === selectedHospitalId) || hospitals[0];

  const handleAddHospital = (newHospital) => {
    // Add default nursing data for the new hospital
    const hospitalWithData = {
      ...newHospital,
      totalNurses: Math.floor(Math.random() * 50) + 50, // Random between 50-100
      onDutyNurses: Math.floor(Math.random() * 30) + 30,
      availableNurses: Math.floor(Math.random() * 15) + 15,
      patientAssignments: Math.floor(Math.random() * 40) + 30,
      homeCareAssignments: Math.floor(Math.random() * 20) + 15,
      totalAssignments: Math.floor(Math.random() * 60) + 45,
      completedAssignments: Math.floor(Math.random() * 30) + 25
    };
    
    setHospitals([...hospitals, hospitalWithData]);
    setIsModalOpen(false);
  };

  const handleRemoveHospital = (hospitalId) => {
    if (hospitals.length > 1) {
      setHospitals(hospitals.filter(h => h.id !== hospitalId));
      if (selectedHospitalId === hospitalId) {
        setSelectedHospitalId(hospitals[0].id);
      }
    } else {
      alert('Cannot remove the last hospital');
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="header-left">
            <h1 className="header-title">Medinet+</h1>
            <span className="header-subtitle">Nursing Administration Dashboard</span>
          </div>
          <div className="header-right">
            <span className="date-display">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </span>
            <div className="hospital-selector">
              <label>🏥</label>
              <select 
                className="hospital-dropdown"
                value={selectedHospitalId}
                onChange={(e) => setSelectedHospitalId(Number(e.target.value))}
              >
                {hospitals.map(hospital => (
                  <option key={hospital.id} value={hospital.id}>
                    {hospital.name}
                  </option>
                ))}
              </select>
            </div>
            <button className="add-hospital-btn" onClick={() => setIsModalOpen(true)}>
              <span>+</span> Add Hospital
            </button>
          </div>
        </header>
        
        <HospitalList 
          hospitals={hospitals} 
          onSelect={setSelectedHospitalId}
          onRemove={handleRemoveHospital}
        />
        
        <HospitalStats hospital={selectedHospital} />
        
        <main className="dashboard-main">
          <NurseSummaryCards hospitalData={selectedHospital} />
          
          <div className="dashboard-grid-two">
            <TodaysAssignments hospitalData={selectedHospital} />
            <UrgentAlerts hospitalAlerts={hospitalAlerts[selectedHospitalId] || []} />
          </div>
          
          <UpcomingBookings hospitalBookings={hospitalBookings[selectedHospitalId] || []} />
        </main>

        <AddHospitalModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAdd={handleAddHospital}
        />
      </div>
    </>
  );
};

export default nurshingdashboard;