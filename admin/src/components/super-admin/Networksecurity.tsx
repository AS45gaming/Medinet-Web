/**
 * Network Security Dashboard
 * Advanced threat detection and monitoring interface with deception-first architecture
 */

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import {
    Shield,
    AlertTriangle,
    Activity,
    Globe,
    Lock,
    Eye,
    Target,
    TrendingUp,
    Server,
    Zap,
    Database,
    Network,
    AlertCircle,
    CheckCircle,
    XCircle,
    Info
} from 'lucide-react';
import './NetworkSecurity.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

interface Threat {
    id: string;
    type: string;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    source_ip: string;
    target?: string;
    timestamp: string;
    description: string;
    mitre_technique?: string;
    geo?: {
        country_name: string;
        city: string;
        risk_level: string;
    };
    reputation?: {
        score: number;
        level: string;
    };
}

interface MitreTechnique {
    id: string;
    name: string;
    tactic: string;
    count: number;
    severity: string;
}

interface NetworkStats {
    total_packets: number;
    threats_detected: number;
    blocked_ips: number;
    active_connections: number;
    bandwidth_usage: {
        incoming: string;
        outgoing: string;
    };
}

interface PortStatus {
    port: number;
    name: string;
    url: string;
    status: 'healthy' | 'degraded' | 'down' | 'unknown';
    lastCheck: string;
    responseTime: number;
    consecutiveFailures: number;
    httpStatus?: number;
    error?: string;
    threats: any[];
    issues: any[];
}

const NetworkSecurity: React.FC = () => {
    const [activeThreats, setActiveThreats] = useState<Threat[]>([]);
    const [mitreData, setMitreData] = useState<any>(null);
    const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
    const [honeypotActivity, setHoneypotActivity] = useState<any[]>([]);
    const [deceptionStatus, setDeceptionStatus] = useState<any>(null);
    const [portStatus, setPortStatus] = useState<PortStatus[]>([]);
    const [portSummary, setPortSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [selectedView, setSelectedView] = useState<'overview' | 'threats' | 'mitre' | 'honeypot' | 'deception' | 'ports'>('overview');

    // Initialize Socket.IO connection
    useEffect(() => {
        const newSocket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        newSocket.on('connect', () => {
            console.log('✅ Connected to Network Security Socket');
        });

        newSocket.on('security-event', (event) => {
            console.log('🔔 Security Event:', event);
            // Handle real-time security events
            if (event.type === 'NEW_THREAT') {
                fetchActiveThreats();
            }
        });

        newSocket.on('port-status-update', (data) => {
            console.log('📡 Port Status Update:', data);
            setPortStatus(data.ports);
            setPortSummary(data.summary);
        });

        newSocket.on('disconnect', () => {
            console.log('❌ Disconnected from Network Security Socket');
        });

        setSocket(newSocket);

        return () => {
            newSocket.close();
        };
    }, []);

    // Fetch data on mount
    useEffect(() => {
        fetchAllData();

        // Refresh data every 30 seconds
        const interval = setInterval(fetchAllData, 30000);

        return () => clearInterval(interval);
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            await Promise.all([
                fetchActiveThreats(),
                fetchMitreData(),
                fetchNetworkStats(),
                fetchHoneypotActivity(),
                fetchDeceptionStatus(),
                fetchPortStatus()
            ]);
            setError(null);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch data');
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchActiveThreats = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get(`${API_BASE_URL}/api/network-security/threats/active`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setActiveThreats(response.data.threats || []);
        } catch (err) {
            console.error('Error fetching active threats:', err);
        }
    };

    const fetchMitreData = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get(`${API_BASE_URL}/api/network-security/threats/mitre-attack`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMitreData(response.data.data);
        } catch (err) {
            console.error('Error fetching MITRE data:', err);
        }
    };

    const fetchNetworkStats = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get(`${API_BASE_URL}/api/network-security/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNetworkStats(response.data.stats);
        } catch (err) {
            console.error('Error fetching network stats:', err);
        }
    };

    const fetchHoneypotActivity = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get(`${API_BASE_URL}/api/network-security/honeypot/activity`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHoneypotActivity(response.data.activity || []);
        } catch (err) {
            console.error('Error fetching honeypot activity:', err);
        }
    };

    const fetchDeceptionStatus = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get(`${API_BASE_URL}/api/network-security/deception/status`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDeceptionStatus(response.data.status);
        } catch (err) {
            console.error('Error fetching deception status:', err);
        }
    };

    const fetchPortStatus = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get(`${API_BASE_URL}/api/network-security/ports/status`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPortStatus(response.data.ports || []);
            setPortSummary(response.data.summary);
        } catch (err) {
            console.error('Error fetching port status:', err);
        }
    };

    const handleBlockIP = async (ip: string) => {
        try {
            const token = localStorage.getItem('adminToken');
            await axios.post(
                `${API_BASE_URL}/api/network-security/firewall/block`,
                { ip, reason: 'Manual block from dashboard', duration: 3600 },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert(`IP ${ip} blocked successfully`);
            fetchActiveThreats();
        } catch (err: any) {
            alert(`Failed to block IP: ${err.response?.data?.message || err.message}`);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'CRITICAL': return '#ff0000';
            case 'HIGH': return '#ff6b00';
            case 'MEDIUM': return '#ffa500';
            case 'LOW': return '#ffeb3b';
            default: return '#9e9e9e';
        }
    };

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'CRITICAL': return <XCircle className="severity-icon" />;
            case 'HIGH': return <AlertTriangle className="severity-icon" />;
            case 'MEDIUM': return <AlertCircle className="severity-icon" />;
            case 'LOW': return <Info className="severity-icon" />;
            default: return <CheckCircle className="severity-icon" />;
        }
    };

    if (loading && activeThreats.length === 0) {
        return (
            <div className="network-security-container">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading Network Security Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="network-security-container">
            {/* Header */}
            <div className="security-header">
                <div className="header-content">
                    <Shield className="header-icon" />
                    <div>
                        <h1>Network Security Command Center</h1>
                        <p>Deception-First Architecture • Real-Time Threat Intelligence</p>
                    </div>
                </div>
                <div className="header-actions">
                    <button className="refresh-btn" onClick={fetchAllData}>
                        <Activity /> Refresh
                    </button>
                </div>
            </div>

            {/* Error Display */}
            {error && (
                <div className="error-banner">
                    <AlertTriangle />
                    <span>{error}</span>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="view-tabs">
                <button
                    className={`tab ${selectedView === 'overview' ? 'active' : ''}`}
                    onClick={() => setSelectedView('overview')}
                >
                    <Server /> Overview
                </button>
                <button
                    className={`tab ${selectedView === 'threats' ? 'active' : ''}`}
                    onClick={() => setSelectedView('threats')}
                >
                    <AlertTriangle /> Active Threats
                </button>
                <button
                    className={`tab ${selectedView === 'mitre' ? 'active' : ''}`}
                    onClick={() => setSelectedView('mitre')}
                >
                    <Target /> MITRE ATT&CK
                </button>
                <button
                    className={`tab ${selectedView === 'honeypot' ? 'active' : ''}`}
                    onClick={() => setSelectedView('honeypot')}
                >
                    <Eye /> Honeypot
                </button>
                <button
                    className={`tab ${selectedView === 'deception' ? 'active' : ''}`}
                    onClick={() => setSelectedView('deception')}
                >
                    <Shield /> Deception Network
                </button>
                <button
                    className={`tab ${selectedView === 'ports' ? 'active' : ''}`}
                    onClick={() => setSelectedView('ports')}
                >
                    <Zap /> Port Monitoring
                </button>
            </div>

            {/* Overview View */}
            {selectedView === 'overview' && (
                <div className="overview-grid">
                    {/* Stats Cards */}
                    <div className="stats-grid">
                        <div className="stat-card critical">
                            <div className="stat-icon">
                                <AlertTriangle />
                            </div>
                            <div className="stat-content">
                                <h3>{activeThreats.length}</h3>
                                <p>Active Threats</p>
                            </div>
                        </div>

                        <div className="stat-card high">
                            <div className="stat-icon">
                                <Lock />
                            </div>
                            <div className="stat-content">
                                <h3>{networkStats?.blocked_ips || 0}</h3>
                                <p>Blocked IPs</p>
                            </div>
                        </div>

                        <div className="stat-card medium">
                            <div className="stat-icon">
                                <Eye />
                            </div>
                            <div className="stat-content">
                                <h3>{honeypotActivity.length}</h3>
                                <p>Honeypot Interactions</p>
                            </div>
                        </div>

                        <div className="stat-card low">
                            <div className="stat-icon">
                                <Network />
                            </div>
                            <div className="stat-content">
                                <h3>{networkStats?.active_connections || 0}</h3>
                                <p>Active Connections</p>
                            </div>
                        </div>
                    </div>

                    {/* Network Stats */}
                    {networkStats && (
                        <div className="network-stats-panel">
                            <h2><Activity /> Network Statistics</h2>
                            <div className="stats-details">
                                <div className="stat-item">
                                    <span className="label">Total Packets:</span>
                                    <span className="value">{networkStats.total_packets.toLocaleString()}</span>
                                </div>
                                <div className="stat-item">
                                    <span className="label">Threats Detected:</span>
                                    <span className="value critical-text">{networkStats.threats_detected}</span>
                                </div>
                                <div className="stat-item">
                                    <span className="label">Incoming Bandwidth:</span>
                                    <span className="value">{networkStats.bandwidth_usage.incoming}</span>
                                </div>
                                <div className="stat-item">
                                    <span className="label">Outgoing Bandwidth:</span>
                                    <span className="value">{networkStats.bandwidth_usage.outgoing}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Recent Threats */}
                    <div className="recent-threats-panel">
                        <h2><AlertTriangle /> Recent Threats</h2>
                        <div className="threats-list">
                            {activeThreats.slice(0, 5).map((threat) => (
                                <div key={threat.id} className="threat-item-compact">
                                    <div className="threat-severity" style={{ backgroundColor: getSeverityColor(threat.severity) }}>
                                        {getSeverityIcon(threat.severity)}
                                    </div>
                                    <div className="threat-info">
                                        <strong>{threat.type}</strong>
                                        <span className="threat-ip">{threat.source_ip}</span>
                                    </div>
                                    <span className="threat-time">
                                        {new Date(threat.timestamp).toLocaleTimeString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Active Threats View */}
            {selectedView === 'threats' && (
                <div className="threats-view">
                    <div className="view-header">
                        <h2><AlertTriangle /> Active Threats ({activeThreats.length})</h2>
                    </div>
                    <div className="threats-grid">
                        {activeThreats.map((threat) => (
                            <div key={threat.id} className="threat-card">
                                <div className="threat-header">
                                    <div className="threat-type">
                                        <span className="severity-badge" style={{ backgroundColor: getSeverityColor(threat.severity) }}>
                                            {threat.severity}
                                        </span>
                                        <h3>{threat.type}</h3>
                                    </div>
                                    <button className="block-btn" onClick={() => handleBlockIP(threat.source_ip)}>
                                        <Lock /> Block IP
                                    </button>
                                </div>
                                <div className="threat-details">
                                    <div className="detail-row">
                                        <Globe className="detail-icon" />
                                        <span><strong>Source IP:</strong> {threat.source_ip}</span>
                                    </div>
                                    {threat.geo && (
                                        <div className="detail-row">
                                            <Globe className="detail-icon" />
                                            <span><strong>Location:</strong> {threat.geo.city}, {threat.geo.country_name}</span>
                                            <span className={`risk-badge ${threat.geo.risk_level.toLowerCase()}`}>
                                                {threat.geo.risk_level}
                                            </span>
                                        </div>
                                    )}
                                    {threat.mitre_technique && (
                                        <div className="detail-row">
                                            <Target className="detail-icon" />
                                            <span><strong>MITRE:</strong> {threat.mitre_technique}</span>
                                        </div>
                                    )}
                                    <div className="detail-row">
                                        <Activity className="detail-icon" />
                                        <span><strong>Description:</strong> {threat.description}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="timestamp">{new Date(threat.timestamp).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* MITRE ATT&CK View */}
            {selectedView === 'mitre' && mitreData && (
                <div className="mitre-view">
                    <div className="view-header">
                        <h2><Target /> MITRE ATT&CK Framework Coverage</h2>
                    </div>

                    <div className="mitre-summary">
                        <div className="summary-card">
                            <h3>{mitreData.summary?.total_threats || 0}</h3>
                            <p>Total Threats</p>
                        </div>
                        <div className="summary-card">
                            <h3>{mitreData.summary?.unique_techniques || 0}</h3>
                            <p>Unique Techniques</p>
                        </div>
                        <div className="summary-card">
                            <h3>{mitreData.summary?.unique_tactics || 0}</h3>
                            <p>Unique Tactics</p>
                        </div>
                        <div className="summary-card">
                            <h3>{mitreData.summary?.coverage_percentage || 0}%</h3>
                            <p>Coverage</p>
                        </div>
                    </div>

                    <div className="mitre-techniques">
                        <h3>Top Detected Techniques</h3>
                        <div className="techniques-grid">
                            {mitreData.techniques?.map((tech: MitreTechnique) => (
                                <div key={tech.id} className="technique-card">
                                    <div className="technique-header">
                                        <span className="technique-id">{tech.id}</span>
                                        <span className={`severity-badge ${tech.severity.toLowerCase()}`}>
                                            {tech.severity}
                                        </span>
                                    </div>
                                    <h4>{tech.name}</h4>
                                    <div className="technique-meta">
                                        <span className="tactic">{tech.tactic}</span>
                                        <span className="count">{tech.count} occurrences</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Honeypot View */}
            {selectedView === 'honeypot' && (
                <div className="honeypot-view">
                    <div className="view-header">
                        <h2><Eye /> Honeypot Activity ({honeypotActivity.length})</h2>
                    </div>
                    <div className="honeypot-grid">
                        {honeypotActivity.map((activity, index) => (
                            <div key={index} className="honeypot-card">
                                <div className="honeypot-header">
                                    <Eye className="honeypot-icon" />
                                    <h3>Honeypot Interaction</h3>
                                </div>
                                <div className="honeypot-details">
                                    <p><strong>Type:</strong> {activity.type || 'Unknown'}</p>
                                    <p><strong>Source:</strong> {activity.source_ip || 'Unknown'}</p>
                                    <p><strong>Time:</strong> {new Date(activity.timestamp).toLocaleString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Deception Network View */}
            {selectedView === 'deception' && deceptionStatus && (
                <div className="deception-view">
                    <div className="view-header">
                        <h2><Shield /> Deception Network Status</h2>
                    </div>

                    <div className="deception-stats">
                        <div className="deception-stat">
                            <h3>{deceptionStatus.statistics?.total_honeypots || 0}</h3>
                            <p>Total Honeypots</p>
                        </div>
                        <div className="deception-stat">
                            <h3>{deceptionStatus.statistics?.active_honeypots || 0}</h3>
                            <p>Active Honeypots</p>
                        </div>
                        <div className="deception-stat">
                            <h3>{deceptionStatus.statistics?.total_interactions || 0}</h3>
                            <p>Total Interactions</p>
                        </div>
                        <div className="deception-stat">
                            <h3>{deceptionStatus.statistics?.captured_attacks || 0}</h3>
                            <p>Captured Attacks</p>
                        </div>
                    </div>

                    <div className="honeypots-list">
                        <h3>Deployed Honeypots</h3>
                        {deceptionStatus.honeypots?.map((honeypot: any) => (
                            <div key={honeypot.id} className="honeypot-item">
                                <div className="honeypot-info">
                                    <h4>{honeypot.name}</h4>
                                    <span className="honeypot-type">{honeypot.type}</span>
                                </div>
                                <div className="honeypot-status">
                                    <span className={`status-badge ${honeypot.status}`}>
                                        {honeypot.status}
                                    </span>
                                    <span className="interactions">{honeypot.interactions} interactions</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Port Monitoring View */}
            {selectedView === 'ports' && (
                <div className="ports-view">
                    <div className="view-header">
                        <h2><Zap /> Critical Port Monitoring</h2>
                        {portSummary && (
                            <div className="port-summary">
                                <span className="summary-item healthy">{portSummary.healthy} Healthy</span>
                                <span className="summary-item down">{portSummary.down} Down</span>
                                <span className="summary-item threats">{portSummary.totalThreats} Threats</span>
                            </div>
                        )}
                    </div>

                    <div className="ports-grid">
                        {portStatus.map((port) => (
                            <div key={port.port} className={`port-card ${port.status}`}>
                                <div className="port-card-header">
                                    <div className="port-main-info">
                                        <div className={`status-indicator ${port.status}`}></div>
                                        <div className="port-name-group">
                                            <h3>{port.name}</h3>
                                            <span className="port-number">Port {port.port}</span>
                                        </div>
                                    </div>
                                    <div className="response-time">
                                        {port.responseTime}ms
                                    </div>
                                </div>

                                <div className="port-body">
                                    <div className="port-url">{port.url}</div>

                                    {port.threats.length > 0 && (
                                        <div className="port-threats">
                                            <h4><AlertTriangle /> Threats Detected</h4>
                                            <ul>
                                                {port.threats.map((threat, idx) => (
                                                    <li key={idx} className={threat.severity.toLowerCase()}>
                                                        {threat.message}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {port.issues.length > 0 && (
                                        <div className="port-issues">
                                            <h4><Info /> Issues Detected</h4>
                                            <ul>
                                                {port.issues.map((issue, idx) => (
                                                    <li key={idx} className={issue.severity.toLowerCase()}>
                                                        {issue.message}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {port.error && (
                                        <div className="port-error">
                                            <strong>Connection Error:</strong> {port.error}
                                        </div>
                                    )}
                                </div>

                                <div className="port-footer">
                                    <span>Last checked: {new Date(port.lastCheck).toLocaleTimeString()}</span>
                                    {port.httpStatus && <span className="http-status">HTTP {port.httpStatus}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NetworkSecurity;
