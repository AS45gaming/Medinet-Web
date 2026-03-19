import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import redisClient from './redisClient.js';
import { TooManyRequestsError } from '../utils/apiErrors.js';

const store = redisClient 
  ? new RedisStore({
      client: redisClient,
      prefix: 'ratelimit:',
    })
  : undefined;

const defaultLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  store,
  handler: (req, res, next) => {
    next(new TooManyRequestsError('Too many requests, please try again later'));
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  store,
  handler: (req, res, next) => {
    next(new TooManyRequestsError('Too many attempts, please try again later'));
  },
  skip: (req) => {
    const trustedIps = process.env.TRUSTED_IPS ? process.env.TRUSTED_IPS.split(',') : [];
    return trustedIps.includes(req.ip);
  },
});

const apiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  store,
});

const createLimiter = (options) => {
  return rateLimit({
    ...options,
    standardHeaders: true,
    legacyHeaders: false,
    store,
  });
};

export {
  defaultLimiter,
  authLimiter,
  apiLimiter,
  createLimiter,
};
