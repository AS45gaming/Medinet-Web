import { Appointment } from "../models/AppointmentBooking.js";
import DoctorBooking from "../models/DoctorBooking.js";
import HospitalAppointment from "../Hospital-Appointment/AppointmentModels/Appointment.js";
import DoctorAppointmentHistory from "../models/DoctorAppointmentHistory.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import createError from "http-errors";
import mongoose from "mongoose";

export const appointmentController = {

  // Create Appointment - IMPROVED VERSION
  createAppointment: async (req, res) => {
    try {
      const {
        doctorId, date, timePeriod, patient, payment, location,
        doctorName, specialty, type, reason
      } = req.body;

      console.log("Received appointment data:", req.body);

      // Required fields check
      if (!doctorId || !date || !timePeriod || !patient || !payment || !location) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields"
        });
      }

      // Validate required patient fields
      if (!patient.name || !patient.age || !patient.gender || !patient.phone || !patient.email) {
        return res.status(400).json({
          success: false,
          message: "Missing required patient information"
        });
      }

      // Doctor exists check
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor not found"
        });
      }

      // Slot available check
      const slotAvailable = await Appointment.isSlotAvailable(doctorId, date, timePeriod);
      if (!slotAvailable) {
        return res.status(400).json({
          success: false,
          message: "This time slot is already booked. Please choose another time."
        });
      }

      // Create new appointment
      const appointmentData = {
        doctorId,
        doctorName: doctorName || `${doctor.firstName} ${doctor.lastName}`,
        doctorImage: doctor.image,
        specialty: specialty || doctor.specialization,
        date,
        timePeriod,
        type: type || 'in-person',
        patient: {
          name: patient.name,
          age: patient.age,
          gender: patient.gender,
          phone: patient.phone,
          email: patient.email,
          notes: patient.notes || '',
          address: patient.address || '',
          aadharNumber: patient.aadharNumber || '',
          emergencyContact: patient.emergencyContact || ''
        },
        payment: {
          method: payment.method || 'upi',
          amount: payment.amount,
          status: payment.status || "completed",
          transactionId: payment.transactionId || `txn_${Date.now()}`
        },
        location: {
          type: location.type,
          name: location.name,
          address: location.address || ''
        },
        consultationFee: payment.amount,
        reason: reason || patient.notes || ''
      };

      console.log("Creating appointment with data:", appointmentData);

      const appointment = new Appointment(appointmentData);
      const savedAppointment = await appointment.save();

      // Populate doctor information
      await savedAppointment.populate('doctorId', 'firstName lastName specialization image rating experience');

      console.log("Appointment created successfully:", savedAppointment.bookingId);

      res.status(201).json({
        success: true,
        message: "Appointment created successfully",
        data: savedAppointment
      });

    } catch (error) {
      console.error("Error creating appointment:", error);

      // Handle duplicate booking ID error
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: "Booking ID already exists. Please try again."
        });
      }

      // Handle validation errors
      if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map(err => err.message);
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message
      });
    }
  },

  // Get Patient Appointments
  getPatientAppointments: async (req, res) => {
    try {
      const { patientPhone } = req.params;
      const { status, page = 1, limit = 10 } = req.query;

      if (!patientPhone) {
        return res.status(400).json({
          success: false,
          message: "Patient phone number is required"
        });
      }

      const query = { "patient.phone": patientPhone };
      const dbQuery = { "patient.phone": patientPhone };

      if (status && status !== "all") {
        query.status = status;
        dbQuery.status = status;
      }

      // Fetch from all four: AppointmentBooking, DoctorBooking, HospitalAppointment, and DoctorAppointmentHistory
      const [appointments, doctorBookings, hospitalAppointments, appointmentHistories] = await Promise.all([
        Appointment.find(query)
          .populate("doctorId", "firstName lastName specialization image rating experience clinicName")
          .sort({ date: -1, createdAt: -1 }),
        DoctorBooking.find(dbQuery)
          .sort({ appointmentDate: -1, createdAt: -1 }),
        HospitalAppointment.find({ "patient.phone": patientPhone })
          .sort({ date: -1, createdAt: -1 }),
        DoctorAppointmentHistory.find({ "patientInfo.phone": patientPhone })
          .populate("doctorId", "firstName lastName specialization image rating experience")
          .sort({ appointmentDate: -1, createdAt: -1 })
      ]);

      console.log(`📊 Found appointments from all collections:`);
      console.log(`  - AppointmentBooking: ${appointments.length}`);
      console.log(`  - DoctorBooking: ${doctorBookings.length}`);
      console.log(`  - HospitalAppointment: ${hospitalAppointments.length}`);
      console.log(`  - DoctorAppointmentHistory: ${appointmentHistories.length}`);

      // Log first DoctorBooking details for debugging
      if (doctorBookings.length > 0) {
        console.log('🔍 First DoctorBooking details:', {
          id: doctorBookings[0]._id,
          bookingId: doctorBookings[0].bookingId,
          patientName: doctorBookings[0].patient.name,
          doctorName: doctorBookings[0].doctor.name,
          appointmentDate: doctorBookings[0].appointmentDate,
          appointmentTime: doctorBookings[0].appointmentTime,
          status: doctorBookings[0].status
        });
      }

      // Transform DoctorBooking to match unified interface
      const transformedDB = doctorBookings.map(db => ({
        _id: db._id,
        bookingId: db.bookingId,
        doctorId: db.doctor?.id || db.doctorId,
        doctorName: db.doctor?.name || 'Doctor',
        doctorImage: db.doctor?.image,
        specialty: db.doctor?.specialization || 'General',
        category: 'doctor',
        date: db.appointmentDate ? db.appointmentDate.toISOString().split('T')[0] : '',
        timePeriod: db.appointmentTime,
        status: db.status,
        type: db.consultationType === 'video' ? 'virtual' : 'in-person',
        patient: db.patient,
        payment: db.payment,
        createdAt: db.createdAt,
        tokenNumber: db.tokenNumber,
        location: db.clinicId ? { name: db.clinicId.name, type: 'clinic', address: db.clinicId.address } : { name: 'Clinic', type: 'clinic' },
        bookingMethod: 'direct-doctor'
      }));

      // Transform HospitalAppointment to match unified interface
      const transformedHospital = hospitalAppointments.map(ha => ({
        _id: ha._id,
        bookingId: ha.appointmentId,
        doctorId: ha.doctor?.id,
        doctorName: ha.doctor?.name,
        specialty: ha.doctor?.specialization,
        category: 'hospital',
        date: ha.date ? new Date(ha.date).toISOString().split('T')[0] : '',
        timePeriod: ha.time,
        status: ha.status,
        type: ha.consultationType === 'video' ? 'virtual' : 'in-person',
        patient: ha.patient,
        payment: ha.payment,
        createdAt: ha.createdAt,
        qrCode: ha.qrCodeImage,
        tokenNumber: ha.tokenNumber,
        location: {
          name: ha.hospital?.name,
          type: 'hospital',
          address: ha.hospital?.address
        },
        bookingMethod: 'hospital-booking'
      }));

      // Transform DoctorAppointmentHistory to match unified interface
      const transformedHistory = appointmentHistories.map(hist => ({
        _id: hist._id,
        bookingId: hist.appointmentId,
        doctorId: hist.doctorId,
        doctorName: hist.doctorId ? `${hist.doctorId.firstName} ${hist.doctorId.lastName}` : 'Doctor',
        doctorImage: hist.doctorId?.image,
        specialty: hist.doctorId?.specialization || 'General',
        category: 'doctor',
        date: hist.appointmentDate ? hist.appointmentDate.toISOString().split('T')[0] : '',
        timePeriod: hist.appointmentTime,
        status: hist.status,
        type: hist.consultationType === 'video' ? 'virtual' : 'in-person',
        patient: hist.patientInfo,
        payment: { method: 'completed', amount: 0, status: 'completed' },
        createdAt: hist.createdAt,
        notes: hist.notes,
        prescription: hist.prescription,
        bookingMethod: 'doctor-history'
      }));

      // Set category for new appointments too
      const transformedAppts = appointments.map(appt => ({
        ...appt.toObject(),
        category: appt.category || (appt.location?.type === 'hospital' ? 'hospital' : 'doctor'),
        bookingMethod: appt.bookingMethod || 'direct-doctor'
      }));

      // Combine and sort
      let combined = [...transformedAppts, ...transformedDB, ...transformedHospital, ...transformedHistory];

      combined.sort((a, b) => new Date(b.date) - new Date(a.date));

      const total = combined.length;
      const skip = (page - 1) * limit;
      const paginated = combined.slice(skip, skip + parseInt(limit));

      res.json({
        success: true,
        data: paginated,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: Number(page)
      });

    } catch (error) {
      console.error("Error fetching patient appointments sync:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch appointments"
      });
    }
  },

  // Get by booking ID
  getAppointmentByBookingId: async (req, res) => {
    try {
      const { bookingId } = req.params;

      const appointment = await Appointment.findOne({ bookingId })
        .populate("doctorId", "firstName lastName specialization image rating experience clinicName contactInfo");

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found"
        });
      }

      res.json({
        success: true,
        data: appointment
      });

    } catch (error) {
      console.error("Error fetching appointment:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch appointment"
      });
    }
  },

  // Cancel appointment
  cancelAppointment: async (req, res) => {
    try {
      const { bookingId } = req.params;
      const { cancellationReason } = req.body;

      const appointment = await Appointment.findOne({ bookingId });

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found"
        });
      }

      if (!appointment.canBeCancelled()) {
        return res.status(400).json({
          success: false,
          message: "Cannot cancel appointment within 4 hours of scheduled time"
        });
      }

      appointment.status = "cancelled";
      appointment.cancellationReason = cancellationReason || "No reason provided";
      await appointment.save();

      res.json({
        success: true,
        message: "Appointment cancelled successfully",
        data: appointment
      });

    } catch (error) {
      console.error("Error cancelling appointment:", error);
      res.status(500).json({
        success: false,
        message: "Failed to cancel appointment"
      });
    }
  },

  // Complete appointment and move to history
  completeAppointment: async (req, res) => {
    try {
      const { id } = req.params;
      const { diagnosis, prescription, notes } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid appointment ID'
        });
      }

      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // Find the appointment in Appointment collection
        const appointment = await Appointment.findById(id).session(session);
        if (!appointment) {
          await session.abortTransaction();
          return res.status(404).json({
            success: false,
            message: 'Appointment not found'
          });
        }

        // Create history record
        const historyData = {
          appointmentId: appointment._id,
          doctorId: appointment.doctorId,
          patientId: null, // Will be set after finding patient
          patientInfo: {
            name: appointment.patient.name,
            age: appointment.patient.age,
            gender: appointment.patient.gender,
            phone: appointment.patient.phone,
            email: appointment.patient.email
          },
          appointmentDate: new Date(appointment.date),
          appointmentTime: appointment.timePeriod,
          consultationType: appointment.type === 'virtual' ? 'video' : 'general',
          status: 'completed',
          diagnosis: diagnosis || '',
          notes: notes || '',
          prescription: prescription || { medicines: [], instructions: '' }
        };

        // Find patient by phone or email
        const patient = await Patient.findOne({
          $or: [
            { phone: appointment.patient.phone },
            { email: appointment.patient.email }
          ]
        }).session(session);

        let savedPatient;
        if (patient) {
          savedPatient = patient;
          
          // Update patient profile with visit history
          await Patient.findByIdAndUpdate(patient._id, {
            $push: {
              visitHistory: {
                date: new Date(),
                doctor: String(`${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`),
                reason: String(diagnosis || 'General consultation'),
                type: String(appointment.type === 'virtual' ? 'video' : 'in-person'),
                status: String('completed')
              },
              doctorsNotes: {
                doctor: String(`${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`),
                date: new Date(),
                note: String(notes || '')
              }
            }
          }).session(session);
        } else {
          // If patient not found, create a new patient record
          const newPatient = new Patient({
            fullName: appointment.patient.name,
            email: appointment.patient.email,
            phone: appointment.patient.phone,
            age: appointment.patient.age,
            gender: appointment.patient.gender,
            visitHistory: [{
              date: new Date(),
              doctor: String(`${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`),
              reason: String(diagnosis || 'General consultation'),
              type: String(appointment.type === 'virtual' ? 'video' : 'in-person'),
              status: String('completed')
            }],
            doctorsNotes: [{
              doctor: String(`${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`),
              date: new Date(),
              note: String(notes || '')
            }]
          });
          
          savedPatient = await newPatient.save({ session });
        }

        // Set patientId in history data
        historyData.patientId = savedPatient._id;

        // Create history record
        const history = new DoctorAppointmentHistory(historyData);
        await history.save({ session });

        // Update appointment status to completed
        await Appointment.findByIdAndUpdate(id, {
          status: 'completed',
          completedAt: new Date()
        }).session(session);

        await session.commitTransaction();

        res.status(200).json({
          success: true,
          message: 'Appointment completed successfully',
          data: {
            appointmentId: id,
            historyId: history._id,
            status: 'completed'
          }
        });

      } catch (error) {
        await session.abortTransaction();
        throw error;
      } finally {
        session.endSession();
      }

    } catch (error) {
      console.error('Complete appointment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to complete appointment',
        error: error.message
      });
    }
  },

  // Get doctor's completed appointment history
  getDoctorHistory: async (req, res) => {
    try {
      const { doctorId } = req.params;
      const { page = 1, limit = 10, startDate, endDate } = req.query;

      if (!mongoose.Types.ObjectId.isValid(doctorId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid doctor ID'
        });
      }

      const query = { doctorId: new mongoose.Types.ObjectId(doctorId) };

      // Add date range filter if provided
      if (startDate || endDate) {
        query.appointmentDate = {};
        if (startDate) {
          query.appointmentDate.$gte = new Date(startDate);
        }
        if (endDate) {
          query.appointmentDate.$lte = new Date(endDate);
        }
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [history, total] = await Promise.all([
        DoctorAppointmentHistory.find(query)
          .populate('patientId', 'fullName email phone')
          .sort({ appointmentDate: -1, appointmentTime: -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        DoctorAppointmentHistory.countDocuments(query)
      ]);

      res.status(200).json({
        success: true,
        data: history,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / parseInt(limit))
        }
      });

    } catch (error) {
      console.error('Get doctor history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch appointment history',
        error: error.message
      });
    }
  }
};