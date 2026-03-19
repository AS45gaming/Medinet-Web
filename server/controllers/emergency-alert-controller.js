import EmergencyAlert from '../models/EmergencyAlert.js';

// Create emergency alert (Patient side)
export const createEmergencyAlert = async (req, res) => {
  try {
    const {
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      bloodType,
      urgencyLevel,
      emergencyDetails,
      location,
      hospitalName,
      requiredUnits
    } = req.body;

    // Validate required fields
    if (!patientId || !patientName || !patientEmail || !patientPhone || 
        !bloodType || !urgencyLevel || !emergencyDetails || !location) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    // Check if patient can send alert (one per month rule)
    const alertCheck = await EmergencyAlert.canPatientSendAlert(patientId);

    if (!alertCheck.canSend) {
      const daysSinceLastAlert = Math.floor(
        (Date.now() - new Date(alertCheck.lastAlertDate)) / (1000 * 60 * 60 * 24)
      );
      const daysUntilNext = Math.ceil(
        (new Date(alertCheck.nextAllowedDate) - Date.now()) / (1000 * 60 * 60 * 24)
      );

      return res.status(429).json({
        success: false,
        message: `You can only send one emergency alert per month. You sent an alert ${daysSinceLastAlert} days ago.`,
        lastAlertDate: alertCheck.lastAlertDate,
        nextAllowedDate: alertCheck.nextAllowedDate,
        daysUntilNext
      });
    }

    // Create new emergency alert
    const newAlert = new EmergencyAlert({
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      bloodType,
      urgencyLevel,
      emergencyDetails,
      location,
      hospitalName,
      requiredUnits: requiredUnits || 1
    });

    await newAlert.save();

    res.status(201).json({
      success: true,
      message: 'Emergency alert sent successfully to admin',
      alert: newAlert
    });
  } catch (error) {
    console.error('Create emergency alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send emergency alert',
      error: error.message
    });
  }
};

// Check if patient can send alert
export const checkAlertEligibility = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!patientId) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID is required'
      });
    }

    const eligibility = await EmergencyAlert.canPatientSendAlert(patientId);

    res.json({
      success: true,
      ...eligibility
    });
  } catch (error) {
    console.error('Check alert eligibility error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check eligibility',
      error: error.message
    });
  }
};

// Get all emergency alerts (Admin side)
export const getAllEmergencyAlerts = async (req, res) => {
  try {
    const { status, urgencyLevel, limit = 50 } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (urgencyLevel) filter.urgencyLevel = urgencyLevel;

    const alerts = await EmergencyAlert.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('patientId', 'name email phone')
      .populate('adminResponse.respondedBy', 'name email');

    res.json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    console.error('Get emergency alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency alerts',
      error: error.message
    });
  }
};

// Get emergency alert by ID
export const getEmergencyAlertById = async (req, res) => {
  try {
    const { id } = req.params;

    const alert = await EmergencyAlert.findById(id)
      .populate('patientId', 'name email phone')
      .populate('adminResponse.respondedBy', 'name email');

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Emergency alert not found'
      });
    }

    res.json({
      success: true,
      data: alert
    });
  } catch (error) {
    console.error('Get emergency alert by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency alert',
      error: error.message
    });
  }
};

// Accept emergency alert (Admin side)
export const acceptEmergencyAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const adminId = req.admin._id; // From auth middleware

    const alert = await EmergencyAlert.findById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Emergency alert not found'
      });
    }

    if (alert.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Alert is already ${alert.status}`
      });
    }

    alert.status = 'accepted';
    alert.adminResponse = {
      message: message || 'Emergency alert has been accepted and is being processed',
      respondedBy: adminId,
      respondedAt: new Date()
    };

    await alert.save();

    res.json({
      success: true,
      message: 'Emergency alert accepted successfully',
      alert
    });
  } catch (error) {
    console.error('Accept emergency alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept emergency alert',
      error: error.message
    });
  }
};

// Resolve emergency alert (Admin side)
export const resolveEmergencyAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const adminId = req.admin._id;

    const alert = await EmergencyAlert.findById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Emergency alert not found'
      });
    }

    alert.status = 'resolved';
    alert.resolved = true;
    alert.adminResponse = {
      message: message || 'Emergency alert has been resolved',
      respondedBy: adminId,
      respondedAt: new Date()
    };

    await alert.save();

    res.json({
      success: true,
      message: 'Emergency alert resolved successfully',
      alert
    });
  } catch (error) {
    console.error('Resolve emergency alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve emergency alert',
      error: error.message
    });
  }
};

// Dismiss emergency alert (Admin side)
export const dismissEmergencyAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.admin._id;

    const alert = await EmergencyAlert.findById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Emergency alert not found'
      });
    }

    alert.status = 'dismissed';
    alert.dismissed = true;
    alert.adminResponse = {
      message: reason || 'Emergency alert has been dismissed',
      respondedBy: adminId,
      respondedAt: new Date()
    };

    await alert.save();

    res.json({
      success: true,
      message: 'Emergency alert dismissed successfully',
      alert
    });
  } catch (error) {
    console.error('Dismiss emergency alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to dismiss emergency alert',
      error: error.message
    });
  }
};

// Get patient's alert history
export const getPatientAlertHistory = async (req, res) => {
  try {
    const { patientId } = req.params;

    const alerts = await EmergencyAlert.find({ patientId })
      .sort({ createdAt: -1 })
      .populate('adminResponse.respondedBy', 'name email');

    res.json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    console.error('Get patient alert history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch alert history',
      error: error.message
    });
  }
};

export default {
  createEmergencyAlert,
  checkAlertEligibility,
  getAllEmergencyAlerts,
  getEmergencyAlertById,
  acceptEmergencyAlert,
  resolveEmergencyAlert,
  dismissEmergencyAlert,
  getPatientAlertHistory
};
