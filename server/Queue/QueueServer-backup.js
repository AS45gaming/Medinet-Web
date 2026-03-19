import express, { json } from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import { Queue } from '../models/Queue.js';
import Appointment from '../Hospital-Appointment/AppointmentModels/Appointment.js';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/medinet';
mongoose.connect(MONGODB_URI);

// Appointment model for queue management
const AppointmentSchema = new mongoose.Schema({
  patient: {
    name: String,
    phone: String,
    email: String
  },
  doctor: {
    id: String,
    name: String
  },
  hospital: {
    name: String
  },
  queueNumber: Number,
  date: Date,
  time: String,
  status: {
    type: String,
    enum: ['Booked', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Booked'
  },
  patientId: String,
  hospitalId: String
}, { collection: 'hospital_appointments', timestamps: true });

const Appointment = mongoose.model('Appointment', AppointmentSchema);

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3024",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(json());

// Queue Service
class QueueService {
  constructor() {
    this.patients = [];
    this.currentToken = 0;
    this.nextToken = 1;
    this.breaks = [];
    this.isOnBreak = false;
  }

  getQueueState() {
    return {
      patients: [...this.patients],
      currentToken: this.currentToken,
      nextToken: this.nextToken,
      breaks: [...this.breaks],
      isOnBreak: this.isOnBreak
    };
  }

  addPatient(name) {
    const patient = {
      id: `patient_${Date.now()}`,
      name,
      token: this.nextToken++,
      status: 'waiting',
      appointmentTime: new Date()
    };

    this.patients.push(patient);
    return patient;
  }

  callNext() {
    if (this.isOnBreak) {
      throw new Error('Cannot call next patient while on break');
    }

    const waitingPatient = this.patients.find(p => p.status === 'waiting');
    if (!waitingPatient) {
      throw new Error('No patients in queue');
    }

    // Update current patient to in-progress
    waitingPatient.status = 'in-progress';
    this.currentToken = waitingPatient.token;
    
    return waitingPatient;
  }

  markCompleted(patientId) {
    const patient = this.patients.find(p => p.id === patientId);
    if (patient) {
      patient.status = 'completed';
    }
  }

  markNoShow(patientId) {
    const patient = this.patients.find(p => p.id === patientId);
    if (patient) {
      patient.status = 'no-show';
    }
  }

  addBreak(type, duration) {
    const breakItem = {
      id: `break_${Date.now()}`,
      type,
      startTime: new Date(),
      duration,
      isActive: true
    };

    this.breaks.push(breakItem);
    this.isOnBreak = true;
  }

  endBreak() {
    const activeBreak = this.breaks.find(b => b.isActive);
    if (activeBreak) {
      activeBreak.isActive = false;
      activeBreak.endTime = new Date();
      this.isOnBreak = false;
    }
  }

  resetQueue() {
    this.patients = [];
    this.currentToken = 0;
    this.nextToken = 1;
    this.breaks = [];
    this.isOnBreak = false;
    console.log('Queue reset to initial state');
  }

  getPatientQueue() {
    return this.patients.filter(p => p.status === 'waiting');
  }

  getCurrentToken() {
    return this.currentToken;
  }
}

let queueService = new QueueService();

// Socket.IO Connection Handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Doctor joins
  socket.on('doctor:join', () => {
    socket.join('doctors');
    socket.emit('queue:update', queueService.getQueueState());
    console.log('Doctor joined');
  });

  // Patient joins
  socket.on('patient:join', () => {
    socket.join('patients');
    const queueState = queueService.getQueueState();
    socket.emit('queue:update', queueState);
    console.log('Patient joined');
  });

  // Add new patient
  socket.on('doctor:add-patient', (data) => {
    try {
      const patient = queueService.addPatient(data.name);
      const queueState = queueService.getQueueState();
      
      io.to('doctors').emit('queue:update', queueState);
      io.to('patients').emit('queue:update', queueState);
      io.to('patients').emit('patient:token-update', { 
        currentToken: queueState.currentToken 
      });
      
      console.log(`Patient added: ${data.name}, Token: ${patient.token}`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Call next patient
  socket.on('doctor:call-next', () => {
    try {
      const patient = queueService.callNext();
      const queueState = queueService.getQueueState();
      
      io.to('doctors').emit('queue:update', queueState);
      io.to('patients').emit('queue:update', queueState);
      io.to('patients').emit('patient:token-update', { 
        currentToken: queueState.currentToken 
      });
      
      console.log(`Called next patient: ${patient?.name}, Token: ${patient?.token}`);
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Mark patient as completed
  socket.on('doctor:mark-completed', (data) => {
    queueService.markCompleted(data.patientId);
    const queueState = queueService.getQueueState();
    
    io.to('doctors').emit('queue:update', queueState);
    io.to('patients').emit('queue:update', queueState);
    
    console.log(`Patient ${data.patientId} marked as completed`);
  });

  // Mark patient as no-show
  socket.on('doctor:mark-no-show', (data) => {
    queueService.markNoShow(data.patientId);
    const queueState = queueService.getQueueState();
    
    io.to('doctors').emit('queue:update', queueState);
    io.to('patients').emit('queue:update', queueState);
    
    console.log(`Patient ${data.patientId} marked as no-show`);
  });

  // Add break
  socket.on('doctor:add-break', (data) => {
    queueService.addBreak(data.type, data.duration);
    const queueState = queueService.getQueueState();
    
    io.to('doctors').emit('queue:update', queueState);
    io.to('patients').emit('queue:update', queueState);
    io.to('patients').emit('patient:token-update', { 
      currentToken: queueState.currentToken,
      isOnBreak: true
    });
    
    console.log(`${data.type} break started for ${data.duration} minutes`);
  });

  // End break
  socket.on('doctor:end-break', () => {
    queueService.endBreak();
    const queueState = queueService.getQueueState();
    
    io.to('doctors').emit('queue:update', queueState);
    io.to('patients').emit('queue:update', queueState);
    
    console.log('Break ended');
  });

  // Reset queue - NEW EVENT
  socket.on('doctor:reset-queue', () => {
    try {
      queueService.resetQueue();
      const queueState = queueService.getQueueState();
      
      // Broadcast to all connected clients
      io.to('doctors').emit('queue:update', queueState);
      io.to('patients').emit('queue:update', queueState);
      io.to('patients').emit('patient:token-update', { 
        currentToken: queueState.currentToken 
      });
      
      console.log('Queue reset by doctor');
    } catch (error) {
      socket.emit('error', { message: error.message });
    }
  });

  // Get queue state
  socket.on('get-queue', () => {
    socket.emit('queue:update', queueService.getQueueState());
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

const PORT = process.env.PORT || 3046;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});