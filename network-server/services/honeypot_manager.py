"""Honeypot Manager Service"""
import logging
import random
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class HoneypotManager:
    def __init__(self):
        logger.info("Honeypot Manager initialized")
    
    def get_activity(self):
        """Get simulated honeypot activity"""
        activity = []
        services = ['SSH', 'FTP', 'HTTP', 'Telnet']
        
        for i in range(random.randint(3, 8)):
            service = random.choice(services)
            activity.append({
                'id': f'honey_{i}',
                'service': service,
                'attacker_ip': f'45.33.{random.randint(1, 255)}.{random.randint(1, 255)}',
                'interaction_type': 'LOGIN_ATTEMPT',
                'timestamp': (datetime.now() - timedelta(minutes=random.randint(1, 120))).isoformat(),
                'captured_payload': 'admin:password123' if service == 'HTTP' else None
            })
        return activity
