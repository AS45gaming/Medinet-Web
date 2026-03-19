/**
 * Port Monitoring Service
 * Continuously monitors critical application ports for threats and issues
 */

import axios from 'axios';
import { logger } from '../../utils/logger.js';

class PortMonitoringService {
    constructor() {
        // Critical ports to monitor
        this.monitoredPorts = [
            { port: 4000, name: 'Main Server', url: 'http://localhost:4000' },
            { port: 5200, name: 'Admin Frontend', url: 'http://localhost:5200' },
            { port: 5174, name: 'Doctor Frontend', url: 'http://localhost:5174' },
            { port: 5000, name: 'Network Security Backend', url: 'http://localhost:5000' },
            { port: 3046, name: 'Queue Server', url: 'http://localhost:3046' },
            { port: 5001, name: 'Chatbot Python Server', url: 'http://localhost:5001' }
        ];

        this.portStatus = new Map();
        this.threatDetections = [];
        this.monitoringInterval = null;
        this.socketIO = null;

        // Initialize port status
        this.monitoredPorts.forEach(portInfo => {
            this.portStatus.set(portInfo.port, {
                ...portInfo,
                status: 'unknown',
                lastCheck: null,
                responseTime: null,
                consecutiveFailures: 0,
                threats: [],
                issues: []
            });
        });
    }

    /**
     * Set Socket.IO instance for real-time updates
     */
    setSocketIO(io) {
        this.socketIO = io;
        logger.info('Socket.IO connected to Port Monitoring Service');
    }

    /**
     * Start monitoring all ports
     */
    startMonitoring(intervalMs = 10000) {
        if (this.monitoringInterval) {
            logger.warn('Port monitoring already running');
            return;
        }

        logger.info('🔍 Starting port monitoring service...', {
            ports: this.monitoredPorts.map(p => p.port),
            interval: `${intervalMs}ms`
        });

        // Initial scan
        this.scanAllPorts();

        // Set up periodic scanning
        this.monitoringInterval = setInterval(() => {
            this.scanAllPorts();
        }, intervalMs);
    }

    /**
     * Stop monitoring
     */
    stopMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
            logger.info('Port monitoring stopped');
        }
    }

    /**
     * Scan all monitored ports
     */
    async scanAllPorts() {
        const scanPromises = this.monitoredPorts.map(portInfo =>
            this.scanPort(portInfo)
        );

        await Promise.all(scanPromises);

        // Broadcast overall status
        this.broadcastPortStatus();
    }

    /**
     * Scan a specific port
     */
    async scanPort(portInfo) {
        const startTime = Date.now();
        const portData = this.portStatus.get(portInfo.port);

        try {
            // Attempt to connect to the port
            const response = await axios.get(portInfo.url, {
                timeout: 5000,
                validateStatus: () => true // Accept any status code
            });

            const responseTime = Date.now() - startTime;

            // Analyze response for threats
            const threats = this.analyzeResponse(response, portInfo);
            const issues = this.detectIssues(response, responseTime, portInfo);

            // Update port status
            portData.status = response.status < 500 ? 'healthy' : 'degraded';
            portData.lastCheck = new Date().toISOString();
            portData.responseTime = responseTime;
            portData.consecutiveFailures = 0;
            portData.threats = threats;
            portData.issues = issues;
            portData.httpStatus = response.status;

            // Log threats if detected
            if (threats.length > 0) {
                logger.warn(`⚠️ Threats detected on port ${portInfo.port}`, {
                    port: portInfo.port,
                    name: portInfo.name,
                    threats: threats.map(t => t.type)
                });

                // Broadcast threat alert
                this.broadcastThreatAlert(portInfo, threats);
            }

            // Log issues if detected
            if (issues.length > 0) {
                logger.warn(`⚠️ Issues detected on port ${portInfo.port}`, {
                    port: portInfo.port,
                    name: portInfo.name,
                    issues: issues.map(i => i.type)
                });

                // Broadcast issue alert
                this.broadcastIssueAlert(portInfo, issues);
            }

        } catch (error) {
            const responseTime = Date.now() - startTime;

            portData.status = 'down';
            portData.lastCheck = new Date().toISOString();
            portData.responseTime = responseTime;
            portData.consecutiveFailures++;
            portData.error = error.message;
            portData.threats = [];
            portData.issues = [{
                type: 'CONNECTION_FAILED',
                severity: 'CRITICAL',
                message: `Failed to connect to ${portInfo.name}`,
                details: error.message,
                timestamp: new Date().toISOString()
            }];

            // Alert if service is down
            if (portData.consecutiveFailures === 1) {
                logger.error(`🔴 Port ${portInfo.port} (${portInfo.name}) is DOWN`, {
                    error: error.message
                });

                this.broadcastServiceDownAlert(portInfo, error);
            }
        }
    }

    /**
     * Analyze HTTP response for security threats
     */
    analyzeResponse(response, portInfo) {
        const threats = [];
        const timestamp = new Date().toISOString();

        // Check for suspicious headers
        if (response.headers) {
            // Missing security headers
            if (!response.headers['x-frame-options']) {
                threats.push({
                    type: 'MISSING_SECURITY_HEADER',
                    severity: 'MEDIUM',
                    header: 'X-Frame-Options',
                    message: 'Missing X-Frame-Options header (Clickjacking vulnerability)',
                    port: portInfo.port,
                    service: portInfo.name,
                    timestamp
                });
            }

            if (!response.headers['x-content-type-options']) {
                threats.push({
                    type: 'MISSING_SECURITY_HEADER',
                    severity: 'MEDIUM',
                    header: 'X-Content-Type-Options',
                    message: 'Missing X-Content-Type-Options header (MIME sniffing vulnerability)',
                    port: portInfo.port,
                    service: portInfo.name,
                    timestamp
                });
            }

            // Check for server information disclosure
            if (response.headers['server']) {
                threats.push({
                    type: 'INFORMATION_DISCLOSURE',
                    severity: 'LOW',
                    header: 'Server',
                    message: `Server header exposed: ${response.headers['server']}`,
                    port: portInfo.port,
                    service: portInfo.name,
                    timestamp
                });
            }

            if (response.headers['x-powered-by']) {
                threats.push({
                    type: 'INFORMATION_DISCLOSURE',
                    severity: 'LOW',
                    header: 'X-Powered-By',
                    message: `X-Powered-By header exposed: ${response.headers['x-powered-by']}`,
                    port: portInfo.port,
                    service: portInfo.name,
                    timestamp
                });
            }
        }

        // Check response status
        if (response.status === 500) {
            threats.push({
                type: 'SERVER_ERROR',
                severity: 'HIGH',
                message: 'Internal Server Error detected',
                port: portInfo.port,
                service: portInfo.name,
                timestamp
            });
        }

        return threats;
    }

    /**
     * Detect performance and availability issues
     */
    detectIssues(response, responseTime, portInfo) {
        const issues = [];
        const timestamp = new Date().toISOString();

        // Slow response time
        if (responseTime > 3000) {
            issues.push({
                type: 'SLOW_RESPONSE',
                severity: 'MEDIUM',
                message: `Slow response time: ${responseTime}ms`,
                threshold: '3000ms',
                actual: `${responseTime}ms`,
                port: portInfo.port,
                service: portInfo.name,
                timestamp
            });
        }

        // Very slow response
        if (responseTime > 5000) {
            issues.push({
                type: 'VERY_SLOW_RESPONSE',
                severity: 'HIGH',
                message: `Very slow response time: ${responseTime}ms`,
                threshold: '5000ms',
                actual: `${responseTime}ms`,
                port: portInfo.port,
                service: portInfo.name,
                timestamp
            });
        }

        // HTTP errors
        if (response.status >= 400 && response.status < 500) {
            issues.push({
                type: 'CLIENT_ERROR',
                severity: 'MEDIUM',
                message: `HTTP ${response.status} error`,
                statusCode: response.status,
                port: portInfo.port,
                service: portInfo.name,
                timestamp
            });
        }

        if (response.status >= 500) {
            issues.push({
                type: 'SERVER_ERROR',
                severity: 'CRITICAL',
                message: `HTTP ${response.status} server error`,
                statusCode: response.status,
                port: portInfo.port,
                service: portInfo.name,
                timestamp
            });
        }

        return issues;
    }

    /**
     * Broadcast port status to connected clients
     */
    broadcastPortStatus() {
        if (!this.socketIO) return;

        const statusReport = {
            timestamp: new Date().toISOString(),
            ports: Array.from(this.portStatus.values()),
            summary: {
                total: this.monitoredPorts.length,
                healthy: Array.from(this.portStatus.values()).filter(p => p.status === 'healthy').length,
                degraded: Array.from(this.portStatus.values()).filter(p => p.status === 'degraded').length,
                down: Array.from(this.portStatus.values()).filter(p => p.status === 'down').length,
                totalThreats: Array.from(this.portStatus.values()).reduce((sum, p) => sum + p.threats.length, 0),
                totalIssues: Array.from(this.portStatus.values()).reduce((sum, p) => sum + p.issues.length, 0)
            }
        };

        this.socketIO.emit('port-status-update', statusReport);
    }

    /**
     * Broadcast threat alert
     */
    broadcastThreatAlert(portInfo, threats) {
        if (!this.socketIO) return;

        this.socketIO.emit('security-event', {
            type: 'PORT_THREAT_DETECTED',
            port: portInfo.port,
            service: portInfo.name,
            threats,
            severity: this.getHighestSeverity(threats),
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Broadcast issue alert
     */
    broadcastIssueAlert(portInfo, issues) {
        if (!this.socketIO) return;

        this.socketIO.emit('security-event', {
            type: 'PORT_ISSUE_DETECTED',
            port: portInfo.port,
            service: portInfo.name,
            issues,
            severity: this.getHighestSeverity(issues),
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Broadcast service down alert
     */
    broadcastServiceDownAlert(portInfo, error) {
        if (!this.socketIO) return;

        this.socketIO.emit('security-event', {
            type: 'SERVICE_DOWN',
            port: portInfo.port,
            service: portInfo.name,
            severity: 'CRITICAL',
            message: `${portInfo.name} is not responding`,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Get highest severity from array of threats/issues
     */
    getHighestSeverity(items) {
        const severityOrder = { 'CRITICAL': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
        let highest = 'LOW';
        let highestValue = 0;

        items.forEach(item => {
            const value = severityOrder[item.severity] || 0;
            if (value > highestValue) {
                highestValue = value;
                highest = item.severity;
            }
        });

        return highest;
    }

    /**
     * Get current status of all ports
     */
    getPortStatus() {
        return {
            timestamp: new Date().toISOString(),
            ports: Array.from(this.portStatus.values()),
            summary: {
                total: this.monitoredPorts.length,
                healthy: Array.from(this.portStatus.values()).filter(p => p.status === 'healthy').length,
                degraded: Array.from(this.portStatus.values()).filter(p => p.status === 'degraded').length,
                down: Array.from(this.portStatus.values()).filter(p => p.status === 'down').length,
                totalThreats: Array.from(this.portStatus.values()).reduce((sum, p) => sum + p.threats.length, 0),
                totalIssues: Array.from(this.portStatus.values()).reduce((sum, p) => sum + p.issues.length, 0)
            }
        };
    }

    /**
     * Get status of a specific port
     */
    getPortStatusByPort(port) {
        return this.portStatus.get(port) || null;
    }
}

export const portMonitoringService = new PortMonitoringService();