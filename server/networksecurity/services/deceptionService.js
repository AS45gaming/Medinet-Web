/**
 * Deception Service
 * Manages honeypot network and deception tactics
 */

class DeceptionService {
    constructor() {
        this.honeypots = [];
        this.deceptionRules = [];
        this.capturedAttacks = [];
        this.initializeHoneypots();
    }

    /**
     * Initialize honeypot network
     */
    initializeHoneypots() {
        this.honeypots = [
            {
                id: 'honeypot_1',
                name: 'Fake Admin Panel',
                type: 'WEB_HONEYPOT',
                status: 'active',
                endpoint: '/admin-fake',
                interactions: 0,
                last_interaction: null
            },
            {
                id: 'honeypot_2',
                name: 'Fake API Gateway',
                type: 'API_HONEYPOT',
                status: 'active',
                endpoint: '/api-fake',
                interactions: 0,
                last_interaction: null
            },
            {
                id: 'honeypot_3',
                name: 'Fake Database',
                type: 'DATABASE_HONEYPOT',
                status: 'active',
                port: 3306,
                interactions: 0,
                last_interaction: null
            },
            {
                id: 'honeypot_4',
                name: 'Fake SSH Server',
                type: 'SSH_HONEYPOT',
                status: 'active',
                port: 22,
                interactions: 0,
                last_interaction: null
            }
        ];

        this.deceptionRules = [
            {
                id: 'rule_1',
                name: 'High Threat Score Reroute',
                condition: 'threat_score >= 0.7',
                action: 'REROUTE_TO_HONEYPOT',
                target: 'honeypot_1',
                enabled: true
            },
            {
                id: 'rule_2',
                name: 'SQL Injection Detection',
                condition: 'threat_type == SQL_INJECTION',
                action: 'REROUTE_TO_HONEYPOT',
                target: 'honeypot_2',
                enabled: true
            },
            {
                id: 'rule_3',
                name: 'Brute Force Detection',
                condition: 'threat_type == BRUTE_FORCE',
                action: 'REROUTE_TO_HONEYPOT',
                target: 'honeypot_1',
                enabled: true
            }
        ];
    }

    /**
     * Get deception network status
     */
    async getStatus() {
        const totalInteractions = this.honeypots.reduce((sum, hp) => sum + hp.interactions, 0);
        const activeHoneypots = this.honeypots.filter(hp => hp.status === 'active').length;

        return {
            honeypots: this.honeypots,
            rules: this.deceptionRules,
            statistics: {
                total_honeypots: this.honeypots.length,
                active_honeypots: activeHoneypots,
                total_interactions: totalInteractions,
                captured_attacks: this.capturedAttacks.length,
                last_24h_interactions: this.getRecentInteractions(24)
            },
            status: activeHoneypots > 0 ? 'operational' : 'degraded',
            last_update: new Date().toISOString()
        };
    }

    /**
     * Record honeypot interaction
     */
    recordInteraction(honeypotId, attackData) {
        const honeypot = this.honeypots.find(hp => hp.id === honeypotId);
        if (honeypot) {
            honeypot.interactions++;
            honeypot.last_interaction = new Date().toISOString();

            this.capturedAttacks.push({
                id: `attack_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                honeypot_id: honeypotId,
                honeypot_name: honeypot.name,
                ...attackData,
                timestamp: new Date().toISOString()
            });

            // Keep only last 1000 attacks
            if (this.capturedAttacks.length > 1000) {
                this.capturedAttacks = this.capturedAttacks.slice(-1000);
            }
        }
    }

    /**
     * Get recent interactions
     */
    getRecentInteractions(hours) {
        const cutoff = Date.now() - (hours * 60 * 60 * 1000);
        return this.capturedAttacks.filter(attack =>
            new Date(attack.timestamp).getTime() > cutoff
        ).length;
    }

    /**
     * Get captured attacks
     */
    getCapturedAttacks(limit = 100) {
        return this.capturedAttacks.slice(-limit).reverse();
    }
}

export const deceptionService = new DeceptionService();