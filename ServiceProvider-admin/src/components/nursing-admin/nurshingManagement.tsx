// App.js - Complete Nursing Management Page with Home Nurse Booking Section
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
  color: #1e293b;
}

.management-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 24px;
}

/* Header Styles */
.management-header {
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
  background: #f0f9ff;
  color: #0b4f6c;
  padding: 8px 16px;
  border-radius: 30px;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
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
.stat-pink .stat-icon { color: #ec4899; }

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

.status-available {
  background: #dcfce7;
  color: #166534;
}

.status-assigned {
  background: #dbeafe;
  color: #1e40af;
}

.status-leave {
  background: #fee2e2;
  color: #991b1b;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-active {
  background: #dcfce7;
  color: #166534;
}

.status-completed {
  background: #e2e8f0;
  color: #475569;
}

.status-booked {
  background: #dbeafe;
  color: #1e40af;
}

.status-unavailable {
  background: #fee2e2;
  color: #991b1b;
}

/* Shift Badges */
.shift-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.shift-day {
  background: #fff7ed;
  color: #9a3412;
}

.shift-night {
  background: #e0f2fe;
  color: #075985;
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

/* Grid Layouts */
.two-column-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 30px;
}

.three-column-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

/* Home Nurse Booking Cards */
.booking-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.booking-stat-card {
  background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  text-align: center;
  transition: transform 0.2s;
}

.booking-stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.booking-stat-value {
  font-size: 36px;
  font-weight: 700;
  color: #0b4f6c;
  margin-bottom: 8px;
}

.booking-stat-label {
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
}

.booking-stat-trend {
  font-size: 12px;
  margin-top: 8px;
  padding: 4px 8px;
  border-radius: 12px;
  display: inline-block;
}

.trend-up {
  background: #dcfce7;
  color: #166534;
}

.trend-down {
  background: #fee2e2;
  color: #991b1b;
}

/* Booking List */
.booking-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding-right: 8px;
}

.booking-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  border-left: 4px solid #0b4f6c;
  transition: transform 0.2s;
}

.booking-item:hover {
  transform: translateX(4px);
  background: #f1f5f9;
}

.booking-item.pending {
  border-left-color: #f97316;
}

.booking-item.completed {
  border-left-color: #10b981;
  opacity: 0.8;
}

.booking-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 6px;
}

.booking-details {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #64748b;
}

.booking-details span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.booking-nurse {
  font-size: 13px;
  font-weight: 600;
  color: #0b4f6c;
  margin-top: 4px;
}

/* Unassigned Nurses Panel */
.unassigned-panel {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.unassigned-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.unassigned-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  border-left: 4px solid #10b981;
  transition: transform 0.2s;
}

.unassigned-item:hover {
  transform: translateX(4px);
  background: #f1f5f9;
}

.nurse-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}

.nurse-info p {
  font-size: 13px;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 12px;
}

.nurse-info p span {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Shift Management */
.shift-management {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.shift-request-card {
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.shift-request-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.shift-request-header h4 {
  font-size: 15px;
  font-weight: 600;
  color: #92400e;
}

.shift-request-actions {
  display: flex;
  gap: 8px;
}

.approve-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.decline-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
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

.form-group select,
.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 15px;
  transition: border-color 0.2s;
}

.form-group select:focus,
.form-group input:focus {
  outline: none;
  border-color: #0b4f6c;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .stats-cards,
  .booking-stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .two-column-grid,
  .three-column-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .management-container {
    padding: 16px;
  }
  
  .management-header {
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
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-box input {
    width: 150px;
  }
  
  th, td {
    padding: 12px 8px;
    font-size: 13px;
  }
  
  .booking-details {
    flex-direction: column;
    gap: 4px;
  }
}

@media (max-width: 480px) {
  .stats-cards,
  .booking-stats-grid {
    grid-template-columns: 1fr;
  }
  
  .unassigned-item {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .booking-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
`;

// ==================== COMPONENTS ====================

// Assignment Modal Component
const AssignmentModal = ({ isOpen, onClose, nurse, onAssign }) => {
  const [formData, setFormData] = useState({
    ward: '',
    patient: '',
    time: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onAssign({ ...formData, nurseId: nurse.id });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Assign Nurse: {nurse?.name}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Ward/Department</label>
            <select 
              value={formData.ward}
              onChange={e => setFormData({...formData, ward: e.target.value})}
              required
            >
              <option value="">Choose ward...</option>
              <option value="ICU">ICU</option>
              <option value="Emergency">Emergency</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Surgery">Surgery</option>
              <option value="Cardiology">Cardiology</option>
            </select>
          </div>
          <div className="form-group">
            <label>Patient Name (optional)</label>
            <input
              type="text"
              value={formData.patient}
              onChange={e => setFormData({...formData, patient: e.target.value})}
              placeholder="Enter patient name"
            />
          </div>
          <div className="form-group">
            <label>Assignment Time</label>
            <input
              type="time"
              value={formData.time}
              onChange={e => setFormData({...formData, time: e.target.value})}
              required
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="action-btn">
              Confirm Assignment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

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

// Booking Stat Card Component
const BookingStatCard = ({ value, label, trend, trendValue }) => (
  <div className="booking-stat-card">
    <div className="booking-stat-value">{value}</div>
    <div className="booking-stat-label">{label}</div>
    {trend && (
      <div className={`booking-stat-trend ${trend === 'up' ? 'trend-up' : 'trend-down'}`}>
        {trendValue}
      </div>
    )}
  </div>
);

// Nurse Table Component
const NurseTable = ({ nurses, onAssign }) => (
  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>Nurse Name</th>
          <th>Nurse ID</th>
          <th>Department/Ward</th>
          <th>Shift</th>
          <th>Availability</th>
          <th>Contact</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {nurses.map(nurse => (
          <tr key={nurse.id}>
            <td><strong>{nurse.name}</strong></td>
            <td>{nurse.id}</td>
            <td>{nurse.department}</td>
            <td>
              <span className={`shift-badge shift-${nurse.shift.toLowerCase()}`}>
                {nurse.shift}
              </span>
            </td>
            <td>
              <span className={`status-badge status-${nurse.status.toLowerCase()}`}>
                {nurse.status}
              </span>
            </td>
            <td>{nurse.contact}</td>
            <td>
              {nurse.status === 'Available' && (
                <button 
                  className="action-btn-small"
                  onClick={() => onAssign(nurse)}
                >
                  Assign
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// Assignments Table Component
const AssignmentsTable = ({ assignments, onUpdate }) => (
  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>Nurse Name</th>
          <th>Assigned Ward/Patient</th>
          <th>Assignment Time</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {assignments.map(assignment => (
          <tr key={assignment.id}>
            <td>{assignment.nurseName}</td>
            <td>
              <div><strong>{assignment.ward}</strong></div>
              {assignment.patient && <small>Patient: {assignment.patient}</small>}
            </td>
            <td>{assignment.time}</td>
            <td>
              <span className={`status-badge status-${assignment.status.toLowerCase()}`}>
                {assignment.status}
              </span>
            </td>
            <td>
              <button 
                className="action-btn-small"
                onClick={() => onUpdate(assignment)}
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

// Home Nurse Bookings Section
const HomeNurseBookings = ({ bookings, nurses, onAssign }) => {
  const totalHomeNurses = nurses.filter(n => n.availableForHome).length;
  const bookedNurses = bookings.filter(b => b.status === 'Booked').length;
  const availableHomeNurses = totalHomeNurses - bookedNurses;
  const pendingRequests = bookings.filter(b => b.status === 'Pending').length;
  const completedToday = bookings.filter(b => b.status === 'Completed' && b.date === new Date().toISOString().split('T')[0]).length;

  return (
    <div className="section">
      <div className="section-header">
        <h3 className="section-title">
          🏠 Home Nurse Booking Management
          <span>Live Updates</span>
        </h3>
        <button className="action-btn-small">View All Bookings</button>
      </div>

      {/* Booking Statistics Cards */}
      <div className="booking-stats-grid">
        <BookingStatCard 
          value={totalHomeNurses}
          label="Total Home Nurses"
          trend="up"
          trendValue="+2 this week"
        />
        <BookingStatCard 
          value={bookedNurses}
          label="Currently Booked"
          trend="up"
          trendValue="+5 from yesterday"
        />
        <BookingStatCard 
          value={availableHomeNurses}
          label="Available for Booking"
          trend="down"
          trendValue="-3 from yesterday"
        />
        <BookingStatCard 
          value={pendingRequests}
          label="Pending Requests"
          trend="up"
          trendValue="+2 new"
        />
      </div>

      {/* Additional Stats Row */}
      <div className="three-column-grid" style={{ marginBottom: '20px' }}>
        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Completed Today</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>{completedToday}</div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Avg. Booking Duration</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#0b4f6c' }}>4.5 hrs</div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Patient Satisfaction</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6' }}>98%</div>
        </div>
      </div>

      {/* Recent Bookings List */}
      <div style={{ marginTop: '20px' }}>
        <h4 style={{ fontSize: '16px', color: '#1e293b', marginBottom: '16px' }}>Recent Home Bookings</h4>
        <div className="booking-list">
          {bookings.map(booking => (
            <div key={booking.id} className={`booking-item ${booking.status.toLowerCase()}`}>
              <div className="booking-info">
                <h4>{booking.patientName}</h4>
                <div className="booking-details">
                  <span>🕒 {booking.time}</span>
                  <span>📍 {booking.location}</span>
                  <span>📅 {booking.date}</span>
                </div>
                <div className="booking-nurse">
                  {booking.nurseName ? (
                    <>👩‍⚕️ Assigned: {booking.nurseName}</>
                  ) : (
                    <>⚠️ Unassigned - <button 
                      className="action-btn-small" 
                      style={{ padding: '2px 8px', fontSize: '11px' }}
                      onClick={() => onAssign({ name: 'New Nurse' })}
                    >Assign Now</button></>
                  )}
                </div>
              </div>
              <div>
                <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                  {booking.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Assign Section */}
      {availableHomeNurses > 0 && (
        <div style={{ marginTop: '20px', padding: '16px', background: '#e1f0fa', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ fontSize: '15px', color: '#0b4f6c', marginBottom: '4px' }}>
                🏃 Quick Assignment Available
              </h4>
              <p style={{ fontSize: '13px', color: '#2c3e50' }}>
                {availableHomeNurses} nurses ready for immediate home visit assignment
              </p>
            </div>
            <button className="action-btn-small">Assign Now</button>
          </div>
        </div>
      )}
    </div>
  );
};

// Unassigned Nurses Panel
const UnassignedPanel = ({ nurses, onAssign }) => (
  <div className="unassigned-panel">
    <div className="section-header">
      <h3 className="section-title">
        🏥 Available Nurses
        <span>{nurses.length} Ready</span>
      </h3>
    </div>
    <div className="unassigned-list">
      {nurses.map(nurse => (
        <div key={nurse.id} className="unassigned-item">
          <div className="nurse-info">
            <h4>{nurse.name}</h4>
            <p>
              <span>🏥 {nurse.department}</span>
              <span>⏰ {nurse.shift}</span>
            </p>
          </div>
          <button 
            className="action-btn-small"
            onClick={() => onAssign(nurse)}
          >
            Assign Now
          </button>
        </div>
      ))}
    </div>
  </div>
);

// Shift Management Section
const ShiftManagement = ({ shifts, onShiftChange }) => {
  const [showRequests, setShowRequests] = useState(true);

  return (
    <div className="shift-management">
      <div className="section-header">
        <h3 className="section-title">
          📅 Shift & Leave Management
        </h3>
        <button 
          className="filter-btn"
          onClick={() => setShowRequests(!showRequests)}
        >
          {showRequests ? 'Hide' : 'Show'} Requests
        </button>
      </div>

      {showRequests && (
        <div className="shift-request-card">
          <div className="shift-request-header">
            <h4>Pending Shift Change Requests</h4>
            <div className="shift-request-actions">
              <button className="approve-btn">Approve All</button>
              <button className="decline-btn">Decline All</button>
            </div>
          </div>
          <p>3 nurses requesting shift changes</p>
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Nurse Name</th>
              <th>Current Shift</th>
              <th>Leave Status</th>
              <th>Next Week Shift</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map(shift => (
              <tr key={shift.id}>
                <td>{shift.nurseName}</td>
                <td>
                  <span className={`shift-badge shift-${shift.currentShift.toLowerCase()}`}>
                    {shift.currentShift}
                  </span>
                </td>
                <td>
                  <span className={`status-badge status-${shift.leaveStatus.toLowerCase()}`}>
                    {shift.leaveStatus}
                  </span>
                </td>
                <td>
                  <select 
                    defaultValue={shift.nextShift}
                    style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0' }}
                  >
                    <option value="Day">Day</option>
                    <option value="Night">Night</option>
                    <option value="Off">Off</option>
                  </select>
                </td>
                <td>
                  <button 
                    className="action-btn-small"
                    onClick={() => onShiftChange(shift)}
                  >
                    Update
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==================== MAIN APP COMPONENT ====================
const Nurshingmanagement= () => {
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
      status: 'Leave',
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
      department: 'Cardiology',
      shift: 'Day',
      status: 'Assigned',
      contact: '+1 234-567-8905',
      availableForHome: false
    },
    {
      id: 'N006',
      name: 'James Wilson',
      department: 'ICU',
      shift: 'Night',
      status: 'Available',
      contact: '+1 234-567-8906',
      availableForHome: true
    },
    {
      id: 'N007',
      name: 'Maria Garcia',
      department: 'Home Care',
      shift: 'Day',
      status: 'Available',
      contact: '+1 234-567-8907',
      availableForHome: true
    },
    {
      id: 'N008',
      name: 'Robert Brown',
      department: 'Home Care',
      shift: 'Night',
      status: 'Available',
      contact: '+1 234-567-8908',
      availableForHome: true
    }
  ]);

  // Dummy Data - Assignments
  const [assignments, setAssignments] = useState([
    {
      id: 1,
      nurseName: 'Michael Chen',
      ward: 'Emergency',
      patient: 'John Smith',
      time: '08:00 AM',
      status: 'Active'
    },
    {
      id: 2,
      nurseName: 'Lisa Thompson',
      ward: 'Cardiology',
      patient: 'Mary Brown',
      time: '09:30 AM',
      status: 'Pending'
    },
    {
      id: 3,
      nurseName: 'Sarah Johnson',
      ward: 'ICU',
      patient: 'Robert Davis',
      time: '10:00 AM',
      status: 'Active'
    }
  ]);

  // Dummy Data - Home Nurse Bookings
  const [bookings, setBookings] = useState([
    {
      id: 1,
      patientName: 'Eleanor Chen',
      time: '09:00 AM',
      location: '123 Maple Street',
      date: '2024-01-15',
      nurseName: 'Sarah Johnson',
      status: 'Booked',
      type: 'Home Visit'
    },
    {
      id: 2,
      patientName: 'Robert Martinez',
      time: '11:30 AM',
      location: '456 Oak Avenue',
      date: '2024-01-15',
      nurseName: '',
      status: 'Pending',
      type: 'Emergency'
    },
    {
      id: 3,
      patientName: 'Patricia Williams',
      time: '02:00 PM',
      location: '789 Pine Road',
      date: '2024-01-15',
      nurseName: 'David Kim',
      status: 'Booked',
      type: 'Regular Check'
    },
    {
      id: 4,
      patientName: 'James Thompson',
      time: '04:30 PM',
      location: '321 Cedar Lane',
      date: '2024-01-15',
      nurseName: '',
      status: 'Pending',
      type: 'Follow-up'
    },
    {
      id: 5,
      patientName: 'Maria Garcia',
      time: '10:00 AM',
      location: '555 Elm Street',
      date: '2024-01-15',
      nurseName: 'Maria Garcia',
      status: 'Completed',
      type: 'Home Visit'
    },
    {
      id: 6,
      patientName: 'John Smith',
      time: '01:00 PM',
      location: '777 Walnut Street',
      date: '2024-01-15',
      nurseName: '',
      status: 'Pending',
      type: 'Emergency'
    }
  ]);

  // Dummy Data - Shifts
  const [shifts, setShifts] = useState([
    {
      id: 1,
      nurseName: 'Sarah Johnson',
      currentShift: 'Day',
      leaveStatus: 'None',
      nextShift: 'Night'
    },
    {
      id: 2,
      nurseName: 'Michael Chen',
      currentShift: 'Night',
      leaveStatus: 'Requested',
      nextShift: 'Day'
    },
    {
      id: 3,
      nurseName: 'Emily Rodriguez',
      currentShift: 'Day',
      leaveStatus: 'Approved',
      nextShift: 'Off'
    },
    {
      id: 4,
      nurseName: 'David Kim',
      currentShift: 'Night',
      leaveStatus: 'None',
      nextShift: 'Night'
    }
  ]);

  const [selectedNurse, setSelectedNurse] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate stats
  const totalNurses = nurses.length;
  const availableNurses = nurses.filter(n => n.status === 'Available').length;
  const assignedNurses = nurses.filter(n => n.status === 'Assigned').length;
  const onLeaveNurses = nurses.filter(n => n.status === 'Leave').length;

  // Filter available nurses
  const availableNursesList = nurses.filter(n => n.status === 'Available');

  // Filter nurses based on search
  const filteredNurses = nurses.filter(nurse =>
    nurse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    nurse.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    nurse.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAssignClick = (nurse) => {
    setSelectedNurse(nurse);
    setIsModalOpen(true);
  };

  const handleAssignment = (assignmentData) => {
    // Add new assignment
    const newAssignment = {
      id: assignments.length + 1,
      nurseName: selectedNurse.name,
      ward: assignmentData.ward,
      patient: assignmentData.patient || 'Not specified',
      time: assignmentData.time,
      status: 'Active'
    };
    
    setAssignments([...assignments, newAssignment]);
    
    // Update nurse status
    setNurses(nurses.map(nurse =>
      nurse.id === selectedNurse.id
        ? { ...nurse, status: 'Assigned' }
        : nurse
    ));
  };

  const handleUpdateAssignment = (assignment) => {
    // In a real app, this would open an update modal
    alert(`Update assignment for ${assignment.nurseName}`);
  };

  const handleShiftChange = (shift) => {
    alert(`Update shift for ${shift.nurseName}`);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="management-container">
        {/* Header */}
        <header className="management-header">
          <div className="header-left">
            <h1 className="header-title">Medinet+</h1>
            <span className="header-subtitle">Nursing Management</span>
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
          </div>
        </header>

        {/* Stats Cards */}
        <div className="stats-cards">
          <StatCard title="Total Nurses" value={totalNurses} icon="👥" color="blue" />
          <StatCard title="Available" value={availableNurses} icon="✅" color="green" />
          <StatCard title="Assigned" value={assignedNurses} icon="📋" color="orange" />
          <StatCard title="On Leave" value={onLeaveNurses} icon="🏖️" color="purple" />
        </div>

        {/* Home Nurse Booking Section */}
        <HomeNurseBookings 
          bookings={bookings}
          nurses={nurses}
          onAssign={handleAssignClick}
        />

        {/* Nurse List Section */}
        <div className="section">
          <div className="section-header">
            <h3 className="section-title">
              📋 Nurse List
              <span>{totalNurses} Total</span>
            </h3>
            <div className="section-actions">
              <div className="search-box">
                <span>🔍</span>
                <input 
                  type="text" 
                  placeholder="Search nurses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button className="filter-btn">
                <span>⚙️</span> Filter
              </button>
            </div>
          </div>
          <NurseTable 
            nurses={filteredNurses} 
            onAssign={handleAssignClick}
          />
        </div>

        {/* Two Column Grid for Assignments and Unassigned */}
        <div className="two-column-grid">
          {/* Nurse Assignment Management */}
          <div className="section">
            <div className="section-header">
              <h3 className="section-title">
                🔄 Current Assignments
                <span>{assignments.length} Active</span>
              </h3>
              <button className="action-btn-small">View All</button>
            </div>
            <AssignmentsTable 
              assignments={assignments}
              onUpdate={handleUpdateAssignment}
            />
          </div>

          {/* Unassigned Nurses Panel */}
          <UnassignedPanel 
            nurses={availableNursesList}
            onAssign={handleAssignClick}
          />
        </div>

        {/* Shift & Leave Management */}
        <ShiftManagement 
          shifts={shifts}
          onShiftChange={handleShiftChange}
        />

        {/* Assignment Modal */}
        <AssignmentModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          nurse={selectedNurse}
          onAssign={handleAssignment}
        />
      </div>
    </>
  );
};

export default Nurshingmanagement;