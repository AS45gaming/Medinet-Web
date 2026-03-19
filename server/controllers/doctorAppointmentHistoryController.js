import DoctorAppointmentHistory from "../models/DoctorAppointmentHistory.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/AppointmentBooking.js";
import createError from "http-errors";

export const doctorAppointmentHistoryController = {
  // Create or update appointment history
  createOrUpdateHistory: async (req, res) => {
    try {
      const { appointmentId, action, details, socketSessionId } = req.body;
      const doctorId = req.user._id || req.user.id;

      if (!appointmentId || !action) {
        return res.status(400).json({
          success: false,
          message: "Appointment ID and action are required"
        });
      }

      // Get appointment details
      const appointment = await Appointment.findById(appointmentId)
        .populate('doctorId', 'firstName lastName')
        .populate('patient', 'name age gender phone email');

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found"
        });
      }

      // Verify doctor authorization
      if (appointment.doctorId._id.toString() !== doctorId) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized to access this appointment"
        });
      }

      // Create or update history
      const historyData = {
        appointmentId,
        doctorId: appointment.doctorId._id,
        patientId: appointment.patient._id,
        patientInfo: {
          name: appointment.patient.name,
          age: appointment.patient.age,
          gender: appointment.patient.gender,
          phone: appointment.patient.phone,
          email: appointment.patient.email
        },
        appointmentDate: appointment.date,
        appointmentTime: appointment.timePeriod,
        consultationType: appointment.type || 'general',
        status: appointment.status,
        action,
        details,
        socketSessionId
      };

      const history = await DoctorAppointmentHistory.createOrUpdateHistory(historyData);

      res.status(200).json({
        success: true,
        message: "Appointment history updated successfully",
        data: history
      });

    } catch (error) {
      console.error("Error creating/updating appointment history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update appointment history",
        error: error.message
      });
    }
  },

  // Add call history
  addCallHistory: async (req, res) => {
    try {
      const { appointmentId, callType, startTime, endTime, duration, status, socketSessionId, quality, issues } = req.body;
      const doctorId = req.user._id || req.user.id;

      if (!appointmentId || !callType || !startTime) {
        return res.status(400).json({
          success: false,
          message: "Appointment ID, call type, and start time are required"
        });
      }

      // Verify appointment exists and doctor has access
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment || appointment.doctorId.toString() !== doctorId) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found or unauthorized"
        });
      }

      const callData = {
        type: callType,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : null,
        duration: duration || 0,
        status: status || 'initiated',
        socketSessionId,
        quality,
        issues: issues || []
      };

      const history = await DoctorAppointmentHistory.addCallHistory(appointmentId, callData);

      res.status(200).json({
        success: true,
        message: "Call history added successfully",
        data: history
      });

    } catch (error) {
      console.error("Error adding call history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add call history",
        error: error.message
      });
    }
  },

  // Add message history
  addMessageHistory: async (req, res) => {
    try {
      const { appointmentId, senderId, senderType, message, messageType, socketSessionId } = req.body;
      const doctorId = req.user._id || req.user.id;

      if (!appointmentId || !senderId || !senderType || !message) {
        return res.status(400).json({
          success: false,
          message: "Appointment ID, sender ID, sender type, and message are required"
        });
      }

      // Verify appointment exists and doctor has access
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment || appointment.doctorId.toString() !== doctorId) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found or unauthorized"
        });
      }

      const messageData = {
        senderId,
        senderType,
        message,
        messageType: messageType || 'text',
        socketSessionId
      };

      const history = await DoctorAppointmentHistory.addMessageHistory(appointmentId, messageData);

      res.status(200).json({
        success: true,
        message: "Message history added successfully",
        data: history
      });

    } catch (error) {
      console.error("Error adding message history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add message history",
        error: error.message
      });
    }
  },

  // Get appointment history by appointment ID
  getAppointmentHistory: async (req, res) => {
    try {
      const { appointmentId } = req.params;
      const doctorId = req.user._id || req.user.id;

      if (!appointmentId) {
        return res.status(400).json({
          success: false,
          message: "Appointment ID is required"
        });
      }

      // Verify appointment exists and doctor has access
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment || appointment.doctorId.toString() !== doctorId) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found or unauthorized"
        });
      }

      const history = await DoctorAppointmentHistory.findOne({ appointmentId })
        .populate('doctorId', 'firstName lastName')
        .populate('patientId', 'name age gender phone email');

      if (!history) {
        return res.status(404).json({
          success: false,
          message: "No history found for this appointment"
        });
      }

      res.status(200).json({
        success: true,
        data: history
      });

    } catch (error) {
      console.error("Error fetching appointment history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch appointment history",
        error: error.message
      });
    }
  },

  // Get all appointment history for a doctor
  getDoctorHistory: async (req, res) => {
    try {
      const doctorId = req.user._id || req.user.id;
      const { page = 1, limit = 10, status, startDate, endDate } = req.query;

      const query = { doctorId };

      if (status && status !== 'all') {
        query.status = status;
      }

      if (startDate || endDate) {
        query.appointmentDate = {};
        if (startDate) query.appointmentDate.$gte = new Date(startDate);
        if (endDate) query.appointmentDate.$lte = new Date(endDate);
      }

      const skip = (page - 1) * limit;
      const limitNum = parseInt(limit);

      const [histories, total] = await Promise.all([
        DoctorAppointmentHistory.find(query)
          .populate('patientId', 'name age gender phone email')
          .sort({ appointmentDate: -1 })
          .skip(skip)
          .limit(limitNum),
        DoctorAppointmentHistory.countDocuments(query)
      ]);

      res.status(200).json({
        success: true,
        data: histories,
        total,
        totalPages: Math.ceil(total / limitNum),
        currentPage: parseInt(page)
      });

    } catch (error) {
      console.error("Error fetching doctor history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch doctor history",
        error: error.message
      });
    }
  },

  // Complete appointment and move to history
  completeAppointment: async (req, res) => {
    try {
      const { appointmentId, completionNotes, completedBy } = req.body;
      const doctorId = req.user._id || req.user.id;

      if (!appointmentId) {
        return res.status(400).json({
          success: false,
          message: "Appointment ID is required"
        });
      }

      // Get appointment details from DoctorBooking
      const DoctorBooking = require('../models/DoctorBooking.js').default;
      const appointment = await DoctorBooking.findById(appointmentId);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found"
        });
      }

      // Verify doctor authorization
      if (appointment.doctor.id.toString() !== doctorId) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized to access this appointment"
        });
      }

      // Create history record
      const historyData = {
        appointmentId: appointment._id,
        doctorId: appointment.doctor.id,
        patientId: appointment.patient._id,
        patientInfo: {
          name: appointment.patient.name,
          age: appointment.patient.age,
          gender: appointment.patient.gender,
          phone: appointment.patient.phone,
          email: appointment.patient.email
        },
        appointmentDate: appointment.appointmentDate,
        appointmentTime: appointment.appointmentTime,
        consultationType: appointment.consultationType || 'general',
        status: 'completed',
        notes: completionNotes || 'Appointment completed successfully',
        actions: [{
          type: 'complete',
          timestamp: new Date(),
          details: {
            completedBy: completedBy || 'doctor',
            movedToHistory: true
          }
        }]
      };

      const history = await DoctorAppointmentHistory.createOrUpdateHistory(historyData);

      // Remove from DoctorBooking collection
      await DoctorBooking.findByIdAndDelete(appointmentId);

      res.status(200).json({
        success: true,
        message: "Appointment completed and moved to history successfully",
        data: history
      });

    } catch (error) {
      console.error("Error completing appointment:", error);
      res.status(500).json({
        success: false,
        message: "Failed to complete appointment",
        error: error.message
      });
    }
  },

  // Get patient appointment history
  getPatientHistory: async (req, res) => {
    try {
      const patientId = req.user._id || req.user.id;
      const { page = 1, limit = 10, status, startDate, endDate } = req.query;

      const query = { patientId };

      if (status && status !== 'all') {
        query.status = status;
      }

      if (startDate || endDate) {
        query.appointmentDate = {};
        if (startDate) query.appointmentDate.$gte = new Date(startDate);
        if (endDate) query.appointmentDate.$lte = new Date(endDate);
      }

      const skip = (page - 1) * limit;
      const limitNum = parseInt(limit);

      const [histories, total] = await Promise.all([
        DoctorAppointmentHistory.find(query)
          .populate('doctorId', 'firstName lastName specialization image')
          .sort({ appointmentDate: -1 })
          .skip(skip)
          .limit(limitNum),
        DoctorAppointmentHistory.countDocuments(query)
      ]);

      res.status(200).json({
        success: true,
        data: histories,
        total,
        totalPages: Math.ceil(total / limitNum),
        currentPage: parseInt(page)
      });

    } catch (error) {
      console.error("Error fetching patient history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch patient history",
        error: error.message
      });
    }
  },

  // Update prescription in history
  updatePrescription: async (req, res) => {
    try {
      const { appointmentId } = req.params;
      const { medicines, instructions } = req.body;
      const doctorId = req.user._id || req.user.id;

      if (!appointmentId) {
        return res.status(400).json({
          success: false,
          message: "Appointment ID is required"
        });
      }

      // Verify appointment exists and doctor has access
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment || appointment.doctorId.toString() !== doctorId) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found or unauthorized"
        });
      }

      const history = await DoctorAppointmentHistory.findOne({ appointmentId });
      if (!history) {
        return res.status(404).json({
          success: false,
          message: "No history found for this appointment"
        });
      }

      // Update prescription
      history.prescription = {
        medicines: medicines || [],
        instructions: instructions || '',
        issuedDate: new Date()
      };

      // Add prescription action to history
      history.actions.push({
        type: 'prescription',
        timestamp: new Date(),
        details: { medicinesCount: medicines?.length || 0 }
      });

      await history.save();

      res.status(200).json({
        success: true,
        message: "Prescription updated successfully",
        data: history
      });

    } catch (error) {
      console.error("Error updating prescription:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update prescription",
        error: error.message
      });
    }
  }
};