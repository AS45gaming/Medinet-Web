"""
Behavioral Access Analysis Engine
Analyzes access patterns to detect automated attacks and anomalies
"""

import logging
from typing import Dict, List
from collections import deque
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class AccessBehaviorAnalyzer:
    """
    Analyzes API/Web access behavior for:
    - Bot patterns (rapid, regular intervals)
    - Fuzzing/Scanning (404 spikes)
    - Credential Stuffing (login failures)
    """

    def __init__(self):
        self.access_history = {} # IP -> deque of timestamps
        self.error_counts = {}   # IP -> count
        self.window_seconds = 60
        self.rate_limit = 100
        logger.info("Access Behavior Analyzer initialized")

    def analyze_request(self, ip: str, path: str, method: str) -> float:
        """
        Analyze a single request and return a threat score increment.
        0.0 = Safe, 1.0 = Highly Suspicious
        """
        score_increment = 0.0
        now = datetime.now()

        # Initialize tracking if new IP
        if ip not in self.access_history:
            self.access_history[ip] = deque()
        
        # 1. Rate Limiting / Flooding Analysis
        self.access_history[ip].append(now)
        # Remove old timestamps
        while self.access_history[ip] and self.access_history[ip][0] < now - timedelta(seconds=self.window_seconds):
            self.access_history[ip].popleft()
        
        req_count = len(self.access_history[ip])
        if req_count > self.rate_limit:
            score_increment += 0.5 # High rate penalty
        elif req_count > self.rate_limit * 0.5:
             score_increment += 0.1

        # 2. Path Vulnerability Scanning
        suspicious_paths = [".env", "wp-admin", "mysql", "backup", "config"]
        if any(susp in path.lower() for susp in suspicious_paths):
             score_increment += 0.8
             logger.warning(f"Suspicious path scan detected from {ip}: {path}")

        # 3. HTTP Method Safety
        if method not in ["GET", "POST", "PUT", "DELETE", "OPTIONS"]:
             score_increment += 0.3
        
        return min(score_increment, 1.0)

    def log_error(self, ip: str, status_code: int):
        """Track error responses (4xx, 5xx) per IP"""
        if ip not in self.error_counts:
            self.error_counts[ip] = 0
        self.error_counts[ip] += 1
        
        # If too many errors, flag as scanner
        if self.error_counts[ip] > 10:
            return 0.4 # Penalty score
        return 0.0
