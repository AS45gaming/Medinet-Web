"""IDS Monitor Service"""
import logging
import random
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class IDSMonitor:
    def __init__(self):
        logger.info("IDS Monitor initialized")
    
    def get_intrusion_attempts(self):
        """Get simulated intrusion attempts"""
        attempts = []
        signatures = ['ET POLICY Curl User-Agent', 'ET SCAN Nmap Scripting Engine User-Agent', 'ET WEB_SERVER Possible SQL Injection']
        
        for i in range(random.randint(5, 15)):
            attempts.append({
                'id': f'ids_{i}',
                'signature': random.choice(signatures),
                'source_ip': f'10.0.0.{random.randint(100, 200)}',
                'timestamp': (datetime.now() - timedelta(minutes=random.randint(1, 60))).isoformat(),
                'action': 'ALERT'
            })
        return attempts
