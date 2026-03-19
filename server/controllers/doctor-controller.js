import Doctor from "../models/Doctor.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  doctorProfileSchema,
  updateDoctorProfileSchema,
  profileImageSchema,
  workingHoursSchema,
  availabilitySchema,
  appointmentSettingsSchema,
} from "../schemas/doctorSchemas.js";

import { generateToken } from "../config/jwt.js";
import createError from "http-errors";
import mongoose from "mongoose";


export const doctorController = {
  // Authentication Methods
  registerDoctor: async (req, res, next) => {
    try {
      const { error } = registerSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const existingDoctor = await Doctor.findOne({
        $or: [
          { email: req.body.email },
          { licenseNumber: req.body.licenseNumber },
        ],
      });
      if (existingDoctor)
        throw createError(
          409,
          "Doctor with this email or license number already exists"
        );

      const doctor = new Doctor(req.body);
      await doctor.save();

      res.status(201).json({
        message: "Registration successful",
        doctor: {
          id: doctor._id,
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          email: doctor.email,
          specialization: doctor.specialization,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  loginDoctor: async (req, res, next) => {
    try {
      const { error } = loginSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const doctor = await Doctor.findOne({
        email: req.body.email,
      }).select("+password");
      if (!doctor || !(await doctor.comparePassword(req.body.password))) {
        throw createError(401, "Invalid credentials");
      }

      // Update last login
      doctor.lastLogin = new Date();
      await doctor.save();

      const token = generateToken({ id: doctor._id, role: "doctor" });
      res.json({
        message: "Login successful",
        token,
        doctor: {
          id: doctor._id,
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          email: doctor.email,
          specialization: doctor.specialization,
          image: doctor.image,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  forgotPassword: async (req, res, next) => {
    try {
      const { error } = forgotPasswordSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const doctor = await Doctor.findOne({ email: req.body.email });
      if (!doctor) throw createError(404, "Doctor not found");

      const resetToken = doctor.generatePasswordResetToken();
      await doctor.save();
      await sendPasswordResetEmail(doctor.email, resetToken);

      res.json({ message: "Password reset email sent" });
    } catch (err) {
      next(err);
    }
  },

  resetPassword: async (req, res, next) => {
    try {
      const { error } = resetPasswordSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const doctor = await Doctor.findOne({
        passwordResetToken: req.body.token,
        passwordResetExpires: { $gt: Date.now() },
      });
      if (!doctor) throw createError(400, "Invalid or expired reset token");

      doctor.password = req.body.password;
      doctor.passwordResetToken = undefined;
      doctor.passwordResetExpires = undefined;
      await doctor.save();

      res.json({ message: "Password reset successful" });
    } catch (err) {
      next(err);
    }
  },

  // Profile Management Methods
  getCurrentDoctor: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id).select(
        "-password -passwordResetToken -passwordResetExpires"
      );
      if (!doctor) throw createError(404, "Doctor not found");
      res.json(doctor);
    } catch (err) {
      next(err);
    }
  },

  updateProfile: async (req, res, next) => {
    try {
      const { error } = updateDoctorProfileSchema.validate(req.body, { allowUnknown: false });
      if (error) throw createError(400, error.details[0].message);

      // Strip fields a doctor should NOT self-update
      const protectedFields = ['password', 'passwordResetToken', 'passwordResetExpires',
        'isApproved', 'verified', 'uniqueToken', 'lastLogin', 'createdAt'];

      const updatedFields = Object.keys(req.body).reduce((acc, curr) => {
        if (req.body[curr] !== undefined && !protectedFields.includes(curr)) {
          acc[curr] = req.body[curr];
        }
        return acc;
      }, {});

      updatedFields.updatedAt = new Date();

      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        { $set: updatedFields },
        { new: true, runValidators: true }
      ).select("-password -passwordResetToken -passwordResetExpires");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Profile updated successfully",
        doctor,
      });
    } catch (err) {
      next(err);
    }
  },

  updateProfileImage: async (req, res, next) => {
    try {
      const { error } = profileImageSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            image: req.body.image,
            updatedAt: new Date(),
          },
        },
        { new: true }
      ).select("-password");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Profile image updated successfully",
        doctor: { image: doctor.image },
      });
    } catch (err) {
      next(err);
    }
  },

  updateWorkingHours: async (req, res, next) => {
    try {
      const { error } = workingHoursSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            workingHours: req.body.workingHours,
            updatedAt: new Date(),
          },
        },
        { new: true, runValidators: true }
      ).select("workingHours availability");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Working hours updated successfully",
        workingHours: doctor.workingHours,
      });
    } catch (err) {
      next(err);
    }
  },

  updateAvailability: async (req, res, next) => {
    try {
      const { error } = availabilitySchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            availabilityType: req.body.availabilityType,
            nextAvailableSlot: req.body.nextAvailableSlot,
            availability: req.body.isAvailable
              ? "Available Today"
              : "Not Available",
            updatedAt: new Date(),
          },
        },
        { new: true }
      ).select("availabilityType nextAvailableSlot availability");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Availability updated successfully",
        availability: {
          type: doctor.availabilityType,
          nextSlot: doctor.nextAvailableSlot,
          status: doctor.availability,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  updateAppointmentSettings: async (req, res, next) => {
    try {
      const { error } = appointmentSettingsSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            appointmentSettings: req.body,
            updatedAt: new Date(),
          },
        },
        { new: true, runValidators: true }
      ).select("appointmentSettings");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Appointment settings updated successfully",
        appointmentSettings: doctor.appointmentSettings,
      });
    } catch (err) {
      next(err);
    }
  },

  updatePrivacySettings: async (req, res, next) => {
    try {
      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            privacySettings: req.body,
            updatedAt: new Date(),
          },
        },
        { new: true }
      ).select("privacySettings");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Privacy settings updated successfully",
        privacySettings: doctor.privacySettings,
      });
    } catch (err) {
      next(err);
    }
  },

  addEducation: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id);
      if (!doctor) throw createError(404, "Doctor not found");

      doctor.educations.push(req.body);
      doctor.updatedAt = new Date();
      await doctor.save();

      res.json({
        message: "Education added successfully",
        education: doctor.educations[doctor.educations.length - 1],
      });
    } catch (err) {
      next(err);
    }
  },

  addCertification: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id);
      if (!doctor) throw createError(404, "Doctor not found");

      doctor.certifications.push(req.body);
      doctor.updatedAt = new Date();
      await doctor.save();

      res.json({
        message: "Certification added successfully",
        certification: doctor.certifications[doctor.certifications.length - 1],
      });
    } catch (err) {
      next(err);
    }
  },

  // Public Profile Methods
  getPublicProfile: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.params.id).select(
        "-password -passwordResetToken -passwordResetExpires -bankDetails -privacySettings -contact.emergency"
      );

      if (!doctor) throw createError(404, "Doctor not found");

      // Check if profile is public
      if (doctor.privacySettings?.profileVisibility === "private") {
        throw createError(403, "Profile is private");
      }

      res.json(doctor);
    } catch (err) {
      next(err);
    }
  },

  searchDoctors: async (req, res, next) => {
    try {
      const {
        specialization,
        city,
        state,
        availabilityType,
        minRating,
        maxFee,
        gender,
        sortBy,
        isAvailableToday,
        page = 1,
        limit = 10,
      } = req.query;

      const filter = {};

      // Build filter criteria
      if (specialization && specialization !== 'all') {
        filter.specialization = new RegExp(specialization, "i");
      }

      // Default to showing only active, verified, approved doctors unless specified otherwise
      // Moving this to an optional filter to ensure something is displayed during development
      if (req.query.status !== 'all') {
        filter.isActive = true;
        // In local development, we might not have verified/approved doctors yet
        // filter.verified = true;
        // filter.isApproved = true;
      }

      if (gender && gender !== 'all') {
        filter.gender = new RegExp(gender, "i");
      }
      if (city && city !== 'all') {
        filter.$or = [
          { city: new RegExp(city, "i") },
          { "locationInfo.city": new RegExp(city, "i") },
        ];
      }
      if (state && state !== 'all') {
        filter.$or = [
          { state: new RegExp(state, "i") },
          { "locationInfo.state": new RegExp(state, "i") },
        ];
      }
      if (availabilityType && availabilityType !== 'all') {
        filter.availabilityType = availabilityType;
      }
      if (minRating) {
        filter.rating = { $gte: parseFloat(minRating) };
      }
      if (maxFee) {
        filter.consultationFee = { $lte: parseFloat(maxFee) };
      }
      if (isAvailableToday === 'true') {
        filter.availability = new RegExp("Available Today", "i");
      }

      console.log('🔍 Doctor Search Filter:', JSON.stringify(filter));

      const skip = (page - 1) * limit;

      // Define sort criteria
      let sortCriteria = { rating: -1, reviewCount: -1 };
      if (sortBy === 'fee') {
        sortCriteria = { consultationFee: 1 };
      } else if (sortBy === 'experience') {
        sortCriteria = { yearsOfExperience: -1 };
      } else if (sortBy === 'rating') {
        sortCriteria = { rating: -1 };
      }

      const doctors = await Doctor.find(filter)
        .select(
          "firstName lastName specialization rating reviewCount consultationFee availabilityType image locationInfo hospital yearsOfExperience availability gender languages contact educations verified isActive isApproved"
        )
        .sort(sortCriteria)
        .skip(skip)
        .limit(parseInt(limit));

      console.log(`✅ Found ${doctors.length} doctors matching search`);

      const total = await Doctor.countDocuments(filter);

      res.json({
        doctors,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  getTopRatedDoctors: async (req, res, next) => {
    try {
      const limit = parseInt(req.query.limit) || 10;

      const doctors = await Doctor.getTopRated(limit);

      res.json(doctors);
    } catch (err) {
      next(err);
    }
  },

  // Admin Methods
  getAllDoctors: async (req, res, next) => {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const skip = (page - 1) * limit;

      const filter = {};
      if (status === "pending") filter.isApproved = false;
      if (status === "approved") filter.isApproved = true;
      if (status === "active") filter.isActive = true;

      const doctors = await Doctor.find(filter)
        .select("-password -passwordResetToken -passwordResetExpires")
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 });

      const total = await Doctor.countDocuments(filter);

      res.json({
        doctors,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
        },
      });
    } catch (err) {
      next(err);
    }
  },



  getDoctorById: async (req, res) => {
    try {
      const { id } = req.params;

      console.log("=== GET DOCTOR BY ID ===");
      console.log("Requested ID:", id);
      console.log("Is valid ObjectId?", mongoose.Types.ObjectId.isValid(id));

      // Validate MongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(id)) {
        console.log("Invalid ID format");
        return res.status(400).json({
          success: false,
          message: "Invalid doctor ID format.",
        });
      }

      console.log("Fetching doctor from database...");

      // Fetch doctor WITHOUT populate
      const doctor = await Doctor.findById(id)
        .select(
          "-password -refreshToken -emailVerificationToken -passwordResetToken -passwordResetExpires"
        )
        .lean();

      console.log("Database query result:", doctor);

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor not found.",
        });
      }

      console.log("Doctor found, sending response");

      return res.status(200).json({
        success: true,
        message: "Doctor retrieved successfully",
        data: doctor,
      });
    } catch (error) {
      console.error("=== ERROR IN getDoctorById ===");
      console.error(error);

      return res.status(500).json({
        success: false,
        message: "Internal server error in getDoctorById",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  },


  approveDoctor: async (req, res, next) => {
    try {
      const doctor = await Doctor.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            isApproved: true,
            verified: true,
            updatedAt: new Date(),
          },
        },
        { new: true }
      ).select("-password");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Doctor approved successfully",
        doctor,
      });
    } catch (err) {
      next(err);
    }
  },

  deactivateDoctor: async (req, res, next) => {
    try {
      const doctor = await Doctor.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            isActive: false,
            updatedAt: new Date(),
          },
        },
        { new: true }
      ).select("-password");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Doctor deactivated successfully",
        doctor,
      });
    } catch (err) {
      next(err);
    }
  },

  // Statistics
  getDoctorStats: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id).select(
        "totalPatients rating reviewCount satisfactionRate"
      );

      if (!doctor) throw createError(404, "Doctor not found");

      // You can add more complex statistics here
      const stats = {
        totalPatients: doctor.totalPatients,
        averageRating: doctor.rating,
        totalReviews: doctor.reviewCount,
        satisfactionRate: doctor.satisfactionRate,
        monthlyEarnings: 0, // You would calculate this from appointments
        upcomingAppointments: 0, // You would get this from appointments
      };

      res.json(stats);
    } catch (err) {
      next(err);
    }
  },

  getDoctorsBySpecialization: async (req, res, next) => {
    try {
      const { specialization } = req.params;

      if (!specialization) {
        return next(createError(400, "Specialization is required"));
      }

      // Capitalize first letter (Ophthalmology, Cardiology, etc.)
      const formattedSpecialization =
        specialization.charAt(0).toUpperCase() + specialization.slice(1).toLowerCase();

      // Find doctors with exact specialization match
      const doctors = await Doctor.find({
        specialization: formattedSpecialization,
      })
      if (!doctors || doctors.length === 0) {
        return next(
          createError(404, "No doctors found for this specialization")
        );
      }

      res.status(200).json({
        success: true,
        count: doctors.length,
        data: doctors,
      });

    } catch (err) {
      next(err);
    }
  },

  // Digital Signature Management
  updateDigitalSignature: async (req, res, next) => {
    try {
      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            digitalSignature: req.body,
            updatedAt: new Date(),
          },
        },
        { new: true, runValidators: true }
      ).select("digitalSignature");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Digital signature updated successfully",
        digitalSignature: doctor.digitalSignature,
      });
    } catch (err) {
      next(err);
    }
  },

  getDigitalSignature: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id).select("digitalSignature");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        digitalSignature: doctor.digitalSignature,
      });
    } catch (err) {
      next(err);
    }
  },

  // Header Section Management
  updateHeaderSection: async (req, res, next) => {
    try {
      const doctor = await Doctor.findByIdAndUpdate(
        req.user.id,
        {
          $set: {
            headerSection: req.body,
            updatedAt: new Date(),
          },
        },
        { new: true, runValidators: true }
      ).select("headerSection");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Header section updated successfully",
        headerSection: doctor.headerSection,
      });
    } catch (err) {
      next(err);
    }
  },

  getHeaderSection: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id).select("headerSection");

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        headerSection: doctor.headerSection,
      });
    } catch (err) {
      next(err);
    }
  },

  // Get complete prescription branding data (signature + header)
  getPrescriptionBranding: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id).select(
        "firstName lastName email phone licenseNumber specialization hospital address city state qualifications yearsOfExperience digitalSignature headerSection"
      );

      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        doctor: {
          fullName: `${doctor.firstName} ${doctor.lastName}`,
          email: doctor.email,
          phone: doctor.phone,
          licenseNumber: doctor.licenseNumber,
          specialization: doctor.specialization,
          hospital: doctor.hospital,
          address: doctor.address,
          city: doctor.city,
          state: doctor.state,
          qualifications: doctor.qualifications,
          yearsOfExperience: doctor.yearsOfExperience,
        },
        digitalSignature: doctor.digitalSignature,
        headerSection: doctor.headerSection,
      });
    } catch (err) {
      next(err);
    }
  },

  logoutDoctor: async (req, res, next) => {
    try {
      const doctor = await Doctor.findById(req.user.id);
      if (!doctor) throw createError(404, "Doctor not found");

      res.json({
        message: "Logout successful",
        doctor: {
          id: doctor._id,
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          email: doctor.email
        }
      });
    } catch (err) {
      next(err);
    }
  }

};