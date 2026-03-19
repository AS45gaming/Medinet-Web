/**
 * Threat Intelligence Service
 * Provides threat enrichment, GeoIP analysis, and real-time threat feeds
 */

import axios from 'axios';

class ThreatIntelligenceService {
    constructor() {
        this.threatDatabase = new Map();
        this.geoIPCache = new Map();
        this.cacheTimeout = 3600000; // 1 hour

        // Simulated threat intelligence feeds
        this.threatFeeds = [];
        this.initializeThreatFeeds();
    }

    /**
     * Initialize threat feeds with sample data
     */
    initializeThreatFeeds() {
        // In production, this would connect to real threat intelligence APIs
        // like AlienVault OTX, VirusTotal, AbuseIPDB, etc.
        this.threatFeeds = [
            {
                source: 'Internal Detection',
                type: 'Behavioral Analysis',
                status: 'active',
                last_update: new Date().toISOString()
            },
            {
                source: 'MITRE ATT&CK',
                type: 'Technique Mapping',
                status: 'active',
                last_update: new Date().toISOString()
            },
            {
                source: 'GeoIP Intelligence',
                type: 'Geographic Analysis',
                status: 'active',
                last_update: new Date().toISOString()
            }
        ];
    }

    /**
     * Enrich threats with additional intelligence
     */
    async enrichThreats(threats) {
        const enrichedThreats = await Promise.all(
            threats.map(async (threat) => {
                try {
                    // Get GeoIP data
                    const geoData = await this.getGeoIPData(threat.source_ip);

                    // Get threat reputation
                    const reputation = this.getThreatReputation(threat);

                    // Get historical context
                    const history = this.getHistoricalContext(threat.source_ip);

                    return {
                        ...threat,
                        geo: geoData,
                        reputation,
                        history,
                        enriched_at: new Date().toISOString()
                    };
                } catch (error) {
                    console.error(`Error enriching threat ${threat.id}:`, error);
                    return threat;
                }
            })
        );

        return enrichedThreats;
    }

    /**
     * Get GeoIP data for IP address
     */
    async getGeoIPData(ip) {
        try {
            // Check cache first
            if (this.geoIPCache.has(ip)) {
                const cached = this.geoIPCache.get(ip);
                if (Date.now() - cached.timestamp < this.cacheTimeout) {
                    return cached.data;
                }
            }

            // Simulate GeoIP lookup
            // In production, use MaxMind GeoIP2 or similar service
            const geoData = this.simulateGeoIPLookup(ip);

            // Cache the result
            this.geoIPCache.set(ip, {
                data: geoData,
                timestamp: Date.now()
            });

            return geoData;
        } catch (error) {
            console.error('Error getting GeoIP data:', error);
            return {
                country: 'Unknown',
                city: 'Unknown',
                risk_level: 'UNKNOWN'
            };
        }
    }

    /**
     * Simulate GeoIP lookup (replace with real API in production)
     */
    simulateGeoIPLookup(ip) {
        const countries = [
            { code: 'US', name: 'United States', risk: 'LOW' },
            { code: 'CN', name: 'China', risk: 'MEDIUM' },
            { code: 'RU', name: 'Russia', risk: 'HIGH' },
            { code: 'KP', name: 'North Korea', risk: 'CRITICAL' },
            { code: 'IR', name: 'Iran', risk: 'HIGH' },
            { code: 'IN', name: 'India', risk: 'LOW' },
            { code: 'GB', name: 'United Kingdom', risk: 'LOW' },
            { code: 'DE', name: 'Germany', risk: 'LOW' },
            { code: 'BR', name: 'Brazil', risk: 'MEDIUM' },
            { code: 'UA', name: 'Ukraine', risk: 'MEDIUM' }
        ];

        const cities = ['Beijing', 'Moscow', 'New York', 'London', 'Mumbai', 'Berlin', 'São Paulo'];

        const country = countries[Math.floor(Math.random() * countries.length)];
        const city = cities[Math.floor(Math.random() * cities.length)];

        return {
            ip,
            country_code: country.code,
            country_name: country.name,
            city,
            latitude: (Math.random() * 180 - 90).toFixed(4),
            longitude: (Math.random() * 360 - 180).toFixed(4),
            risk_level: country.risk,
            is_proxy: Math.random() > 0.8,
            is_tor: Math.random() > 0.95,
            is_vpn: Math.random() > 0.7,
            asn: `AS${Math.floor(Math.random() * 65535)}`,
            isp: `ISP-${Math.floor(Math.random() * 1000)}`,
            threat_score: Math.random(),
            last_seen: new Date(Date.now() - Math.random() * 86400000).toISOString()
        };
    }

    /**
     * Get threat reputation score
     */
    getThreatReputation(threat) {
        let score = 0;
        const factors = [];

        // Severity-based scoring
        const severityScores = {
            'CRITICAL': 1.0,
            'HIGH': 0.8,
            'MEDIUM': 0.5,
            'LOW': 0.2
        };

        score += severityScores[threat.severity] || 0.3;
        factors.push({
            factor: 'Severity',
            impact: severityScores[threat.severity] || 0.3,
            description: `Threat severity: ${threat.severity}`
        });

        // Type-based scoring
        const typeScores = {
            'SQL_INJECTION': 0.9,
            'XSS': 0.7,
            'BRUTE_FORCE': 0.8,
            'PORT_SCAN': 0.4,
            'DDoS': 1.0,
            'COMMAND_INJECTION': 0.9
        };

        const typeScore = typeScores[threat.type] || 0.5;
        score += typeScore;
        factors.push({
            factor: 'Threat Type',
            impact: typeScore,
            description: `Attack type: ${threat.type}`
        });

        // Normalize score
        score = Math.min(score / 2, 1.0);

        return {
            score: Math.round(score * 100) / 100,
            level: this.getReputationLevel(score),
            factors,
            last_updated: new Date().toISOString()
        };
    }

    /**
     * Get reputation level from score
     */
    getReputationLevel(score) {
        if (score >= 0.8) return 'MALICIOUS';
        if (score >= 0.6) return 'SUSPICIOUS';
        if (score >= 0.4) return 'QUESTIONABLE';
        return 'CLEAN';
    }

    /**
     * Get historical context for IP
     */
    getHistoricalContext(ip) {
        // In production, query database for historical data
        const previousIncidents = Math.floor(Math.random() * 20);
        const firstSeen = new Date(Date.now() - Math.random() * 30 * 86400000);
        const lastSeen = new Date(Date.now() - Math.random() * 86400000);

        return {
            first_seen: firstSeen.toISOString(),
            last_seen: lastSeen.toISOString(),
            total_incidents: previousIncidents,
            blocked_count: Math.floor(previousIncidents * 0.6),
            honeypot_interactions: Math.floor(previousIncidents * 0.3),
            attack_types: this.getRandomAttackTypes()
        };
    }

    /**
     * Get random attack types for historical data
     */
    getRandomAttackTypes() {
        const types = ['SQL_INJECTION', 'XSS', 'BRUTE_FORCE', 'PORT_SCAN', 'DDoS'];
        const count = Math.floor(Math.random() * 3) + 1;
        const selected = [];

        for (let i = 0; i < count; i++) {
            const type = types[Math.floor(Math.random() * types.length)];
            if (!selected.includes(type)) {
                selected.push(type);
            }
        }

        return selected;
    }

    /**
     * Get real-time threat feed
     */
    async getRealTimeFeed() {
        return {
            feeds: this.threatFeeds,
            active_threats: this.threatDatabase.size,
            last_update: new Date().toISOString(),
            status: 'operational'
        };
    }

    /**
     * Add threat to database
     */
    addThreat(threat) {
        this.threatDatabase.set(threat.id, {
            ...threat,
            added_at: new Date().toISOString()
        });

        // Cleanup old threats (keep last 10000)
        if (this.threatDatabase.size > 10000) {
            const oldestKey = this.threatDatabase.keys().next().value;
            this.threatDatabase.delete(oldestKey);
        }
    }

    /**
     * Clear cache
     */
    clearCache() {
        this.geoIPCache.clear();
    }
}

export const threatIntelligenceService = new ThreatIntelligenceService();