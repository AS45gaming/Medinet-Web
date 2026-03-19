import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import DoctorAppointmentHistory from '../models/DoctorAppointmentHistory.js';
import Appointment from '../models/AppointmentBooking.js';
import aiService from '../services/aiSocketService.js';
import { verifyToken } from '../config/jwt.js';

class DoctorAppointmentSocket {
  constructor(io) {
    this.io = io;
    this.connectedDoctors = new Map(); // doctorId -> socketId
    this.connectedPatients = new Map(); // patientId -> socketId
    this.activeCalls = new Map(); // sessionId -> call info
    this.activeChats = new Map(); // appointmentId -> chat info

    this.setupMiddleware();
    this.setupEventHandlers();
  }

  setupMiddleware() {
    // Authentication middleware for Socket.IO
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

        if (!token) {
          return next(new Error('Authentication token required'));
        }

        let decoded;
        try {
          decoded = verifyToken(token);
        } catch (err) {
          console.error('JWT verification failed in socket:', err.message);
          return next(new Error('Authentication failed'));
        }

        const role = decoded.role || socket.handshake.auth.role;
        console.log(`🔌 Socket Auth - User ID: ${decoded.id}, Role: ${role}`);

        if (role === 'doctor') {
          const doctor = await Doctor.findById(decoded.id);
          if (!doctor) {
            console.error(`❌ Doctor not found: ${decoded.id}`);
            return next(new Error('Doctor not found'));
          }
          socket.user = { ...decoded, type: 'doctor', id: decoded.id, model: doctor };
        } else if (role === 'patient') {
          const patient = await Patient.findById(decoded.id);
          if (!patient) {
            console.error(`❌ Patient not found: ${decoded.id}`);
            return next(new Error('Patient not found'));
          }
          socket.user = { ...decoded, type: 'patient', id: decoded.id, model: patient };
        } else if (role === 'provider' || role === 'admin') {
          // Allow providers and admins to connect
          socket.user = { ...decoded, type: role, id: decoded.id };
        } else {
          console.error(`❌ Invalid user role for user ID ${decoded.id}: ${role}`);
          return next(new Error('Invalid user role'));
        }

        next();
      } catch (error) {
        console.error('Socket authentication error:', error);
        next(new Error('Authentication failed'));
      }
    });
  }

  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`User connected: ${socket.user.type} - ${socket.user.id}`);

      // Store user connection
      if (socket.user.type === 'doctor') {
        this.connectedDoctors.set(socket.user.id, socket.id);
        socket.join(`doctor_${socket.user.id}`);
      } else if (socket.user.type === 'patient') {
        this.connectedPatients.set(socket.user.id, socket.id);
        socket.join(`patient_${socket.user.id}`);
      }

      // Handle appointment actions
      socket.on('appointment_action', async (data) => {
        try {
          const { appointmentId, action, details } = data;

          // Verify appointment exists and user has access
          const appointment = await Appointment.findById(appointmentId);
          if (!appointment) {
            socket.emit('error', { message: 'Appointment not found' });
            return;
          }

          // Verify authorization
          if (socket.user.type === 'doctor' && appointment.doctorId.toString() !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to appointment' });
            return;
          }

          if (socket.user.type === 'patient' && appointment.patient._id.toString() !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to appointment' });
            return;
          }

          // Create or update appointment history
          const historyData = {
            appointmentId,
            doctorId: appointment.doctorId,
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
            socketSessionId: socket.id
          };

          await DoctorAppointmentHistory.createOrUpdateHistory(historyData);

          // Notify the other party
          const recipientId = socket.user.type === 'doctor' ? appointment.patient._id : appointment.doctorId;
          const recipientType = socket.user.type === 'doctor' ? 'patient' : 'doctor';
          const recipientSocketId = recipientType === 'doctor' ?
            this.connectedDoctors.get(recipientId.toString()) :
            this.connectedPatients.get(recipientId.toString());

          if (recipientSocketId) {
            this.io.to(recipientSocketId).emit('appointment_action_notification', {
              appointmentId,
              action,
              senderName: socket.user.model.name || socket.user.model.firstName + ' ' + socket.user.model.lastName,
              timestamp: new Date()
            });
          }

          socket.emit('action_confirmed', { appointmentId, action, timestamp: new Date() });

        } catch (error) {
          console.error('Error handling appointment action:', error);
          socket.emit('error', { message: 'Failed to process appointment action' });
        }
      });

      // Handle audio call initiation
      socket.on('initiate_audio_call', async (data) => {
        try {
          const { appointmentId } = data;

          const appointment = await Appointment.findById(appointmentId);
          if (!appointment || appointment.doctorId.toString() !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized or appointment not found' });
            return;
          }

          const sessionId = `audio_${Date.now()}_${appointmentId}`;
          this.activeCalls.set(sessionId, {
            type: 'audio',
            appointmentId,
            doctorId: socket.user.id,
            patientId: appointment.patient._id,
            startTime: new Date(),
            status: 'initiated'
          });

          // Notify patient
          const patientSocketId = this.connectedPatients.get(appointment.patient._id.toString());
          if (patientSocketId) {
            this.io.to(patientSocketId).emit('incoming_audio_call', {
              sessionId,
              appointmentId,
              doctorName: socket.user.model.name || `${socket.user.model.firstName} ${socket.user.model.lastName}`,
              timestamp: new Date()
            });
          }

          socket.emit('call_initiated', { sessionId, appointmentId });

        } catch (error) {
          console.error('Error initiating audio call:', error);
          socket.emit('error', { message: 'Failed to initiate audio call' });
        }
      });

      // Handle video call initiation
      socket.on('initiate_video_call', async (data) => {
        try {
          const { appointmentId } = data;

          const appointment = await Appointment.findById(appointmentId);
          if (!appointment || appointment.doctorId.toString() !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized or appointment not found' });
            return;
          }

          const sessionId = `video_${Date.now()}_${appointmentId}`;
          this.activeCalls.set(sessionId, {
            type: 'video',
            appointmentId,
            doctorId: socket.user.id,
            patientId: appointment.patient._id,
            startTime: new Date(),
            status: 'initiated'
          });

          // Notify patient
          const patientSocketId = this.connectedPatients.get(appointment.patient._id.toString());
          if (patientSocketId) {
            this.io.to(patientSocketId).emit('incoming_video_call', {
              sessionId,
              appointmentId,
              doctorName: socket.user.model.name || `${socket.user.model.firstName} ${socket.user.model.lastName}`,
              timestamp: new Date()
            });
          }

          socket.emit('call_initiated', { sessionId, appointmentId });

        } catch (error) {
          console.error('Error initiating video call:', error);
          socket.emit('error', { message: 'Failed to initiate video call' });
        }
      });

      // Handle call response (accept/reject)
      socket.on('call_response', async (data) => {
        try {
          const { sessionId, response } = data;

          const callInfo = this.activeCalls.get(sessionId);
          if (!callInfo) {
            socket.emit('error', { message: 'Call session not found' });
            return;
          }

          // Verify user is part of this call
          if (socket.user.type === 'doctor' && callInfo.doctorId !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to call' });
            return;
          }

          if (socket.user.type === 'patient' && callInfo.patientId !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to call' });
            return;
          }

          const otherPartyId = socket.user.type === 'doctor' ? callInfo.patientId : callInfo.doctorId;
          const otherPartyType = socket.user.type === 'doctor' ? 'patient' : 'doctor';
          const otherPartySocketId = otherPartyType === 'doctor' ?
            this.connectedDoctors.get(otherPartyId.toString()) :
            this.connectedPatients.get(otherPartyId.toString());

          if (response === 'accept') {
            callInfo.status = 'connected';
            callInfo.connectTime = new Date();

            // Add to call history
            await DoctorAppointmentHistory.addCallHistory(callInfo.appointmentId, {
              type: callInfo.type,
              startTime: callInfo.startTime,
              status: 'connected',
              socketSessionId: sessionId
            });

            if (otherPartySocketId) {
              this.io.to(otherPartySocketId).emit('call_accepted', { sessionId });
            }
            socket.emit('call_accepted', { sessionId });

            // Join call room
            socket.join(sessionId);
            if (otherPartySocketId) {
              this.io.to(otherPartySocketId).sockets.join(sessionId);
            }

          } else if (response === 'reject') {
            callInfo.status = 'rejected';

            // Add to call history
            await DoctorAppointmentHistory.addCallHistory(callInfo.appointmentId, {
              type: callInfo.type,
              startTime: callInfo.startTime,
              endTime: new Date(),
              status: 'failed',
              socketSessionId: sessionId
            });

            if (otherPartySocketId) {
              this.io.to(otherPartySocketId).emit('call_rejected', { sessionId });
            }
            socket.emit('call_rejected', { sessionId });

            this.activeCalls.delete(sessionId);
          }

        } catch (error) {
          console.error('Error handling call response:', error);
          socket.emit('error', { message: 'Failed to process call response' });
        }
      });

      // Handle WebRTC signaling
      socket.on('webrtc_signal', (data) => {
        const { sessionId, signal, recipient } = data;

        // Forward signal to the other party in the call
        socket.to(sessionId).emit('webrtc_signal', {
          sessionId,
          signal,
          sender: socket.user.id
        });
      });

      // Handle chat messages
      socket.on('chat_message', async (data) => {
        try {
          const { appointmentId, message, messageType = 'text', enableAI = false } = data;

          const appointment = await Appointment.findById(appointmentId);
          if (!appointment) {
            socket.emit('error', { message: 'Appointment not found' });
            return;
          }

          // Verify user is part of this appointment
          if (socket.user.type === 'doctor' && appointment.doctorId.toString() !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to appointment' });
            return;
          }

          if (socket.user.type === 'patient' && appointment.patient._id.toString() !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to appointment' });
            return;
          }

          const messageData = {
            senderId: socket.user.id,
            senderType: socket.user.type,
            message,
            messageType,
            timestamp: new Date(),
            socketSessionId: socket.id
          };

          // Add to message history
          await DoctorAppointmentHistory.addMessageHistory(appointmentId, messageData);

          // AI Analysis for patient messages
          let aiAnalysis = null;
          if (enableAI && socket.user.type === 'patient') {
            try {
              // Detect emergency
              const emergencyLevel = await aiService.detectEmergency(message);

              if (emergencyLevel === 'EMERGENCY') {
                // Notify doctor immediately
                const doctorSocketId = this.connectedDoctors.get(appointment.doctorId.toString());
                if (doctorSocketId) {
                  this.io.to(doctorSocketId).emit('emergency_alert', {
                    appointmentId,
                    message,
                    patientName: appointment.patient.name,
                    timestamp: new Date()
                  });
                }
              }

              // Analyze symptoms
              const symptomAnalysis = await aiService.analyzeSymptoms(message, {
                appointmentType: appointment.type,
                patientAge: appointment.patient.age,
                patientGender: appointment.patient.gender
              });

              aiAnalysis = {
                emergencyLevel,
                symptomAnalysis,
                healthTips: await aiService.generateHealthTips(
                  { reasonForVisit: appointment.reasonForVisit },
                  { age: appointment.patient.age, gender: appointment.patient.gender }
                )
              };

              // Send AI insights to doctor
              const doctorSocketId = this.connectedDoctors.get(appointment.doctorId.toString());
              if (doctorSocketId) {
                this.io.to(doctorSocketId).emit('ai_insights', {
                  appointmentId,
                  patientMessage: message,
                  analysis: aiAnalysis,
                  timestamp: new Date()
                });
              }
            } catch (error) {
              console.error('Error in AI analysis:', error);
            }
          }

          // Forward message to the other party
          const recipientId = socket.user.type === 'doctor' ? appointment.patient._id : appointment.doctorId;
          const recipientType = socket.user.type === 'doctor' ? 'patient' : 'doctor';
          const recipientSocketId = recipientType === 'doctor' ?
            this.connectedDoctors.get(recipientId.toString()) :
            this.connectedPatients.get(recipientId.toString());

          const messageWithSender = {
            ...messageData,
            senderName: socket.user.model.name || `${socket.user.model.firstName} ${socket.user.model.lastName}`,
            aiAnalysis: socket.user.type === 'patient' ? aiAnalysis : null
          };

          if (recipientSocketId) {
            this.io.to(recipientSocketId).emit('chat_message', messageWithSender);
          }

          socket.emit('message_sent', messageWithSender);

        } catch (error) {
          console.error('Error handling chat message:', error);
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      // Handle end call
      socket.on('end_call', async (data) => {
        try {
          const { sessionId, generateSummary = false } = data;

          const callInfo = this.activeCalls.get(sessionId);
          if (!callInfo) {
            socket.emit('error', { message: 'Call session not found' });
            return;
          }

          // Verify user is part of this call
          if (socket.user.type === 'doctor' && callInfo.doctorId !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to call' });
            return;
          }

          if (socket.user.type === 'patient' && callInfo.patientId !== socket.user.id) {
            socket.emit('error', { message: 'Unauthorized access to call' });
            return;
          }

          const endTime = new Date();
          const duration = Math.floor((endTime - callInfo.startTime) / 1000); // in seconds

          // Update call history
          await DoctorAppointmentHistory.addCallHistory(callInfo.appointmentId, {
            type: callInfo.type,
            startTime: callInfo.startTime,
            endTime,
            duration,
            status: 'ended',
            socketSessionId: sessionId
          });

          // Generate AI call summary if requested
          let aiSummary = null;
          if (generateSummary && socket.user.type === 'doctor') {
            try {
              // Get message history for this appointment
              const history = await DoctorAppointmentHistory.findOne({ appointmentId: callInfo.appointmentId });
              if (history && history.messageHistory.length > 0) {
                const transcript = history.messageHistory
                  .map(msg => `${msg.senderType}: ${msg.message}`)
                  .join('\n');

                const appointment = await Appointment.findById(callInfo.appointmentId);
                aiSummary = await aiService.generateCallSummary(transcript, {
                  type: appointment.type,
                  reasonForVisit: appointment.reasonForVisit,
                  patientInfo: appointment.patient
                });

                // Send summary to doctor
                socket.emit('call_summary', {
                  sessionId,
                  summary: aiSummary,
                  duration
                });
              }
            } catch (error) {
              console.error('Error generating AI call summary:', error);
            }
          }

          // Notify other party
          socket.to(sessionId).emit('call_ended', { sessionId, duration, aiSummary });
          socket.emit('call_ended', { sessionId, duration });

          // Clean up
          this.activeCalls.delete(sessionId);
          socket.leave(sessionId);

        } catch (error) {
          console.error('Error ending call:', error);
          socket.emit('error', { message: 'Failed to end call' });
        }
      });

      // Handle AI prescription suggestions
      socket.on('get_prescription_suggestions', async (data) => {
        try {
          const { appointmentId, symptoms, doctorNotes } = data;

          if (socket.user.type !== 'doctor') {
            socket.emit('error', { message: 'Only doctors can request prescription suggestions' });
            return;
          }

          const appointment = await Appointment.findById(appointmentId);
          if (!appointment || appointment.doctorId.toString() !== socket.user.id) {
            socket.emit('error', { message: 'Appointment not found or unauthorized' });
            return;
          }

          const suggestions = await aiService.suggestPrescription(
            symptoms || [],
            appointment.patient,
            doctorNotes || ''
          );

          socket.emit('prescription_suggestions', {
            appointmentId,
            suggestions,
            timestamp: new Date(),
            disclaimer: 'These are AI-generated suggestions. Use clinical judgment before prescribing.'
          });

        } catch (error) {
          console.error('Error getting prescription suggestions:', error);
          socket.emit('error', { message: 'Failed to get prescription suggestions' });
        }
      });

      // Handle message translation
      socket.on('translate_message', async (data) => {
        try {
          const { message, targetLanguage, sourceLanguage = 'auto' } = data;

          const translatedMessage = await aiService.translateMessage(
            message,
            targetLanguage,
            sourceLanguage
          );

          socket.emit('message_translated', {
            originalMessage: message,
            translatedMessage,
            targetLanguage,
            sourceLanguage,
            timestamp: new Date()
          });

        } catch (error) {
          console.error('Error translating message:', error);
          socket.emit('error', { message: 'Failed to translate message' });
        }
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.user.type} - ${socket.user.id}`);

        // Remove from connected users
        if (socket.user.type === 'doctor') {
          this.connectedDoctors.delete(socket.user.id);
        } else if (socket.user.type === 'patient') {
          this.connectedPatients.delete(socket.user.id);
        }

        // Handle active calls cleanup
        for (const [sessionId, callInfo] of this.activeCalls.entries()) {
          if ((socket.user.type === 'doctor' && callInfo.doctorId === socket.user.id) ||
            (socket.user.type === 'patient' && callInfo.patientId === socket.user.id)) {

            // End the call due to disconnection
            const endTime = new Date();
            const duration = Math.floor((endTime - callInfo.startTime) / 1000);

            DoctorAppointmentHistory.addCallHistory(callInfo.appointmentId, {
              type: callInfo.type,
              startTime: callInfo.startTime,
              endTime,
              duration,
              status: 'ended',
              socketSessionId: sessionId
            }).catch(err => console.error('Error updating call history on disconnect:', err));

            // Notify other party
            socket.to(sessionId).emit('call_disconnected', { sessionId, reason: 'user_disconnected' });

            this.activeCalls.delete(sessionId);
            break;
          }
        }
      });
    });
  }

  // Method to get connected users count
  getConnectedUsersCount() {
    return {
      doctors: this.connectedDoctors.size,
      patients: this.connectedPatients.size,
      activeCalls: this.activeCalls.size
    };
  }

  // Method to get active calls info
  getActiveCalls() {
    return Array.from(this.activeCalls.entries()).map(([sessionId, callInfo]) => ({
      sessionId,
      ...callInfo
    }));
  }
}

export default DoctorAppointmentSocket;
