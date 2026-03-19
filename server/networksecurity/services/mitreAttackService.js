/**
 * MITRE ATT&CK Service
 * Maps detected threats to MITRE ATT&CK framework techniques
 */

class MitreAttackService {
    constructor() {
        // MITRE ATT&CK Technique Database
        this.techniques = {
            'T1190': {
                id: 'T1190',
                name: 'Exploit Public-Facing Application',
                tactic: 'Initial Access',
                description: 'Adversaries may attempt to exploit a weakness in an Internet-facing host or system',
                severity: 'HIGH',
                detection: ['Web application firewall logs', 'IDS/IPS alerts', 'Application logs'],
                mitigation: ['Network segmentation', 'Privileged account management', 'Application isolation']
            },
            'T1059': {
                id: 'T1059',
                name: 'Command and Scripting Interpreter',
                tactic: 'Execution',
                description: 'Adversaries may abuse command and script interpreters to execute commands',
                severity: 'HIGH',
                detection: ['Process monitoring', 'Command-line logging', 'Script execution logs'],
                mitigation: ['Code signing', 'Execution prevention', 'Restrict script execution']
            },
            'T1046': {
                id: 'T1046',
                name: 'Network Service Scanning',
                tactic: 'Discovery',
                description: 'Adversaries may attempt to get a listing of services running on remote hosts',
                severity: 'MEDIUM',
                detection: ['Network intrusion detection', 'Packet capture', 'Netflow analysis'],
                mitigation: ['Network segmentation', 'Disable unnecessary services', 'Filter network traffic']
            },
            'T1110': {
                id: 'T1110',
                name: 'Brute Force',
                tactic: 'Credential Access',
                description: 'Adversaries may use brute force techniques to gain access to accounts',
                severity: 'HIGH',
                detection: ['Authentication logs', 'Account monitoring', 'Failed login tracking'],
                mitigation: ['Multi-factor authentication', 'Account lockout policies', 'Password policies']
            },
            'T1498': {
                id: 'T1498',
                name: 'Network Denial of Service',
                tactic: 'Impact',
                description: 'Adversaries may perform Network Denial of Service attacks to degrade or block availability',
                severity: 'CRITICAL',
                detection: ['Network traffic analysis', 'Bandwidth monitoring', 'Service availability monitoring'],
                mitigation: ['Filter network traffic', 'Limit bandwidth', 'DDoS mitigation services']
            },
            'T1071': {
                id: 'T1071',
                name: 'Application Layer Protocol',
                tactic: 'Command and Control',
                description: 'Adversaries may communicate using application layer protocols',
                severity: 'MEDIUM',
                detection: ['Network protocol analysis', 'Packet inspection', 'SSL/TLS inspection'],
                mitigation: ['Network intrusion prevention', 'Filter network traffic', 'SSL/TLS inspection']
            },
            'T1566': {
                id: 'T1566',
                name: 'Phishing',
                tactic: 'Initial Access',
                description: 'Adversaries may send phishing messages to gain access to victim systems',
                severity: 'HIGH',
                detection: ['Email gateway monitoring', 'User training', 'Link analysis'],
                mitigation: ['User training', 'Email filtering', 'Restrict web-based content']
            }
        };

        // Threat type to MITRE mapping
        this.threatToMitreMap = {
            'SQL_INJECTION': ['T1190'],
            'XSS': ['T1059', 'T1190'],
            'BRUTE_FORCE': ['T1110'],
            'PORT_SCAN': ['T1046'],
            'DDoS': ['T1498'],
            'COMMAND_INJECTION': ['T1059'],
            'PHISHING': ['T1566'],
            'C2_COMMUNICATION': ['T1071']
        };
    }

    /**
     * Map threats to MITRE ATT&CK techniques
     */
    async mapThreatsToMitre(threats) {
        const techniqueStats = {};
        const tacticStats = {};
        const timeline = [];

        threats.forEach(threat => {
            const techniqueIds = this.getTechniqueIds(threat);

            techniqueIds.forEach(techId => {
                const technique = this.techniques[techId];
                if (!technique) return;

                // Count technique occurrences
                if (!techniqueStats[techId]) {
                    techniqueStats[techId] = {
                        ...technique,
                        count: 0,
                        threats: []
                    };
                }
                techniqueStats[techId].count++;
                techniqueStats[techId].threats.push({
                    id: threat.id,
                    type: threat.type,
                    timestamp: threat.timestamp,
                    source_ip: threat.source_ip
                });

                // Count tactic occurrences
                const tactic = technique.tactic;
                if (!tacticStats[tactic]) {
                    tacticStats[tactic] = {
                        name: tactic,
                        count: 0,
                        techniques: []
                    };
                }
                tacticStats[tactic].count++;
                if (!tacticStats[tactic].techniques.includes(techId)) {
                    tacticStats[tactic].techniques.push(techId);
                }

                // Add to timeline
                timeline.push({
                    timestamp: threat.timestamp,
                    technique: techId,
                    technique_name: technique.name,
                    tactic: technique.tactic,
                    threat_type: threat.type,
                    severity: technique.severity,
                    source_ip: threat.source_ip
                });
            });
        });

        // Sort timeline by timestamp
        timeline.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        // Convert to arrays and sort by count
        const topTechniques = Object.values(techniqueStats)
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        const topTactics = Object.values(tacticStats)
            .sort((a, b) => b.count - a.count);

        return {
            summary: {
                total_threats: threats.length,
                unique_techniques: Object.keys(techniqueStats).length,
                unique_tactics: Object.keys(tacticStats).length,
                coverage_percentage: this.calculateCoverage(Object.keys(techniqueStats))
            },
            techniques: topTechniques,
            tactics: topTactics,
            timeline: timeline.slice(0, 100), // Last 100 events
            matrix: this.generateAttackMatrix(techniqueStats, tacticStats)
        };
    }

    /**
     * Get MITRE technique IDs for a threat
     */
    getTechniqueIds(threat) {
        // If threat already has MITRE technique
        if (threat.mitre_technique) {
            return [threat.mitre_technique];
        }

        // Map from threat type
        return this.threatToMitreMap[threat.type] || [];
    }

    /**
     * Calculate MITRE ATT&CK coverage percentage
     */
    calculateCoverage(detectedTechniques) {
        const totalTechniques = Object.keys(this.techniques).length;
        const coverage = (detectedTechniques.length / totalTechniques) * 100;
        return Math.round(coverage * 10) / 10; // Round to 1 decimal
    }

    /**
     * Generate MITRE ATT&CK Matrix visualization data
     */
    generateAttackMatrix(techniqueStats, tacticStats) {
        const matrix = [];

        Object.keys(tacticStats).forEach(tactic => {
            const tacticData = tacticStats[tactic];
            const techniques = tacticData.techniques.map(techId => ({
                id: techId,
                name: this.techniques[techId]?.name || techId,
                count: techniqueStats[techId]?.count || 0,
                severity: this.techniques[techId]?.severity || 'UNKNOWN'
            }));

            matrix.push({
                tactic,
                count: tacticData.count,
                techniques
            });
        });

        return matrix;
    }

    /**
     * Get technique details
     */
    getTechniqueDetails(techniqueId) {
        return this.techniques[techniqueId] || null;
    }

    /**
     * Get all techniques
     */
    getAllTechniques() {
        return Object.values(this.techniques);
    }

    /**
     * Search techniques
     */
    searchTechniques(query) {
        const lowerQuery = query.toLowerCase();
        return Object.values(this.techniques).filter(tech =>
            tech.name.toLowerCase().includes(lowerQuery) ||
            tech.description.toLowerCase().includes(lowerQuery) ||
            tech.tactic.toLowerCase().includes(lowerQuery)
        );
    }
}

export const mitreAttackService = new MitreAttackService();