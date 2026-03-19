# 🛡️ MEDINET Network Security System

## Advanced Threat Detection & Deception-First Architecture

A comprehensive, production-ready network security backend with real-time threat detection, MITRE ATT&CK mapping, honeypot management, and advanced threat intelligence.

---

## 🎯 Features

### 🔍 Core Security Capabilities

- **Real-Time Threat Detection**
  - SQL Injection detection
  - XSS (Cross-Site Scripting) detection
  - Brute force attack detection
  - Port scanning detection
  - DDoS pattern recognition

- **MITRE ATT&CK Framework Integration**
  - Automatic technique mapping
  - Coverage analysis
  - Tactic visualization
  - Attack timeline tracking

- **Deception-First Architecture**
  - Multiple honeypot types (Web, API, Database, SSH)
  - Intelligent traffic rerouting
  - Attacker behavior analysis
  - Fake response generation

- **Advanced Threat Intelligence**
  - GeoIP analysis
  - Threat reputation scoring
  - Historical context tracking
  - Real-time threat feeds

- **Network Security Monitoring**
  - IDS/IPS integration
  - Firewall management
  - Packet analysis
  - Behavioral anomaly detection

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + TypeScript)            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Overview │  │ Threats  │  │  MITRE   │  │ Honeypot │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕ Socket.IO + REST API
┌─────────────────────────────────────────────────────────────┐
│              Node.js Backend (Express)                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Network Security Controller                          │  │
│  │  - Authentication & Authorization                     │  │
│  │  - Request Validation                                 │  │
│  │  - Security Logging                                   │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Services Layer                                       │  │
│  │  - Network Security Service                           │  │
│  │  - MITRE ATT&CK Service                              │  │
│  │  - Threat Intelligence Service                        │  │
│  │  - Deception Service                                  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP API
┌─────────────────────────────────────────────────────────────┐
│            Python Backend (Flask)                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Advanced Threat Detection                            │  │
│  │  - Scapy Packet Analysis                             │  │
│  │  - Suricata IDS/IPS                                  │  │
│  │  - Behavioral Analysis                                │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Honeypot Management                                  │  │
│  │  - Cowrie SSH Honeypot                               │  │
│  │  - Custom Web Honeypots                              │  │
│  │  - Deception Controller                               │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 📡 API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/network-security/health` | Health check |

### Protected Endpoints (Admin/Super-Admin)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/network-security/threats/active` | Get active threats | Admin, Super-Admin |
| GET | `/api/network-security/threats/mitre-attack` | Get MITRE ATT&CK mappings | Admin, Super-Admin |
| GET | `/api/network-security/threats/behavioral-anomalies` | Get behavioral anomalies | Admin, Super-Admin |
| GET | `/api/network-security/threats/geoip/:ip` | Get GeoIP analysis | Admin, Super-Admin |
| POST | `/api/network-security/threats/analyze-packet` | Analyze network packet | Admin, Super-Admin |
| GET | `/api/network-security/honeypot/activity` | Get honeypot activity | Super-Admin |
| GET | `/api/network-security/firewall/rules` | Get firewall rules | Admin, Super-Admin |
| POST | `/api/network-security/firewall/block` | Block IP address | Super-Admin |
| GET | `/api/network-security/stats` | Get network statistics | Admin, Super-Admin |
| GET | `/api/network-security/ids/alerts` | Get IDS/IPS alerts | Admin, Super-Admin |
| GET | `/api/network-security/deception/status` | Get deception network status | Super-Admin |
| GET | `/api/network-security/threats/feed` | Get real-time threat feed | Admin, Super-Admin |

---

## 🚀 Installation & Setup

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- MongoDB (for main server)

### Backend Setup (Node.js)

```bash
cd server

# Install dependencies
npm install

# Configure environment variables
# Add to .env:
NETWORK_SECURITY_BACKEND_URL=http://localhost:5000

# Start the server
npm run dev
```

### Network Security Backend Setup (Python)

```bash
cd network-server

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the Python backend
python app.py
```

### Frontend Setup (React)

```bash
cd admin

# Install dependencies
npm install

# Configure environment variables
# Add to .env:
VITE_API_URL=http://localhost:4000
VITE_SOCKET_URL=http://localhost:4000

# Start the development server
npm run dev
```

---

## 🔐 Security Features

### 1. **Deception-First Architecture**

All incoming traffic is analyzed in real-time:

```javascript
// Automatic threat scoring
const threatScore = behaviorScore + threatIntelligenceScore;

// Decision tree
if (threatScore >= 0.7) {
  action = 'BLOCK';
} else if (threatScore >= 0.4) {
  action = 'REROUTE_TO_HONEYPOT';
} else {
  action = 'ALLOW';
}
```

### 2. **MITRE ATT&CK Coverage**

Supported techniques:
- **T1190** - Exploit Public-Facing Application
- **T1059** - Command and Scripting Interpreter
- **T1046** - Network Service Scanning
- **T1110** - Brute Force
- **T1498** - Network Denial of Service
- **T1071** - Application Layer Protocol
- **T1566** - Phishing

### 3. **Threat Detection Patterns**

#### SQL Injection
```javascript
/(\bor\b|\band\b).*=.*=/i
/union.*select/i
/drop.*table/i
```

#### XSS
```javascript
/<script[^>]*>.*<\/script>/i
/javascript:/i
/onerror\s*=/i
```

#### Brute Force
- Track failed login attempts
- Automatic IP blocking after threshold
- Rate limiting enforcement

### 4. **Honeypot Types**

- **Web Honeypot** - Fake admin panels
- **API Honeypot** - Fake API endpoints
- **Database Honeypot** - Fake MySQL
- **SSH Honeypot** - Fake SSH servers

---

## 📊 Frontend Dashboard

### Views

1. **Overview**
   - Real-time statistics
   - Active threats summary
   - Network bandwidth usage
   - Recent threat timeline

2. **Active Threats**
   - Detailed threat cards
   - GeoIP visualization
   - Threat reputation scores
   - Manual IP blocking

3. **MITRE ATT&CK**
   - Technique coverage
   - Tactic distribution
   - Attack timeline
   - Technique details

4. **Honeypot**
   - Honeypot activity logs
   - Captured attack data
   - Interaction statistics

5. **Deception Network**
   - Honeypot status
   - Deception rules
   - Network topology
   - Attack capture rate

---

## 🎨 UI/UX Features

- **Glassmorphism Design** - Modern, premium aesthetic
- **Real-Time Updates** - Socket.IO integration
- **Responsive Layout** - Mobile-friendly
- **Dark Mode** - Eye-friendly interface
- **Animated Transitions** - Smooth user experience
- **Color-Coded Severity** - Visual threat prioritization

---

## 🔧 Configuration

### Environment Variables

**Node.js Backend (.env)**
```env
NETWORK_SECURITY_BACKEND_URL=http://localhost:5000
```

**Python Backend (.env)**
```env
SECRET_KEY=your-secret-key
FLASK_ENV=development
```

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:4000
VITE_SOCKET_URL=http://localhost:4000
```

---

## 📈 Monitoring & Logging

All security events are logged with:
- Timestamp
- Source IP
- Threat type
- Severity level
- Action taken
- User (if authenticated)

Logs are stored in:
- `server/logs/` (Node.js)
- `network-server/logs/` (Python)

---

## 🛠️ Technology Stack

### Backend (Node.js)
- Express.js
- Socket.IO
- Axios
- JWT Authentication

### Backend (Python)
- Flask
- Flask-CORS
- Flask-Sock
- Scapy (packet analysis)
- GeoIP2 (geolocation)

### Frontend
- React 18
- TypeScript
- Socket.IO Client
- Axios
- Lucide Icons

---

## 🔒 Security Best Practices

1. **Authentication Required** - All endpoints protected
2. **Role-Based Access Control** - Admin/Super-Admin separation
3. **Input Validation** - All requests validated
4. **Rate Limiting** - Prevent abuse
5. **Security Logging** - Complete audit trail
6. **HTTPS Only** - In production
7. **CORS Protection** - Configured origins
8. **SQL Injection Prevention** - Parameterized queries
9. **XSS Protection** - Input sanitization
10. **CSRF Protection** - Token-based

---

## 📝 Usage Examples

### Analyze a Packet

```javascript
POST /api/network-security/threats/analyze-packet
Authorization: Bearer <token>

{
  "packetData": {
    "source_ip": "192.168.1.100",
    "destination_ip": "10.0.0.1",
    "protocol": "TCP",
    "port": 80,
    "payload": "SELECT * FROM users WHERE id=1 OR 1=1",
    "flags": ["SYN"]
  }
}
```

### Block an IP

```javascript
POST /api/network-security/firewall/block
Authorization: Bearer <token>

{
  "ip": "192.168.1.100",
  "reason": "Repeated SQL injection attempts",
  "duration": 3600
}
```

### Get GeoIP Data

```javascript
GET /api/network-security/threats/geoip/192.168.1.100
Authorization: Bearer <token>
```

---

## 🚨 Threat Response Workflow

```
1. Traffic Intercepted
   ↓
2. Behavioral Analysis
   ↓
3. Threat Scoring
   ↓
4. Decision Tree
   ├─ Score >= 0.7 → BLOCK
   ├─ Score >= 0.4 → REROUTE TO HONEYPOT
   └─ Score < 0.4  → ALLOW (with monitoring)
   ↓
5. Log Event
   ↓
6. Notify Admin (if critical)
   ↓
7. Update Threat Intelligence
```

---

## 🎯 Future Enhancements

- [ ] Machine Learning threat prediction
- [ ] Integration with external threat feeds (AlienVault OTX, VirusTotal)
- [ ] Automated incident response playbooks
- [ ] Advanced network topology visualization
- [ ] Threat hunting capabilities
- [ ] Integration with SIEM systems
- [ ] Custom rule engine
- [ ] Threat intelligence sharing

---

## 📄 License

This project is part of the MEDINET platform.

---

## 👥 Support

For issues or questions, contact the security team.

---

## ⚠️ Disclaimer

This system is designed for legitimate security monitoring and threat detection. Ensure compliance with all applicable laws and regulations in your jurisdiction.
