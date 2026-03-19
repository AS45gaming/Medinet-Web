/**
 * Network Security Routes
 * RESTful API endpoints for network security operations
 */

import express from 'express';
import {
    getActiveThreats,
    getMitreAttackMappings,
    getBehavioralAnomalies,
    getGeoIPAnalysis,
    analyzePacket,
    getHoneypotActivity,
    getFirewallRules,
    blockIP,
    getNetworkStats,
    getIDSAlerts,
    getDeceptionStatus,
    getThreatFeed,
    healthCheck,
    getPortStatus
} from '../controllers/networkSecurityController.js';
import { authenticateAdmin, checkAdminRole } from '../../middleware/admin-middleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { securityLogger } from '../middleware/securityLoggerMiddleware.js';

const router = express.Router();

// Apply security logging to all routes
router.use(securityLogger);

// ============================================
// PUBLIC ROUTES (with rate limiting applied in main server)
// ============================================

/**
 * @route   GET /api/network-security/health
 * @desc    Health check for network security system
 * @access  Public
 */
router.get('/health', healthCheck);

// ============================================
// PROTECTED ROUTES (Admin/Super-Admin only)
// ============================================

/**
 * @route   GET /api/network-security/threats/active
 * @desc    Get active threats in real-time
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/threats/active',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getActiveThreats
);

/**
 * @route   GET /api/network-security/threats/mitre-attack
 * @desc    Get MITRE ATT&CK technique mappings
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/threats/mitre-attack',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getMitreAttackMappings
);

/**
 * @route   GET /api/network-security/threats/behavioral-anomalies
 * @desc    Get behavioral anomalies detected
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/threats/behavioral-anomalies',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getBehavioralAnomalies
);

/**
 * @route   GET /api/network-security/threats/geoip/:ip
 * @desc    Get GeoIP analysis for specific IP
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/threats/geoip/:ip',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getGeoIPAnalysis
);

/**
 * @route   POST /api/network-security/threats/analyze-packet
 * @desc    Analyze network packet for threats
 * @access  Private (Admin, Super-Admin)
 */
router.post(
    '/threats/analyze-packet',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    validateRequest('analyzePacket'),
    analyzePacket
);

/**
 * @route   GET /api/network-security/honeypot/activity
 * @desc    Get honeypot activity logs
 * @access  Private (Super-Admin only)
 */
router.get(
    '/honeypot/activity',
    authenticateAdmin,
    checkAdminRole(['super_admin']),
    getHoneypotActivity
);

/**
 * @route   GET /api/network-security/firewall/rules
 * @desc    Get firewall rules
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/firewall/rules',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getFirewallRules
);

/**
 * @route   POST /api/network-security/firewall/block
 * @desc    Block IP address manually
 * @access  Private (Super-Admin only)
 */
router.post(
    '/firewall/block',
    authenticateAdmin,
    checkAdminRole(['super_admin']),
    validateRequest('blockIP'),
    blockIP
);

/**
 * @route   GET /api/network-security/stats
 * @desc    Get network statistics
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/stats',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getNetworkStats
);

/**
 * @route   GET /api/network-security/ids/alerts
 * @desc    Get IDS/IPS alerts
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/ids/alerts',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getIDSAlerts
);

/**
 * @route   GET /api/network-security/deception/status
 * @desc    Get deception network status
 * @access  Private (Super-Admin only)
 */
router.get(
    '/deception/status',
    authenticateAdmin,
    checkAdminRole(['super_admin']),
    getDeceptionStatus
);

/**
 * @route   GET /api/network-security/threats/feed
 * @desc    Get real-time threat intelligence feed
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/threats/feed',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getThreatFeed
);

/**
 * @route   GET /api/network-security/ports/status
 * @desc    Get real-time port monitoring status
 * @access  Private (Admin, Super-Admin)
 */
router.get(
    '/ports/status',
    authenticateAdmin,
    checkAdminRole(['admin', 'super_admin']),
    getPortStatus
);

export default router;