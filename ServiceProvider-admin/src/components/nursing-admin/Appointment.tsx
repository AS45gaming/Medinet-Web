// App.js - Complete Appointment Management Page for Medinet+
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
  background-color: #f0f7ff;
  color: #1e293b;
}

.appointment-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 24px;
}

/* Header Styles */
.appointment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding: 20px 24px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  flex-wrap: wrap;
  gap: 15px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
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
  padding-left: 16px;
  border-left: 2px solid #e2e8f0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.date-badge {
  background: #e1f0fa;
  color: #0b4f6c;
  padding: 8px 16px;
  border-radius: 30px;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.refresh-btn {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 30px;
  padding: 8px 16px;
  font-size: 14px;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.refresh-btn:hover {
  background: #f8fafc;
  border-color: #0b4f6c;
  color: #0b4f6c;
}

/* Stats Cards */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.stat-info h3 {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.stat-info p {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
}

.stat-icon {
  font-size: 40px;
  opacity: 0.8;
}

.stat-blue .stat-icon { color: #0b4f6c; }
.stat-green .stat-icon { color: #10b981; }
.stat-orange .stat-icon { color: #f97316; }
.stat-purple .stat-icon { color: #8b5cf6; }

/* Section Styles */
.section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e9edf2;
  flex-wrap: wrap;
  gap: 15px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title span {
  background: #e1f0fa;
  color: #0b4f6c;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.section-actions {
  display: flex;
  gap: 12px;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 30px;
  padding: 8px 16px;
}

.search-box input {
  border: none;
  background: none;
  outline: none;
  padding: 4px 8px;
  font-size: 14px;
  width: 200px;
}

.search-box span {
  color: #94a3b8;
}

.filter-btn {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 30px;
  padding: 8px 16px;
  font-size: 14px;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.filter-btn:hover {
  background: #e1f0fa;
  border-color: #0b4f6c;
  color: #0b4f6c;
}

/* Table Styles */
.table-container {
  overflow-x: auto;
  border-radius: 12px;
  max-height: 500px;
  overflow-y: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

th {
  text-align: left;
  padding: 16px;
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  border-bottom: 2px solid #e2e8f0;
  position: sticky;
  top: 0;
  background: #f8fafc;
  z-index: 10;
}

td {
  padding: 16px;
  border-bottom: 1px solid #e9edf2;
  color: #1e293b;
}

tbody tr:hover {
  background: #f8fafc;
}

/* Status Badges */
.status-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
}

.status-scheduled {
  background: #e1f0fa;
  color: #0b4f6c;
}

.status-in-progress {
  background: #fef3c7;
  color: #92400e;
}

.status-completed {
  background: #dcfce7;
  color: #166534;
}

.status-cancelled {
  background: #fee2e2;
  color: #991b1b;
}

.status-patient-arrived {
  background: #dbeafe;
  color: #1e40af;
}

.status-nurse-assigned {
  background: #f3e8ff;
  color: #6b21a8;
}

/* Urgent/Unassigned Highlight */
.urgent-row {
  background: #fff1f0;
  border-left: 4px solid #ef4444;
}

.unassigned-row {
  background: #fff7ed;
  border-left: 4px solid #f97316;
}

/* Action Buttons */
.action-btn {
  background: #0b4f6c;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.action-btn:hover {
  background: #0a3b4f;
}

.action-btn-small {
  padding: 6px 12px;
  font-size: 12px;
  background: #e1f0fa;
  color: #0b4f6c;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  margin: 2px;
}

.action-btn-small:hover {
  background: #0b4f6c;
  color: white;
}

.secondary-btn {
  background: white;
  border: 1px solid #e2e8f0;
  color: #64748b;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.secondary-btn:hover {
  background: #f8fafc;
  border-color: #0b4f6c;
  color: #0b4f6c;
}

/* Status Update Controls */
.status-controls {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.status-btn {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid #e2e8f0;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.status-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.status-btn.active {
  background: #0b4f6c;
  color: white;
  border-color: #0b4f6c;
}

.status-btn.arrived { color: #1e40af; }
.status-btn.assigned { color: #6b21a8; }
.status-btn.service { color: #92400e; }
.status-btn.completed { color: #166534; }
.status-btn.cancelled { color: #991b1b; }

/* Nurse Assignment Section */
.assignment-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.assignment-list {
  max-height: 400px;
  overflow-y: auto;
}

.assignment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  margin-bottom: 12px;
  border-left: 4px solid #0b4f6c;
}

.assignment-item.unassigned {
  border-left-color: #f97316;
  background: #fff7ed;
}

.assignment-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 6px;
}

.assignment-details {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #64748b;
  margin-bottom: 8px;
}

.assignment-details span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nurse-selector {
  display: flex;
  gap: 8px;
  align-items: center;
}

.nurse-selector select {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: white;
  font-size: 13px;
  min-width: 180px;
}

.nurse-selector select:focus {
  outline: none;
  border-color: #0b4f6c;
}

/* Quick Assign Panel */
.quick-assign-panel {
  background: #f8fafc;
  border-radius: 12px;
  padding: 20px;
}

.quick-assign-panel h4 {
  font-size: 16px;
  color: #1e293b;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.available-nurse-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  border: 1px solid #e2e8f0;
}

.available-nurse-item:hover {
  border-color: #10b981;
}

.available-nurse-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.available-nurse-name {
  font-weight: 600;
  color: #1e293b;
}

.available-nurse-details {
  font-size: 12px;
  color: #64748b;
  display: flex;
  gap: 12px;
}

/* Upcoming Appointments Panel */
.upcoming-panel {
  background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #e2e8f0;
}

.upcoming-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.upcoming-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  transition: transform 0.2s;
}

.upcoming-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.upcoming-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.upcoming-patient {
  font-size: 16px;
  font-weight: 600;
  color: #0b4f6c;
}

.upcoming-time {
  font-size: 14px;
  font-weight: 600;
  color: #f97316;
  background: #fff7ed;
  padding: 4px 10px;
  border-radius: 20px;
}

.upcoming-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.upcoming-detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #64748b;
}

.upcoming-nurse {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #e9edf2;
}

.upcoming-nurse-name {
  font-weight: 600;
  color: #10b981;
}

.upcoming-nurse.unassigned .upcoming-nurse-name {
  color: #f97316;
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

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
}

/* Timeline Indicator */
.timeline-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
}

.timeline-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e2e8f0;
}

.timeline-dot.active {
  background: #10b981;
  box-shadow: 0 0 0 2px #dcfce7;
}

.timeline-dot.completed {
  background: #0b4f6c;
}

.timeline-line {
  flex: 1;
  height: 2px;
  background: #e2e8f0;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .assignment-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .appointment-container {
    padding: 16px;
  }
  
  .appointment-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-left {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-subtitle {
    padding-left: 0;
    border-left: none;
  }
  
  .header-right {
    width: 100%;
    flex-direction: column;
  }
  
  .date-badge {
    width: 100%;
    justify-content: center;
  }
  
  .refresh-btn {
    width: 100%;
    justify-content: center;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-box input {
    width: 150px;
  }
  
  .status-controls {
    flex-direction: column;
  }
  
  .status-btn {
    width: 100%;
  }
  
  .nurse-selector {
    flex-direction: column;
    width: 100%;
  }
  
  .nurse-selector select {
    width: 100%;
  }
  
  .assignment-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .upcoming-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .assignment-details {
    flex-direction: column;
    gap: 4px;
  }
}
`;

// ==================== COMPONENTS ====================

// Stat Card Component
const StatCard = ({ title, value, icon, color }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-info">
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
    <div className="stat-icon">{icon}</div>
  </div>
);

// Status Update Controls Component
const StatusUpdateControls = ({ currentStatus, onStatusChange }) => {
  const statuses = [
    { key: 'Scheduled', label: '📅 Scheduled', class: 'scheduled' },
    { key: 'Patient Arrived', label: '🚶 Patient Arrived', class: 'arrived' },
    { key: 'Nurse Assigned', label: '👩‍⚕️ Nurse Assigned', class: 'assigned' },
    { key: 'In Progress', label: '⚙️ In Service', class: 'service' },
    { key: 'Completed', label: '✅ Completed', class: 'completed' },
    { key: 'Cancelled', label: '❌ Cancelled', class: 'cancelled' }
  ];

  return (
    <div className="status-controls">
      {statuses.map(status => (
        <button
          key={status.key}
          className={`status-btn ${status.class} ${currentStatus === status.key ? 'active' : ''}`}
          onClick={() => onStatusChange(status.key)}
        >
          {status.label}
        </button>
      ))}
    </div>
  );
};

// Nurse Assignment Section Component
const NurseAssignmentSection = ({ appointments, nurses, onAssignNurse }) => {
  const unassignedAppointments = appointments.filter(apt => !apt.assignedNurse || apt.assignedNurse === 'Unassigned');
  const availableNurses = nurses.filter(n => n.status === 'Available' && n.availableForHome);

  return (
    <div className="section">
      <div className="section-header">
        <h3 className="section-title">
          👩‍⚕️ Nurse Assignment
          <span>{unassignedAppointments.length} Need Assignment</span>
        </h3>
        <button className="filter-btn">View All</button>
      </div>

      <div className="assignment-grid">
        <div className="assignment-list">
          {unassignedAppointments.length > 0 ? (
            unassignedAppointments.map(apt => (
              <div key={apt.id} className="assignment-item unassigned">
                <div className="assignment-info">
                  <h4>{apt.patientName}</h4>
                  <div className="assignment-details">
                    <span>🆔 {apt.id}</span>
                    <span>🏥 {apt.serviceType}</span>
                    <span>📍 {apt.location}</span>
                    <span>🕒 {apt.time}</span>
                  </div>
                  <div className="nurse-selector">
                    <select 
                      defaultValue=""
                      onChange={(e) => onAssignNurse(apt.id, e.target.value)}
                    >
                      <option value="" disabled>Select a nurse...</option>
                      {availableNurses.map(nurse => (
                        <option key={nurse.id} value={nurse.name}>
                          {nurse.name} - {nurse.department}
                        </option>
                      ))}
                    </select>
                    <button className="action-btn-small">Assign</button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              ✅ All appointments have assigned nurses
            </div>
          )}
        </div>

        <div className="quick-assign-panel">
          <h4>
            <span>🟢</span> Available Nurses ({availableNurses.length})
          </h4>
          {availableNurses.map(nurse => (
            <div key={nurse.id} className="available-nurse-item">
              <div className="available-nurse-info">
                <span className="available-nurse-name">{nurse.name}</span>
                <div className="available-nurse-details">
                  <span>🏥 {nurse.department}</span>
                  <span>⏰ {nurse.shift}</span>
                </div>
              </div>
              <button className="action-btn-small">Quick Assign</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Upcoming Appointments Panel Component
const UpcomingAppointmentsPanel = ({ appointments }) => {
  const upcomingAppointments = appointments
    .filter(apt => apt.status !== 'Completed' && apt.status !== 'Cancelled')
    .sort((a, b) => a.time.localeCompare(b.time))
    .slice(0, 6);

  return (
    <div className="upcoming-panel">
      <div className="section-header">
        <h3 className="section-title">
          📅 Upcoming Appointments
          <span>Next 6</span>
        </h3>
        <button className="filter-btn">View Calendar</button>
      </div>

      <div className="upcoming-grid">
        {upcomingAppointments.map(apt => (
          <div key={apt.id} className="upcoming-card">
            <div className="upcoming-card-header">
              <span className="upcoming-patient">{apt.patientName}</span>
              <span className="upcoming-time">{apt.time}</span>
            </div>
            <div className="upcoming-details">
              <div className="upcoming-detail-item">
                <span>📍</span> {apt.location}
              </div>
              <div className="upcoming-detail-item">
                <span>🏥</span> {apt.serviceType}
              </div>
            </div>
            <div className={`upcoming-nurse ${!apt.assignedNurse || apt.assignedNurse === 'Unassigned' ? 'unassigned' : ''}`}>
              <span>👩‍⚕️ Nurse:</span>
              <span className="upcoming-nurse-name">
                {apt.assignedNurse && apt.assignedNurse !== 'Unassigned' ? apt.assignedNurse : 'Unassigned'}
              </span>
            </div>
            <div className="timeline-indicator">
              <span className="timeline-dot completed"></span>
              <span className="timeline-line"></span>
              <span className={`timeline-dot ${apt.status === 'In Progress' ? 'active' : ''}`}></span>
              <span className="timeline-line"></span>
              <span className="timeline-dot"></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Today's Appointments Table Component
const TodaysAppointmentsTable = ({ appointments, onStatusChange, onAssignClick }) => {
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Appointment ID</th>
            <th>Patient Name</th>
            <th>Service Type</th>
            <th>Date & Time</th>
            <th>Location</th>
            <th>Assigned Nurse</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map(apt => (
            <tr 
              key={apt.id} 
              className={`
                ${apt.status === 'Cancelled' ? 'cancelled-row' : ''}
                ${!apt.assignedNurse || apt.assignedNurse === 'Unassigned' ? 'unassigned-row' : ''}
                ${apt.urgent ? 'urgent-row' : ''}
              `}
            >
              <td><strong>{apt.id}</strong></td>
              <td>{apt.patientName}</td>
              <td>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {apt.serviceType === 'Hospital Visit' ? '🏥' : '🏠'} {apt.serviceType}
                </span>
              </td>
              <td>
                <div>{apt.date}</div>
                <small style={{ color: '#64748b' }}>{apt.time}</small>
              </td>
              <td>{apt.location}</td>
              <td>
                {apt.assignedNurse && apt.assignedNurse !== 'Unassigned' ? (
                  <span style={{ color: '#10b981', fontWeight: '500' }}>{apt.assignedNurse}</span>
                ) : (
                  <span style={{ color: '#f97316', fontWeight: '500' }}>⚠️ Unassigned</span>
                )}
              </td>
              <td>
                <span className={`status-badge status-${apt.status.toLowerCase().replace(' ', '-')}`}>
                  {apt.status}
                </span>
              </td>
              <td>
                <button 
                  className="action-btn-small"
                  onClick={() => onAssignClick(apt)}
                  style={{ marginRight: '4px' }}
                >
                  Assign
                </button>
                <button 
                  className="action-btn-small"
                  onClick={() => onStatusChange(apt.id, 'In Progress')}
                >
                  Update
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ==================== MAIN APP COMPONENT ====================
const Appointmentmanagement= () => {
  // Dummy Data - Nurses
  const [nurses, setNurses] = useState([
    {
      id: 'N001',
      name: 'Sarah Johnson',
      department: 'ICU',
      shift: 'Day',
      status: 'Available',
      contact: '+1 234-567-8901',
      availableForHome: true
    },
    {
      id: 'N002',
      name: 'Michael Chen',
      department: 'Emergency',
      shift: 'Night',
      status: 'Assigned',
      contact: '+1 234-567-8902',
      availableForHome: false
    },
    {
      id: 'N003',
      name: 'Emily Rodriguez',
      department: 'Pediatrics',
      shift: 'Day',
      status: 'Available',
      contact: '+1 234-567-8903',
      availableForHome: true
    },
    {
      id: 'N004',
      name: 'David Kim',
      department: 'Surgery',
      shift: 'Night',
      status: 'Available',
      contact: '+1 234-567-8904',
      availableForHome: true
    },
    {
      id: 'N005',
      name: 'Lisa Thompson',
      department: 'Home Care',
      shift: 'Day',
      status: 'Available',
      contact: '+1 234-567-8905',
      availableForHome: true
    },
    {
      id: 'N006',
      name: 'James Wilson',
      department: 'Home Care',
      shift: 'Night',
      status: 'Available',
      contact: '+1 234-567-8906',
      availableForHome: true
    }
  ]);

  // Dummy Data - Today's Appointments
  const [appointments, setAppointments] = useState([
    {
      id: 'APT001',
      patientName: 'Eleanor Chen',
      serviceType: 'Home Care',
      date: '2024-01-15',
      time: '09:00 AM',
      location: '123 Maple Street, Apt 4B',
      assignedNurse: 'Sarah Johnson',
      status: 'Scheduled',
      urgent: false
    },
    {
      id: 'APT002',
      patientName: 'Robert Martinez',
      serviceType: 'Hospital Visit',
      date: '2024-01-15',
      time: '10:30 AM',
      location: 'Ward 3B, Room 12',
      assignedNurse: 'Michael Chen',
      status: 'In Progress',
      urgent: false
    },
    {
      id: 'APT003',
      patientName: 'Patricia Williams',
      serviceType: 'Home Care',
      date: '2024-01-15',
      time: '11:00 AM',
      location: '456 Oak Avenue',
      assignedNurse: '',
      status: 'Scheduled',
      urgent: true
    },
    {
      id: 'APT004',
      patientName: 'James Thompson',
      serviceType: 'Hospital Visit',
      date: '2024-01-15',
      time: '01:30 PM',
      location: 'ICU, Room 5',
      assignedNurse: 'Emily Rodriguez',
      status: 'Patient Arrived',
      urgent: false
    },
    {
      id: 'APT005',
      patientName: 'Maria Garcia',
      serviceType: 'Home Care',
      date: '2024-01-15',
      time: '02:00 PM',
      location: '789 Pine Road',
      assignedNurse: '',
      status: 'Scheduled',
      urgent: true
    },
    {
      id: 'APT006',
      patientName: 'John Smith',
      serviceType: 'Hospital Visit',
      date: '2024-01-15',
      time: '03:30 PM',
      location: 'Ward 2A, Room 8',
      assignedNurse: 'David Kim',
      status: 'Nurse Assigned',
      urgent: false
    },
    {
      id: 'APT007',
      patientName: 'Sarah Brown',
      serviceType: 'Home Care',
      date: '2024-01-15',
      time: '04:00 PM',
      location: '321 Cedar Lane',
      assignedNurse: 'Lisa Thompson',
      status: 'Completed',
      urgent: false
    },
    {
      id: 'APT008',
      patientName: 'Robert Johnson',
      serviceType: 'Hospital Visit',
      date: '2024-01-15',
      time: '05:30 PM',
      location: 'Emergency Room',
      assignedNurse: '',
      status: 'Scheduled',
      urgent: true
    }
  ]);

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Calculate stats
  const totalAppointments = appointments.length;
  const scheduledCount = appointments.filter(apt => apt.status === 'Scheduled').length;
  const inProgressCount = appointments.filter(apt => apt.status === 'In Progress' || apt.status === 'Patient Arrived' || apt.status === 'Nurse Assigned').length;
  const completedCount = appointments.filter(apt => apt.status === 'Completed').length;
  const unassignedCount = appointments.filter(apt => !apt.assignedNurse || apt.assignedNurse === '').length;

  // Filter appointments
  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apt.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || apt.status.toLowerCase().includes(statusFilter.toLowerCase());
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (appointmentId, newStatus) => {
    setAppointments(appointments.map(apt =>
      apt.id === appointmentId ? { ...apt, status: newStatus } : apt
    ));
  };

  const handleAssignNurse = (appointmentId, nurseName) => {
    setAppointments(appointments.map(apt =>
      apt.id === appointmentId ? { ...apt, assignedNurse: nurseName } : apt
    ));
  };

  const handleAssignClick = (appointment) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="appointment-container">
        {/* Header */}
        <header className="appointment-header">
          <div className="header-left">
            <h1 className="header-title">Medinet+</h1>
            <span className="header-subtitle">Appointment Management</span>
          </div>
          <div className="header-right">
            <div className="date-badge">
              <span>📅</span>
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <button className="refresh-btn">
              <span>🔄</span> Refresh
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="stats-cards">
          <StatCard title="Total Appointments" value={totalAppointments} icon="📋" color="blue" />
          <StatCard title="Scheduled" value={scheduledCount} icon="📅" color="orange" />
          <StatCard title="In Progress" value={inProgressCount} icon="⚙️" color="purple" />
          <StatCard title="Completed Today" value={completedCount} icon="✅" color="green" />
        </div>

        {/* Today's Appointments Section */}
        <div className="section">
          <div className="section-header">
            <h3 className="section-title">
              📋 Today's Appointments
              <span>{totalAppointments} Total</span>
            </h3>
            <div className="section-actions">
              <div className="search-box">
                <span>🔍</span>
                <input 
                  type="text" 
                  placeholder="Search appointments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select 
                className="filter-btn"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ padding: '8px 16px' }}
              >
                <option value="all">All Status</option>
                <option value="scheduled">Scheduled</option>
                <option value="progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Status Update Section */}
          <div style={{ marginBottom: '20px', padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
            <h4 style={{ fontSize: '14px', color: '#64748b', marginBottom: '12px' }}>
              Quick Status Update - Select an appointment below to update status
            </h4>
            <StatusUpdateControls 
              currentStatus=""
              onStatusChange={(status) => {
                if (selectedAppointment) {
                  handleStatusChange(selectedAppointment.id, status);
                } else {
                  alert('Please select an appointment from the table first');
                }
              }}
            />
          </div>

          {/* Appointments Table */}
          <TodaysAppointmentsTable 
            appointments={filteredAppointments}
            onStatusChange={handleStatusChange}
            onAssignClick={handleAssignClick}
          />

          {/* Unassigned Alert */}
          {unassignedCount > 0 && (
            <div style={{ 
              marginTop: '16px', 
              padding: '12px 16px', 
              background: '#fff7ed', 
              borderLeft: '4px solid #f97316',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <strong style={{ color: '#9a3412' }}>⚠️ {unassignedCount} appointments need nurse assignment</strong>
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                  These appointments don't have an assigned nurse yet.
                </p>
              </div>
              <button className="action-btn-small">View Unassigned</button>
            </div>
          )}
        </div>

        {/* Nurse Assignment Section */}
        <NurseAssignmentSection 
          appointments={appointments}
          nurses={nurses}
          onAssignNurse={handleAssignNurse}
        />

        {/* Upcoming Appointments Panel */}
        <UpcomingAppointmentsPanel appointments={appointments} />

        {/* Assignment Modal */}
        {isModalOpen && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <h2>Assign Nurse to Appointment</h2>
              <p><strong>Appointment:</strong> {selectedAppointment?.id} - {selectedAppointment?.patientName}</p>
              <p><strong>Service:</strong> {selectedAppointment?.serviceType}</p>
              <p><strong>Time:</strong> {selectedAppointment?.time}</p>
              
              <div className="form-group" style={{ marginTop: '20px' }}>
                <label>Select Nurse</label>
                <select 
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  onChange={(e) => handleAssignNurse(selectedAppointment.id, e.target.value)}
                >
                  <option value="">Choose a nurse...</option>
                  {nurses.filter(n => n.status === 'Available').map(nurse => (
                    <option key={nurse.id} value={nurse.name}>
                      {nurse.name} - {nurse.department} ({nurse.shift} Shift)
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button className="secondary-btn" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button className="action-btn" onClick={() => setIsModalOpen(false)}>
                  Confirm Assignment
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Appointmentmanagement;