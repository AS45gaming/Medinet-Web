import ServiceProvider from '../models/ServiceProviderAdmin.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { generateToken } from '../config/jwt.js';

// ─────────────────────────────────────────────────────────
// Register Service Provider
// ─────────────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    // Validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const {
      organizationName,
      organizationType,
      workRole,
      email,
      phone,
      address,
      city,
      state,
      country,
      password,
      confirmPassword,
      termsAccepted,
    } = req.body;

    // Validate passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    // Validate password strength
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    // Validate terms accepted
    if (!termsAccepted || termsAccepted === 'false') {
      return res.status(400).json({ success: false, message: 'You must accept terms and conditions' });
    }

    // Validate organizationType
    const validTypes = ['hospital', 'clinic', 'nursing', 'pharmacy', 'lab'];
    if (!validTypes.includes(organizationType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid organization type. Must be one of: ${validTypes.join(', ')}`,
      });
    }

    // Check for duplicate email
    const existingProvider = await ServiceProvider.findOne({ email: email.toLowerCase().trim() });
    if (existingProvider) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Handle file upload
    let registrationProof = null;
    if (req.file) {
      registrationProof = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        mimetype: req.file.mimetype,
        size: req.file.size,
      };
    }

    // Create new provider (password is hashed by Mongoose pre-save middleware)
    const serviceProvider = new ServiceProvider({
      organizationName: organizationName.trim(),
      organizationType,
      workRole: workRole.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      country: country.trim(),
      password,
      registrationProof,
      termsAccepted: true,
    });

    await serviceProvider.save();

    // Generate JWT token for immediate use after registration
    const jwtToken = generateToken({
      id: serviceProvider._id,
      email: serviceProvider.email,
      role: 'provider',
      organizationType: serviceProvider.organizationType
    });

    console.log('\n✅ Service Provider Registered:');
    console.log('─────────────────────────────────');
    console.log('  Email:', serviceProvider.email);
    console.log('  Organization:', serviceProvider.organizationName);
    console.log('  Type:', serviceProvider.organizationType);
    console.log('  Token Generated:', serviceProvider.uniqueToken);
    console.log('─────────────────────────────────\n');

    res.status(201).json({
      success: true,
      message: 'Registration successful. Save your security token.',
      data: {
        id: serviceProvider._id,
        email: serviceProvider.email,
        organizationName: serviceProvider.organizationName,
        organizationType: serviceProvider.organizationType,
        uniqueToken: serviceProvider.uniqueToken,
        token: jwtToken,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    let message = 'Internal server error';
    if (error.name === 'ValidationError') {
      message = Object.values(error.errors).map((err) => err.message).join(', ');
    } else if (error.code === 11000) {
      message = 'Duplicate email address';
    }
    res.status(500).json({ success: false, message, error: error.message });
  }
};

// ─────────────────────────────────────────────────────────
// Login Service Provider
// ─────────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password, uniqueToken } = req.body;

    console.log('\n🔐 Service Provider Login Attempt:');
    console.log('─────────────────────────────────');
    console.log('  Email:', email);
    console.log('  Password provided:', password ? 'Yes' : 'No');
    console.log('  Token provided:', uniqueToken ? 'Yes' : 'No');

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Find provider by email (include password and uniqueToken for verification)
    const serviceProvider = await ServiceProvider.findOne({
      email: email.toLowerCase().trim(),
    }).select('+password +uniqueToken');

    if (!serviceProvider) {
      console.log('❌ User not found:', email);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    console.log('✅ User found:', email);
    console.log('  Organization Type:', serviceProvider.organizationType);

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, serviceProvider.password);
    if (!isPasswordValid) {
      console.log('❌ Invalid password for:', email);
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }

    // Verify unique token if provided (backward compatibility)
    if (uniqueToken) {
      const trimmedToken = uniqueToken.trim();
      const storedTokenTrimmed = (serviceProvider.uniqueToken || '').trim();

      if (storedTokenTrimmed !== trimmedToken) {
        console.log('❌ Token mismatch for:', email);
        return res.status(401).json({ success: false, message: 'Invalid unique token' });
      }
      console.log('✅ Token verified successfully');
    }

    // Generate JWT with organizationType included
    const jwtToken = generateToken({
      id: serviceProvider._id,
      email: serviceProvider.email,
      role: 'provider',
      organizationType: serviceProvider.organizationType,
      organizationName: serviceProvider.organizationName
    });

    console.log('✅ Login successful for:', email);
    console.log('  Organization Type:', serviceProvider.organizationType);
    console.log('─────────────────────────────────\n');

    // Return full provider data including organizationType for frontend redirect
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token: jwtToken,
        organizationType: serviceProvider.organizationType,
        organizationName: serviceProvider.organizationName,
        email: serviceProvider.email,
        workRole: serviceProvider.workRole,
        phone: serviceProvider.phone,
        address: serviceProvider.address,
        city: serviceProvider.city,
        state: serviceProvider.state,
        country: serviceProvider.country,
        providerId: serviceProvider._id,
        isVerified: serviceProvider.isVerified,
      },
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ─────────────────────────────────────────────────────────
// Verify Token Middleware (legacy – kept for backward compat)
// ─────────────────────────────────────────────────────────
export const verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
    req.provider = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// ─────────────────────────────────────────────────────────
// Get Profile (used by dashboard on page refresh)
// ─────────────────────────────────────────────────────────
export const getProfile = async (req, res) => {
  try {
    // req.user is attached by serviceProviderAuth middleware
    const providerId = req.user?.providerId || req.provider?.providerId;

    const provider = await ServiceProvider.findById(providerId).select('-password -uniqueToken');
    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    res.json({
      success: true,
      data: {
        providerId: provider._id,
        organizationName: provider.organizationName,
        organizationType: provider.organizationType,
        workRole: provider.workRole,
        email: provider.email,
        phone: provider.phone,
        address: provider.address,
        city: provider.city,
        state: provider.state,
        country: provider.country,
        isVerified: provider.isVerified,
        isActive: provider.isActive,
        createdAt: provider.createdAt,
        description: provider.description,
        rating: provider.rating,
        availability: provider.availability,
      },
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ─────────────────────────────────────────────────────────
// Get Dashboard Data (protected endpoint for dashboards)
// ─────────────────────────────────────────────────────────
export const getDashboardData = async (req, res) => {
  try {
    const providerId = req.user?.providerId;

    const provider = await ServiceProvider.findById(providerId).select('-password -uniqueToken');
    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider not found' });
    }

    // Return dashboard-specific data
    res.json({
      success: true,
      data: {
        organizationName: provider.organizationName,
        organizationType: provider.organizationType,
        workRole: provider.workRole,
        email: provider.email,
        phone: provider.phone,
        address: provider.address,
        city: provider.city,
        state: provider.state,
        country: provider.country,
        isVerified: provider.isVerified,
        isActive: provider.isActive,
        description: provider.description,
        rating: provider.rating,
        availability: provider.availability,
        appointments: provider.appointments || [],
        reviews: provider.reviews || [],
        createdAt: provider.createdAt,
        updatedAt: provider.updatedAt,
      },
    });
  } catch (error) {
    console.error('Dashboard data error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
  }
};

// Logout Service Provider
export const logout = async (req, res) => {
  try {
    const providerId = req.user?.providerId;
    const provider = await ServiceProvider.findById(providerId);

    res.json({
      success: true,
      message: 'Logout successful',
      data: {
        providerId: provider?._id,
        email: provider?.email,
        organizationName: provider?.organizationName
      }
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during logout' });
  }
};

// Export all functions as default
export default {
  register,
  login,
  logout,
  verifyToken,
  getProfile,
  getDashboardData,
};