"""Firewall Controller Service"""
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class FirewallController:
    def __init__(self):
        self.blocked_ips = set()
        self.rules = [
            {'id': 'rule_1', 'action': 'BLOCK', 'source': '192.168.1.100', 'destination': 'ANY', 'port': 'ANY'},
            {'id': 'rule_2', 'action': 'ALLOW', 'source': '10.0.0.0/24', 'destination': 'ANY', 'port': '80'},
            {'id': 'rule_3', 'action': 'BLOCK', 'source': 'ANY', 'destination': 'ANY', 'port': '23'}
        ]
        logger.info("Firewall Controller initialized")
    
    def get_rules(self):
        return self.rules
    
    def block_ip(self, ip, reason, duration):
        self.blocked_ips.add(ip)
        
        # Add a temporary rule
        self.rules.append({
            'id': f'auto_block_{int(datetime.now().timestamp())}',
            'action': 'BLOCK',
            'source': ip,
            'destination': 'ANY',
            'port': 'ANY',
            'reason': reason
        })
        
        logger.info(f"Blocked IP: {ip} - Reason: {reason}")
        return {'success': True, 'ip': ip, 'reason': reason}
    
    def unblock_ip(self, ip):
        self.blocked_ips.discard(ip)
        self.rules = [r for r in self.rules if r.get('source') != ip]
        logger.info(f"Unblocked IP: {ip}")
        return {'success': True, 'ip': ip}
