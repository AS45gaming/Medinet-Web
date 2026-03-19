// App.js - Complete Pharmacy Admin Dashboard with Functional Buttons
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

.pharmacy-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 24px;
}

/* Header Styles */
.pharmacy-header {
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

/* Summary Cards - Adjusted for better visibility */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.summary-card {
  background: white;
  border-radius: 16px;
  padding: 24px 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid #e2e8f0;
  min-height: 130px;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.card-info {
  flex: 1;
}

.card-info h3 {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  white-space: nowrap;
}

.card-info p {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.card-subtitle {
  font-size: 12px;
  color: #64748b;
  margin-top: 4px;
  white-space: nowrap;
}

.card-icon {
  font-size: 40px;
  opacity: 0.8;
  min-width: 60px;
  text-align: right;
}

.card-blue { border-top: 4px solid #0b4f6c; }
.card-green { border-top: 4px solid #10b981; }
.card-orange { border-top: 4px solid #f97316; }
.card-purple { border-top: 4px solid #8b5cf6; }

/* Section Styles - Adjusted for better spacing */
.section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  overflow: hidden;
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
  flex-wrap: wrap;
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

/* Table Styles - Adjusted for better content display */
.table-container {
  overflow-x: auto;
  border-radius: 12px;
  max-height: 450px;
  overflow-y: auto;
  margin: 0 -4px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  min-width: 800px;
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
  vertical-align: top;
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
  white-space: nowrap;
}

.status-critical {
  background: #fee2e2;
  color: #991b1b;
}

.status-warning {
  background: #fff7ed;
  color: #9a3412;
}

.status-good {
  background: #dcfce7;
  color: #166534;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-processing {
  background: #dbeafe;
  color: #1e40af;
}

.status-completed {
  background: #dcfce7;
  color: #166534;
}

.status-cancelled {
  background: #fee2e2;
  color: #991b1b;
}

.status-delivered {
  background: #dcfce7;
  color: #166534;
}

/* Delivery Type Badge */
.delivery-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.delivery-pickup {
  background: #e1f0fa;
  color: #0b4f6c;
}

.delivery-home {
  background: #f3e8ff;
  color: #6b21a8;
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
  white-space: nowrap;
}

.action-btn-small:hover {
  background: #0b4f6c;
  color: white;
}

.action-btn-success {
  background: #10b981;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.action-btn-success:hover {
  background: #059669;
}

/* Low Stock Indicator */
.stock-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.stock-bar {
  width: 60px;
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.stock-fill {
  height: 100%;
  border-radius: 3px;
}

.stock-fill.critical { background: #ef4444; }
.stock-fill.warning { background: #f97316; }
.stock-fill.good { background: #10b981; }

/* Alert Items - Adjusted for better spacing */
.alerts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  margin-top: 8px;
}

.alert-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  border-left: 4px solid;
  transition: transform 0.2s;
  min-height: 120px;
}

.alert-item:hover {
  transform: translateX(4px);
}

.alert-item.critical { border-left-color: #ef4444; background: #fef2f2; }
.alert-item.warning { border-left-color: #f97316; background: #fff7ed; }
.alert-item.info { border-left-color: #0b4f6c; background: #e1f0fa; }

.alert-icon {
  font-size: 24px;
  min-width: 32px;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}

.alert-description {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 8px;
}

.alert-action {
  background: none;
  border: none;
  color: #0b4f6c;
  font-size: 12px;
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

.alert-count {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

/* Quick Actions - Adjusted for better layout */
.quick-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  flex-wrap: wrap;
}

.quick-action-btn {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 30px;
  padding: 12px 24px;
  font-size: 14px;
  color: #1e293b;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  flex: 1;
  min-width: 180px;
  justify-content: center;
}

.quick-action-btn:hover {
  background: #0b4f6c;
  color: white;
  border-color: #0b4f6c;
}

.quick-action-btn:hover span {
  color: white;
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
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-content h2 {
  font-size: 24px;
  color: #1e293b;
  margin-bottom: 24px;
}

.modal-content h3 {
  font-size: 18px;
  color: #1e293b;
  margin: 20px 0 12px;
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
.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 15px;
  transition: border-color 0.2s;
}

.form-group select:focus,
.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #0b4f6c;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
  flex-wrap: wrap;
}

/* Medicine Item in Modal */
.medicine-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: center;
}

.medicine-item select {
  flex: 2;
}

.medicine-item input {
  flex: 1;
}

.remove-btn {
  background: #fee2e2;
  color: #991b1b;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
}

.remove-btn:hover {
  background: #ef4444;
  color: white;
}

.add-btn {
  background: #e1f0fa;
  color: #0b4f6c;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
}

.add-btn:hover {
  background: #0b4f6c;
  color: white;
}

/* Stats Cards - Adjusted for better visibility */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 20px;
}

.stats-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  min-height: 100px;
}

.stats-card-label {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 4px;
}

.stats-card-value {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stats-card-sub {
  font-size: 12px;
  color: #64748b;
}

/* Two Column Layout - Adjusted for better balance */
.two-column-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 24px;
  margin-bottom: 30px;
}

/* Responsive Design - Improved breakpoints */
@media (max-width: 1400px) {
  .two-column-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 1200px) {
  .summary-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .two-column-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-action-btn {
    min-width: 150px;
  }
}

@media (max-width: 768px) {
  .pharmacy-container {
    padding: 16px;
  }
  
  .pharmacy-header {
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
  
  .date-badge, .refresh-btn {
    width: 100%;
    justify-content: center;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .section-actions {
    width: 100%;
  }
  
  .search-box {
    width: 100%;
  }
  
  .search-box input {
    width: 100%;
  }
  
  .filter-btn {
    width: 100%;
    justify-content: center;
  }
  
  .alerts-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    padding: 20px;
    width: 95%;
  }
  
  .medicine-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .card-info h3 {
    white-space: normal;
  }
  
  .card-subtitle {
    white-space: normal;
  }
}

@media (max-width: 480px) {
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .quick-actions {
    flex-direction: column;
  }
  
  .quick-action-btn {
    width: 100%;
  }
  
  .stats-row {
    grid-template-columns: 1fr;
  }
  
  .modal-actions {
    flex-direction: column;
  }
  
  .modal-actions button {
    width: 100%;
  }
}
`;

// ==================== COMPONENTS ====================

// Summary Card Component
const SummaryCard = ({ title, value, icon, color, subtitle }) => (
  <div className={`summary-card card-${color}`}>
    <div className="card-info">
      <h3>{title}</h3>
      <p>{value}</p>
      {subtitle && <div className="card-subtitle">{subtitle}</div>}
    </div>
    <div className="card-icon">{icon}</div>
  </div>
);

// Low Stock Medicines Table Component
const LowStockTable = ({ medicines, onReorder }) => {
  const getStatusClass = (current, minimum) => {
    const ratio = current / minimum;
    if (current === 0) return 'status-critical';
    if (ratio < 0.3) return 'status-critical';
    if (ratio < 0.7) return 'status-warning';
    return 'status-good';
  };

  const getStatusText = (current, minimum) => {
    const ratio = current / minimum;
    if (current === 0) return 'Out of Stock';
    if (ratio < 0.3) return 'Critical';
    if (ratio < 0.7) return 'Low';
    return 'Adequate';
  };

  const getStockFillClass = (current, minimum) => {
    const ratio = current / minimum;
    if (current === 0 || ratio < 0.3) return 'critical';
    if (ratio < 0.7) return 'warning';
    return 'good';
  };

  const getStockWidth = (current, minimum) => {
    const ratio = (current / minimum) * 100;
    return Math.min(ratio, 100);
  };

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Medicine Name</th>
            <th>Available Quantity</th>
            <th>Min Required</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {medicines.map(medicine => (
            <tr key={medicine.id}>
              <td>
                <strong>{medicine.name}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{medicine.category}</div>
              </td>
              <td>
                <div className="stock-indicator">
                  <span style={{ fontWeight: '600' }}>{medicine.currentStock}</span>
                  <span style={{ color: '#64748b', fontSize: '12px' }}>units</span>
                  <div className="stock-bar">
                    <div 
                      className={`stock-fill ${getStockFillClass(medicine.currentStock, medicine.minRequired)}`}
                      style={{ width: `${getStockWidth(medicine.currentStock, medicine.minRequired)}%` }}
                    ></div>
                  </div>
                </div>
              </td>
              <td>{medicine.minRequired} units</td>
              <td>
                <span className={`status-badge ${getStatusClass(medicine.currentStock, medicine.minRequired)}`}>
                  {getStatusText(medicine.currentStock, medicine.minRequired)}
                </span>
              </td>
              <td>
                <button 
                  className="action-btn-small"
                  onClick={() => onReorder(medicine)}
                >
                  Reorder
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Recent Orders Table Component
const RecentOrdersTable = ({ orders, onViewOrder }) => {
  const getStatusClass = (status) => {
    switch(status.toLowerCase()) {
      case 'pending': return 'status-pending';
      case 'processing': return 'status-processing';
      case 'completed': return 'status-completed';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Patient Name</th>
            <th>Medicines Ordered</th>
            <th>Status</th>
            <th>Delivery Type</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id}>
              <td>
                <strong>{order.id}</strong>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{order.time}</div>
              </td>
              <td>{order.patientName}</td>
              <td>
                <div>
                  {order.medicines.map((med, idx) => (
                    <div key={idx} style={{ fontSize: '13px', marginBottom: '2px' }}>
                      {med.quantity}x {med.name}
                    </div>
                  ))}
                </div>
              </td>
              <td>
                <span className={`status-badge ${getStatusClass(order.status)}`}>
                  {order.status}
                </span>
              </td>
              <td>
                <span className={`delivery-badge delivery-${order.deliveryType.toLowerCase()}`}>
                  {order.deliveryType === 'Pickup' ? '🏪 Pickup' : '🚚 Home Delivery'}
                </span>
              </td>
              <td>
                <button 
                  className="action-btn-small"
                  onClick={() => onViewOrder(order)}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Alerts & Notifications Panel Component
const AlertsPanel = ({ alerts, onAlertAction }) => {
  const getAlertIcon = (type) => {
    switch(type) {
      case 'out-of-stock': return '🚨';
      case 'expiring': return '⚠️';
      case 'pending': return '📦';
      default: return '🔔';
    }
  };

  const getAlertClass = (severity) => {
    switch(severity) {
      case 'critical': return 'critical';
      case 'warning': return 'warning';
      default: return 'info';
    }
  };

  return (
    <div className="section">
      <div className="section-header">
        <h3 className="section-title">
          🔔 Alerts & Notifications
          <span>{alerts.length} Active</span>
        </h3>
        <button className="view-all-btn" onClick={() => onAlertAction('markAllRead')}>Mark All Read</button>
      </div>

      <div className="alerts-grid">
        {alerts.map(alert => (
          <div key={alert.id} className={`alert-item ${getAlertClass(alert.severity)}`}>
            <div className="alert-icon">{getAlertIcon(alert.type)}</div>
            <div className="alert-content">
              <div className="alert-title">{alert.title}</div>
              <div className="alert-description">{alert.description}</div>
              {alert.count && <div className="alert-count">{alert.count} items</div>}
              <button className="alert-action" onClick={() => onAlertAction(alert.type)}>
                {alert.action} →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="quick-action-btn" onClick={() => onAlertAction('createPurchaseOrder')}>
          <span>📦</span> Create Purchase Order
        </button>
        <button className="quick-action-btn" onClick={() => onAlertAction('viewInventory')}>
          <span>📋</span> View Inventory Report
        </button>
        <button className="quick-action-btn" onClick={() => onAlertAction('trackDeliveries')}>
          <span>🚚</span> Track Deliveries
        </button>
      </div>
    </div>
  );
};

// Modal Components
const PurchaseOrderModal = ({ isOpen, onClose, medicines, onCreateOrder }) => {
  const [orderItems, setOrderItems] = useState([{ medicineId: '', quantity: '' }]);
  const [supplier, setSupplier] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleAddItem = () => {
    setOrderItems([...orderItems, { medicineId: '', quantity: '' }]);
  };

  const handleRemoveItem = (index) => {
    const newItems = orderItems.filter((_, i) => i !== index);
    setOrderItems(newItems);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...orderItems];
    newItems[index][field] = value;
    setOrderItems(newItems);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validItems = orderItems.filter(item => item.medicineId && item.quantity);
    onCreateOrder({ supplier, items: validItems, notes, date: new Date().toISOString() });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Create Purchase Order</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Supplier Name</label>
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} required>
              <option value="">Select Supplier</option>
              <option value="MedSupply Co.">MedSupply Co.</option>
              <option value="PharmaDirect">PharmaDirect</option>
              <option value="HealthCare Distributors">HealthCare Distributors</option>
            </select>
          </div>

          <h3>Order Items</h3>
          {orderItems.map((item, index) => (
            <div key={index} className="medicine-item">
              <select
                value={item.medicineId}
                onChange={(e) => handleItemChange(index, 'medicineId', e.target.value)}
                required
              >
                <option value="">Select Medicine</option>
                {medicines.map(med => (
                  <option key={med.id} value={med.id}>{med.name} (Min: {med.minRequired})</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Quantity"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                required
                min="1"
              />
              {orderItems.length > 1 && (
                <button type="button" className="remove-btn" onClick={() => handleRemoveItem(index)}>×</button>
              )}
            </div>
          ))}
          
          <button type="button" className="add-btn" onClick={handleAddItem}>
            + Add Another Item
          </button>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes..."
              rows={3}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="filter-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="action-btn-success">Create Order</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BulkOrderModal = ({ isOpen, onClose, lowStockMedicines, onCreateBulkOrder }) => {
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [supplier, setSupplier] = useState('');

  if (!isOpen) return null;

  const handleSelectAll = () => {
    if (selectedMedicines.length === lowStockMedicines.length) {
      setSelectedMedicines([]);
    } else {
      setSelectedMedicines(lowStockMedicines.map(m => m.id));
    }
  };

  const handleMedicineToggle = (id) => {
    if (selectedMedicines.includes(id)) {
      setSelectedMedicines(selectedMedicines.filter(m => m !== id));
    } else {
      setSelectedMedicines([...selectedMedicines, id]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedItems = lowStockMedicines.filter(m => selectedMedicines.includes(m.id));
    onCreateBulkOrder({ supplier, items: selectedItems, date: new Date().toISOString() });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Create Bulk Order</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Supplier</label>
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} required>
              <option value="">Select Supplier</option>
              <option value="MedSupply Co.">MedSupply Co.</option>
              <option value="PharmaDirect">PharmaDirect</option>
              <option value="HealthCare Distributors">HealthCare Distributors</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <button type="button" className="action-btn-small" onClick={handleSelectAll}>
              {selectedMedicines.length === lowStockMedicines.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '20px' }}>
            {lowStockMedicines.map(med => (
              <div key={med.id} style={{ 
                display: 'flex', 
                alignItems: 'center', 
                padding: '10px',
                background: selectedMedicines.includes(med.id) ? '#e1f0fa' : 'white',
                borderRadius: '8px',
                marginBottom: '8px',
                cursor: 'pointer'
              }} onClick={() => handleMedicineToggle(med.id)}>
                <input 
                  type="checkbox" 
                  checked={selectedMedicines.includes(med.id)} 
                  onChange={() => {}}
                  style={{ marginRight: '12px' }}
                />
                <div style={{ flex: 1 }}>
                  <strong>{med.name}</strong>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Current: {med.currentStock} | Min Required: {med.minRequired}
                  </div>
                </div>
                <input 
                  type="number" 
                  placeholder="Qty" 
                  style={{ width: '80px', padding: '4px' }}
                  onClick={(e) => e.stopPropagation()}
                  min="1"
                  defaultValue={med.minRequired * 2}
                />
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button type="button" className="filter-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="action-btn-success" disabled={selectedMedicines.length === 0}>
              Create Bulk Order ({selectedMedicines.length} items)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const InventoryReportModal = ({ isOpen, onClose, medicines }) => {
  if (!isOpen) return null;

  const totalValue = medicines.reduce((sum, med) => sum + (med.currentStock * 15), 0); // Approx $15 per unit
  const totalItems = medicines.reduce((sum, med) => sum + med.currentStock, 0);
  const lowStockCount = medicines.filter(m => m.currentStock < m.minRequired).length;
  const outOfStockCount = medicines.filter(m => m.currentStock === 0).length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Inventory Report</h2>
        
        <div className="stats-row" style={{ marginBottom: '24px' }}>
          <div className="stats-card">
            <div className="stats-card-label">Total Items</div>
            <div className="stats-card-value" style={{ color: '#0b4f6c' }}>{totalItems}</div>
            <div className="stats-card-sub">units in stock</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">Inventory Value</div>
            <div className="stats-card-value" style={{ color: '#10b981' }}>${totalValue.toLocaleString()}</div>
            <div className="stats-card-sub">estimated</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">Low Stock</div>
            <div className="stats-card-value" style={{ color: '#f97316' }}>{lowStockCount}</div>
            <div className="stats-card-sub">need reordering</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">Out of Stock</div>
            <div className="stats-card-value" style={{ color: '#ef4444' }}>{outOfStockCount}</div>
            <div className="stats-card-sub">critical items</div>
          </div>
        </div>

        <div className="table-container" style={{ maxHeight: '300px' }}>
          <table>
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Min Required</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map(med => (
                <tr key={med.id}>
                  <td>{med.name}</td>
                  <td>{med.category}</td>
                  <td>{med.currentStock}</td>
                  <td>{med.minRequired}</td>
                  <td>
                    <span className={`status-badge ${
                      med.currentStock === 0 ? 'status-critical' :
                      med.currentStock < med.minRequired ? 'status-warning' : 'status-good'
                    }`}>
                      {med.currentStock === 0 ? 'Out of Stock' :
                       med.currentStock < med.minRequired ? 'Low' : 'Good'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="modal-actions">
          <button className="action-btn" onClick={() => {
            // In a real app, this would download a CSV
            alert('Exporting inventory report...');
          }}>Export Report</button>
          <button className="filter-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

const TrackDeliveriesModal = ({ isOpen, onClose, orders }) => {
  if (!isOpen) return null;

  const pendingDeliveries = orders.filter(o => o.status === 'Pending' || o.status === 'Processing');
  const inTransit = orders.filter(o => o.status === 'Processing' && o.deliveryType === 'Home Delivery');
  const delivered = orders.filter(o => o.status === 'Delivered');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Track Deliveries</h2>
        
        <div className="stats-row" style={{ marginBottom: '24px' }}>
          <div className="stats-card">
            <div className="stats-card-label">Pending</div>
            <div className="stats-card-value" style={{ color: '#f97316' }}>{pendingDeliveries.length}</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">In Transit</div>
            <div className="stats-card-value" style={{ color: '#0b4f6c' }}>{inTransit.length}</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">Delivered Today</div>
            <div className="stats-card-value" style={{ color: '#10b981' }}>{delivered.length}</div>
          </div>
        </div>

        <div className="table-container" style={{ maxHeight: '300px' }}>
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Patient</th>
                <th>Items</th>
                <th>Type</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.filter(o => o.status !== 'Completed' && o.status !== 'Delivered').map(order => (
                <tr key={order.id}>
                  <td><strong>{order.id}</strong></td>
                  <td>{order.patientName}</td>
                  <td>{order.medicines.length} items</td>
                  <td>
                    <span className={`delivery-badge delivery-${order.deliveryType.toLowerCase()}`}>
                      {order.deliveryType}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${
                      order.status === 'Pending' ? 'status-pending' : 'status-processing'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <button className="action-btn-small" onClick={() => alert(`Tracking details for ${order.id}`)}>
                      Track
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="modal-actions">
          <button className="filter-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

const ViewOrderModal = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Order Details - {order.id}</h2>
        
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            <div>
              <div style={{ fontSize: '13px', color: '#64748b' }}>Patient</div>
              <div style={{ fontSize: '16px', fontWeight: '600' }}>{order.patientName}</div>
            </div>
            <div>
              <div style={{ fontSize: '13px', color: '#64748b' }}>Order Time</div>
              <div style={{ fontSize: '16px', fontWeight: '600' }}>{order.time}</div>
            </div>
            <div>
              <div style={{ fontSize: '13px', color: '#64748b' }}>Delivery Type</div>
              <div>
                <span className={`delivery-badge delivery-${order.deliveryType.toLowerCase()}`}>
                  {order.deliveryType}
                </span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '13px', color: '#64748b' }}>Status</div>
              <div>
                <span className={`status-badge ${
                  order.status === 'Pending' ? 'status-pending' :
                  order.status === 'Processing' ? 'status-processing' :
                  order.status === 'Completed' ? 'status-completed' :
                  order.status === 'Delivered' ? 'status-delivered' : 'status-cancelled'
                }`}>
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>Medicines</h3>
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
            {order.medicines.map((med, idx) => (
              <div key={idx} style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: idx < order.medicines.length - 1 ? '1px solid #e2e8f0' : 'none'
              }}>
                <span>{med.name}</span>
                <span style={{ fontWeight: '600' }}>x{med.quantity}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button className="action-btn" onClick={() => {
            const newStatus = order.status === 'Pending' ? 'Processing' : 
                             order.status === 'Processing' ? 'Delivered' : order.status;
            alert(`Status updated to: ${newStatus}`);
          }}>
            Update Status
          </button>
          <button className="filter-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN APP COMPONENT ====================
const pharmacydashboard = () => {
  // Dummy Data - Inventory
  const [medicines, setMedicines] = useState([
    {
      id: 1,
      name: 'Amoxicillin 500mg',
      category: 'Antibiotic',
      currentStock: 45,
      minRequired: 100,
      expiryDate: '2024-06-15'
    },
    {
      id: 2,
      name: 'Lisinopril 10mg',
      category: 'Blood Pressure',
      currentStock: 28,
      minRequired: 80,
      expiryDate: '2024-08-20'
    },
    {
      id: 3,
      name: 'Metformin 850mg',
      category: 'Diabetes',
      currentStock: 12,
      minRequired: 60,
      expiryDate: '2024-05-30'
    },
    {
      id: 4,
      name: 'Atorvastatin 20mg',
      category: 'Cholesterol',
      currentStock: 8,
      minRequired: 50,
      expiryDate: '2024-04-10'
    },
    {
      id: 5,
      name: 'Omeprazole 20mg',
      category: 'Acid Reducer',
      currentStock: 3,
      minRequired: 40,
      expiryDate: '2024-03-25'
    },
    {
      id: 6,
      name: 'Albuterol Inhaler',
      category: 'Respiratory',
      currentStock: 0,
      minRequired: 30,
      expiryDate: '2024-02-01'
    },
    {
      id: 7,
      name: 'Ibuprofen 400mg',
      category: 'Pain Relief',
      currentStock: 65,
      minRequired: 50,
      expiryDate: '2024-09-15'
    },
    {
      id: 8,
      name: 'Prednisone 10mg',
      category: 'Steroid',
      currentStock: 22,
      minRequired: 40,
      expiryDate: '2024-07-20'
    }
  ]);

  // Dummy Data - Orders
  const [orders, setOrders] = useState([
    {
      id: 'ORD-001',
      patientName: 'Eleanor Chen',
      medicines: [
        { name: 'Amoxicillin 500mg', quantity: 2 },
        { name: 'Ibuprofen 400mg', quantity: 1 }
      ],
      status: 'Pending',
      deliveryType: 'Pickup',
      time: '10:30 AM'
    },
    {
      id: 'ORD-002',
      patientName: 'Robert Martinez',
      medicines: [
        { name: 'Lisinopril 10mg', quantity: 3 },
        { name: 'Metformin 850mg', quantity: 2 }
      ],
      status: 'Processing',
      deliveryType: 'Home Delivery',
      time: '11:15 AM'
    },
    {
      id: 'ORD-003',
      patientName: 'Patricia Williams',
      medicines: [
        { name: 'Atorvastatin 20mg', quantity: 1 },
        { name: 'Omeprazole 20mg', quantity: 2 }
      ],
      status: 'Completed',
      deliveryType: 'Pickup',
      time: '09:45 AM'
    },
    {
      id: 'ORD-004',
      patientName: 'James Thompson',
      medicines: [
        { name: 'Albuterol Inhaler', quantity: 1 },
        { name: 'Prednisone 10mg', quantity: 1 }
      ],
      status: 'Delivered',
      deliveryType: 'Home Delivery',
      time: '08:20 AM'
    },
    {
      id: 'ORD-005',
      patientName: 'Maria Garcia',
      medicines: [
        { name: 'Amoxicillin 500mg', quantity: 2 },
        { name: 'Cough Syrup', quantity: 1 }
      ],
      status: 'Pending',
      deliveryType: 'Home Delivery',
      time: '02:00 PM'
    },
    {
      id: 'ORD-006',
      patientName: 'John Smith',
      medicines: [
        { name: 'Metformin 850mg', quantity: 3 },
        { name: 'Lisinopril 10mg', quantity: 2 }
      ],
      status: 'Processing',
      deliveryType: 'Pickup',
      time: '03:30 PM'
    }
  ]);

  // Dummy Data - Alerts
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: 'out-of-stock',
      severity: 'critical',
      title: 'Critical Stock Alert',
      description: '5 medicines are out of stock',
      count: 5,
      action: 'View Stock'
    },
    {
      id: 2,
      type: 'expiring',
      severity: 'warning',
      title: 'Expiring Medicines',
      description: '8 medicines expire in 30 days',
      count: 8,
      action: 'Review Expiry'
    },
    {
      id: 3,
      type: 'pending',
      severity: 'warning',
      title: 'Pending Deliveries',
      description: '12 orders waiting for dispatch',
      count: 12,
      action: 'Process Orders'
    },
    {
      id: 4,
      type: 'low-stock',
      severity: 'warning',
      title: 'Low Stock Items',
      description: '15 medicines below minimum',
      count: 15,
      action: 'Reorder Now'
    }
  ]);

  // Modal States
  const [showPurchaseOrder, setShowPurchaseOrder] = useState(false);
  const [showBulkOrder, setShowBulkOrder] = useState(false);
  const [showInventoryReport, setShowInventoryReport] = useState(false);
  const [showTrackDeliveries, setShowTrackDeliveries] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  // Calculate summary statistics
  const totalMedicines = medicines.length;
  const lowStockCount = medicines.filter(m => m.currentStock < m.minRequired).length;
  const ordersToday = orders.length;
  const deliveredToday = orders.filter(o => o.status === 'Delivered' || o.status === 'Completed').length;
  const criticalStockCount = medicines.filter(m => m.currentStock === 0).length;
  const expiringCount = 8; // This would be calculated from real expiry dates

  // Filter low stock medicines
  const lowStockMedicines = medicines
    .filter(m => m.currentStock < m.minRequired)
    .sort((a, b) => (a.currentStock / a.minRequired) - (b.currentStock / b.minRequired));

  const [searchTerm, setSearchTerm] = useState('');

  // Action Handlers
  const handleReorder = (medicine) => {
    setSelectedMedicine(medicine);
    setShowPurchaseOrder(true);
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  const handleAlertAction = (action) => {
    switch(action) {
      case 'createPurchaseOrder':
        setShowPurchaseOrder(true);
        break;
      case 'viewInventory':
        setShowInventoryReport(true);
        break;
      case 'trackDeliveries':
        setShowTrackDeliveries(true);
        break;
      case 'out-of-stock':
      case 'expiring':
      case 'pending':
      case 'low-stock':
        setShowInventoryReport(true);
        break;
      case 'markAllRead':
        setAlerts([]);
        break;
      default:
        break;
    }
  };

  const handleCreatePurchaseOrder = (orderData) => {
    console.log('Purchase Order Created:', orderData);
    alert(`Purchase Order created successfully! Order sent to ${orderData.supplier}`);
  };

  const handleCreateBulkOrder = (orderData) => {
    console.log('Bulk Order Created:', orderData);
    alert(`Bulk Order created successfully! ${orderData.items.length} items ordered from ${orderData.supplier}`);
    
    // Update stock levels (simulated)
    const updatedMedicines = medicines.map(med => {
      const orderedItem = orderData.items.find(item => item.id === med.id);
      if (orderedItem) {
        return { ...med, currentStock: med.currentStock + (med.minRequired * 2) };
      }
      return med;
    });
    setMedicines(updatedMedicines);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="pharmacy-container">
        {/* Header */}
        <header className="pharmacy-header">
          <div className="header-left">
            <h1 className="header-title">Medinet+</h1>
            <span className="header-subtitle">Pharmacy Administration</span>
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
            <button className="refresh-btn" onClick={() => window.location.reload()}>
              <span>🔄</span> Refresh
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="summary-cards">
          <SummaryCard 
            title="Total Medicines" 
            value={totalMedicines} 
            icon="💊" 
            color="blue"
            subtitle={`${criticalStockCount} out of stock`}
          />
          <SummaryCard 
            title="Low Stock Alert" 
            value={lowStockCount} 
            icon="⚠️" 
            color="orange"
            subtitle="Need reordering"
          />
          <SummaryCard 
            title="Orders Today" 
            value={ordersToday} 
            icon="📋" 
            color="purple"
            subtitle={`${ordersToday - deliveredToday} pending`}
          />
          <SummaryCard 
            title="Delivered Today" 
            value={deliveredToday} 
            icon="✅" 
            color="green"
            subtitle="Completed orders"
          />
        </div>

        {/* Two Column Layout for Tables */}
        <div className="two-column-grid">
          {/* Low Stock Medicines Panel */}
          <div className="section">
            <div className="section-header">
              <h3 className="section-title">
                ⚠️ Low Stock Medicines
                <span>{lowStockCount} Items</span>
              </h3>
              <div className="section-actions">
                <div className="search-box">
                  <span>🔍</span>
                  <input 
                    type="text" 
                    placeholder="Search medicines..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button className="filter-btn" onClick={() => setShowInventoryReport(true)}>
                  📊 Export
                </button>
              </div>
            </div>
            <LowStockTable medicines={lowStockMedicines} onReorder={handleReorder} />
            
            {/* Quick reorder suggestion */}
            {lowStockCount > 0 && (
              <div style={{ 
                marginTop: '16px', 
                padding: '16px', 
                background: '#fff7ed', 
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}>
                <div>
                  <strong style={{ color: '#9a3412', fontSize: '15px' }}>
                    ⚡ {lowStockCount} medicines need immediate reorder
                  </strong>
                  <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
                    Create a bulk order to restock all low items at once
                  </p>
                </div>
                <button 
                  className="action-btn-success"
                  onClick={() => setShowBulkOrder(true)}
                >
                  Create Bulk Order
                </button>
              </div>
            )}
          </div>

          {/* Recent Orders Section */}
          <div className="section">
            <div className="section-header">
              <h3 className="section-title">
                📦 Recent Orders
                <span>Today</span>
              </h3>
              <button className="view-all-btn" onClick={() => setShowTrackDeliveries(true)}>
                View All Orders →
              </button>
            </div>
            <RecentOrdersTable orders={orders} onViewOrder={handleViewOrder} />
          </div>
        </div>

        {/* Alerts & Notifications Panel */}
        <AlertsPanel alerts={alerts} onAlertAction={handleAlertAction} />

        {/* Additional Quick Stats Row */}
        <div className="stats-row">
          <div className="stats-card">
            <div className="stats-card-label">Expiring Soon</div>
            <div className="stats-card-value" style={{ color: '#f97316' }}>{expiringCount}</div>
            <div className="stats-card-sub">medicines expire in 30 days</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">Total Inventory Value</div>
            <div className="stats-card-value" style={{ color: '#0b4f6c' }}>
              ${medicines.reduce((sum, med) => sum + (med.currentStock * 15), 0).toLocaleString()}
            </div>
            <div className="stats-card-sub">estimated value</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">Today's Revenue</div>
            <div className="stats-card-value" style={{ color: '#10b981' }}>
              ${(deliveredToday * 45).toLocaleString()}
            </div>
            <div className="stats-card-sub">from {deliveredToday} orders</div>
          </div>
          <div className="stats-card">
            <div className="stats-card-label">Pending Prescriptions</div>
            <div className="stats-card-value" style={{ color: '#8b5cf6' }}>
              {orders.filter(o => o.status === 'Pending').length}
            </div>
            <div className="stats-card-sub">awaiting verification</div>
          </div>
        </div>

        {/* Modals */}
        <PurchaseOrderModal 
          isOpen={showPurchaseOrder}
          onClose={() => {
            setShowPurchaseOrder(false);
            setSelectedMedicine(null);
          }}
          medicines={medicines}
          onCreateOrder={handleCreatePurchaseOrder}
        />

        <BulkOrderModal 
          isOpen={showBulkOrder}
          onClose={() => setShowBulkOrder(false)}
          lowStockMedicines={lowStockMedicines}
          onCreateBulkOrder={handleCreateBulkOrder}
        />

        <InventoryReportModal 
          isOpen={showInventoryReport}
          onClose={() => setShowInventoryReport(false)}
          medicines={medicines}
        />

        <TrackDeliveriesModal 
          isOpen={showTrackDeliveries}
          onClose={() => setShowTrackDeliveries(false)}
          orders={orders}
        />

        <ViewOrderModal 
          isOpen={showOrderModal}
          onClose={() => {
            setShowOrderModal(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder}
        />
      </div>
    </>
  );
};

export default pharmacydashboard;