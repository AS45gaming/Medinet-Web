/**
 * Network Security Service
 * Core business logic for network security operations
 */

import axios from 'axios';

class NetworkSecurityService {
    constructor() {
        this.anomalies = [];
        this.threatCache = new Map();
        this.cacheTimeout = 60000; // 1 minute
    }

    /**
     * Get Behavioral Anomalies
     */
    async getBehavioralAnomalies({ limit = 50, severity }) {
        try {
            // Filter anomalies
            let filtered = [...this.anomalies];

            if (severity) {
                filtered = filtered.filter(a => a.severity === severity);
            }

            // Sort by timestamp (most recent first)
            filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            return filtered.slice(0, limit);
        } catch (error) {
            console.error('Error getting behavioral anomalies:', error);
            throw error;
        }
    }

    /**
     * Analyze Network Packet
     */
    async analyzePacket(packetData) {
        try {
            const {
                source_ip,
                destination_ip,
                protocol,
                port,
                payload,
                flags
            } = packetData;

            // Initialize threat score
            let threatScore = 0;
            const threats = [];

            // 1. Check for suspicious ports
            const suspiciousPorts = [23, 135, 139, 445, 1433, 3306, 3389, 5900];
            if (suspiciousPorts.includes(port)) {
                threatScore += 0.2;
                threats.push({
                    type: 'SUSPICIOUS_PORT',
                    description: `Connection to suspicious port ${port}`,
                    severity: 'MEDIUM'
                });
            }

            // 2. Check for SQL injection patterns
            if (payload && this.detectSQLInjection(payload)) {
                threatScore += 0.4;
                threats.push({
                    type: 'SQL_INJECTION',
                    description: 'SQL injection pattern detected in payload',
                    severity: 'HIGH',
                    mitre_technique: 'T1190'
                });
            }

            // 3. Check for XSS patterns
            if (payload && this.detectXSS(payload)) {
                threatScore += 0.3;
                threats.push({
                    type: 'XSS',
                    description: 'Cross-site scripting pattern detected',
                    severity: 'MEDIUM',
                    mitre_technique: 'T1059'
                });
            }

            // 4. Check for port scanning behavior
            if (flags && flags.includes('SYN') && !flags.includes('ACK')) {
                threatScore += 0.25;
                threats.push({
                    type: 'PORT_SCAN',
                    description: 'Potential port scanning activity',
                    severity: 'LOW',
                    mitre_technique: 'T1046'
                });
            }

            // 5. Check for brute force patterns
            if (this.detectBruteForce(source_ip)) {
                threatScore += 0.5;
                threats.push({
                    type: 'BRUTE_FORCE',
                    description: 'Brute force attack pattern detected',
                    severity: 'HIGH',
                    mitre_technique: 'T1110'
                });
            }

            // Normalize threat score
            threatScore = Math.min(threatScore, 1.0);

            // Determine action
            let action = 'ALLOW';
            if (threatScore >= 0.7) {
                action = 'BLOCK';
            } else if (threatScore >= 0.4) {
                action = 'REROUTE_TO_HONEYPOT';
            }

            return {
                threat_score: threatScore,
                action,
                threats,
                analysis: {
                    source_ip,
                    destination_ip,
                    protocol,
                    port,
                    timestamp: new Date().toISOString()
                },
                recommendation: this.getRecommendation(threatScore, threats)
            };
        } catch (error) {
            console.error('Error analyzing packet:', error);
            throw error;
        }
    }

    /**
     * Detect SQL Injection Patterns
     */
    detectSQLInjection(payload) {
        const sqlPatterns = [
            /(\bor\b|\band\b).*=.*=/i,
            /union.*select/i,
            /drop.*table/i,
            /insert.*into/i,
            /delete.*from/i,
            /update.*set/i,
            /exec.*xp_/i,
            /'.*or.*'.*=.*'/i,
            /--/,
            /;.*drop/i
        ];

        return sqlPatterns.some(pattern => pattern.test(payload));
    }

    /**
     * Detect XSS Patterns
     */
    detectXSS(payload) {
        const xssPatterns = [
            /<script[^>]*>.*<\/script>/i,
            /javascript:/i,
            /onerror\s*=/i,
            /onload\s*=/i,
            /onclick\s*=/i,
            /<iframe/i,
            /eval\(/i,
            /alert\(/i
        ];

        return xssPatterns.some(pattern => pattern.test(payload));
    }

    /**
     * Detect Brute Force Patterns
     */
    detectBruteForce(sourceIP) {
        // Simple implementation - track failed attempts
        // In production, this would use Redis or similar
        const key = `brute_force_${sourceIP}`;
        const attempts = this.threatCache.get(key) || 0;

        if (attempts > 10) {
            return true;
        }

        this.threatCache.set(key, attempts + 1);
        setTimeout(() => this.threatCache.delete(key), 300000); // 5 minutes

        return false;
    }

    /**
     * Get Recommendation based on threat analysis
     */
    getRecommendation(threatScore, threats) {
        if (threatScore >= 0.7) {
            return {
                action: 'IMMEDIATE_BLOCK',
                message: 'Critical threat detected. Block IP immediately and investigate.',
                steps: [
                    'Block source IP at firewall level',
                    'Review all recent activity from this IP',
                    'Check for compromised accounts',
                    'Notify security team'
                ]
            };
        } else if (threatScore >= 0.4) {
            return {
                action: 'REROUTE_AND_MONITOR',
                message: 'Suspicious activity detected. Reroute to honeypot for analysis.',
                steps: [
                    'Reroute traffic to deception network',
                    'Monitor attacker behavior',
                    'Collect threat intelligence',
                    'Prepare for potential escalation'
                ]
            };
        } else {
            return {
                action: 'MONITOR',
                message: 'Low-level threat detected. Continue monitoring.',
                steps: [
                    'Log activity for future analysis',
                    'Monitor for pattern escalation',
                    'Update threat intelligence database'
                ]
            };
        }
    }

    /**
     * Add Behavioral Anomaly
     */
    addAnomaly(anomaly) {
        this.anomalies.unshift({
            id: `anomaly_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...anomaly,
            timestamp: new Date().toISOString()
        });

        // Keep only last 1000 anomalies
        if (this.anomalies.length > 1000) {
            this.anomalies = this.anomalies.slice(0, 1000);
        }
    }

    /**
     * Clear old cache entries
     */
    clearCache() {
        this.threatCache.clear();
    }
}

export const networkSecurityService = new NetworkSecurityService();