import createError from 'http-errors';
import BloodRequest from '../models/bloodbank.js';

// Create new blood request
export const createBloodRequest = async (req, res, next) => {
  try {
    console.log('📥 Received blood request:', JSON.stringify(req.body, null, 2));
    console.log('📊 Request headers:', req.headers['content-type']);
    
    const {
      patientName,
      contactName,
      contactPhone,
      contactEmail,
      bloodType,
      unitsRequired,
      hospital,
      urgency,
      diagnosis,
      additionalInfo,
      location,
    } = req.body;

    // Validate required fields
    const missingFields = [];
    if (!patientName) missingFields.push('patientName');
    if (!contactName) missingFields.push('contactName');
    if (!contactPhone) missingFields.push('contactPhone');
    if (!contactEmail) missingFields.push('contactEmail');
    if (!bloodType) missingFields.push('bloodType');
    if (!unitsRequired) missingFields.push('unitsRequired');
    if (!hospital) missingFields.push('hospital');
    if (!urgency) missingFields.push('urgency');
    
    if (missingFields.length > 0) {
      console.log('❌ Missing fields:', missingFields);
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
        missingFields
      });
    }

    console.log('✅ All required fields present');
    console.log('🔍 Parsed data:', { patientName, bloodType, hospital, urgency });

    const bloodRequest = new BloodRequest({
      patientName,
      contactName,
      contactPhone,
      contactEmail,
      bloodType,
      unitsRequired: parseInt(unitsRequired, 10),
      hospital,
      urgency,
      diagnosis: diagnosis || '',
      additionalInfo: additionalInfo || '',
      location: location || {},
      requestedBy: req.user?._id || null,
      status: 'pending',
    });

    console.log('💾 Saving blood request to database...');
    const savedRequest = await bloodRequest.save();
    console.log(`🩸 Blood request saved successfully with ID: ${savedRequest._id}`);
    console.log(`🆔 Generated Request ID: ${savedRequest.requestId}`);

    // Broadcast notification to all connected users via Socket.IO
    const io = req.app.get('io');
    if (io) {
      const urgencyLabels = {
        critical: 'CRITICAL',
        urgent: 'URGENT',
        moderate: 'MODERATE',
        planned: 'PLANNED',
      };

      const notification = {
        id: savedRequest._id.toString(),
        requestId: savedRequest.requestId,
        type: 'blood_request',
        title: `🩸 ${urgencyLabels[urgency] || 'URGENT'}: ${bloodType} Blood Needed`,
        message: `${patientName} needs ${unitsRequired} unit(s) of ${bloodType} blood at ${hospital}. Urgency: ${urgencyLabels[urgency]}`,
        priority: urgency === 'critical' || urgency === 'urgent' ? 'high' : 'medium',
        timestamp: new Date(),
        isRead: false,
        data: {
          requestId: savedRequest.requestId,
          patientName,
          bloodType,
          unitsRequired,
          hospital,
          urgency,
          urgencyLabel: savedRequest.urgencyLabel,
          contactName,
          contactPhone,
          contactEmail,
          diagnosis,
          additionalInfo,
          location,
          expiresAt: savedRequest.expiresAt,
          timeRemaining: savedRequest.timeRemaining,
        },
      };

      io.emit('blood-request', notification);
      console.log(`📡 Blood request notification broadcasted to all connected users`);
      console.log(`📢 Notification data:`, JSON.stringify(notification, null, 2));
    } else {
      console.warn('⚠️ Socket.IO instance not found - notifications not sent');
    }

    console.log(`🎉 Sending success response for request: ${savedRequest.requestId}`);
    
    res.status(201).json({
      success: true,
      message: 'Blood request submitted successfully and broadcasted to all users',
      data: {
        ...savedRequest.toObject(),
        urgencyLabel: savedRequest.urgencyLabel,
        timeRemaining: savedRequest.timeRemaining,
      },
    });
  } catch (error) {
    console.error('❌ Error creating blood request:', error);
    console.error('Error stack:', error.stack);
    
    // Send proper JSON error response
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to create blood request',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Get all blood requests (with filters)
export const getBloodRequests = async (req, res, next) => {
  try {
    const { bloodType, urgency, status, location, limit = 100 } = req.query;
    const query = {};

    if (bloodType) query.bloodType = bloodType;
    if (urgency) query.urgency = urgency;
    if (status) {
      query.status = status;
    } else {
      // Only show active requests by default (pending or matched)
      query.status = { $in: ['pending', 'matched'] };
      query.expiresAt = { $gt: new Date() };
    }
    if (location) query['location.state'] = location;

    const requests = await BloodRequest.find(query)
      .sort({ 
        urgency: -1, // Critical first
        createdAt: -1 // Newest first
      })
      .limit(parseInt(limit, 10));

    console.log(`📋 Fetched ${requests.length} blood requests`);

    res.json({
      success: true,
      count: requests.length,
      data: requests.map((reqDoc) => ({
        ...reqDoc.toObject(),
        urgencyLabel: reqDoc.urgencyLabel,
        timeRemaining: reqDoc.timeRemaining,
        isActive: reqDoc.isActive(),
        matchCount: reqDoc.matches?.length || 0,
      })),
    });
  } catch (error) {
    console.error('❌ Error fetching blood requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blood requests',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// Get single blood request by ID
export const getBloodRequestById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const request = await BloodRequest.findOne({
      $or: [{ _id: id }, { requestId: id }],
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      });
    }

    console.log(`📄 Fetched blood request: ${request.requestId}`);

    res.json({
      success: true,
      data: {
        ...request.toObject(),
        urgencyLabel: request.urgencyLabel,
        timeRemaining: request.timeRemaining,
        isActive: request.isActive(),
        matchCount: request.matches?.length || 0,
      },
    });
  } catch (error) {
    console.error('❌ Error fetching blood request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blood request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// Accept blood request (donor responds)
export const acceptBloodRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { donorName, donorEmail, donorPhone, donorBloodType, message } = req.body;

    // Validate required fields
    if (!donorName || !donorEmail || !donorPhone || !donorBloodType) {
      return res.status(400).json({
        success: false,
        message: 'All donor fields are required (name, email, phone, blood type)',
      });
    }

    // Validate blood type
    const validBloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    if (!validBloodTypes.includes(donorBloodType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blood type',
      });
    }

    const request = await BloodRequest.findOne({
      $or: [{ _id: id }, { requestId: id }],
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      });
    }

    if (!request.isActive()) {
      return res.status(400).json({
        success: false,
        message: 'This blood request is no longer active or has expired',
      });
    }

    // Check blood type compatibility (basic check)
    if (request.bloodType !== donorBloodType) {
      console.warn(`⚠️ Blood type mismatch: Request needs ${request.bloodType}, donor has ${donorBloodType}`);
      // Still allow but log warning - doctor will verify compatibility
    }

    try {
      await request.addDonorMatch({
        donorId: req.user?._id,
        donorName,
        donorEmail,
        donorPhone,
        donorBloodType,
        message: message || 'I am willing to donate blood',
      });
    } catch (matchError) {
      return res.status(400).json({
        success: false,
        message: matchError.message || 'Failed to add donor match',
      });
    }

    console.log(`✅ Donor ${donorName} (${donorBloodType}) accepted blood request ${request.requestId}`);

    // Notify patient via Socket.IO
    const io = req.app.get('io');
    if (io) {
      const donorNotification = {
        id: `donor-${Date.now()}`,
        type: 'donor_match',
        title: '🎉 Donor Match Found!',
        message: `${donorName} (${donorBloodType}) is willing to donate blood. Contact: ${donorPhone}`,
        priority: 'high',
        timestamp: new Date(),
        isRead: false,
        data: {
          requestId: request.requestId,
          patientName: request.patientName,
          donorName,
          donorEmail,
          donorPhone,
          donorBloodType,
          message: message || 'I am willing to donate blood',
          matchTime: new Date(),
          hospital: request.hospital,
          unitsRequired: request.unitsRequired,
        },
      };

      // Broadcast to all users (patient will see it)
      io.emit('donor-match', donorNotification);
      console.log(`📧 Donor match notification broadcasted for request ${request.requestId}`);
    } else {
      console.warn('⚠️ Socket.IO not available - notification not sent');
    }

    res.json({
      success: true,
      message: `Thank you ${donorName}! Your offer has been sent to ${request.patientName}. They will contact you at ${donorPhone}.`,
      data: {
        requestId: request.requestId,
        patientName: request.patientName,
        contactName: request.contactName,
        contactPhone: request.contactPhone,
        contactEmail: request.contactEmail,
        hospital: request.hospital,
        donorName,
        donorBloodType,
        matchedAt: new Date(),
      },
    });
  } catch (error) {
    console.error('❌ Error accepting blood request:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to accept blood request',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
};

// Confirm donation (after successful donation)
export const confirmDonation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { donorId, notes } = req.body;

    const request = await BloodRequest.findOne({
      $or: [{ _id: id }, { requestId: id }],
    });

    if (!request) {
      throw createError(404, 'Blood request not found');
    }

    request.status = 'fulfilled';
    request.fulfilledAt = new Date();
    request.fulfilledBy = donorId;
    request.fulfillmentNotes = notes;

    const match = request.matches.find(
      (m) => m.donorId?.toString() === donorId?.toString(),
    );
    if (match) {
      match.status = 'confirmed';
    }

    await request.save();
    console.log(`🎉 Blood donation confirmed for request ${request.requestId}`);

    res.json({
      success: true,
      message: 'Donation confirmed successfully!',
      data: request,
    });
  } catch (error) {
    console.error('Error confirming donation:', error);
    next(error);
  }
};

// Cancel blood request
export const cancelBloodRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const request = await BloodRequest.findOne({
      $or: [{ _id: id }, { requestId: id }],
    });

    if (!request) {
      throw createError(404, 'Blood request not found');
    }

    request.status = 'cancelled';
    request.fulfillmentNotes = reason || 'Cancelled by requester';
    await request.save();

    console.log(`❌ Blood request ${request.requestId} cancelled`);

    res.json({
      success: true,
      message: 'Blood request cancelled successfully',
      data: request,
    });
  } catch (error) {
    console.error('Error cancelling blood request:', error);
    next(error);
  }
};

// Get blood request statistics
export const getStatistics = async (req, res, next) => {
  try {
    const stats = await BloodRequest.getStatistics();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    next(error);
  }
};

// Search blood requests
export const searchBloodRequests = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query) {
      throw createError(400, 'Search query is required');
    }

    const requests = await BloodRequest.find({
      $or: [
        { patientName: { $regex: query, $options: 'i' } },
        { hospital: { $regex: query, $options: 'i' } },
        { bloodType: { $regex: query, $options: 'i' } },
        { 'location.city': { $regex: query, $options: 'i' } },
        { 'location.state': { $regex: query, $options: 'i' } },
      ],
      status: 'pending',
      expiresAt: { $gt: new Date() },
    })
      .sort({ urgency: -1, createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      count: requests.length,
      data: requests.map((reqDoc) => ({
        ...reqDoc.toObject(),
        urgencyLabel: reqDoc.urgencyLabel,
        timeRemaining: reqDoc.timeRemaining,
        isActive: reqDoc.isActive(),
      })),
    });
  } catch (error) {
    console.error('Error searching blood requests:', error);
    next(error);
  }
};

// Get user's blood requests (if authenticated)
export const getUserBloodRequests = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createError(401, 'Authentication required');
    }

    const requests = await BloodRequest.find({ requestedBy: req.user._id }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      count: requests.length,
      data: requests.map((reqDoc) => ({
        ...reqDoc.toObject(),
        urgencyLabel: reqDoc.urgencyLabel,
        timeRemaining: reqDoc.timeRemaining,
        isActive: reqDoc.isActive(),
      })),
    });
  } catch (error) {
    console.error('Error fetching user blood requests:', error);
    next(error);
  }
};

// Get user's blood donations (if authenticated)
export const getUserDonations = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createError(401, 'Authentication required');
    }

    const requests = await BloodRequest.find({
      'matches.donorId': req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests.map((reqDoc) => ({
        ...reqDoc.toObject(),
        urgencyLabel: reqDoc.urgencyLabel,
        timeRemaining: reqDoc.timeRemaining,
        isActive: reqDoc.isActive(),
        myMatch: reqDoc.matches.find(
          (m) => m.donorId?.toString() === req.user._id.toString(),
        ),
      })),
    });
  } catch (error) {
    console.error('Error fetching user donations:', error);
    next(error);
  }
};

export default {
  createBloodRequest,
  getBloodRequests,
  getBloodRequestById,
  acceptBloodRequest,
  confirmDonation,
  cancelBloodRequest,
  getStatistics,
  searchBloodRequests,
  getUserBloodRequests,
  getUserDonations,
};