# 🏗️ Network Security System - Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                         🌐 USER BROWSER                                     │
│                    (http://localhost:5200)                                  │
│                                                                             │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 │ HTTP/WebSocket
                                 │
┌────────────────────────────────▼────────────────────────────────────────────┐
│                                                                             │
│                    ⚛️  REACT FRONTEND (TypeScript)                          │
│                         Port: 5200 (Vite)                                   │
│                                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │  Overview   │  │   Threats   │  │    MITRE    │  │  Honeypot   │      │
│  │  Dashboard  │  │    View     │  │   ATT&CK    │  │   Monitor   │      │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────┐      │
│  │  Socket.IO Client - Real-time threat updates                    │      │
│  └─────────────────────────────────────────────────────────────────┘      │
│                                                                             │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 │ REST API + Socket.IO
                                 │ Authorization: Bearer <JWT>
                                 │
┌────────────────────────────────▼────────────────────────────────────────────┐
│                                                                             │
│                    🟢 NODE.JS BACKEND (Express)                             │
│                         Port: 4000                                          │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │                    🔐 SECURITY MIDDLEWARE                          │    │
│  │  • JWT Authentication                                              │    │
│  │  • Role-based Authorization (Admin/Super-Admin)                    │    │
│  │  • Rate Limiting                                                   │    │
│  │  • Request Validation                                              │    │
│  │  • Security Audit Logging                                          │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │              📡 NETWORK SECURITY CONTROLLER                        │    │
│  │                                                                    │    │
│  │  Endpoints:                                                        │    │
│  │  • GET  /api/network-security/threats/active                      │    │
│  │  • GET  /api/network-security/threats/mitre-attack                │    │
│  │  • GET  /api/network-security/threats/behavioral-anomalies        │    │
│  │  • GET  /api/network-security/threats/geoip/:ip                   │    │
│  │  • POST /api/network-security/threats/analyze-packet              │    │
│  │  • GET  /api/network-security/honeypot/activity                   │    │
│  │  • GET  /api/network-security/firewall/rules                      │    │
│  │  • POST /api/network-security/firewall/block                      │    │
│  │  • GET  /api/network-security/stats                               │    │
│  │  • GET  /api/network-security/ids/alerts                          │    │
│  │  • GET  /api/network-security/deception/status                    │    │
│  │  • GET  /api/network-security/threats/feed                        │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │                    🧠 SERVICES LAYER                               │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  Network Security Service                                │     │    │
│  │  │  • Packet Analysis                                       │     │    │
│  │  │  • SQL Injection Detection                               │     │    │
│  │  │  • XSS Detection                                         │     │    │
│  │  │  • Brute Force Detection                                 │     │    │
│  │  │  • Port Scan Detection                                   │     │    │
│  │  │  • Threat Scoring                                        │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  MITRE ATT&CK Service                                    │     │    │
│  │  │  • Technique Mapping (T1190, T1059, T1046, etc.)        │     │    │
│  │  │  • Tactic Classification                                 │     │    │
│  │  │  • Coverage Analysis                                     │     │    │
│  │  │  • Attack Matrix Generation                              │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  Threat Intelligence Service                             │     │    │
│  │  │  • GeoIP Analysis                                        │     │    │
│  │  │  • Threat Reputation Scoring                             │     │    │
│  │  │  • Historical Context Tracking                           │     │    │
│  │  │  • Threat Enrichment                                     │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  Deception Service                                       │     │    │
│  │  │  • Honeypot Management (4 types)                         │     │    │
│  │  │  • Deception Rules Engine                                │     │    │
│  │  │  • Attack Capture                                        │     │    │
│  │  │  • Traffic Rerouting                                     │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │                    🔌 SOCKET.IO SERVER                             │    │
│  │  • Real-time threat broadcasting                                   │    │
│  │  • Security event notifications                                    │    │
│  │  • Live dashboard updates                                          │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 │ HTTP API Calls
                                 │ (axios)
                                 │
┌────────────────────────────────▼────────────────────────────────────────────┐
│                                                                             │
│                    🐍 PYTHON BACKEND (Flask)                                │
│                         Port: 5000                                          │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │                    🔍 THREAT DETECTION ENGINE                      │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  Threat Detector                                         │     │    │
│  │  │  • Active threat tracking                                │     │    │
│  │  │  • Threat history management                             │     │    │
│  │  │  • Real-time simulation                                  │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  IDS/IPS Monitor (Suricata Integration)                 │     │    │
│  │  │  • Intrusion detection                                   │     │    │
│  │  │  • Attack pattern recognition                            │     │    │
│  │  │  • Alert generation                                      │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  Advanced Threat Intelligence                            │     │    │
│  │  │  • Packet inspection (Scapy)                             │     │    │
│  │  │  • Behavioral anomaly detection                          │     │    │
│  │  │  • GeoIP analysis (MaxMind)                              │     │    │
│  │  │  • MITRE ATT&CK technique mapping                        │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │                    🕸️ HONEYPOT NETWORK                             │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  Honeypot Manager                                        │     │    │
│  │  │  • Web Honeypot (Fake Admin Panels)                     │     │    │
│  │  │  • API Honeypot (Fake Endpoints)                        │     │    │
│  │  │  • Database Honeypot (MySQL/PostgreSQL)                 │     │    │
│  │  │  • SSH Honeypot (Cowrie)                                │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  │                                                                    │    │
│  │  ┌─────────────────────────────────────────────────────────┐     │    │
│  │  │  Deception Controller                                    │     │    │
│  │  │  • Traffic analysis                                      │     │    │
│  │  │  • Intelligent rerouting                                 │     │    │
│  │  │  • Fake response generation                              │     │    │
│  │  │  • Attacker behavior tracking                            │     │    │
│  │  └─────────────────────────────────────────────────────────┘     │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │                    🔥 FIREWALL CONTROLLER                          │    │
│  │  • IP blocking/unblocking                                          │    │
│  │  • Rule management                                                 │    │
│  │  • ModSecurity integration                                         │    │
│  │  • NGINX firewall control                                          │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────┐    │
│  │                    🌐 ACCESS BEHAVIOR ANALYZER                     │    │
│  │  • Request pattern analysis                                        │    │
│  │  • Anomaly scoring                                                 │    │
│  │  • Threat classification                                           │    │
│  └───────────────────────────────────────────────────────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram

### Request Flow (Normal Traffic)

```
User Request
     │
     ▼
┌─────────────────┐
│  React Frontend │
└────────┬────────┘
         │ HTTP + JWT Token
         ▼
┌─────────────────┐
│  Node.js Server │
│  • Auth Check   │
│  • Validation   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Services      │
│  • Process      │
│  • Analyze      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Python Backend  │
│  • Detect       │
│  • Monitor      │
└────────┬────────┘
         │
         ▼
    Response
```

### Threat Detection Flow

```
Incoming Traffic
     │
     ▼
┌──────────────────────┐
│  Behavior Analysis   │
│  • Pattern matching  │
│  • Anomaly detection │
└─────────┬────────────┘
          │
          ▼
┌──────────────────────┐
│   Threat Scoring     │
│  Score = 0.0 - 1.0   │
└─────────┬────────────┘
          │
          ▼
     Decision Tree
          │
    ┌─────┴─────┐
    │           │
Score >= 0.7   Score >= 0.4
    │           │
    ▼           ▼
  BLOCK    REROUTE TO
            HONEYPOT
              │
              ▼
        ┌──────────────┐
        │  Honeypot    │
        │  • Capture   │
        │  • Analyze   │
        │  • Learn     │
        └──────────────┘
```

### Real-Time Update Flow

```
Threat Detected
     │
     ▼
┌─────────────────┐
│ Python Backend  │
│  • Generate     │
│  • Classify     │
└────────┬────────┘
         │ HTTP
         ▼
┌─────────────────┐
│  Node.js Server │
│  • Enrich       │
│  • Log          │
└────────┬────────┘
         │ Socket.IO
         ▼
┌─────────────────┐
│ React Frontend  │
│  • Display      │
│  • Alert        │
└─────────────────┘
```

---

## 🗂️ Component Breakdown

### Frontend Components

```
Networksecurity.tsx
├── State Management
│   ├── activeThreats
│   ├── mitreData
│   ├── networkStats
│   ├── honeypotActivity
│   └── deceptionStatus
│
├── Views
│   ├── Overview Dashboard
│   ├── Active Threats
│   ├── MITRE ATT&CK
│   ├── Honeypot Monitor
│   └── Deception Network
│
└── Real-Time Features
    ├── Socket.IO Connection
    ├── Auto-refresh (30s)
    └── Live Notifications
```

### Backend Services

```
Node.js Services
├── networkSecurityService.js
│   ├── Packet Analysis
│   ├── SQL Injection Detection
│   ├── XSS Detection
│   ├── Brute Force Detection
│   └── Threat Scoring
│
├── mitreAttackService.js
│   ├── Technique Database
│   ├── Threat Mapping
│   ├── Coverage Calculation
│   └── Matrix Generation
│
├── threatIntelligenceService.js
│   ├── GeoIP Lookup
│   ├── Reputation Scoring
│   ├── Historical Context
│   └── Threat Enrichment
│
└── deceptionService.js
    ├── Honeypot Management
    ├── Deception Rules
    ├── Attack Capture
    └── Traffic Rerouting
```

---

## 🔐 Security Layers

```
Layer 1: Authentication
    ├── JWT Token Validation
    └── Session Management

Layer 2: Authorization
    ├── Role-Based Access Control
    │   ├── Super-Admin (Full Access)
    │   └── Admin (Limited Access)
    └── Endpoint Protection

Layer 3: Input Validation
    ├── Request Schema Validation
    ├── IP Address Validation
    └── Packet Data Validation

Layer 4: Rate Limiting
    ├── API Rate Limits
    └── Authentication Rate Limits

Layer 5: Threat Detection
    ├── SQL Injection Detection
    ├── XSS Detection
    ├── Brute Force Detection
    └── Port Scan Detection

Layer 6: Deception
    ├── Traffic Analysis
    ├── Intelligent Rerouting
    └── Honeypot Network

Layer 7: Logging & Monitoring
    ├── Security Audit Logs
    ├── Threat Logs
    └── Access Logs
```

---

## 📊 Technology Stack

```
Frontend
├── React 18
├── TypeScript
├── Socket.IO Client
├── Axios
├── Lucide Icons
└── CSS3 (Glassmorphism)

Backend (Node.js)
├── Express.js
├── Socket.IO
├── JWT
├── Axios
└── Mongoose

Backend (Python)
├── Flask
├── Flask-CORS
├── Flask-Sock
├── Scapy
├── GeoIP2
└── Suricata

Database
└── MongoDB
```

---

## 🚀 Deployment Architecture

```
Production Environment

┌─────────────────────────────────────────┐
│          Load Balancer (NGINX)          │
│              Port 80/443                │
└────────┬────────────────────────────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌────────┐
│ Node 1 │ │ Node 2 │  (Node.js Instances)
└───┬────┘ └───┬────┘
    │          │
    └────┬─────┘
         │
    ┌────▼────┐
    │ Python  │  (Network Security Backend)
    │ Backend │
    └────┬────┘
         │
    ┌────▼────┐
    │ MongoDB │  (Database)
    └─────────┘
```

---

This architecture provides:
- ✅ **Scalability** - Horizontal scaling support
- ✅ **Security** - Multiple security layers
- ✅ **Real-Time** - Socket.IO for live updates
- ✅ **Modularity** - Separated concerns
- ✅ **Maintainability** - Clean code structure
- ✅ **Performance** - Optimized data flow
