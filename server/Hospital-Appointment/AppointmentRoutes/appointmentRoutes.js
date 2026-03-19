import express from "express";
import { body, validationResult } from "express-validator";
import Appointment from "../AppointmentModels/Appointment.js";
import HospitalDoctor from "../AppointmentModels/Doctor.js";
import QRCode from "qrcode";
import crypto from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

// ✅ MULTER CONFIG FOR PRESCRIPTION UPLOADS
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/prescriptions";
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "prescription-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase(),
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only .png, .jpg, .jpeg and .pdf files are allowed!"));
    }
  },
});

// ✅ VALIDATION MIDDLEWARE
const appointmentValidation = [
  body("patient.name")
    .notEmpty()
    .trim()
    .withMessage("Patient name is required"),
  body("patient.phone")
    .notEmpty()
    .trim()
    .withMessage("Patient phone is required"),
  body("patient.email")
    .notEmpty()
    .isEmail()
    .withMessage("Valid email is required"), // ✅ Required to match Mongoose schema
  body("patient.age")
    .isInt({ min: 1, max: 120 })
    .withMessage("Valid age is required"),
  body("patient.gender")
    .isIn(["Male", "Female", "Other"])
    .withMessage("Valid gender is required"),
  body("doctorId").notEmpty().withMessage("Doctor ID is required"),
  body("date").isISO8601().withMessage("Valid date is required"),
  body("time").notEmpty().withMessage("Time is required"),
  body("consultationType")
    .isIn(["in-person", "video", "audio"])
    .withMessage("Valid consultation type is required"),
];

// ✅ APPOINTMENT ID IS NOW GENERATED AUTOMATICALLY BY THE MODEL PRE-SAVE MIDDLEWARE

// ✅ NEW: GET APPOINTMENTS BY HOSPITAL NAME
const getAppointmentsByHospital = async (req, res) => {
  try {
    const { hospitalName } = req.params;

    if (!hospitalName) {
      return res.status(400).json({
        success: false,
        message: "Hospital name is required",
      });
    }

    console.log(`🏥 Fetching appointments for hospital: ${hospitalName}`);

    // Decode URL encoded hospital name
    const decodedHospitalName = decodeURIComponent(hospitalName);

    // Normalise by removing the word "hospital" so that
    // provider org names like "AIIMS Hospital" match data like "AIIMS Bhubaneswar"
    const normalized = decodedHospitalName.replace(/hospital/gi, "").trim();

    // Build a forgiving regex (ignore case, allow flexible spacing)
    const pattern = normalized.length > 0 ? normalized : decodedHospitalName;
    const regex = new RegExp(pattern.replace(/\s+/g, "\\s*"), "i");

    // Find appointments by hospital name
    let appointments = await Appointment.find({
      "hospital.name": { $regex: regex },
    })
      .sort({ date: -1, createdAt: -1 })
      .limit(100); // Limit for performance

    // Fallback: if nothing found with normalized pattern, try original string
    if (appointments.length === 0 && normalized.length > 0) {
      const exactRegex = new RegExp(
        decodedHospitalName.replace(/\s+/g, "\\s*"),
        "i",
      );
      appointments = await Appointment.find({
        "hospital.name": { $regex: exactRegex },
      })
        .sort({ date: -1, createdAt: -1 })
        .limit(100);
    }

    console.log(
      `✅ Found ${appointments.length} appointments for hospital: ${decodedHospitalName}`,
    );

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
      hospital: decodedHospitalName,
    });
  } catch (error) {
    console.error("❌ Get appointments by hospital error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching hospital appointments",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ✅ NEW: GET HOSPITAL DASHBOARD STATISTICS
const getHospitalDashboardStats = async (req, res) => {
  try {
    const { hospitalName } = req.params;

    if (!hospitalName) {
      return res.status(400).json({
        success: false,
        message: "Hospital name is required",
      });
    }

    const decodedHospitalName = decodeURIComponent(hospitalName);

    // Get all appointments for the hospital
    const appointments = await Appointment.find({
      "hospital.name": {
        $regex: new RegExp(decodedHospitalName, "i"),
      },
    });

    // Calculate statistics
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const stats = {
      totalAppointments: appointments.length,
      pendingAppointments: appointments.filter(
        (apt) => apt.status === "pending",
      ).length,
      completedAppointments: appointments.filter(
        (apt) => apt.status === "completed",
      ).length,
      confirmedAppointments: appointments.filter(
        (apt) => apt.status === "confirmed",
      ).length,
      cancelledAppointments: appointments.filter(
        (apt) => apt.status === "cancelled",
      ).length,
      totalRevenue: appointments.reduce(
        (sum, apt) => sum + (apt.payment?.amount || 0),
        0,
      ),
      todayAppointments: appointments.filter((apt) => {
        const aptDate = new Date(apt.date);
        return aptDate >= today && aptDate < tomorrow;
      }).length,
    };

    console.log(`📊 Dashboard stats for ${decodedHospitalName}:`, stats);

    res.json({
      success: true,
      data: stats,
      hospital: decodedHospitalName,
    });
  } catch (error) {
    console.error("❌ Get hospital dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard statistics",
    });
  }
};

// ✅ CREATE APPOINTMENT - FIXED TO SAVE DOCTOR NAME & DETAILS
const createAppointment = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const {
      patient,
      doctorId,
      date,
      time,
      consultationType,
      symptoms,
      paymentMethod = "cash",
      patientId,
      hospitalId,
      queueNumber,
    } = req.body;

    // Ensure paymentMethod is never empty
    const validPaymentMethod =
      paymentMethod && paymentMethod.trim() !== ""
        ? paymentMethod.trim()
        : "cash";

    console.log("📥 Creating appointment for doctor ID:", doctorId);
    console.log("📋 Received required fields:", {
      patientId: patientId,
      hospitalId: hospitalId,
      queueNumber: queueNumber,
      paymentMethod: validPaymentMethod,
    });

    // ✅ FIND DOCTOR FROM DATABASE
    const doctor = await HospitalDoctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    console.log("✅ Found doctor:", `${doctor.name}`);

    // ✅ FIXED: Proper date handling for time slot check
    const appointmentDate = new Date(date);
    const startOfDay = new Date(appointmentDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(appointmentDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // ✅ CHECK SLOT CAPACITY (MAX 5 PATIENTS PER SLOT)
    // Use $in to match both ObjectId string and numeric id for compatibility
    const doctorIdStr = doctor._id.toString();
    const slotBookingsCount = await Appointment.countDocuments({
      $or: [{ "doctor.id": doctorIdStr }, { "doctor.id": doctorId }],
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      time: time,
      status: { $in: ["pending", "confirmed"] },
    });

    console.log(`📊 Current bookings for ${time}: ${slotBookingsCount}/5`);

    if (slotBookingsCount >= 5) {
      return res.status(400).json({
        success: false,
        message: `This time slot is fully booked (${slotBookingsCount}/5 patients). Please choose another time slot.`,
        slotInfo: {
          currentBookings: slotBookingsCount,
          maxCapacity: 5,
          timeSlot: time,
        },
      });
    }

    // ✅ CREATE APPOINTMENT DATA WITH COMPLETE DOCTOR DETAILS
    const appointmentData = {
      patient: {
        name: patient.name.trim(),
        email: patient.email.toLowerCase().trim(),
        phone: patient.phone.trim(),
        age: parseInt(patient.age),
        gender: patient.gender,
      },
      // Validate patient data before saving
      patientValidation: {
        nameIsValid: patient.name && patient.name.trim().length > 0,
        emailIsValid: patient.email && patient.email.includes("@"),
        phoneIsValid: patient.phone && patient.phone.trim().length > 0,
      },
      // ✅ STORE COMPLETE DOCTOR DETAILS (NOT ObjectId)
      doctor: {
        id: doctor._id.toString(),
        name: doctor.name,
        specialization: doctor.specialty || doctor.specialization,
        qualifications:
          doctor.qualifications ||
          (doctor.qualification ? [doctor.qualification] : []),
        consultationFee:
          doctor.fees && doctor.fees["in-person"]
            ? doctor.fees["in-person"]
            : doctor.consultationFee || 500,
        yearsOfExperience: doctor.experience || doctor.yearsOfExperience,
        rating: doctor.rating || 4.5,
      },
      // ✅ STORE COMPLETE HOSPITAL DETAILS
      hospital: {
        name: doctor.hospital,
        address: doctor.hospital + ", Bhubaneswar", // Use hospital name as address since not available
        city: "Bhubaneswar", // Default city since not available in schema
        state: "Odisha", // Default state since not available
        zipCode: "751019", // Default zip code for AIIMS Bhubaneswar
      },
      department: doctor.specialty || doctor.department, // Use specialty or department from doctor schema
      date: appointmentDate,
      time: time,
      consultationType: consultationType,
      symptoms: symptoms || "Not specified",
      payment: {
        method: validPaymentMethod,
        amount:
          doctor.fees && doctor.fees["in-person"]
            ? doctor.fees["in-person"]
            : 500, // Use fees from schema
        status: validPaymentMethod === "cash" ? "completed" : "pending",
      },
      status: "pending", // ✅ Change back to pending - hospital must confirm
      // ✅ ADD REQUIRED FIELDS
      patientId:
        patientId ||
        `PAT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      hospitalId:
        hospitalId ||
        `HOSP_${doctor.hospital.replace(/\s+/g, "_").toUpperCase()}`,
      queueNumber: queueNumber || Math.floor(Math.random() * 100) + 1,
      // ✅ Generate appointmentId manually to ensure it's always present
      appointmentId: `APT${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      // ✅ Add bookingId to satisfy database unique index constraint
      bookingId: `BK${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    };

    console.log(
      "💾 Saving appointment with doctor:",
      appointmentData.doctor.name,
    );
    console.log("🏥 Hospital:", appointmentData.hospital.name);

    // Create and save appointment (ID generated automatically by model)
    const appointment = new Appointment(appointmentData);

    // ✅ GENERATE QR CODE WITH SCANNABLE URL
    const tokenNumber = await generateTokenNumber(
      appointment.date,
      appointment.time,
      appointment.doctor.id,
      appointment.hospital.name,
    );

    const frontendUrl =
      process.env.FRONTEND_URL ||
      process.env.CLIENT_URL ||
      "http://localhost:5173";
    const appointmentUrl = `${frontendUrl}/appointment/${appointment.appointmentId}`;

    console.log("🔗 Generated QR URL:", appointmentUrl);
    console.log(
      "🌐 Frontend URL source:",
      process.env.FRONTEND_URL
        ? "FRONTEND_URL env"
        : process.env.CLIENT_URL
          ? "CLIENT_URL env"
          : "default localhost",
    );

    // Create QR data with both URL and human-readable details
    const qrData = {
      appointmentId: appointment.appointmentId,
      _id: appointment._id.toString(),
      tokenNumber: tokenNumber,
      date: appointment.date,
      timeSlot: appointment.time,
      timestamp: new Date().toISOString(),
      url: appointmentUrl,
    };

    // Create human-readable QR content that shows key details when scanned
    const formattedDate = new Date(appointment.date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    );

    const qrContent = `📅 Date: ${formattedDate}
⏰ Time: ${appointment.time}
🎫 Token: #${tokenNumber}
🆔 Appointment ID: ${appointment.appointmentId}`;

    console.log("📱 QR Content (what scanners will show):", qrContent);

    // Generate QR code with the human-readable content (this is what scanners will read)
    const qrCodeImage = await QRCode.toDataURL(qrContent, {
      errorCorrectionLevel: "H",
      type: "image/png",
      width: 300,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    });

    // Keep encrypted data as backup for server-side verification
    const encryptedData = encryptQRData(JSON.stringify(qrData));

    // Save both to appointment
    appointment.qrCode = encryptedData; // For server verification
    appointment.qrCodeImage = qrCodeImage; // For display and scanning
    appointment.tokenNumber = tokenNumber;
    appointment.status = "confirmed"; // Auto-confirm to enable QR usage

    const savedAppointment = await appointment.save();

    console.log("✅ Appointment saved successfully with QR code!");

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully!",
      data: savedAppointment,
      appointmentId: savedAppointment.appointmentId,
    });
  } catch (error) {
    console.error("❌ Appointment creation error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID already exists. Please try again.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while creating appointment",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ✅ GET PATIENT APPOINTMENTS - NOW INCLUDES DOCTOR NAMES
const getPatientAppointments = async (req, res) => {
  try {
    const { patientPhone, patientEmail } = req.query;

    if (!patientPhone && !patientEmail) {
      return res.status(400).json({
        success: false,
        message: "Please provide either phone number or email",
      });
    }

    // ✅ FIXED: Use AND when both email+phone provided (must match exact patient).
    // Using OR was causing other patients' appointments to show when phone numbers overlapped.
    let query = {};

    if (patientEmail && patientPhone) {
      // Both provided — must match BOTH. Use regex for phone to handle different formats (e.g. leading 0 or +91)
      query = {
        "patient.email": patientEmail.toLowerCase().trim(),
        "patient.phone": { $regex: new RegExp(patientPhone.trim() + "$") },
      };
    } else if (patientEmail) {
      query = { "patient.email": patientEmail.toLowerCase().trim() };
    } else if (patientPhone) {
      query = {
        "patient.phone": { $regex: new RegExp(patientPhone.trim() + "$") },
      };
    }

    console.log("🔍 Fetching appointments with query:", JSON.stringify(query));

    const appointments = await Appointment.find(query).sort({
      date: -1,
      createdAt: -1,
    });

    console.log("✅ Found appointments:", appointments.length);

    // Log appointment details for debugging
    appointments.forEach((apt, index) => {
      console.log(`📋 Appointment ${index + 1}:`, {
        appointmentId: apt.appointmentId,
        patient: {
          name: apt.patient.name,
          email: apt.patient.email,
          phone: apt.patient.phone,
        },
        doctor: apt.doctor.name,
        hospital: apt.hospital.name,
        date: apt.date,
        time: apt.time,
        status: apt.status,
      });
    });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("❌ Get appointments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching appointments",
    });
  }
};

// ✅ GET APPOINTMENT BY ID
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      $or: [{ _id: req.params.id }, { appointmentId: req.params.id }],
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    console.log("📋 Appointment details:", {
      doctor: appointment.doctor.name,
      hospital: appointment.hospital.name,
      patient: appointment.patient.name,
    });

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error("Get appointment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching appointment",
    });
  }
};

// ✅ UPDATE APPOINTMENT STATUS
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, cancellationReason, cancelledBy = "patient" } = req.body;

    const appointment = await Appointment.findOne({
      $or: [{ _id: req.params.id }, { appointmentId: req.params.id }],
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const oldStatus = appointment.status;

    console.log("🔄 Updating appointment status:", {
      from: oldStatus,
      to: status,
      appointmentId: appointment.appointmentId,
      doctor: appointment.doctor.name,
    });

    appointment.status = status;

    if (status === "cancelled") {
      appointment.cancellation = {
        reason: cancellationReason || "No reason provided",
        cancelledAt: new Date(),
        cancelledBy: cancelledBy,
      };
    }

    // ✅ GENERATE QR CODE WHEN CONFIRMED
    if (status === "confirmed") {
      // Generate token number based on time slot
      const tokenNumber = await generateTokenNumber(
        appointment.date,
        appointment.time,
        appointment.doctor.id,
        appointment.hospital.name,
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
        timestamp: new Date().toISOString(),
      };

      // Encrypt QR data
      const encryptedData = encryptQRData(JSON.stringify(qrData));

      // Generate QR code image
      const qrCodeImage = await QRCode.toDataURL(encryptedData);

      // Save QR data to appointment
      appointment.qrCode = encryptedData;
      appointment.qrCodeImage = qrCodeImage;
      appointment.tokenNumber = tokenNumber;
    }

    await appointment.save();

    // ✅ EMIT SOCKET.IO EVENT TO NOTIFY PATIENT
    const io = req.app.get("io");
    if (io) {
      const eventData = {
        appointmentId: appointment.appointmentId,
        _id: appointment._id,
        status: status,
        oldStatus: oldStatus,
        patient: appointment.patient,
        doctor: appointment.doctor,
        hospital: appointment.hospital,
        date: appointment.date,
        time: appointment.time,
        tokenNumber: appointment.tokenNumber,
        qrCodeImage: appointment.qrCodeImage,
        updatedAt: new Date(),
      };

      // Emit to patient's room
      io.to(`patient-${appointment.patient.email}`).emit(
        "APPOINTMENT_STATUS_UPDATED",
        eventData,
      );

      // Emit to hospital's room
      io.to(`hospital-${appointment.hospital.name}`).emit(
        "APPOINTMENT_STATUS_UPDATED",
        eventData,
      );

      console.log(
        `📡 Socket event emitted: APPOINTMENT_STATUS_UPDATED to patient-${appointment.patient.email}`,
      );
    }

    res.json({
      success: true,
      message: `Appointment ${status} successfully`,
      data: appointment,
    });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating appointment",
    });
  }
};

// ✅ SCAN QR CODE AND COMPLETE APPOINTMENT
const scanAppointmentQR = async (req, res) => {
  try {
    const { qrData } = req.body;

    // Decrypt QR data
    const decryptedData = decryptQRData(qrData);

    // Find appointment
    const appointment = await Appointment.findById(decryptedData._id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Verify QR code matches appointment
    if (appointment.qrCode !== qrData) {
      return res.status(400).json({
        success: false,
        message: "Invalid QR code",
      });
    }

    // ✅ MULTI-STEP SCAN LOGIC
    // Step 1: BOOKED -> ARRIVED
    if (appointment.status === "confirmed" || appointment.status === "booked") {
      appointment.status = "arrived";
      appointment.arrivalTime = new Date();

      await appointment.save();

      // Notify Queue Server (Real-time update)
      const io = req.app.get("io");
      if (io) {
        io.to(`hospital-${appointment.hospital.name}`).emit("PATIENT_ARRIVED", {
          appointmentId: appointment.appointmentId,
          patientName: appointment.patient.name,
          tokenNumber: appointment.tokenNumber,
        });
      }

      return res.json({
        success: true,
        message: "Patient marked as ARRIVED. Added to queue.",
        status: "arrived",
        data: appointment,
      });
    }

    // Step 2: CONSULTING -> COMPLETED (Second scan after doctor visit)
    if (
      appointment.status === "consulting" ||
      appointment.status === "in-progress"
    ) {
      appointment.status = "completed";
      appointment.completedAt = new Date();

      await appointment.save();

      // Emit Socket.IO event
      const io = req.app.get("io");
      if (io) {
        io.to(`patient-${appointment.patient.email}`).emit(
          "APPOINTMENT_COMPLETED",
          {
            appointmentId: appointment.appointmentId,
            completedAt: appointment.completedAt,
          },
        );
      }

      return res.json({
        success: true,
        message: "Appointment completed successfully!",
        status: "completed",
        data: appointment,
      });
    }

    return res.status(400).json({
      success: false,
      message: `Cannot scan QR. Current status: ${appointment.status}. Needs to be Booked or Consulting.`,
    });

    res.json({
      success: true,
      message: "Appointment completed successfully!",
      data: {
        appointmentId: appointment.appointmentId,
        tokenNumber: decryptedData.tokenNumber,
        patientName: appointment.patient.name,
        doctorName: appointment.doctor.name,
        timeSlot: appointment.time,
        completedAt: appointment.completedAt,
      },
    });
  } catch (error) {
    console.error("Error scanning QR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process QR code",
    });
  }
};

// Helper: Generate token number
async function generateTokenNumber(date, timeSlot, doctorId, hospitalName) {
  // Only count appointments that are already confirmed and have token numbers
  // This ensures we don't count the current appointment being confirmed
  const appointments = await Appointment.find({
    date: new Date(date),
    time: timeSlot,
    "doctor.id": doctorId,
    "hospital.name": hospitalName,
    status: "confirmed",
    tokenNumber: { $exists: true, $ne: null },
  }).sort({ createdAt: 1 });

  // The next token number is the count of existing tokens + 1
  return appointments.length + 1;
}

// Helper: Encrypt QR data
function encryptQRData(data) {
  const algorithm = "aes-256-cbc";
  const key = Buffer.from(
    process.env.QR_ENCRYPTION_KEY ||
      "medinet-secret-key-2025-secure-encryption-key",
    "utf8",
  ).slice(0, 32);
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(data, "utf8", "hex");
  encrypted += cipher.final("hex");

  return iv.toString("hex") + ":" + encrypted;
}

// Helper: Decrypt QR data
function decryptQRData(encryptedData) {
  const algorithm = "aes-256-cbc";
  const key = Buffer.from(
    process.env.QR_ENCRYPTION_KEY ||
      "medinet-secret-key-2025-secure-encryption-key",
    "utf8",
  ).slice(0, 32);

  const parts = encryptedData.split(":");
  const iv = Buffer.from(parts[0], "hex");
  const encrypted = parts[1];

  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return JSON.parse(decrypted);
}

// ✅ GET ALL APPOINTMENTS (ADMIN)
const getAllAppointments = async (req, res) => {
  try {
    console.log("🔄 Admin fetching ALL appointments...");

    const appointments = await Appointment.find().sort({ createdAt: -1 });

    console.log(`✅ Found ${appointments.length} appointments`);

    // Log detailed appointment information
    appointments.forEach((apt, index) => {
      console.log(`📋 ${index + 1}.`, {
        appointmentId: apt.appointmentId,
        patient: apt.patient.name,
        doctor: apt.doctor.name,
        hospital: apt.hospital.name,
        date: apt.date.toISOString().split("T")[0],
        time: apt.time,
        status: apt.status,
        fee: `₹${apt.payment.amount}`,
      });
    });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("❌ Admin get all appointments error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching appointments",
    });
  }
};

// ✅ SIMPLE BOOKING - FIXED VERSION
const simpleBooking = async (req, res) => {
  try {
    const {
      patientName,
      patientEmail,
      patientPhone,
      patientAge,
      patientGender,
      doctorId,
      appointmentDate,
      appointmentTime,
      consultationType = "in-person",
      symptoms = "Not specified",
      paymentMethod = "cash",
    } = req.body;

    // Ensure paymentMethod is never empty
    const validPaymentMethod =
      paymentMethod && paymentMethod.trim() !== ""
        ? paymentMethod.trim()
        : "cash";

    // ✅ FIND DOCTOR FROM DATABASE
    const doctor = await HospitalDoctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // ✅ FIXED: Proper date handling for time slot check
    const date = new Date(appointmentDate);
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // ✅ CHECK TIME SLOT AVAILABILITY
    const existingAppointment = await Appointment.findOne({
      "doctor.id": doctor._id.toString(),
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      time: appointmentTime,
      status: { $in: ["pending", "confirmed"] },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message:
          "This time slot is already booked. Please choose another time.",
      });
    }

    const appointmentData = {
      patient: {
        name: patientName.trim(),
        email: patientEmail || "not-provided@example.com",
        phone: patientPhone.trim(),
        age: parseInt(patientAge),
        gender: patientGender,
      },
      // Validate patient data before saving
      patientValidation: {
        nameIsValid: patientName && patientName.trim().length > 0,
        emailIsValid: patientEmail && patientEmail.includes("@"),
        phoneIsValid: patientPhone && patientPhone.trim().length > 0,
      },
      // ✅ STORE DOCTOR DETAILS
      doctor: {
        id: doctor._id.toString(),
        name: doctor.name,
        specialization: doctor.specialty || doctor.specialization,
        qualifications:
          doctor.qualifications ||
          (doctor.qualification ? [doctor.qualification] : []),
        consultationFee:
          doctor.fees && doctor.fees["in-person"]
            ? doctor.fees["in-person"]
            : doctor.consultationFee || 500,
        yearsOfExperience: doctor.experience || doctor.yearsOfExperience,
        rating: doctor.rating || 4.5,
      },
      // ✅ STORE HOSPITAL DETAILS
      hospital: {
        name: doctor.hospital,
        address: doctor.address,
        city: doctor.city,
        state: doctor.state,
        zipCode: doctor.zipCode,
      },
      department: doctor.specialization,
      date: date,
      time: appointmentTime,
      consultationType: consultationType,
      symptoms: symptoms,
      payment: {
        method: paymentMethod,
        amount:
          doctor.fees && doctor.fees["in-person"]
            ? doctor.fees["in-person"]
            : doctor.consultationFee || 500, // ✅ Use correct fee field
        status: paymentMethod === "cash" ? "completed" : "pending",
      },
      status: "pending", // ✅ Kept as pending - hospital must confirm
      // ✅ ADD REQUIRED FIELDS
      patientId: `PAT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      hospitalId: `HOSP_${doctor.hospital.replace(/\s+/g, "_").toUpperCase()}`,
      queueNumber: Math.floor(Math.random() * 100) + 1,
      // ✅ Generate appointmentId manually to ensure it's always present
      appointmentId: `APT${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      // ✅ Add bookingId to satisfy database unique index constraint
      bookingId: `BK${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    };

    // Create and save appointment (ID generated automatically by model)
    const appointment = new Appointment(appointmentData);
    const savedAppointment = await appointment.save();

    console.log("✅ Simple booking successful:", {
      appointmentId: savedAppointment.appointmentId,
      patient: savedAppointment.patient.name,
      doctor: savedAppointment.doctor.name,
    });

    res.json({
      success: true,
      message: "Appointment booked successfully!",
      data: savedAppointment,
      appointmentId: savedAppointment.appointmentId,
    });
  } catch (error) {
    console.error("Simple booking error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating appointment",
      error: error.message,
    });
  }
};

// ✅ FIXED: GET DOCTOR AVAILABLE SLOTS - PROPER DATE HANDLING
const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    console.log("🕒 SLOTS REQUEST:", { doctorId, date });

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID and date are required",
      });
    }

    const doctor = await HospitalDoctor.findById(doctorId);
    if (!doctor) {
      console.log("❌ Doctor not found for ID:", doctorId);
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    console.log("✅ Found doctor:", doctor.name);

    // ✅ FIXED: Create proper date range for MongoDB query
    const selectedDate = new Date(date);
    const startOfDay = new Date(selectedDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    console.log("📅 Date range for query:", {
      startOfDay: startOfDay.toISOString(),
      endOfDay: endOfDay.toISOString(),
      inputDate: date,
    });

    // ✅ FIXED: Get booked appointments using date range
    const bookedAppointments = await Appointment.find({
      "doctor.id": doctorId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: { $in: ["pending", "confirmed"] },
    }).select("time date");

    console.log("📋 Found booked appointments:", bookedAppointments.length);
    console.log(
      "🔒 Booked times:",
      bookedAppointments.map((apt) => apt.time),
    );

    // Define all possible time slots
    const allSlots = [
      "09:00 AM",
      "09:30 AM",
      "10:00 AM",
      "10:30 AM",
      "11:00 AM",
      "11:30 AM",
      "12:00 PM",
      "12:30 PM",
      "02:00 PM",
      "02:30 PM",
      "03:00 PM",
      "03:30 PM",
      "04:00 PM",
      "04:30 PM",
      "05:00 PM",
      "05:30 PM",
    ];

    const availableSlots = allSlots.filter(
      (slot) => !bookedAppointments.some((apt) => apt.time === slot),
    );

    console.log("🎯 Available slots:", availableSlots);
    console.log("📊 Summary:", {
      totalSlots: allSlots.length,
      bookedSlots: bookedAppointments.length,
      availableSlots: availableSlots.length,
    });

    res.json({
      success: true,
      data: {
        doctor: {
          id: doctor._id.toString(),
          name: doctor.name,
          specialization: doctor.specialty || doctor.specialization,
        },
        date: date,
        availableSlots,
        bookedSlots: bookedAppointments.map((apt) => apt.time),
        totalSlots: allSlots.length,
        availableCount: availableSlots.length,
        consultationFee: doctor.consultationFee,
      },
    });
  } catch (error) {
    console.error("❌ Get available slots error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching available slots",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ✅ TEST SLOTS ENDPOINT - For debugging
const testSlots = async (req, res) => {
  try {
    const { doctorId = "1", date = new Date().toISOString().split("T")[0] } =
      req.query;

    console.log("🧪 TEST SLOTS:", { doctorId, date });

    const doctor = getDoctorById(parseInt(doctorId));
    if (!doctor) {
      return res.json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Get all appointments to see what's in DB
    const allAppointments = await Appointment.find({
      "doctor.id": parseInt(doctorId),
    }).select("time date status doctor");

    res.json({
      success: true,
      testData: {
        doctor: doctor.name,
        requestedDate: date,
        allAppointments: allAppointments,
        totalAppointmentsInDB: allAppointments.length,
      },
    });
  } catch (error) {
    console.error("Test slots error:", error);
    res.status(500).json({
      success: false,
      message: "Test error",
      error: error.message,
    });
  }
};

// ✅ UPLOAD PRESCRIPTION FOR APPOINTMENT
const uploadPrescription = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, uploadedBy = "admin" } = req.body;

    console.log("📤 Upload prescription request:", {
      appointmentId: id,
      notes,
      uploadedBy,
      file: req.file ? req.file.originalname : "No file",
    });

    // Find appointment
    const appointment = await Appointment.findOne({
      $or: [{ _id: id }, { appointmentId: id }],
    });

    if (!appointment) {
      console.error("❌ Appointment not found:", id);
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check if file was uploaded
    if (!req.file) {
      console.error("❌ No file uploaded");
      return res.status(400).json({
        success: false,
        message: "Please upload a prescription file",
      });
    }

    console.log("📄 File uploaded:", {
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });

    // Update appointment with prescription details
    appointment.prescription = {
      fileName: req.file.originalname,
      filePath: req.file.path,
      uploadedAt: new Date(),
      uploadedBy: uploadedBy,
      notes: notes || "",
    };

    await appointment.save();

    console.log("✅ Prescription uploaded successfully:", {
      appointmentId: appointment.appointmentId,
      fileName: req.file.originalname,
      patientName: appointment.patient.name,
      patientEmail: appointment.patient.email,
      patientPhone: appointment.patient.phone,
    });

    // Emit Socket.IO event to notify patient
    const io = req.app.get("io");
    if (io) {
      const eventData = {
        appointmentId: appointment.appointmentId,
        _id: appointment._id,
        patientEmail: appointment.patient.email,
        patientPhone: appointment.patient.phone,
        prescription: appointment.prescription,
        message: "New prescription uploaded for your appointment",
      };

      // Emit to patient's room
      io.to(`patient-${appointment.patient.email}`).emit(
        "PRESCRIPTION_UPLOADED",
        eventData,
      );
      io.to(`patient-${appointment.patient.phone}`).emit(
        "PRESCRIPTION_UPLOADED",
        eventData,
      );

      console.log(
        `📡 Socket event emitted: PRESCRIPTION_UPLOADED to patient-${appointment.patient.email}`,
      );
    }

    res.json({
      success: true,
      message: "Prescription uploaded successfully",
      data: appointment,
    });
  } catch (error) {
    console.error("❌ Upload prescription error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while uploading prescription",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ✅ NEW: GET QUEUE STATUS FOR AN APPOINTMENT
const getQueueStatus = async (req, res) => {
  try {
    const { doctorId, date, time } = req.query;

    if (!doctorId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID, date and time are required",
      });
    }

    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // Get all appointments for this doctor, date, and time slot
    const appointments = await Appointment.find({
      "doctor.id": doctorId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      time: time,
      status: { $in: ["confirmed", "in-progress", "completed"] },
    }).sort({ queueNumber: 1 });

    // Find current token (in-progress) for this doctor and day
    const currentApt = await Appointment.findOne({
      "doctor.id": doctorId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: "in-progress",
    });

    res.json({
      success: true,
      data: {
        currentToken: currentApt
          ? currentApt.tokenNumber || currentApt.queueNumber
          : 0,
        totalAppointments: appointments.length,
      },
    });
  } catch (error) {
    console.error("❌ Get queue status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching queue status",
    });
  }
};

// ✅ GET PATIENT VISIT HISTORY
const getPatientVisitHistory = async (req, res) => {
  try {
    const { patientPhone, patientEmail } = req.query;

    console.log("🔍 Visit history request received:", {
      patientPhone,
      patientEmail,
    });

    if (!patientPhone && !patientEmail) {
      console.error("❌ No patient identifier provided");
      return res.status(400).json({
        success: false,
        message: "Please provide either phone number or email",
      });
    }

    // ✅ FIXED: Use AND when both identifiers provided — prevents cross-patient data leakage
    let query = {};

    if (patientEmail && patientPhone) {
      query = {
        "patient.email": patientEmail.toLowerCase().trim(),
        "patient.phone": { $regex: new RegExp(patientPhone.trim() + "$") },
      };
    } else if (patientEmail) {
      query = { "patient.email": patientEmail.toLowerCase().trim() };
    } else if (patientPhone) {
      query = {
        "patient.phone": { $regex: new RegExp(patientPhone.trim() + "$") },
      };
    }

    console.log("🔍 MongoDB query:", JSON.stringify(query, null, 2));

    // Fetch all appointments (including completed ones with prescriptions)
    const appointments = await Appointment.find(query).sort({
      date: -1,
      createdAt: -1,
    });

    console.log("📋 Raw appointments found:", appointments.length);

    // Log each appointment for debugging
    appointments.forEach((apt, index) => {
      console.log(`📋 Appointment ${index + 1}:`, {
        id: apt.appointmentId,
        patient: apt.patient.name,
        email: apt.patient.email,
        phone: apt.patient.phone,
        status: apt.status,
        hasPrescription: !!apt.prescription,
        prescriptionFile: apt.prescription?.fileName || "None",
      });
    });

    // Separate appointments correctly
    const allVisits = appointments.filter((apt) => apt.status === "completed");

    const completedVisits = appointments.filter(
      (apt) =>
        apt.status === "completed" &&
        apt.prescription &&
        apt.prescription.filePath,
    );

    console.log("✅ Visit history summary:", {
      totalAppointments: appointments.length,
      completedVisits: allVisits.length,
      visitsWithPrescriptions: completedVisits.length,
      prescriptionDetails: completedVisits.map((v) => ({
        appointmentId: v.appointmentId,
        fileName: v.prescription?.fileName,
        uploadedAt: v.prescription?.uploadedAt,
      })),
    });

    const stats = {
      totalAppointments: appointments.length,
      completedVisits: allVisits.length,
      upcomingAppointments: appointments.filter(
        (apt) => apt.status === "confirmed" && new Date(apt.date) > new Date(),
      ).length,
      cancelledAppointments: appointments.filter(
        (apt) => apt.status === "cancelled",
      ).length,
    };

    console.log("📊 Calculated stats:", stats);

    res.json({
      success: true,
      data: {
        allAppointments: appointments,
        completedVisits: allVisits,
        visitsWithPrescriptions: completedVisits,
        stats: stats,
      },
    });
  } catch (error) {
    console.error("❌ Get visit history error:", error);
    console.error("❌ Error stack:", error.stack);
    res.status(500).json({
      success: false,
      message: "Server error while fetching visit history",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ✅ ROUTES

// Test route
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Appointments API is working!",
    timestamp: new Date().toISOString(),
  });
});

// Test slots endpoint
router.get("/test-slots", testSlots);

// ✅ NEW: Hospital-specific routes
router.get("/hospital/:hospitalName", getAppointmentsByHospital);
router.get("/dashboard/stats/:hospitalName", getHospitalDashboardStats);

// Admin route - get all appointments
router.get("/admin/all", getAllAppointments);

// Get available time slots
router.get("/slots/available", getAvailableSlots);

// Get queue status
router.get("/queue/status", getQueueStatus);

// ✅ IMPORTANT: /patient/visit-history MUST be before /:id to avoid route shadowing
router.get("/patient/visit-history", getPatientVisitHistory);

// Get patient appointments
router.get("/", getPatientAppointments);

// Create appointment (main endpoint)
router.post("/", appointmentValidation, createAppointment);

// Simple booking (alternative endpoint)
router.post("/simple-booking", simpleBooking);

// Scan QR code
router.post("/scan-qr", scanAppointmentQR);

// Get appointment by ID (must be after all specific string routes!)
router.get("/:id", getAppointmentById);

// Update appointment status
router.patch("/:id/status", updateAppointmentStatus);

// ✅ Upload prescription for appointment
router.post(
  "/:id/prescription",
  upload.single("prescription"),
  uploadPrescription,
);

// ✅ PUBLIC APPOINTMENT VIEW (for QR code scanning)
// This route displays appointment details when QR code is scanned
router.get("/public/:appointmentId", async (req, res) => {
  try {
    const { appointmentId } = req.params;

    console.log("📱 QR Code scanned for appointment:", appointmentId);

    // Find appointment by appointmentId
    const appointment = await Appointment.findOne({ appointmentId })
      .populate("doctor", "name specialization qualifications")
      .populate("hospital", "name address city");

    if (!appointment) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Appointment Not Found</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 40px; background: #f5f5f5; }
            .container { background: white; padding: 40px; border-radius: 10px; max-width: 500px; margin: 0 auto; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .error { color: #e74c3c; font-size: 48px; margin-bottom: 20px; }
            h1 { color: #333; margin-bottom: 20px; }
            p { color: #666; line-height: 1.6; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="error">❌</div>
            <h1>Appointment Not Found</h1>
            <p>The appointment with ID <strong>${appointmentId}</strong> could not be found.</p>
            <p>Please check the QR code or contact the hospital support.</p>
          </div>
        </body>
        </html>
      `);
    }

    // Generate HTML response with appointment details
    const htmlResponse = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Appointment Details - ${appointment.appointmentId}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
          .container { background: white; padding: 30px; border-radius: 15px; max-width: 600px; margin: 20px auto; box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
          .header { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 30px; }
          .logo { font-size: 48px; margin-bottom: 10px; }
          h1 { color: #333; margin: 0; font-size: 24px; }
          .appointment-id { color: #666; font-size: 18px; margin: 5px 0; }
          .status { display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 10px 0; }
          .confirmed { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
          .pending { background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; }
          .completed { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
          .section { margin: 20px 0; }
          .section h3 { color: #333; border-left: 4px solid #667eea; padding-left: 15px; margin-bottom: 15px; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
          .detail-label { color: #666; font-weight: bold; }
          .detail-value { color: #333; text-align: right; }
          .token { background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0; }
          .token-number { font-size: 36px; font-weight: bold; margin: 10px 0; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee; color: #666; }
          .hospital-info { background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0; }
          @media print { body { background: white; } .container { box-shadow: none; } }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🏥</div>
            <h1>Medinet Appointment</h1>
            <div class="appointment-id">ID: ${appointment.appointmentId}</div>
            <div class="status ${appointment.status}">${appointment.status.toUpperCase()}</div>
          </div>

          ${
            appointment.tokenNumber
              ? `
            <div class="token">
              <div>Your Token Number</div>
              <div class="token-number">#${appointment.tokenNumber}</div>
              <div>Please show this token at the reception</div>
            </div>
          `
              : ""
          }

          <div class="section">
            <h3>👤 Patient Information</h3>
            <div class="detail-row">
              <span class="detail-label">Name</span>
              <span class="detail-value">${appointment.patient.name}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Email</span>
              <span class="detail-value">${appointment.patient.email}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Phone</span>
              <span class="detail-value">${appointment.patient.phone}</span>
            </div>
          </div>

          <div class="section">
            <h3>👨‍⚕️ Doctor Information</h3>
            <div class="detail-row">
              <span class="detail-label">Doctor</span>
              <span class="detail-value">${appointment.doctor.name}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Specialization</span>
              <span class="detail-value">${appointment.doctor.specialization}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Department</span>
              <span class="detail-value">${appointment.department}</span>
            </div>
          </div>

          <div class="section">
            <h3>📅 Appointment Details</h3>
            <div class="detail-row">
              <span class="detail-label">Date</span>
              <span class="detail-value">${new Date(appointment.date).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Time</span>
              <span class="detail-value">${appointment.time}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Consultation Type</span>
              <span class="detail-value">${appointment.consultationType.replace("-", " ").toUpperCase()}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Consultation Fee</span>
              <span class="detail-value">₹${appointment.payment.amount}</span>
            </div>
          </div>

          <div class="hospital-info">
            <h3>🏥 Hospital Information</h3>
            <div class="detail-row">
              <span class="detail-label">Hospital</span>
              <span class="detail-value">${appointment.hospital.name}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Address</span>
              <span class="detail-value">${appointment.hospital.address}, ${appointment.hospital.city}</span>
            </div>
          </div>

          ${
            appointment.symptoms && appointment.symptoms !== "Not specified"
              ? `
            <div class="section">
              <h3>📋 Symptoms / Reason for Visit</h3>
              <p style="background: #f8f9fa; padding: 15px; border-radius: 8px; color: #333; line-height: 1.6;">
                ${appointment.symptoms}
              </p>
            </div>
          `
              : ""
          }

          <div class="footer">
            <p><strong>Scanned on:</strong> ${new Date().toLocaleString()}</p>
            <p style="font-size: 12px; color: #999;">This is a secure Medinet appointment QR code verification</p>
          </div>
        </div>
      </body>
      </html>
    `;

    res.setHeader("Content-Type", "text/html");
    res.send(htmlResponse);
  } catch (error) {
    console.error("❌ Error fetching public appointment:", error);
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Server Error</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 40px; background: #f5f5f5; }
          .container { background: white; padding: 40px; border-radius: 10px; max-width: 500px; margin: 0 auto; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .error { color: #e74c3c; font-size: 48px; margin-bottom: 20px; }
          h1 { color: #333; margin-bottom: 20px; }
          p { color: #666; line-height: 1.6; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="error">⚠️</div>
          <h1>Temporary Server Error</h1>
          <p>We're having trouble retrieving the appointment details.</p>
          <p>Please try again in a few moments.</p>
        </div>
      </body>
      </html>
    `);
  }
});

export default router;
