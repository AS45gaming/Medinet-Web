/**
 * Network Security Controller
 * Handles all network security operations with deception-first architecture
 */

import axios from 'axios';
import { networkSecurityService } from '../services/networkSecurityService.js';
import { deceptionService } from '../services/deceptionService.js';
import { threatIntelligenceService } from '../services/threatIntelligenceService.js';
import { mitreAttackService } from '../services/mitreAttackService.js';
import { portMonitoringService } from '../services/portMonitoringService.js';
import { logger } from '../../utils/logger.js';

// Network Security Python Backend URL
const PYTHON_BACKEND_URL = process.env.NETWORK_SECURITY_BACKEND_URL || 'http://localhost:5000';

/**
 * Get Active Threats
 */
export const getActiveThreats = async (req, res) => {
    try {
        // Fetch from Python backend
        const response = await axios.get(`${PYTHON_BACKEND_URL}/api/threats/active`, {
            timeout: 5000
        });

        // Enrich with additional intelligence
        const enrichedThreats = await threatIntelligenceService.enrichThreats(response.data.threats);

        res.status(200).json({
            success: true,
            total: enrichedThreats.length,
            threats: enrichedThreats,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching active threats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch active threats',
            error: error.message
        });
    }
};

/**
 * Get MITRE ATT&CK Mappings
 */
export const getMitreAttackMappings = async (req, res) => {
    try {
        const { timeRange = '24h' } = req.query;

        // Get threats from Python backend
        const threatsResponse = await axios.get(`${PYTHON_BACKEND_URL}/api/threats/history`, {
            params: { hours: timeRange === '24h' ? 24 : 168 },
            timeout: 5000
        });

        // Map to MITRE ATT&CK techniques
        const mitreData = await mitreAttackService.mapThreatsToMitre(threatsResponse.data.threats);

        res.status(200).json({
            success: true,
            data: mitreData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching MITRE ATT&CK mappings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch MITRE ATT&CK mappings',
            error: error.message
        });
    }
};

/**
 * Get Behavioral Anomalies
 */
export const getBehavioralAnomalies = async (req, res) => {
    try {
        const { limit = 50, severity } = req.query;

        // Fetch from local service
        const anomalies = await networkSecurityService.getBehavioralAnomalies({
            limit: parseInt(limit),
            severity
        });

        res.status(200).json({
            success: true,
            total: anomalies.length,
            anomalies,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching behavioral anomalies:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch behavioral anomalies',
            error: error.message
        });
    }
};

/**
 * Get GeoIP Analysis for IP
 */
export const getGeoIPAnalysis = async (req, res) => {
    try {
        const { ip } = req.params;

        if (!ip) {
            return res.status(400).json({
                success: false,
                message: 'IP address is required'
            });
        }

        // Validate IP format
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(ip)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid IP address format'
            });
        }

        const geoData = await threatIntelligenceService.getGeoIPData(ip);

        res.status(200).json({
            success: true,
            ip,
            data: geoData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching GeoIP analysis:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch GeoIP analysis',
            error: error.message
        });
    }
};

/**
 * Analyze Network Packet
 */
export const analyzePacket = async (req, res) => {
    try {
        const { packetData } = req.body;

        if (!packetData) {
            return res.status(400).json({
                success: false,
                message: 'Packet data is required'
            });
        }

        // Validate packet data structure
        if (!packetData.source_ip || !packetData.destination_ip) {
            return res.status(400).json({
                success: false,
                message: 'Invalid packet data: source_ip and destination_ip are required'
            });
        }

        // Analyze packet
        const analysis = await networkSecurityService.analyzePacket(packetData);

        // Log security event
        logger.info('Packet analyzed', {
            source: packetData.source_ip,
            destination: packetData.destination_ip,
            threat_score: analysis.threat_score
        });

        res.status(200).json({
            success: true,
            analysis,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error analyzing packet:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze packet',
            error: error.message
        });
    }
};

/**
 * Get Honeypot Activity
 */
export const getHoneypotActivity = async (req, res) => {
    try {
        const { limit = 100 } = req.query;

        const response = await axios.get(`${PYTHON_BACKEND_URL}/api/honeypot/activity`, {
            timeout: 5000
        });

        const activity = response.data.activity.slice(0, parseInt(limit));

        res.status(200).json({
            success: true,
            total: activity.length,
            activity,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching honeypot activity:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch honeypot activity',
            error: error.message
        });
    }
};

/**
 * Get Firewall Rules
 */
export const getFirewallRules = async (req, res) => {
    try {
        const response = await axios.get(`${PYTHON_BACKEND_URL}/api/firewall/rules`, {
            timeout: 5000
        });

        res.status(200).json({
            success: true,
            total: response.data.total,
            rules: response.data.rules,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching firewall rules:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch firewall rules',
            error: error.message
        });
    }
};

/**
 * Block IP Address
 */
export const blockIP = async (req, res) => {
    try {
        const { ip, reason, duration = 3600 } = req.body;

        if (!ip) {
            return res.status(400).json({
                success: false,
                message: 'IP address is required'
            });
        }

        // Validate IP format
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(ip)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid IP address format'
            });
        }

        const response = await axios.post(`${PYTHON_BACKEND_URL}/api/firewall/block`, {
            ip,
            reason: reason || 'Manual block from admin panel',
            duration: parseInt(duration)
        }, {
            timeout: 5000
        });

        // Log security event
        logger.warn('IP blocked manually', {
            ip,
            reason,
            duration,
            admin: req.user?.email || 'unknown'
        });

        // Broadcast to connected clients via Socket.IO
        if (req.app.get('io')) {
            req.app.get('io').emit('security-event', {
                type: 'IP_BLOCKED',
                ip,
                reason,
                timestamp: new Date().toISOString()
            });
        }

        res.status(200).json({
            success: true,
            message: 'IP blocked successfully',
            data: response.data,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error blocking IP:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to block IP',
            error: error.message
        });
    }
};

/**
 * Get Network Statistics
 */
export const getNetworkStats = async (req, res) => {
    try {
        const response = await axios.get(`${PYTHON_BACKEND_URL}/api/network/stats`, {
            timeout: 5000
        });

        res.status(200).json({
            success: true,
            stats: response.data,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching network stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch network statistics',
            error: error.message
        });
    }
};

/**
 * Get Intrusion Detection System (IDS) Alerts
 */
export const getIDSAlerts = async (req, res) => {
    try {
        const response = await axios.get(`${PYTHON_BACKEND_URL}/api/intrusion/attempts`, {
            timeout: 5000
        });

        res.status(200).json({
            success: true,
            total: response.data.total,
            attempts: response.data.attempts,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching IDS alerts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch IDS alerts',
            error: error.message
        });
    }
};

/**
 * Get Deception Network Status
 */
export const getDeceptionStatus = async (req, res) => {
    try {
        const status = await deceptionService.getStatus();

        res.status(200).json({
            success: true,
            status,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching deception status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch deception network status',
            error: error.message
        });
    }
};

/**
 * Get Real-time Threat Feed
 */
export const getThreatFeed = async (req, res) => {
    try {
        const feed = await threatIntelligenceService.getRealTimeFeed();

        res.status(200).json({
            success: true,
            feed,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error fetching threat feed:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch threat feed',
            error: error.message
        });
    }
};

/**
 * Health Check for Network Security System
 */
export const healthCheck = async (req, res) => {
    try {
        // Check Python backend
        const pythonBackend = await axios.get(`${PYTHON_BACKEND_URL}/health`, {
            timeout: 3000
        }).then(() => 'healthy').catch(() => 'unhealthy');

        res.status(200).json({
            success: true,
            status: 'operational',
            services: {
                nodeBackend: 'healthy',
                pythonBackend,
                database: 'healthy',
                deceptionNetwork: 'active'
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Health check failed:', error);
        res.status(503).json({
            success: false,
            status: 'degraded',
            message: 'Some services are unavailable',
            error: error.message
        });
    }
};

/**
 * Get Port Monitoring Status
 */
export const getPortStatus = async (req, res) => {
    try {
        const portStatus = portMonitoringService.getPortStatus();

        res.status(200).json({
            success: true,
            ...portStatus
        });
    } catch (error) {
        logger.error('Error fetching port status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch port status',
            error: error.message
        });
    }
};