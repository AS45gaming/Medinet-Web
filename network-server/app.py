"""
Network Security Backend - Main Application
Handles threat detection, IDS/IPS, honeypots, and network analysis
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sock import Sock
import os
from dotenv import load_dotenv
import logging
from logging.handlers import RotatingFileHandler
import json
import time
import threading
import random
from datetime import datetime

# Load environment variables
load_dotenv()

# Create Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'network-security-secret')

# Enable CORS
CORS(app, resources={r"/*": {"origins": "*"}})

# Initialize Flask-Sock (for Main Server integration)
sock = Sock(app)

# Configure logging
os.makedirs('logs', exist_ok=True)
handler = RotatingFileHandler('logs/network-security.log', maxBytes=10000000, backupCount=5)
handler.setLevel(logging.INFO)
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
handler.setFormatter(formatter)
app.logger.addHandler(handler)
app.logger.setLevel(logging.INFO)

# Import services
from services.threat_detector import ThreatDetector
from services.ids_monitor import IDSMonitor
from services.honeypot_manager import HoneypotManager
from services.firewall_controller import FirewallController
from services.advanced_threat_intelligence import (
    AdvancedThreatDetector,
    BehavioralAnomalyDetector,
    GeoIPAnalyzer
)
from services.deception_controller import DeceptionController
from services.behavior_analysis import AccessBehaviorAnalyzer

# Initialize services
threat_detector = ThreatDetector()
ids_monitor = IDSMonitor()
honeypot_manager = HoneypotManager()
firewall_controller = FirewallController()

# Initialize advanced threat intelligence
advanced_threat_detector = AdvancedThreatDetector()
behavioral_anomaly_detector = BehavioralAnomalyDetector()
geoip_analyzer = GeoIPAnalyzer()
deception_controller = DeceptionController()
access_analyzer = AccessBehaviorAnalyzer()

# Store connected websockets
connected_websockets = set()

@app.before_request
def security_intercept():
    """
    Intercept all requests to analyze behavior and potentially reroute to honeypot
    """
    # Skip health check and websocket to avoid noise
    if request.path == '/health' or request.path.startswith('/ws/'):
        return

    client_ip = request.remote_addr
    
    # 1. Analyze Access Behavior
    behavior_score = access_analyzer.analyze_request(client_ip, request.path, request.method)
    
    # 2. Get Threat Intelligence Score
    ti_score = advanced_threat_detector.calculate_threat_score(client_ip)
    
    # Combined Threat Score
    total_risk = min(behavior_score + ti_score, 1.0)
    
    # 3. Deception Logic Review
    decision = deception_controller.analyze_and_reroute({
        "ip": client_ip,
        "path": request.path,
        "user_agent": request.user_agent.string if request.user_agent else "Unknown",
        "threat_score": total_risk
    })
    
    if decision["action"] == "block":
        return jsonify({"error": "Access Denied", "code": 403}), 403
        
    elif decision["action"] == "reroute":
        # Serve fake content instead of real API
        fake_response = deception_controller.generate_honeypot_response(decision["target"])
        # Return fake 200 OK or error to confuse attacker
        return jsonify(fake_response)

    # If allowed, proceed to real routes...

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Network Security Backend',
        'version': '1.0.0'
    })

@app.route('/api/network/stats', methods=['GET'])
def get_network_stats():
    """Get network statistics"""
    try:
        # Simulated stats
        stats = {
            'total_packets': random.randint(1000000, 2000000),
            'threats_detected': len(threat_detector.active_threats),
            'blocked_ips': len(firewall_controller.blocked_ips),
            'active_connections': random.randint(100, 500),
            'bandwidth_usage': {
                'incoming': f'{random.randint(50, 200)} Mbps',
                'outgoing': f'{random.randint(20, 100)} Mbps'
            }
        }
        return jsonify(stats)
    except Exception as e:
        app.logger.error(f'Error getting network stats: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/threats/active', methods=['GET'])
def get_active_threats():
    """Get active threats"""
    try:
        threats = threat_detector.get_active_threats()
        return jsonify({'threats': threats, 'total': len(threats)})
    except Exception as e:
        app.logger.error(f'Error getting active threats: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/threats/history', methods=['GET'])
def get_threat_history():
    """Get threat history"""
    try:
        hours = int(request.args.get('hours', 24))
        history = threat_detector.get_threat_history(hours)
        return jsonify({'threats': history, 'total': len(history)})
    except Exception as e:
        app.logger.error(f'Error getting threat history: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/intrusion/attempts', methods=['GET'])
def get_intrusion_attempts():
    """Get intrusion attempts"""
    try:
        attempts = ids_monitor.get_intrusion_attempts()
        return jsonify({'attempts': attempts, 'total': len(attempts)})
    except Exception as e:
        app.logger.error(f'Error getting intrusion attempts: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/honeypot/activity', methods=['GET'])
def get_honeypot_activity():
    """Get honeypot activity"""
    try:
        activity = honeypot_manager.get_activity()
        return jsonify({'activity': activity, 'total': len(activity)})
    except Exception as e:
        app.logger.error(f'Error getting honeypot activity: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/firewall/rules', methods=['GET'])
def get_firewall_rules():
    """Get firewall rules"""
    try:
        rules = firewall_controller.get_rules()
        return jsonify({'rules': rules, 'total': len(rules)})
    except Exception as e:
        app.logger.error(f'Error getting firewall rules: {e}')
        return jsonify({'error': str(e)}), 500

@app.route('/api/firewall/block', methods=['POST'])
def block_ip():
    """Block an IP address"""
    try:
        data = request.json
        ip = data.get('ip')
        reason = data.get('reason', 'Manual block')
        duration = data.get('duration', 3600)
        
        result = firewall_controller.block_ip(ip, reason, duration)
        
        # Emit event via WebSocket
        broadcast_threat({
            'type': 'MANUAL_BLOCK',
            'severity': 'HIGH',
            'source_ip': ip,
            'description': f'IP blocked manually: {reason}',
            'timestamp': datetime.now().isoformat()
        })
        
        return jsonify(result)
    except Exception as e:
        app.logger.error(f'Error blocking IP: {e}')
        return jsonify({'error': str(e)}), 500

# WebSocket route for threats
@sock.route('/ws/threats')
def threats_socket(ws):
    """WebSocket endpoint for streaming threats"""
    app.logger.info('New WebSocket connection established')
    connected_websockets.add(ws)
    try:
        while True:
            # Keep connection alive, wait for client messages (if any)
            # or just block until connection is closed
            data = ws.receive()
            if data == 'ping':
                ws.send('pong')
    except Exception as e:
        app.logger.info(f'WebSocket connection closed: {e}')
    finally:
        connected_websockets.remove(ws)
        app.logger.info('WebSocket connection removed')

def broadcast_threat(threat_data):
    """Broadcast threat to all connected websockets"""
    dead_sockets = set()
    for ws in connected_websockets:
        try:
            ws.send(json.dumps(threat_data))
        except Exception:
            dead_sockets.add(ws)
    
    for ws in dead_sockets:
        connected_websockets.remove(ws)

def threat_simulation_loop():
    """Background thread to simulate threats"""
    while True:
        try:
            time.sleep(random.randint(15, 45))  # Random interval
            
            # Generate a random threat
            threat_types = ['SQL_INJECTION', 'XSS', 'BRUTE_FORCE', 'PORT_SCAN', 'DDoS']
            severity_map = {
                'SQL_INJECTION': 'HIGH',
                'XSS': 'MEDIUM',
                'BRUTE_FORCE': 'HIGH',
                'PORT_SCAN': 'LOW',
                'DDoS': 'CRITICAL'
            }
            
            t_type = random.choice(threat_types)
            threat = {
                'id': f'threat_{int(time.time())}',
                'type': t_type,
                'severity': severity_map[t_type],
                'source_ip': f'{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}',
                'target': '/api/v1/login',
                'timestamp': datetime.now().isoformat(),
                'description': f'Detected {t_type} attack pattern',
                'mitre_technique': 'T1190' # Example
            }
            
            # Add to active threats (in-memory)
            threat_detector.active_threats.append(threat)
            if len(threat_detector.active_threats) > 100:
                threat_detector.active_threats.pop(0)
                
            # Broadcast
            broadcast_threat(threat)
            
            with app.app_context():
                app.logger.info(f"Simulated threat broadcast: {t_type}")
                
        except Exception as e:
            print(f"Error in threat simulation: {e}")
            time.sleep(5)

# Start background simulation thread
simulation_thread = threading.Thread(target=threat_simulation_loop, daemon=True)
simulation_thread.start()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
