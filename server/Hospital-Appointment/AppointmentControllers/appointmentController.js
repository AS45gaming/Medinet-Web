import Appointment from '../AppointmentModels/Appointment.js';
import { odishaDoctors, getDoctorById } from '../Data/odishadata.js';
import { body, validationResult } from 'express-validator';
import nodemailer from 'nodemailer';
import QRCode from 'qrcode';
import crypto from 'crypto';

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const generateAppointmentId = () => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `APT${timestamp.slice(-6)}${random}`;
};

const generateQueueNumber = async (doctorId, appointmentDate) => {
  try {
    const startOfDay = new Date(appointmentDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(appointmentDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingAppointmentsCount = await Appointment.countDocuments({
      'doctor.id': doctorId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      status: { $in: ['pending', 'confirmed', 'Booked'] }
    });

    return existingAppointmentsCount + 1;
  } catch (error) {
    console.error('Error generating queue number:', error);
    return 1; // Fallback to 1 if there's an error
  }
};

const encryptQRData = (data) => {
  const algorithm = 'aes-256-cbc';
  const key = Buffer.from(process.env.QR_ENCRYPTION_KEY || 'medinet-secret-key-2025-secure-encryption-key', 'utf8').slice(0, 32);
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return iv.toString('hex') + ':' + encrypted;
};

const generateTokenNumber = async (date, timeSlot, doctorId, hospitalName) => {
  const appointments = await Appointment.find({
    date: new Date(date),
    time: timeSlot,
    'doctor.id': doctorId,
    'hospital.name': hospitalName,
    status: { $in: ['confirmed', 'booked', 'Booked'] },
    tokenNumber: { $exists: true, $ne: null }
  });
  return appointments.length + 1;
};


export const getAppointmentsByHospital = async (req, res) => {
  try {
    const { hospitalName } = req.params;

    if (!hospitalName) {
      return res.status(400).json({
        success: false,
        message: 'Hospital name is required'
      });
    }

    console.log(`🏥 Fetching appointments for hospital: ${hospitalName}`);

    // Decode URL encoded hospital name
    const decodedHospitalName = decodeURIComponent(hospitalName);

    // Find appointments by hospital name (case-insensitive)
    const appointments = await Appointment.find({
      'hospital.name': {
        $regex: new RegExp(decodedHospitalName, 'i')
      }
    })
      .sort({ date: -1, createdAt: -1 })
      .limit(100); // Limit for performance

    console.log(`✅ Found ${appointments.length} appointments for hospital: ${decodedHospitalName}`);

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
      hospital: decodedHospitalName
    });

  } catch (error) {
    console.error('❌ Get appointments by hospital error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching hospital appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};


export const getHospitalDashboardStats = async (req, res) => {
  try {
    const { hospitalName } = req.params;

    if (!hospitalName) {
      return res.status(400).json({
        success: false,
        message: 'Hospital name is required'
      });
    }

    const decodedHospitalName = decodeURIComponent(hospitalName);

    // Get all appointments for the hospital
    const appointments = await Appointment.find({
      'hospital.name': {
        $regex: new RegExp(decodedHospitalName, 'i')
      }
    });

    // Calculate statistics
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const stats = {
      totalAppointments: appointments.length,
      pendingAppointments: appointments.filter(apt => apt.status === 'pending').length,
      completedAppointments: appointments.filter(apt => apt.status === 'completed').length,
      confirmedAppointments: appointments.filter(apt => apt.status === 'confirmed').length,
      cancelledAppointments: appointments.filter(apt => apt.status === 'cancelled').length,
      totalRevenue: appointments.reduce((sum, apt) => sum + (apt.payment?.amount || 0), 0),
      todayAppointments: appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= today && aptDate < tomorrow;
      }).length
    };

    res.json({
      success: true,
      data: stats,
      hospital: decodedHospitalName
    });

  } catch (error) {
    console.error('❌ Get hospital dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard statistics'
    });
  }
};

export const createAppointment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      patient,
      doctorId,  // This is the numeric ID from your mock data
      date,
      time,
      consultationType,
      symptoms,
      paymentMethod = 'cash'
    } = req.body;

    console.log('📥 Received appointment data:', { patient, doctorId, date, time, consultationType, symptoms, paymentMethod });

    // Find doctor from your mock data
    const doctor = getDoctorById(parseInt(doctorId));
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    console.log('✅ Found doctor:', doctor);

    // Check time slot availability
    const existingAppointment = await Appointment.findOne({
      'doctor.id': doctor.id,
      date: new Date(date),
      time: time,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked. Please choose another time.'
      });
    }

    // Generate unique appointment ID and queue number
    const appointmentId = generateAppointmentId();
    const queueNumber = await generateQueueNumber(doctor.id, date);

    // Generate patient ID and hospital ID
    const patientId = `PAT_${Date.now()}_${patient.name.replace(/\s+/g, '').toUpperCase()}`;
    const hospitalId = `HOSP_${doctor.hospital.replace(/\s+/g, '').toUpperCase()}`;

    // ✅ FIXED: Create appointment with doctor and hospital names directly
    const appointmentData = {
      patient: {
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        age: patient.age,
        gender: patient.gender
      },
      patientId: patientId,
      hospitalId: hospitalId,
      queueNumber: queueNumber,
      // ✅ Store doctor details directly (not ObjectId)
      doctor: {
        id: doctor.id,
        name: `Dr. ${doctor.firstName} ${doctor.lastName}`,
        specialization: doctor.specialization,
        qualifications: doctor.qualifications,
        consultationFee: doctor.consultationFee
      },
      // ✅ Store hospital details directly (not ObjectId)
      hospital: {
        name: doctor.hospital,
        address: doctor.address,
        city: doctor.city
      },
      department: doctor.specialization,
      date: new Date(date),
      time: time,
      consultationType: consultationType,
      symptoms: symptoms || 'Not specified',
      payment: {
        method: paymentMethod,
        amount: doctor.consultationFee,
        status: paymentMethod === 'cash' ? 'completed' : 'pending'
      },
      appointmentId: appointmentId,
      status: 'confirmed'
    };

    console.log('💾 Saving appointment data:', appointmentData);

    // Create appointment
    const appointment = new Appointment(appointmentData);

    // ✅ GENERATE QR CODE IMMEDIATELY
    const tokenNumber = await generateTokenNumber(
      appointment.date,
      appointment.time,
      appointment.doctor.id,
      appointment.hospital.name
    );

    // Create QR data
    const qrData = {
      appointmentId: appointment.appointmentId,
      _id: appointment._id.toString(),
      tokenNumber: tokenNumber,
      patientName: appointment.patient.name,
      patientEmail: appointment.patient.email,
      patientPhone: appointment.patient.phone,
      doctorName: appointment.doctor.name,
      hospitalName: appointment.hospital.name,
      date: appointment.date,
      timeSlot: appointment.time,
      timestamp: new Date().toISOString()
    };

    // Encrypt QR data
    const encryptedData = encryptQRData(JSON.stringify(qrData));

    // Generate QR code image
    const qrCodeImage = await QRCode.toDataURL(encryptedData);

    // Save QR data to appointment
    appointment.qrCode = encryptedData;
    appointment.qrCodeImage = qrCodeImage;
    appointment.tokenNumber = tokenNumber;

    await appointment.save();

    console.log('✅ Appointment saved successfully with QR code:', appointment.appointmentId);



    // Send confirmation email
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: patient.email,
        subject: `Appointment Confirmed - ${doctor.hospital}`,
        html: `
          <h2>Appointment Confirmed! 🎉</h2>
          <p>Dear ${patient.name},</p>
          <p>Your appointment has been successfully booked with MediNet Odisha.</p>
          
          <h3>Appointment Details:</h3>
          <ul>
            <li><strong>Appointment ID:</strong> ${appointmentId}</li>
            <li><strong>Hospital:</strong> ${doctor.hospital}</li>
            <li><strong>Doctor:</strong> Dr. ${doctor.firstName} ${doctor.lastName}</li>
            <li><strong>Specialization:</strong> ${doctor.specialization}</li>
            <li><strong>Date:</strong> ${new Date(date).toLocaleDateString('en-IN')}</li>
            <li><strong>Time:</strong> ${time}</li>
            <li><strong>Consultation Type:</strong> ${consultationType}</li>
            <li><strong>Consultation Fee:</strong> ₹${doctor.consultationFee}</li>
            <li><strong>Payment Method:</strong> ${paymentMethod}</li>
          </ul>
          
          <p><strong>Hospital Address:</strong><br>${doctor.address}, ${doctor.city}</p>
          
          <p>Please arrive 15 minutes before your scheduled time.</p>
          <p>Thank you for choosing MediNet Odisha! ❤️</p>
        `
      });
      console.log('✅ Confirmation email sent');
    } catch (emailError) {
      console.log('❌ Email sending failed:', emailError);
      // Don't fail the appointment if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointmentDetails: {
        appointmentId: appointmentId,
        queueNumber: queueNumber,
        patientId: patientId,
        hospitalId: hospitalId,
        status: 'Booked',
        appointment: appointment
      }
    });

  } catch (error) {
    console.error('❌ Create appointment error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID already exists. Please try again.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const getPatientAppointments = async (req, res) => {
  try {
    const { patientPhone, patientEmail } = req.query;

    if (!patientPhone && !patientEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either phone number or email'
      });
    }

    let query = {};

    if (patientEmail && patientPhone) {
      query = {
        'patient.email': patientEmail.toLowerCase().trim(),
        'patient.phone': { $regex: new RegExp(patientPhone.trim() + '$') }
      };
    } else if (patientEmail) {
      query = { 'patient.email': patientEmail.toLowerCase().trim() };
    } else if (patientPhone) {
      query = { 'patient.phone': { $regex: new RegExp(patientPhone.trim() + '$') } };
    }

    console.log('🔍 Fetching appointments with query:', query);

    const appointments = await Appointment.find(query)
      .sort({ date: -1, createdAt: -1 });

    console.log('✅ Found appointments:', appointments.length);
    if (appointments.length > 0) {
      console.log('📋 First appointment structure:', {
        doctor: appointments[0].doctor,
        hospital: appointments[0].hospital
      });
    }

    res.json({
      success: true,
      count: appointments.length,
      data: appointments
    });

  } catch (error) {
    console.error('❌ Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching appointments'
    });
  }
};

export const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findOne({
      $or: [
        { _id: id },
        { appointmentId: id }
      ]
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    res.json({
      success: true,
      data: appointment
    });

  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching appointment'
    });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, cancellationReason, cancelledBy = 'patient' } = req.body;

    const appointment = await Appointment.findOne({
      $or: [
        { _id: id },
        { appointmentId: id }
      ]
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    appointment.status = status;

    if (status === 'cancelled') {
      appointment.cancellation = {
        reason: cancellationReason || 'No reason provided',
        cancelledAt: new Date(),
        cancelledBy: cancelledBy
      };

      // If cancelled, refund payment if not cash
      if (appointment.payment.method !== 'cash') {
        appointment.payment.status = 'refunded';
      }
    }

    await appointment.save();

    res.json({
      success: true,
      message: `Appointment ${status} successfully`,
      data: appointment
    });

  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating appointment'
    });
  }
};

export const getAvailableDoctors = async (req, res) => {
  try {
    const { specialization, city } = req.query;

    let filteredDoctors = odishaDoctors;

    if (specialization) {
      filteredDoctors = filteredDoctors.filter(doctor =>
        doctor.specialization.toLowerCase().includes(specialization.toLowerCase())
      );
    }

    if (city) {
      filteredDoctors = filteredDoctors.filter(doctor =>
        doctor.city.toLowerCase().includes(city.toLowerCase())
      );
    }

    res.json({
      success: true,
      count: filteredDoctors.length,
      data: filteredDoctors.map(doctor => ({
        id: doctor.id,
        name: `Dr. ${doctor.firstName} ${doctor.lastName}`,
        specialization: doctor.specialization,
        hospital: doctor.hospital,
        city: doctor.city,
        consultationFee: doctor.consultationFee,
        yearsOfExperience: doctor.yearsOfExperience,
        rating: doctor.rating,
        qualifications: doctor.qualifications,
        image: doctor.image
      }))
    });

  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctors'
    });
  }
};

export const getDoctorAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID and date are required'
      });
    }

    const doctor = getDoctorById(parseInt(doctorId));
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Get booked appointments for this doctor on the specific date
    const bookedAppointments = await Appointment.find({
      'doctor.id': parseInt(doctorId),
      date: new Date(date),
      status: { $in: ['pending', 'confirmed'] }
    }).select('time');

    const bookedSlots = bookedAppointments.map(apt => apt.time);

    // Define available time slots (you can customize this)
    const allSlots = [
      '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
      '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
      '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
      '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM'
    ];

    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));

    res.json({
      success: true,
      data: {
        doctor: `Dr. ${doctor.firstName} ${doctor.lastName}`,
        date: date,
        availableSlots,
        bookedSlots
      }
    });

  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching available slots'
    });
  }
};

export const getDoctorAppointments = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { status, date } = req.query;

    if (!doctorId) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID is required'
      });
    }

    console.log(`🔍 Fetching appointments for doctor ID: ${doctorId}`);

    // Build query object
    let query = { 'doctor.id': parseInt(doctorId) };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (date) {
      const selectedDate = new Date(date);
      const startOfDay = new Date(selectedDate);
      startOfDay.setUTCHours(0, 0, 0, 0);

      const endOfDay = new Date(selectedDate);
      endOfDay.setUTCHours(23, 59, 59, 999);

      query.date = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }

    const appointments = await Appointment.find(query)
      .sort({ date: 1, time: 1 });

    console.log(`✅ Found ${appointments.length} appointments for doctor ${doctorId}`);

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
      filters: {
        doctorId,
        status: status || 'all',
        date: date || 'all'
      }
    });

  } catch (error) {
    console.error('❌ Get doctor appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctor appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const testDoctorAppointments = async (req, res) => {
  try {
    const { doctorId = '1' } = req.query;

    console.log('🧪 Testing doctor appointments flow for doctor:', doctorId);

    // Test 1: Check if doctor exists in your data
    const doctor = getDoctorById(parseInt(doctorId));
    if (!doctor) {
      return res.json({
        success: false,
        message: `Doctor with ID ${doctorId} not found in mock data`,
        availableDoctors: odishaDoctors.slice(0, 5).map(d => ({
          id: d.id,
          name: `Dr. ${d.firstName} ${d.lastName}`,
          specialization: d.specialization
        }))
      });
    }

    // Test 2: Get appointments for this doctor
    const appointments = await Appointment.find({ 'doctor.id': parseInt(doctorId) })
      .sort({ date: 1, time: 1 })
      .limit(10);

    // Test 3: Get today's appointments
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const todayAppointments = await Appointment.find({
      'doctor.id': parseInt(doctorId),
      date: { $gte: startOfDay, $lte: endOfDay }
    }).sort({ time: 1 });

    res.json({
      success: true,
      message: 'Test completed successfully',
      testData: {
        doctor: {
          id: doctor.id,
          name: `Dr. ${doctor.firstName} ${doctor.lastName}`,
          specialization: doctor.specialization,
          hospital: doctor.hospital
        },
        appointments: {
          total: appointments.length,
          today: todayAppointments.length,
          upcoming: appointments.filter(apt => new Date(apt.date) >= today).length
        },
        sampleAppointments: appointments.slice(0, 3).map(apt => ({
          appointmentId: apt.appointmentId,
          patient: apt.patient.name,
          date: apt.date,
          time: apt.time,
          status: apt.status
        })),
        todaySchedule: todayAppointments.map(apt => ({
          appointmentId: apt.appointmentId,
          patient: apt.patient.name,
          time: apt.time,
          status: apt.status
        }))
      }
    });

  } catch (error) {
    console.error('❌ Test doctor appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Test failed',
      error: error.message
    });
  }
};

export const getAllAppointments = async (req, res) => {
  try {
    const { page = 1, limit = 50, status, hospital } = req.query;

    let query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (hospital && hospital !== 'all') {
      query['hospital.name'] = { $regex: new RegExp(hospital, 'i') };
    }

    const appointments = await Appointment.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      data: appointments,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalAppointments: total
      }
    });

  } catch (error) {
    console.error('❌ Get all appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching all appointments'
    });
  }
};