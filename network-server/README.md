# Network Security Backend

## Overview

Network security backend for threat detection, IDS/IPS monitoring, honeypot management, and firewall control.

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Run server
python app.py
```

## Features

- Real-time threat detection
- IDS/IPS monitoring
- Honeypot management
- Firewall control
- Traffic analysis
- Anomaly detection

## API Endpoints

- `GET /health` - Health check
- `GET /api/network/stats` - Network statistics
- `GET /api/threats/active` - Active threats
- `POST /api/firewall/block` - Block IP
- `POST /api/firewall/unblock` - Unblock IP

## Configuration

Port: 5000 (default)

## Tech Stack

- Flask
- Flask-SocketIO
- Scapy
- Suricata
- GeoIP2
