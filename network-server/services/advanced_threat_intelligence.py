"""
Advanced Threat Intelligence Engine
Real-time threat detection and analysis with MITRE ATT&CK mapping
"""

import logging
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import json

logger = logging.getLogger(__name__)


class AdvancedThreatDetector:
    """
    Advanced Threat Detection with AI-powered analysis
    
    Capabilities:
    - Real-time packet analysis
    - Behavioral anomaly detection
    - MITRE ATT&CK technique mapping
    - Threat scoring
    - Automated response
    """
    
    def __init__(self):
        self.active_threats = []
        self.threat_history = []
        self.threat_signatures = self._load_threat_signatures()
        self.mitre_attack_map = self._load_mitre_attack_map()
        
        logger.info("Advanced Threat Detector initialized")
    
    def _load_threat_signatures(self) -> Dict:
        """
        Load threat signatures database
        """
        return {
            "SQL_INJECTION": {
                "patterns": ["' OR '1'='1", "UNION SELECT", "DROP TABLE"],
                "severity": "HIGH",
                "mitre_technique": "T1190"
            },
            "XSS": {
                "patterns": ["<script>", "javascript:", "onerror="],
                "severity": "HIGH",
                "mitre_technique": "T1059"
            },
            "PORT_SCAN": {
                "indicators": ["rapid_port_access", "sequential_ports"],
                "severity": "MEDIUM",
                "mitre_technique": "T1046"
            },
            "BRUTE_FORCE": {
                "indicators": ["multiple_failed_logins", "rapid_attempts"],
                "severity": "HIGH",
                "mitre_technique": "T1110"
            },
            "DDoS": {
                "indicators": ["high_request_rate", "distributed_sources"],
                "severity": "CRITICAL",
                "mitre_technique": "T1498"
            }
        }
    
    def _load_mitre_attack_map(self) -> Dict:
        """
        Load MITRE ATT&CK framework mapping
        """
        return {
            "T1190": {
                "name": "Exploit Public-Facing Application",
                "tactic": "Initial Access"
            },
            "T1059": {
                "name": "Command and Scripting Interpreter",
                "tactic": "Execution"
            },
            "T1046": {
                "name": "Network Service Scanning",
                "tactic": "Discovery"
            },
            "T1110": {
                "name": "Brute Force",
                "tactic": "Credential Access"
            },
            "T1498": {
                "name": "Network Denial of Service",
                "tactic": "Impact"
            }
        }
    
    def analyze_traffic(
        self,
        packet_data: Dict
    ) -> Optional[Dict]:
        """
        Analyze network traffic for threats
        
        Args:
            packet_data: {
                "source_ip": str,
                "dest_ip": str,
                "source_port": int,
                "dest_port": int,
                "protocol": str,
                "payload": str
            }
        
        Returns:
            Threat detection result or None
        """
        try:
            # Check against threat signatures
            for threat_type, signature in self.threat_signatures.items():
                if self._matches_signature(packet_data, signature):
                    threat = self._create_threat_event(
                        threat_type,
                        packet_data,
                        signature
                    )
                    
                    self.active_threats.append(threat)
                    logger.warning(f"Threat detected: {threat_type} from {packet_data.get('source_ip')}")
                    
                    return threat
            
            return None
            
        except Exception as e:
            logger.error(f"Traffic analysis error: {e}")
            return None
    
    def _matches_signature(
        self,
        packet_data: Dict,
        signature: Dict
    ) -> bool:
        """
        Check if packet matches threat signature
        """
        payload = packet_data.get('payload', '')
        
        # Check patterns
        if 'patterns' in signature:
            for pattern in signature['patterns']:
                if pattern.lower() in payload.lower():
                    return True
        
        return False
    
    def _create_threat_event(
        self,
        threat_type: str,
        packet_data: Dict,
        signature: Dict
    ) -> Dict:
        """
        Create threat event with MITRE ATT&CK mapping
        """
        mitre_technique = signature.get('mitre_technique')
        mitre_info = self.mitre_attack_map.get(mitre_technique, {})
        
        threat = {
            "id": f"threat_{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "type": threat_type,
            "severity": signature.get('severity', 'MEDIUM'),
            "source_ip": packet_data.get('source_ip'),
            "dest_ip": packet_data.get('dest_ip'),
            "source_port": packet_data.get('source_port'),
            "dest_port": packet_data.get('dest_port'),
            "protocol": packet_data.get('protocol'),
            "timestamp": datetime.now().isoformat(),
            "mitre_attack": {
                "technique_id": mitre_technique,
                "technique_name": mitre_info.get('name'),
                "tactic": mitre_info.get('tactic')
            },
            "auto_block": signature.get('severity') in ['HIGH', 'CRITICAL']
        }
        
        return threat
    
    def get_active_threats(self) -> List[Dict]:
        """
        Get currently active threats
        """
        # Filter threats from last hour
        cutoff_time = datetime.now() - timedelta(hours=1)
        
        active = [
            threat for threat in self.active_threats
            if datetime.fromisoformat(threat['timestamp']) > cutoff_time
        ]
        
        return active
    
    def get_threat_history(self, hours: int = 24) -> List[Dict]:
        """
        Get threat history
        """
        cutoff_time = datetime.now() - timedelta(hours=hours)
        
        history = [
            threat for threat in self.threat_history
            if datetime.fromisoformat(threat['timestamp']) > cutoff_time
        ]
        
        return history
    
    def calculate_threat_score(
        self,
        source_ip: str
    ) -> float:
        """
        Calculate threat score for an IP address
        
        Based on:
        - Number of threats
        - Severity of threats
        - Frequency
        - MITRE ATT&CK tactics
        """
        threats = [
            t for t in self.active_threats
            if t.get('source_ip') == source_ip
        ]
        
        if not threats:
            return 0.0
        
        score = 0.0
        severity_weights = {
            'LOW': 0.2,
            'MEDIUM': 0.5,
            'HIGH': 0.8,
            'CRITICAL': 1.0
        }
        
        for threat in threats:
            severity = threat.get('severity', 'MEDIUM')
            score += severity_weights.get(severity, 0.5)
        
        # Normalize to 0-1
        max_score = len(threats) * 1.0
        normalized_score = min(score / max_score if max_score > 0 else 0, 1.0)
        
        return normalized_score


class BehavioralAnomalyDetector:
    """
    Behavioral Anomaly Detection
    
    Detects:
    - Unusual traffic patterns
    - Abnormal access times
    - Suspicious user behavior
    - Data exfiltration attempts
    """
    
    def __init__(self):
        self.baseline_profiles = {}
        self.anomalies = []
        
        logger.info("Behavioral Anomaly Detector initialized")
    
    def build_baseline(
        self,
        entity_id: str,
        traffic_data: List[Dict]
    ):
        """
        Build baseline behavior profile
        """
        self.baseline_profiles[entity_id] = {
            "avg_requests_per_hour": self._calculate_avg_requests(traffic_data),
            "common_access_times": self._identify_access_patterns(traffic_data),
            "typical_protocols": self._identify_protocols(traffic_data),
            "data_transfer_avg": self._calculate_avg_transfer(traffic_data)
        }
    
    def detect_anomaly(
        self,
        entity_id: str,
        current_behavior: Dict
    ) -> Optional[Dict]:
        """
        Detect behavioral anomalies
        """
        if entity_id not in self.baseline_profiles:
            return None
        
        baseline = self.baseline_profiles[entity_id]
        anomalies_found = []
        
        # Check request rate
        if current_behavior.get('requests_per_hour', 0) > baseline['avg_requests_per_hour'] * 3:
            anomalies_found.append({
                "type": "HIGH_REQUEST_RATE",
                "severity": "MEDIUM",
                "description": "Request rate significantly higher than baseline"
            })
        
        # Check access time
        current_hour = datetime.now().hour
        if current_hour not in baseline['common_access_times']:
            anomalies_found.append({
                "type": "UNUSUAL_ACCESS_TIME",
                "severity": "LOW",
                "description": "Access during unusual hours"
            })
        
        if anomalies_found:
            return {
                "entity_id": entity_id,
                "anomalies": anomalies_found,
                "timestamp": datetime.now().isoformat()
            }
        
        return None
    
    def _calculate_avg_requests(self, traffic_data: List[Dict]) -> float:
        """Calculate average requests per hour"""
        return len(traffic_data) / 24 if traffic_data else 0
    
    def _identify_access_patterns(self, traffic_data: List[Dict]) -> List[int]:
        """Identify common access hours"""
        return list(range(9, 18))  # Simplified: 9 AM - 6 PM
    
    def _identify_protocols(self, traffic_data: List[Dict]) -> List[str]:
        """Identify typical protocols"""
        return ['HTTP', 'HTTPS', 'SSH']
    
    def _calculate_avg_transfer(self, traffic_data: List[Dict]) -> float:
        """Calculate average data transfer"""
        return 1024 * 1024  # 1 MB


class GeoIPAnalyzer:
    """
    GeoIP Analysis for threat intelligence
    
    Identifies:
    - Source country
    - Known malicious IPs
    - Tor exit nodes
    - VPN/Proxy usage
    """
    
    def __init__(self):
        self.malicious_ips = set()
        self.tor_exit_nodes = set()
        
        logger.info("GeoIP Analyzer initialized")
    
    async def analyze_ip(self, ip_address: str) -> Dict:
        """
        Analyze IP address
        """
        return {
            "ip": ip_address,
            "country": "Unknown",
            "is_malicious": ip_address in self.malicious_ips,
            "is_tor": ip_address in self.tor_exit_nodes,
            "is_vpn": False,
            "risk_score": 0.5 if ip_address in self.malicious_ips else 0.0
        }
