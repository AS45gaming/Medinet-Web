import express from 'express';
import { authMiddleware as patientProtect } from '../middleware/Patient-authMiddleware.js';
import DoctorBooking from '../models/DoctorBooking.js';
import BookingCancel from '../models/BookingCancel.js';

const router = express.Router();

// Apply patient authentication middleware to all routes
router.use(patientProtect);

// Get upcoming appointments from doctorbooking collection
router.get('/upcoming', async (req, res) => {
  try {
    const patientId = req.user.id;
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Fetching upcoming appointments for patient:`, patientId);

    // Get confirmed upcoming appointments from doctorbooking collection
    const upcomingBookings = await DoctorBooking.find({
      patientId: patientId,
      status: 'confirmed'
    })
    .populate('doctorId', 'firstName lastName name specialization')
    .populate('clinicId', 'name address')
    .populate('patientId', 'name phone address')
    .sort({ appointmentDate: 1, appointmentTime: 1 });

    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Found ${upcomingBookings.length} upcoming appointments`);

    res.json({
      success: true,
      data: upcomingBookings,
      message: 'Upcoming appointments fetched successfully'
    });

  } catch (error) {
    console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Error fetching upcoming appointments:`, error);
    res.status(500).json({
      success: false,
      message: 'Error fetching upcoming appointments',
      error: error.message
    });
  }
});

// Get cancelled appointments from bookingcancel collection
router.get('/cancelled', async (req, res) => {
  try {
    const patientId = req.user.id;
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Fetching cancelled appointments for patient:`, patientId);

    // Get cancelled appointments from bookingcancel collection
    const cancelledBookings = await BookingCancel.find({
      patientId: patientId
    })
    .populate('doctorId', 'firstName lastName name specialization')
    .populate('clinicId', 'name address')
    .populate('patientId', 'name phone address')
    .sort({ cancelledAt: -1 });

    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Found ${cancelledBookings.length} cancelled appointments`);

    res.json({
      success: true,
      data: cancelledBookings,
      message: 'Cancelled appointments fetched successfully'
    });

  } catch (error) {
    console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Error fetching cancelled appointments:`, error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cancelled appointments',
      error: error.message
    });
  }
});

export default router;