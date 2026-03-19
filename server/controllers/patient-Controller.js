import Patient from "../models/Patient.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { generateToken } from "../config/jwt.js";
import RefreshToken from "../models/RefreshToken.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from "../schemas/patientSchemas.js";
import otpService from "../services/emailService.js";
import createError from "http-errors";

export const patientController = {


  registerPatient: async (req, res, next) => {
    try {
      console.log("📝 Registration request received:", req.body);
      const { fullName, dateOfBirth, gender, email, phone, password } =
        req.body;

      if (!email && !phone) throw createError(400, "Email or phone required");

      //  Check if already exists
      const query = [];
      if (email) query.push({ email });
      if (phone) query.push({ phone });
      let existingPatient = await Patient.findOne({ $or: query });
      console.log("🔍 Existing patient check:", existingPatient ? "Found" : "Not found");

      //  Generate new OTP & expiry
      const otp = crypto.randomInt(100000, 999999).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
      console.log("🔐 Generated OTP:", otp);

      //  If existing, update instead of conflict
      if (existingPatient) {
        existingPatient.password = await bcrypt.hash(password, 10);
        existingPatient.otp = otp;
        existingPatient.otpExpires = otpExpires;
        existingPatient.isVerified = false;
        await existingPatient.save();
        console.log("✅ Existing patient updated");

        // Send OTP via email or phone
        if (email) {
          await otpService.sendOTPEmail(email, otp);
        } else if (phone) {
          await otpService.generatePhoneOTP(phone);
        }

        return res.status(200).json({
          message: "Existing account updated. OTP re-sent for verification.",
          verificationChannel: email ? "email" : "phone",
          maskedValue: email
            ? `${email.slice(0, 2)}***@${email.split("@")[1]}`
            : `+91*******${phone.slice(-3)}`,
        });
      }

      //  New registration
      console.log("🆕 Creating new patient...");
      const hashedPassword = await bcrypt.hash(password, 10);
      const patient = new Patient({
        fullName,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender,
        email: email ?? null,
        phone: phone ?? null,
        password: hashedPassword,
        otp,
        otpExpires,
      });

      console.log("💾 Saving patient to database...");
      await patient.save();
      console.log("✅ Patient saved successfully! ID:", patient._id);

      // Send OTP via email or phone
      if (email) {
        await otpService.sendOTPEmail(email, otp);
      } else if (phone) {
        await otpService.generatePhoneOTP(phone);
      }

      return res.status(201).json({
        message: "Registration successful. Verify OTP sent to your contact.",
        verificationChannel: email ? "email" : "phone",
        maskedValue: email
          ? `${email.slice(0, 2)}***@${email.split("@")[1]}`
          : `+91*******${phone.slice(-3)}`,
      });
    } catch (error) {
      console.error("❌ Registration error:", error);
      next(error);
    }
  },

  verifyOtp: async (req, res, next) => {
    try {
      const { identifier, otp } = req.body;

      if (!identifier || !otp?.toString().length === 6) {
        throw createError(400, "Email/phone and 6-digit OTP required");
      }

      const query = identifier.includes("@") ? { email: identifier } : { phone: identifier };

      const patient = await Patient.findOne({
        ...query,
        otp,
        otpExpires: { $gt: new Date() },
      });

      if (!patient) {
        throw createError(400, "Invalid or expired OTP");
      }

      patient.isVerified = true;
      patient.otp = undefined;
      patient.otpExpires = undefined;
      await patient.save();

      res.json({ message: "Account verified successfully" });
    } catch (error) {
      next(error);
    }
  },


  resendOtp: async (req, res, next) => {
    try {
      const { email, phone } = req.body;
      if (!email && !phone) throw createError(400, "Email or phone required");

      const patient = await Patient.findOne({ $or: [{ email }, { phone }] });
      if (!patient) throw createError(404, "Patient not found");
      if (patient.isVerified)
        throw createError(400, "Account already verified");

      const otp = crypto.randomInt(100000, 999999).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
      patient.otp = otp;
      patient.otpExpires = otpExpires;
      await patient.save();

      // Send OTP via email or phone
      if (email) {
        await otpService.sendOTPEmail(email, otp);
      } else if (phone) {
        await otpService.generatePhoneOTP(phone);
      }

      res.json({ message: "New OTP sent successfully" });
    } catch (err) {
      next(err);
    }
  },

  loginPatient: async (req, res, next) => {
    try {
      const { identifier, password } = req.body;

      const patient = await Patient.findOne({
        $or: [{ email: identifier }, { phone: identifier }],
      });

      if (!patient) throw createError(401, "Invalid credentials");

      if (!(await bcrypt.compare(password, patient.password))) {
        throw createError(401, "Invalid credentials");
      }

      // ← Add this check
      if (!patient.isVerified) {
        // Optionally re-send OTP here
        const otp = crypto.randomInt(100000, 999999).toString();
        patient.otp = otp;
        patient.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
        await patient.save();

        if (patient.email) await otpService.sendOTPEmail(patient.email, otp);
        if (patient.phone) await otpService.generatePhoneOTP(patient.phone);

        return res.status(403).json({
          message: "Account not verified. OTP re-sent.",
          requireVerification: true,
          masked: patient.email
            ? `${patient.email.slice(0, 2)}***@${patient.email.split("@")[1]}`
            : `****${patient.phone.slice(-4)}`,
        });
      }

      const token = generateToken({ id: patient._id, role: 'patient' });
      res.json({
        message: "Login successful",
        token,
        patient: { id: patient._id, isVerified: true },
      });
    } catch (err) {
      next(err);
    }
  },

  forgotPassword: async (req, res, next) => {
    try {
      const { error } = forgotPasswordSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const { email } = req.body;
      const patient = await Patient.findOne({ email });
      if (!patient) throw createError(404, "Patient not found");

      const resetToken = crypto.randomBytes(32).toString("hex");
      patient.resetPasswordToken = resetToken;
      patient.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await patient.save();

      await otpService.sendPasswordResetEmail(email, resetToken);
      res.json({ message: "Password reset email sent" });
    } catch (err) {
      next(err);
    }
  },

  resetPassword: async (req, res, next) => {
    try {
      const { error } = resetPasswordSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      const { token, newPassword } = req.body;
      const patient = await Patient.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: new Date() },
      });
      if (!patient) throw createError(400, "Invalid or expired reset token");

      patient.password = await bcrypt.hash(newPassword, 10);
      patient.resetPasswordToken = undefined;
      patient.resetPasswordExpires = undefined;
      await patient.save();

      res.json({ message: "Password reset successful" });
    } catch (err) {
      next(err);
    }
  },

  getPatientProfile: async (req, res, next) => {
    try {
      const patient = await Patient.findById(req.user.id).select(
        "-password -otp -otpExpires -resetPasswordToken -resetPasswordExpires"
      );
      if (!patient) throw createError(404, "Patient not found");
      res.json(patient);
    } catch (err) {
      next(err);
    }
  },

  // updatePatientProfile: async (req, res, next) => {
  //   console.log("req.body in updateProfile:", req.body);
  //   try {
  //     const { error } = updateProfileSchema.validate(req.body);
  //     if (error) throw createError(400, error.details[0].message);

  //     const patient = await Patient.findByIdAndUpdate(
  //       req.user.id,
  //       { $set: req.body },
  //       { new: true, runValidators: true }
  //     ).select(
  //       "-password -otp -otpExpires -resetPasswordToken -resetPasswordExpires"
  //     );
  //     if (!patient) throw createError(404, "Patient not found");

  //     res.json(patient);
  //   } catch (err) {
  //     next(err);
  //   }
  // },


  updatePatientProfile: async (req, res, next) => {
    console.log("req.body in updateProfile:", req.body);
    try {
      // Validate schema first
      const { error } = updateProfileSchema.validate(req.body);
      if (error) throw createError(400, error.details[0].message);

      //  Clean data before updating
      const updateData = { ...req.body };

      // Remove fields with empty strings to prevent enum/validation errors
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === "" || updateData[key] === null) {
          delete updateData[key];
        }
      });

      //  Optional: enforce only allowed fields
      const allowedFields = [
        "fullName",
        "dateOfBirth",
        "gender",
        "email",
        "phone",
        "address",
        "city",
        "state",
        "pincode",
        "bloodGroup",
        "zipCode",
        "country",
        "primaryDoctor"
      ];

      Object.keys(updateData).forEach((key) => {
        if (!allowedFields.includes(key)) {
          delete updateData[key];
        }
      });

      //Run the update safely
      const patient = await Patient.findByIdAndUpdate(
        req.user.id,
        { $set: updateData },
        { new: true, runValidators: true }
      ).select("-password -otp -otpExpires -resetPasswordToken -resetPasswordExpires");

      if (!patient) throw createError(404, "Patient not found");

      res.json({ message: "Profile updated successfully", patient });
    } catch (err) {
      console.error("Update profile error:", err);
      next(err);
    }
  },

  // logout: async (req, res, next) => {
  //   console.log("entered logout controller");
  //   try {
  //     console.log("Logout req.body:", req.body);
  //     const { refreshToken } = req.body;
  //     console.log("Logout refreshToken:", refreshToken);
  //     if (!refreshToken) throw createError(400, "Refresh token is required");

  //     await RefreshToken.findOneAndDelete({ token: refreshToken });
  //     await Patient.findByIdAndUpdate(req.user.id, { lastLogout: new Date() });

  //     res.json({ success: true, message: "Logged out successfully" });
  //   } catch (err) {
  //     next(err);
  //   }
  // },


  // controllers/patientController.js
  googleLogin: async (req, res, next) => {
    try {
      const { email, name, googleId, profileImage } = req.body;
      if (!email || !googleId) throw createError(400, "Google email and ID required");

      let patient = await Patient.findOne({ $or: [{ googleId }, { email }] });

      if (patient) {
        // Link googleId if not already linked
        if (!patient.googleId) {
          patient.googleId = googleId;
          await patient.save();
        }
      } else {
        // Create new patient for Google login
        patient = new Patient({
          email,
          fullName: name,
          googleId,
          profileImage,
          isVerified: true, // Google verified
          emailVerified: true
        });
        await patient.save();
      }

      const token = generateToken({ id: patient._id, role: 'patient' });
      res.json({
        message: "Google login successful",
        token,
        patient: { id: patient._id, isVerified: true },
      });
    } catch (err) {
      next(err);
    }
  },

  facebookLogin: async (req, res, next) => {
    try {
      const { email, name, facebookId, profileImage } = req.body;
      if (!facebookId) throw createError(400, "Facebook ID required");

      let query = [{ facebookId }];
      if (email) query.push({ email });

      let patient = await Patient.findOne({ $or: query });

      if (patient) {
        // Link facebookId if not already linked
        if (!patient.facebookId) {
          patient.facebookId = facebookId;
          await patient.save();
        }
      } else {
        // Create new patient for Facebook login
        patient = new Patient({
          email: email || null,
          fullName: name,
          facebookId,
          profileImage,
          isVerified: true, // FB verified
          emailVerified: !!email
        });
        await patient.save();
      }

      const token = generateToken({ id: patient._id, role: 'patient' });
      res.json({
        message: "Facebook login successful",
        token,
        patient: { id: patient._id, isVerified: true },
      });
    } catch (err) {
      next(err);
    }
  },

  logout: async (req, res, next) => {
    console.log("Entered logout controller");
    try {
      const refreshToken =
        req.cookies?.refreshToken || req.body?.refreshToken;

      console.log("Logout refreshToken:", refreshToken);

      if (!refreshToken) throw createError(400, "Refresh token is required");
      await RefreshToken.findOneAndDelete({ token: refreshToken });
      if (req.user?.id) {
        await Patient.findByIdAndUpdate(req.user.id, {
          lastLogout: new Date(),
        });
      }
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");

      console.log("✅ Logged out successfully");
      return res.json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (err) {
      console.error("Logout error:", err);
      next(err);
    }
  },

};