"""
Deception Security & Honeypot Controller
Manages traffic rerouting and honeypot interaction
"""

import logging
from typing import Dict, Optional
import random
from datetime import datetime

logger = logging.getLogger(__name__)

class DeceptionController:
    """
    Manages the Deception Network (Honeypots)
    Reroutes suspicious traffic to fake services
    """

    def __init__(self):
        self.active_diversions = {}
        self.honeypot_profiles = {
            "fake_admin": "/honeypot/admin",
            "fake_sensor": "/honeypot/sensor/api",
            "fake_camera_feed": "/honeypot/camera/stream"
        }
        logger.info("Deception Controller initialized")

    def analyze_and_reroute(self, request_context: Dict) -> Dict:
        """
        Analyze request and decide whether to serve real content or reroute to honeypot.
        
        Args:
            request_context: {
                "ip": str,
                "user_agent": str,
                "path": str,
                "threat_score": float
            }
        
        Returns:
            {
                "action": "allow" | "reroute" | "block",
                "target": str (if reroute)
            }
        """
        ip = request_context.get("ip")
        threat_score = request_context.get("threat_score", 0.0)

        # 1. Check if IP is already diverted
        if ip in self.active_diversions:
            logger.info(f"Existing diversion for IP {ip} -> {self.active_diversions[ip]}")
            return {"action": "reroute", "target": self.active_diversions[ip]}

        # 2. Decision Logic
        if threat_score > 0.8:
            # High threat: Silent diversion to Honeypot
            target = self._select_honeypot_target(request_context.get("path"))
            self.active_diversions[ip] = target
            logger.warning(f" High threat detected ({threat_score}). Rerouting {ip} to {target}")
            
            # Log threat intelligence
            self._log_threat_intel(ip, "diversion_active")
            return {"action": "reroute", "target": target}
        
        elif threat_score > 0.95:
             # Critical threat: Block outright (if diversion risky)
             return {"action": "block"}

        return {"action": "allow"}

    def _select_honeypot_target(self, original_path: str) -> str:
        """Select appropriate honeypot based on target path"""
        if "admin" in original_path:
            return self.honeypot_profiles["fake_admin"]
        elif "api" in original_path or "sensor" in original_path:
            return self.honeypot_profiles["fake_sensor"]
        elif "stream" in original_path or "video" in original_path:
            return self.honeypot_profiles["fake_camera_feed"]
        else:
            return self.honeypot_profiles["fake_admin"] # Default fallback

    def _log_threat_intel(self, ip: str, status: str):
        """Log to internal threat DB (mock)"""
        logger.info(f"Threat Intel Update: IP={ip}, Status={status}, Timestamp={datetime.now()}")

    def generate_honeypot_response(self, target_type: str) -> Dict:
        """Generate convincing fake response data"""
        if target_type == "fake_sensor":
            return {
                "status": "ok",
                "sensor_id": f"sens_{random.randint(1000,9999)}",
                "value": random.uniform(20.0, 25.0),
                "battery": "98%"
            }
        elif target_type == "fake_admin":
            return {
                "error": "Invalid credentials", # Always fail login to keep them trying
                "retry_after": 30
            }
        return {"status": "error", "code": 500}
