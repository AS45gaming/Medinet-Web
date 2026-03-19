import createError from 'http-errors';

// Valid blood types constant
const VALID_BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_URGENCIES = ['critical', 'urgent', 'moderate', 'planned'];

// Validate blood type
export const validateBloodType = (req, res, next) => {
  const { bloodType } = req.body;

  if (!bloodType) {
    return res.status(400).json({
      success: false,
      message: 'Blood type is required',
      field: 'bloodType',
    });
  }

  if (!VALID_BLOOD_TYPES.includes(bloodType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid blood type. Must be one of: ${VALID_BLOOD_TYPES.join(', ')}`,
      field: 'bloodType',
      validValues: VALID_BLOOD_TYPES,
    });
  }
  
  console.log('✅ Blood type validation passed:', bloodType);
  return next();
};

// Validate urgency level
export const validateUrgency = (req, res, next) => {
  const { urgency } = req.body;

  if (!urgency) {
    return res.status(400).json({
      success: false,
      message: 'Urgency level is required',
      field: 'urgency',
    });
  }

  if (!VALID_URGENCIES.includes(urgency)) {
    return res.status(400).json({
      success: false,
      message: `Invalid urgency level. Must be one of: ${VALID_URGENCIES.join(', ')}`,
      field: 'urgency',
      validValues: VALID_URGENCIES,
    });
  }
  
  console.log('✅ Urgency validation passed:', urgency);
  return next();
};

// Validate phone number
export const validatePhone = (req, res, next) => {
  const { contactPhone } = req.body;
  
  if (!contactPhone) {
    return res.status(400).json({
      success: false,
      message: 'Contact phone number is required',
      field: 'contactPhone',
    });
  }

  // Trim whitespace
  const trimmedPhone = contactPhone.trim();
  
  if (trimmedPhone.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Contact phone number cannot be empty',
      field: 'contactPhone',
    });
  }

  // More lenient phone validation - just check if it has at least 10 digits
  const digitsOnly = trimmedPhone.replace(/\D/g, '');
  
  if (digitsOnly.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Phone number must contain at least 10 digits',
      field: 'contactPhone',
    });
  }

  if (digitsOnly.length > 15) {
    return res.status(400).json({
      success: false,
      message: 'Phone number must not exceed 15 digits',
      field: 'contactPhone',
    });
  }
  
  console.log('✅ Phone validation passed:', contactPhone);
  return next();
};

// Validate email
export const validateEmail = (req, res, next) => {
  const { contactEmail } = req.body;
  
  if (!contactEmail) {
    return res.status(400).json({
      success: false,
      message: 'Contact email is required',
      field: 'contactEmail',
    });
  }

  // Trim and lowercase
  const trimmedEmail = contactEmail.trim().toLowerCase();
  
  if (trimmedEmail.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Contact email cannot be empty',
      field: 'contactEmail',
    });
  }

  // Enhanced email validation
  const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmedEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email format. Please provide a valid email address',
      field: 'contactEmail',
    });
  }

  // Update the body with cleaned email
  req.body.contactEmail = trimmedEmail;
  
  console.log('✅ Email validation passed:', trimmedEmail);
  return next();
};

// Rate limiting for blood requests (prevent spam)
// Simple in-memory rate limiter - for production, use Redis
const requestTracker = new Map();
const acceptTracker = new Map();

export const bloodRequestRateLimit = (req, res, next) => {
  const identifier = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 60 * 1000; // 1 hour
  const maxRequests = 5; // Max 5 requests per hour

  if (!requestTracker.has(identifier)) {
    requestTracker.set(identifier, []);
  }

  const requests = requestTracker.get(identifier);
  const recentRequests = requests.filter((timestamp) => now - timestamp < windowMs);

  if (recentRequests.length >= maxRequests) {
    const oldestRequest = Math.min(...recentRequests);
    const timeUntilReset = Math.ceil((oldestRequest + windowMs - now) / 60000); // minutes
    
    return res.status(429).json({
      success: false,
      message: `Too many blood requests. Please try again in ${timeUntilReset} minute(s).`,
      retryAfter: timeUntilReset,
    });
  }

  recentRequests.push(now);
  requestTracker.set(identifier, recentRequests);

  // Clean up old entries periodically
  if (Math.random() < 0.01) {
    for (const [key, timestamps] of requestTracker.entries()) {
      const validTimestamps = timestamps.filter((timestamp) => now - timestamp < windowMs);
      if (validTimestamps.length === 0) {
        requestTracker.delete(key);
      } else {
        requestTracker.set(key, validTimestamps);
      }
    }
  }

  console.log(`✅ Rate limit check passed: ${recentRequests.length}/${maxRequests} requests in last hour`);
  return next();
};

// Rate limiting for accepting requests (prevent spam acceptances)
export const acceptRequestRateLimit = (req, res, next) => {
  const identifier = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAccepts = 10; // Max 10 accepts per 15 minutes

  if (!acceptTracker.has(identifier)) {
    acceptTracker.set(identifier, []);
  }

  const accepts = acceptTracker.get(identifier);
  const recentAccepts = accepts.filter((timestamp) => now - timestamp < windowMs);

  if (recentAccepts.length >= maxAccepts) {
    const oldestAccept = Math.min(...recentAccepts);
    const timeUntilReset = Math.ceil((oldestAccept + windowMs - now) / 60000); // minutes
    
    return res.status(429).json({
      success: false,
      message: `Too many acceptance requests. Please try again in ${timeUntilReset} minute(s).`,
      retryAfter: timeUntilReset,
    });
  }

  recentAccepts.push(now);
  acceptTracker.set(identifier, recentAccepts);

  // Clean up old entries periodically
  if (Math.random() < 0.01) {
    for (const [key, timestamps] of acceptTracker.entries()) {
      const validTimestamps = timestamps.filter((timestamp) => now - timestamp < windowMs);
      if (validTimestamps.length === 0) {
        acceptTracker.delete(key);
      } else {
        acceptTracker.set(key, validTimestamps);
      }
    }
  }

  console.log(`✅ Accept rate limit check passed: ${recentAccepts.length}/${maxAccepts} accepts in last 15 minutes`);
  return next();
};

// Validate units required
export const validateUnitsRequired = (req, res, next) => {
  const { unitsRequired } = req.body;

  if (!unitsRequired) {
    return res.status(400).json({
      success: false,
      message: 'Units required is mandatory',
      field: 'unitsRequired',
    });
  }

  const units = parseInt(unitsRequired, 10);

  if (isNaN(units) || units < 1 || units > 10) {
    return res.status(400).json({
      success: false,
      message: 'Units required must be a number between 1 and 10',
      field: 'unitsRequired',
    });
  }

  console.log('✅ Units validation passed:', units);
  return next();
};

export default {
  validateBloodType,
  validateUrgency,
  validatePhone,
  validateEmail,
  validateUnitsRequired,
  bloodRequestRateLimit,
  acceptRequestRateLimit,
};