import express, { json } from 'express';
import dotenv from 'dotenv';
dotenv.config();
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import { Queue } from '../models/Queue.js';
import Appointment from '../Hospital-Appointment/AppointmentModels/Appointment.js';

// MongoDB connection
const MONGODB_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/medinet';
mongoose.connect(MONGODB_URI);

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5172",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(json());

// Database-backed Queue Service
class QueueService {
  constructor() {
    this.currentToken = 0;
    this.nextToken = 1;
    this.isOnBreak = false;
    this.hospitalId = 'default_hospital'; // You can make this configurable
  }

  async getQueueState(doctorId = 'default_doctor') {
    try {
      // Force fresh database query - no caching
      console.log(`🔄 Fetching FRESH queue data for doctor ${doctorId} from database...`);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

      const query = {
        date: { $gte: today, $lt: tomorrow },
        status: { $in: ['confirmed', 'arrived', 'in-queue', 'consulting', 'in-progress', 'completed'] }
      };

      if (doctorId && doctorId !== 'all') {
        query['doctor.id'] = doctorId;
      }

      // Get appointments from hospital_appointments collection using Appointment model
      const appointments = await Appointment.find(query).sort({ queueNumber: 1 });

      console.log(`📊 Found ${appointments.length} appointments for ${doctorId}`);

      // Transform to patient format
      const patients = appointments.map(apt => ({
        id: apt._id.toString(),
        name: apt.patient?.name || 'Unknown Patient',
        token: apt.queueNumber || 0,
        status: (apt.status === 'confirmed' || apt.status === 'arrived' || apt.status === 'in-queue') ? 'waiting' :
          (apt.status === 'consulting' || apt.status === 'in-progress') ? 'in-progress' :
            apt.status === 'completed' ? 'completed' : 'waiting',
        appointmentTime: apt.time || new Date()
      }));

      // Find current token (in-progress appointment for THIS doctor)
      const currentPatient = patients.find(p => p.status === 'in-progress');
      const currentToken = currentPatient ? currentPatient.token : 0;

      // Find next token (highest token + 1)
      const maxToken = patients.length > 0 ? Math.max(...patients.map(p => p.token)) : 0;
      const nextToken = maxToken + 1;

      const result = {
        patients,
        currentToken: currentToken,
        nextToken: nextToken,
        isOnBreak: this.isOnBreak
      };

      console.log(`✅ Real-time queue state for ${doctorId}:`, {
        patientsCount: patients.length,
        currentToken,
        nextToken
      });

      return result;
    } catch (error) {
      console.error(`❌ Error getting queue state for ${doctorId}:`, error);
      return {
        patients: [],
        currentToken: 0,
        nextToken: 1,
        isOnBreak: false
      };
    }
  }

  async addPatient(name, patientId = null) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

      // Get next queue number using Appointment model
      const lastAppointment = await Appointment.findOne({
        date: { $gte: today, $lt: tomorrow },
        queueNumber: { $exists: true }
      }).sort({ queueNumber: -1 });

      const nextQueueNumber = lastAppointment ? lastAppointment.queueNumber + 1 : 1;

      // Create appointment using Appointment model
      const newAppointment = new Appointment({
        patient: {
          name: name,
          phone: '',
          email: ''
        },
        doctor: {
          id: 'default_doctor',
          name: 'Available Doctor'
        },
        hospital: {
          name: 'Default Hospital'
        },
        queueNumber: nextQueueNumber,
        date: new Date(),
        time: new Date().toTimeString().slice(0, 5),
        status: 'confirmed',
        patientId: patientId || `patient_${Date.now()}`,
        hospitalId: this.hospitalId
      });

      const result = await newAppointment.save();

      const patient = {
        id: result._id.toString(),
        name: name,
        token: nextQueueNumber,
        status: 'waiting',
        appointmentTime: result.time
      };

      return patient;
    } catch (error) {
      console.error('Error adding patient:', error);
      throw error;
    }
  }

  async callNext() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

      // Find first waiting patient using Appointment model
      const waitingPatient = await Appointment.findOne({
        date: { $gte: today, $lt: tomorrow },
        status: { $in: ['confirmed', 'arrived', 'in-queue'] }
      }).sort({ queueNumber: 1 });

      if (!waitingPatient) {
        throw new Error('No patients in queue');
      }

      // Update to Consulting
      waitingPatient.status = 'consulting';
      await waitingPatient.save();

      this.currentToken = waitingPatient.queueNumber;

      return {
        id: waitingPatient._id.toString(),
        name: waitingPatient.patient.name,
        token: waitingPatient.queueNumber,
        status: 'in-progress'
      };
    } catch (error) {
      console.error('Error calling next patient:', error);
      throw error;
    }
  }

  async markCompleted(patientId) {
    try {
      await Appointment.findOneAndUpdate(
        { _id: new mongoose.Types.ObjectId(patientId) },
        { $set: { status: 'completed' } }
      );
    } catch (error) {
      console.error('Error marking completed:', error);
    }
  }

  async markNoShow(patientId) {
    try {
      await Appointment.findOneAndUpdate(
        { _id: new mongoose.Types.ObjectId(patientId) },
        { $set: { status: 'cancelled' } }
      );
    } catch (error) {
      console.error('Error marking no-show:', error);
    }
  }

  addBreak(type, duration) {
    this.isOnBreak = true;
    console.log(`Break started: ${type} for ${duration} minutes`);
  }

  endBreak() {
    this.isOnBreak = false;
    console.log('Break ended');
  }

  async resetQueue() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

      await Appointment.updateMany(
        {
          date: { $gte: today, $lt: tomorrow },
          status: { $in: ['confirmed', 'arrived', 'in-queue', 'consulting', 'in-progress'] }
        },
        { $set: { status: 'completed' } }
      );

      this.currentToken = 0;
      this.nextToken = 1;
      this.isOnBreak = false;
      console.log('Queue reset to initial state');
    } catch (error) {
      console.error('Error resetting queue:', error);
    }
  }
}

let queueService = new QueueService();

// Socket.IO Connection Handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Doctor joins
  socket.on('doctor:join', async (data) => {
    const doctorId = data?.doctorId || 'default_doctor';
    socket.join(`doctor-room-${doctorId}`);
    const queueState = await queueService.getQueueState(doctorId);
    socket.emit('queue:update', queueState);
    console.log(`Doctor ${doctorId} joined`);
  });

  // Patient joins
  socket.on('patient:join', async (data) => {
    const doctorId = data?.doctorId || 'default_doctor';
    socket.join(`patient-room-${doctorId}`);
    const queueState = await queueService.getQueueState(doctorId);
    socket.emit('queue:update', queueState);
    console.log(`Patient for doctor ${doctorId} joined`);
  });

  // Add new patient
  socket.on('doctor:add-patient', async (data) => {
    try {
      const doctorId = data.doctorId || 'default_doctor';
      const patient = await queueService.addPatient(data.name, data.patientId);
      const queueState = await queueService.getQueueState(doctorId);

      io.to(`doctor-room-${doctorId}`).emit('queue:update', queueState);
      io.to(`patient-room-${doctorId}`).emit('queue:update', queueState);
      io.to(`patient-room-${doctorId}`).emit('patient:token-update', {
        currentToken: queueState.currentToken
      });

      console.log(`Patient added for ${doctorId}: ${data.name}, Token: ${patient.token}`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Call next patient
  socket.on('doctor:call-next', async (data) => {
    try {
      const doctorId = data?.doctorId || 'default_doctor';
      const patient = await queueService.callNext();
      const queueState = await queueService.getQueueState(doctorId);

      io.to(`doctor-room-${doctorId}`).emit('queue:update', queueState);
      io.to(`patient-room-${doctorId}`).emit('queue:update', queueState);
      io.to(`patient-room-${doctorId}`).emit('patient:token-update', {
        currentToken: queueState.currentToken
      });

      console.log(`Called next patient for ${doctorId}: ${patient?.name}, Token: ${patient?.token}`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Mark patient as completed
  socket.on('doctor:mark-completed', async (data) => {
    const doctorId = data.doctorId || 'default_doctor';
    await queueService.markCompleted(data.patientId);
    const queueState = await queueService.getQueueState(doctorId);

    io.to(`doctor-room-${doctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${doctorId}`).emit('queue:update', queueState);

    console.log(`Patient ${data.patientId} marked as completed for ${doctorId}`);
  });

  // Mark patient as no-show
  socket.on('doctor:mark-no-show', async (data) => {
    const doctorId = data.doctorId || 'default_doctor';
    await queueService.markNoShow(data.patientId);
    const queueState = await queueService.getQueueState(doctorId);

    io.to(`doctor-room-${doctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${doctorId}`).emit('queue:update', queueState);

    console.log(`Patient ${data.patientId} marked as no-show for ${doctorId}`);
  });

  // Add break
  socket.on('doctor:add-break', async (data) => {
    const doctorId = data.doctorId || 'default_doctor';
    queueService.addBreak(data.type, data.duration);
    const queueState = await queueService.getQueueState(doctorId);

    io.to(`doctor-room-${doctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${doctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${doctorId}`).emit('patient:token-update', {
      currentToken: queueState.currentToken,
      isOnBreak: true
    });

    console.log(`${data.type} break started for ${doctorId} for ${data.duration} minutes`);
  });

  // End break
  socket.on('doctor:end-break', async (data) => {
    const doctorId = data?.doctorId || 'default_doctor';
    queueService.endBreak();
    const queueState = await queueService.getQueueState(doctorId);

    io.to(`doctor-room-${doctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${doctorId}`).emit('queue:update', queueState);

    console.log(`Break ended for ${doctorId}`);
  });

  // Reset queue - NEW EVENT
  socket.on('doctor:reset-queue', async (data) => {
    try {
      const doctorId = data?.doctorId || 'default_doctor';
      await queueService.resetQueue();
      const queueState = await queueService.getQueueState(doctorId);

      // Broadcast to doctor and their patients
      io.to(`doctor-room-${doctorId}`).emit('queue:update', queueState);
      io.to(`patient-room-${doctorId}`).emit('queue:update', queueState);
      io.to(`patient-room-${doctorId}`).emit('patient:token-update', {
        currentToken: queueState.currentToken
      });

      console.log(`Queue reset by doctor ${doctorId}`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });
  // Get queue state
  socket.on('get-queue', async (data) => {
    const doctorId = data?.doctorId || 'default_doctor';
    const queueState = await queueService.getQueueState(doctorId);
    socket.emit('queue:update', queueState);
  });

  // Patient token validation
  socket.on('patient:token-validated', async (data) => {
    console.log(`Patient token validated: ${data.token}`);
    // Optional: Track which patients are actively monitoring
    socket.join(`token-${data.token}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// REST API Endpoints for Queue Management
app.get('/api/queue/:doctorId/:date', async (req, res) => {
  try {
    const { doctorId, date } = req.params;

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      'doctor.id': doctorId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    }).sort({ queueNumber: 1 });

    const queueData = appointments.map(apt => ({
      id: apt.patientId,
      name: apt.patient.name,
      queueNumber: apt.queueNumber,
      status: apt.status,
      appointmentTime: apt.time,
      phone: apt.patient.phone
    }));

    res.json({
      success: true,
      data: queueData,
      doctorId,
      date
    });

  } catch (error) {
    console.error('Get queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching queue'
    });
  }
});

app.put('/api/queue/update-status', async (req, res) => {
  try {
    const { patientId, status } = req.body;

    if (!patientId || !status) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID and status are required'
      });
    }

    const appointment = await Appointment.findOne({ patientId });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    appointment.status = status;
    await appointment.save();

    // Emit real-time update
    io.to('doctors').emit('queue:status-update', {
      patientId,
      status,
      queueNumber: appointment.queueNumber
    });

    io.to('patients').emit('queue:status-update', {
      patientId,
      status,
      queueNumber: appointment.queueNumber
    });

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: appointment
    });

  } catch (error) {
    console.error('Update queue status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating status'
    });
  }
});


// ESP32 QR Code Scan Endpoint - Adds patient to queue after QR scan
app.post('/api/scanQR', async (req, res) => {
  try {
    const { appointmentId, patientId, token, name, doctorId } = req.body;

    console.log('📱 ESP32 QR Scan received:', { appointmentId, patientId, token, name, doctorId });

    if (!appointmentId && !patientId) {
      return res.status(400).json({
        success: false,
        message: 'appointmentId or patientId is required'
      });
    }

    // Find the appointment
    let appointment;
    if (appointmentId) {
      appointment = await Appointment.findOne({ appointmentId });
    } else if (patientId) {
      appointment = await Appointment.findOne({ patientId });
    }

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Update appointment status to 'arrived' or 'in-queue'
    appointment.status = 'in-queue';
    appointment.arrivedAt = new Date();
    await appointment.save();

    const targetDoctorId = doctorId || appointment.doctor?.id || 'doctor_001';

    // Get updated queue state
    const queueState = await queueService.getQueueState(targetDoctorId);

    // Emit real-time updates
    io.to(`doctor-room-${targetDoctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${targetDoctorId}`).emit('queue:update', queueState);
    io.emit('esp32:patient-added', {
      appointmentId: appointment.appointmentId,
      patientName: appointment.patient?.name || name,
      token: appointment.queueNumber || token,
      status: 'in-queue',
      doctorId: targetDoctorId
    });

    res.json({
      success: true,
      message: 'Patient added to queue via QR scan',
      data: {
        appointmentId: appointment.appointmentId,
        patientName: appointment.patient?.name || name,
        token: appointment.queueNumber || token,
        status: 'in-queue',
        doctorId: targetDoctorId,
        queuePosition: queueState.patients.filter(p => p.status === 'waiting').length
      }
    });

  } catch (error) {
    console.error('❌ QR Scan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during QR scan'
    });
  }
});

// Patient Position Endpoint - For patient to check their position
app.get('/api/patientQueue/:id', async (req, res) => {
  try {
    const patientId = req.params.id;
    const { doctorId } = req.query;

    console.log('📍 Patient position check:', patientId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const query = {
      date: { $gte: today, $lt: tomorrow },
      $or: [
        { patientId: patientId },
        { 'patient.phone': patientId },
        { appointmentId: patientId }
      ]
    };

    if (doctorId) {
      query['doctor.id'] = doctorId;
    }

    const appointment = await Appointment.findOne(query);

    if (!appointment) {
      return res.json({
        success: false,
        message: 'Not in queue',
        position: null,
        peopleAhead: null
      });
    }

    // Get queue position
    const targetDoctorId = doctorId || appointment.doctor?.id || 'doctor_001';
    const queueState = await queueService.getQueueState(targetDoctorId);

    const waitingPatients = queueState.patients.filter(p => p.status === 'waiting');
    const patientIndex = waitingPatients.findIndex(p =>
      p.id === appointment._id.toString() || p.token === appointment.queueNumber
    );

    const position = patientIndex >= 0 ? patientIndex + 1 : null;
    const peopleAhead = patientIndex >= 0 ? patientIndex : null;

    res.json({
      success: true,
      position: position,
      peopleAhead: peopleAhead,
      currentToken: queueState.currentToken,
      patientToken: appointment.queueNumber,
      status: appointment.status,
      estimatedWaitMinutes: peopleAhead !== null ? peopleAhead * 15 : null,
      doctorId: targetDoctorId
    });

  } catch (error) {
    console.error('❌ Patient position error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching position'
    });
  }
});

// ESP32 Display API - Get current queue for display
app.get('/api/esp32/queue', async (req, res) => {
  try {
    const { doctorId } = req.query;
    const targetDoctorId = doctorId || 'doctor_001';

    const queueState = await queueService.getQueueState(targetDoctorId);

    // Format for ESP32 display (simplified)
    const esp32Data = {
      currentToken: queueState.currentToken,
      nextToken: queueState.nextToken,
      waitingCount: queueState.patients.filter(p => p.status === 'waiting').length,
      currentPatient: queueState.patients.find(p => p.status === 'in-progress') || null,
      waitingPatients: queueState.patients
        .filter(p => p.status === 'waiting')
        .slice(0, 5) // Show only first 5 for display
        .map(p => ({
          token: p.token,
          name: p.name
        })),
      isOnBreak: queueState.isOnBreak,
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      data: esp32Data
    });

  } catch (error) {
    console.error('❌ ESP32 queue error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ESP32 - Call Next Patient (alternative endpoint for hardware)
app.post('/api/esp32/nextPatient', async (req, res) => {
  try {
    const { doctorId } = req.body;
    const targetDoctorId = doctorId || 'doctor_001';

    console.log('🔔 ESP32 calling next patient for doctor:', targetDoctorId);

    const patient = await queueService.callNext();
    const queueState = await queueService.getQueueState(targetDoctorId);

    // Emit updates
    io.to(`doctor-room-${targetDoctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${targetDoctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${targetDoctorId}`).emit('patient:token-update', {
      currentToken: queueState.currentToken
    });
    io.emit('esp32:next-called', {
      currentToken: queueState.currentToken,
      patient: patient,
      doctorId: targetDoctorId
    });

    res.json({
      success: true,
      message: 'Next patient called',
      data: {
        currentToken: queueState.currentToken,
        patient: patient
      }
    });

  } catch (error) {
    console.error('❌ Next patient error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'No patients in queue'
    });
  }
});

// ESP32 - Complete Consultation
app.post('/api/esp32/complete', async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;
    const targetDoctorId = doctorId || 'doctor_001';

    console.log('✅ ESP32 marking consultation complete:', patientId);

    await queueService.markCompleted(patientId);
    const queueState = await queueService.getQueueState(targetDoctorId);

    // Emit updates
    io.to(`doctor-room-${targetDoctorId}`).emit('queue:update', queueState);
    io.to(`patient-room-${targetDoctorId}`).emit('queue:update', queueState);
    io.emit('esp32:consultation-complete', {
      patientId: patientId,
      doctorId: targetDoctorId
    });

    res.json({
      success: true,
      message: 'Consultation completed'
    });

  } catch (error) {
    console.error('❌ Complete error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Health check endpoint for ESP32
app.get('/api/esp32/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    timestamp: new Date().toISOString(),
    server: 'Medinet Queue Server'
  });
});

const PORT = process.env.QUEUE_PORT || 3046;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});