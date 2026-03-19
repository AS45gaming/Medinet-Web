# 🏥 **Medinet+ — The Intelligent Healthcare Operating System**

**Medinet+** is a hyper-modern, AI-driven healthcare ecosystem designed to bridge the gap between patients, healthcare professionals, and medical institutions. Built with a focus on **security**, **intelligence**, and **accessibility**, it provides a 360-degree solution for the digital transformation of medical services.

---

## 🚀 **The Medinet+ Ecosystem**

Medinet+ is not just a website; it is a distributed network of specialized servers and portals working in harmony:

| Component | Role | Technology |
| :--- | :--- | :--- |
| **User Portal** | Main interface for patients and public users. | React, Vite, TS, Shadcn UI |
| **Doctor Portal** | Specialized clinical dashboard for healthcare providers. | React, Vite, TS |
| **Admin Hub** | Centralized platform management & system analytics. | React, Vite, TS |
| **Main Backend** | Core business logic, DB orchestration & Auth. | Node.js, Express, MongoDB |
| **Security Node** | IDS/IPS, Threat Detection, and Honeypots. | Python, Flask, Scapy |
| **AI Brain** | Vision analysis, Voice AI, and Medical RAG. | FastAPI, Transformers, OpenAI |

---

## ✨ **Core Feature Pillars**

### 🧠 **1. Specialized Medical AI**
*   **MediBot AI**: Advanced RAG (Retrieval Augmented Generation) for medical knowledge retrieval.
*   **Dermatology Vision**: AI-powered skin condition analysis using HuggingFace models.
*   **Mental Health Voice AI**: Real-time websocket-based voice agent with **Emotion Detection** and therapeutic response generation.
*   **OCR Prescription Analyzer**: Automated extraction of data from handwritten or digital prescriptions.
*   **Oncology/Pathology Support**: AI-driven tumor detection and clinical analysis.

### 🛡️ **2. High-Performance Security**
*   **Threat Detection Engine**: Active monitoring for SQLi, XSS, Brute force, and Port scanning.
*   **Deception Network**: Intelligent honeypots that reroute malicious traffic to fake environments.
*   **Blockchain Audit Log**: Every critical action (medical record access, identity verification) is immutably logged to a private blockchain audit system.
*   **Behavioral Anomaly Detection**: Real-time analysis of user request patterns to identify potential breaches.

### 🏥 **3. Unified Healthcare Journey**
*   **Smart Appointments**: Real-time scheduling with Socket.IO status synchronization.
*   **Emergency Infrastructure**: GPS-based hospital navigation and instant triage detection.
*   **Telemedicine 2.0**: Secure video/voice consultations with integrated medical history access.
*   **Pharmacy & Lab Hub**: End-to-end ordering, tracking, and digital result delivery.
*   **Blood Bank Network**: Real-time matching of donors with urgent requirements.

---

## 🛠️ **Technical Architecture**

```mermaid
flowchart TD
    subgraph Clients["Frontend Portals (React + Vite)"]
        CP[Patient Portal]
        DP[Doctor Portal]
        AP[Admin Dashboard]
    end

    subgraph Core["Main Infrastructure (Node.js)"]
        MB[Main Backend Server :4000]
        AUDIT[Blockchain Audit System]
        DB[(MongoDB)]
    end

    subgraph Specialized_AI["AI Brain (FastAPI)"]
        CHAT[MediBot Chat Engine]
        VIS[Vision Analysis Node]
        VOICE[Mental Health Voice AI]
    end

    subgraph Security["Security Node (Flask)"]
        IDS[IDS/IPS Monitor]
        HONEY[Honeypot Deception]
        THREAT[Threat Intel Engine]
    end

    Clients <-->|REST / Socket.IO| MB
    MB <--> DB
    MB <--> AUDIT
    MB <-->|Proxy| Specialized_AI
    MB <-->|Security Feed| Security
    Security -.->|Network Intercept| Clients
```

---

## 📦 **Tech Stack**

### **Frontend**
*   **Framework**: React 18, Vite, TypeScript
*   **Styling**: Tailwind CSS, Shadcn UI, Framer Motion
*   **State & Data**: TanStack Query, Zustand, Axios
*   **Interactions**: Lucide Icons, Lenis (Smooth Scroll), Lottie Animations

### **Backend & AI**
*   **Runtime**: Node.js, Express (Main), FastAPI (AI), Flask (Security)
*   **Database**: MongoDB (Mongoose), Redis (Caching)
*   **Real-time**: Socket.IO, WebSockets
*   **AI/ML**: OpenAI GPT-4o, HuggingFace Transformers, TensorFlow
*   **Cloud**: Cloudinary (Media), Stripe & Razorpay (Payments)

---

## ⚙️ **Installation & Setup**

### **1. Clone & Core Dependencies**
```bash
git clone https://github.com/Ricky-1211/Medinet-Web.git
cd Medinet-Web
```

### **2. Setup Specialized Services**

#### **Main Backend (Node.js)**
```bash
cd server
npm install
npm run dev # Runs on :4000
```

#### **Security Node (Python)**
```bash
cd network-server
pip install -r requirements.txt
python app.py # Runs on :5000
```

#### **AI Chatbot Node (Python)**
```bash
cd Chatbot
pip install -r requirements.txt
python app.py # Runs on :5001
```

### **3. Setup Frontend Portals**

#### **Patient Portal**
```bash
cd client
npm install
npm run dev # Runs on :5173
```

#### **Doctor Portal**
```bash
cd doctor
npm install
npm run dev # Runs on :5174
```

#### **Admin Dashboard**
```bash
cd admin
npm install
npm run dev # Runs on :5200
```

#### **Service Provider portal**
```bash
cd ServiceProvider-admin
npm install
npm run dev # Runs on :5200 (or as configured)
```

---

## 📖 **Platform Roles**

*   **Patients**: Manage health profiles, book appointments, use AI triage, order medicines, and track medical history.
*   **Doctors**: Handle consultations, manage patient EMR, provide telemedicine, and track clinical analytics.
*   **Admins**: Oversee global system health, manage security alerts, verify medical providers, and monitor outbreak alerts.
*   **Service Providers**: Manage pharmacy stocks, lab test inventories, and insurance claims.

---

## 🤝 **Contributing**

1.  **Fork** the repository
2.  **Create** your feature branch (`git checkout -b feature/AmazingFeature`)
3.  **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4.  **Push** to the branch (`git push origin feature/AmazingFeature`)
5.  **Open** a Pull Request

---

## 🔒 **License & Security**

This project is licensed under the **ISC License**.  
For security vulnerabilities or ethical disclosure, please contact the security team via the **Network Security Hub**.

---

