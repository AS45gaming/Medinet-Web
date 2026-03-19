import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';

// 1. Security Headers (Helmet)
export const securityHeaders = () => helmet();

// 2. Rate Limiting
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP
  message: 'Too many requests from this IP, please try again after 15 minutes',
});

// 3. HTTP Parameter Pollution Prevention
export const preventParameterPollution = () =>
  hpp({
    whitelist: ['duration', 'ratingsQuantity', 'ratingsAverage', 'maxGroupSize', 'difficulty', 'price'],
  });

// 4. CORS Configuration Middleware
export const configureCORS = (req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
};

// 5. Recursive Input Sanitizer (XSS + Mongo)
export const sanitizeRequest = (req, res, next) => {
  const sanitize = (value) => {
    if (typeof value === 'string') {
      return value
        .replace(/[$.]/g, '')         // MongoDB operator protection
        .replace(/<[^>]*>?/gm, '');   // Strip HTML tags (XSS)
    } else if (typeof value === 'object' && value !== null) {
      for (const key in value) {
        value[key] = sanitize(value[key]);
      }
    }
    return value;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  req.params = sanitize(req.params);

  next();
};
