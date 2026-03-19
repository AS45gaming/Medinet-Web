# 🏥 MediNet — System Architecture Diagram

> **Version**: 1.0.0 &nbsp;|&nbsp; **Updated**: March 2026 &nbsp;|&nbsp; **Stack**: React + Node.js + MongoDB

---

## 📐 High-Level Architecture Overview

```mermaid
graph TB
    subgraph CLIENTS["🖥️ Client Layer"]
        C1["🧑‍⚕️ Patient App<br/>React/Vite · :5172"]
        C2["🏥 Service Provider Admin<br/>React/Vite · :5200"]
        C3["👨‍⚕️ Doctor Panel<br/>React/Vite · :5300"]
        C4["👑 Super Admin<br/>React/Vite · :5400"]
    end

    subgraph SERVERS["⚙️ Server Layer"]
        S1["🚀 Main API Server<br/>Express.js · :4000"]
        S2["🔁 Queue Server<br/>Express + Socket.IO · :3046"]
        S3["🛡️ Network Security<br/>Express · :5000"]
        S4["🤖 Doctor Chatbot<br/>Express · :8000"]
    end

    subgraph DB["🗄️ Data Layer"]
        DB1[("☁️ MongoDB Atlas<br/>Primary Database")]
        DB2[("🔴 Redis Cache<br/>Sessions / Rate Limits")]
    end

    subgraph EXTERNAL["🌐 External Services"]
        E1["🧠 OpenRouter AI<br/>LLM Completions"]
        E2["📧 Resend / Nodemailer<br/>Email Service"]
        E3["📱 Twilio<br/>SMS / Voice"]
        E4["☁️ Cloudinary<br/>Image / File Storage"]
        E5["💳 Razorpay / Stripe<br/>Payments"]
        E6["🗺️ Google Maps API<br/>Location Services"]
    end

    C1 -- "REST + Socket.IO" --> S1
    C1 -- "WebSocket" --> S2
    C2 -- "REST + Socket.IO" --> S1
    C3 -- "REST" --> S1
    C3 -- "WebSocket" --> S4
    C4 -- "REST" --> S1

    S1 -- "Mongoose ORM" --> DB1
    S1 -- "ioredis" --> DB2
    S2 -- "Mongoose ORM" --> DB1
    S3 -- "Port scanning + logs" --> DB1

    S1 -- "Axios" --> E1
    S1 -- "Nodemailer/Resend" --> E2
    S1 -- "Twilio SDK" --> E3
    S1 -- "Cloudinary SDK" --> E4
    S1 -- "Payment SDKs" --> E5
    C1 -- "Maps JS API" --> E6
```

---

## 🧩 Component Breakdown

### Frontend Clients

| App | Port | Framework | Role |
|-----|------|-----------|------|
| **Patient App** | `5172` | React 18 + Vite + TypeScript | Main patient-facing portal |
| **ServiceProvider Admin** | `5200` | React 18 + Vite + TypeScript | Hospital/Clinic/Lab/Pharmacy dashboard |
| **Doctor Panel** | `5300` | React 18 + Vite + TypeScript | Doctor appointment & patient management |
| **Super Admin** | `5400` | React 18 + Vite + TypeScript | Platform-wide administration |

### Backend Services

| Service | Port | Purpose |
|---------|------|---------|
| **Main API Server** | `4000` | Core business logic, auth, REST APIs, Socket.IO |
| **Queue Server** | `3046` | Real-time patient queue, separate Socket.IO instance |
| **Network Security** | `5000` | Port monitoring, intrusion detection, audit logs |
| **Doctor Chatbot** | `8000` | AI-powered doctor panel assistant |

---

## 🔌 API Routes Map

```mermaid
graph LR
    API["/api · Port 4000"]

    API --> P["/patients<br/>CRUD · Auth · Profile"]
    API --> AD["/admin<br/>Super Admin Ops"]
    API --> HD["/hospitaldoctors<br/>Hospital Doctor Registry"]
    API --> BD["/doctors<br/>Doctor Discovery"]
    API --> SP["/services<br/>Service Provider Auth"]
    API --> APT["/appointments<br/>Appointment Management"]
    API --> SYNC["/appointments-sync<br/>Cross-System Sync"]
    API --> HOSP["/hospitals<br/>Hospital Registry"]
    API --> Q["/queue<br/>Patient Queue · QR · Status"]
    API --> BB["/blood-bank<br/>Blood Bank Requests"]
    API --> EM["/emergency-alerts<br/>Emergency Broadcasts"]
    API --> PH["/pharmacy<br/>Online Pharmacy Orders"]
    API --> LAB["/lab-test-bookings<br/>Lab Test Scheduling"]
    API --> DOC["/doctor-bookings<br/>Doctor Appointment Booking"]
    API --> CH["/chat<br/>AI Health Chatbot"]
    API --> VC["/voice<br/>Voice AI STT/TTS"]
    API --> MV["/mental-voice<br/>Mental Health Voice Agent"]
    API --> NS["/network-security<br/>Security Monitoring"]
    API --> AU["/audit<br/>Blockchain Audit Trail"]
    API --> AA["/area-alerts<br/>Geo Health Outbreak Alerts"]
    API --> SM["/search-monitoring<br/>Search Pattern Analytics"]
    API --> DP["/doctor-panel<br/>Doctor AI Chat"]
    API --> OR["/openrouter<br/>LLM Proxy Endpoint"]
```

---

## 🔄 Real-Time Communication Architecture

```mermaid
sequenceDiagram
    participant P as Patient Browser
    participant QS as Queue Server :3046
    participant MS as Main Server :4000
    participant D as Doctor Browser
    participant DB as MongoDB

    Note over P,D: Patient Queue Flow
    P->>QS: io.connect() [polling → websocket upgrade]
    P->>QS: emit('patient:join')
    QS-->>P: emit('queue:update', queueState)

    D->>QS: io.connect()
    D->>QS: emit('doctor:join')
    QS->>DB: Appointment.find({ status in [Booked, InProgress] })
    DB-->>QS: appointments[]
    QS-->>D: emit('queue:update', queueState)

    D->>QS: emit('doctor:call-next')
    QS->>DB: findOneAndUpdate({ status: 'In Progress' })
    QS-->>P: emit('queue:update', updatedState)
    QS-->>D: emit('queue:update', updatedState)

    Note over P,D: Main App Socket – Appointments
    P->>MS: io.connect() [with JWT auth token]
    MS->>MS: socketAuth middleware (verify JWT)
    MS-->>P: Connected to room patient-{id}
    MS-->>D: Real-time appointment events
```

---

## 🔐 Security Architecture

```mermaid
graph TD
    REQ["Incoming HTTP Request"] --> CORS["1. CORS Validation<br/>Dynamic origin check"]
    CORS --> HELMET["2. Helmet.js<br/>Security headers"]
    HELMET --> HPP["3. HPP Middleware<br/>Parameter pollution guard"]
    HPP --> RL["4. Rate Limiter<br/>Auth: 50/15min · API: 100/15min"]
    RL --> AUTH["5. JWT Middleware<br/>Verify Bearer token"]
    AUTH -->|"✅ Valid"| ROUTE["Route Handler"]
    AUTH -->|"❌ Invalid"| ERR["401 Unauthorized"]

    ROUTE --> AUDIT["📋 Audit Service<br/>Blockchain-linked immutable logs"]
    AUDIT --> DB["MongoDB - Audit Collection"]

    subgraph NS["🛡️ Network Security Module :5000"]
        PM["Port Monitoring Service"]
        ID["Intrusion Detection Engine"]
        SL["Security Event Logs"]
        PM --> SL
        ID --> SL
    end

    ROUTE -.->|"Security events"| PM
```

### Security Features

| Feature | Implementation |
|---------|---------------|
| **Authentication** | JWT with 1-day expiry, `localStorage` + httpOnly cookies |
| **Password Hashing** | `bcryptjs` with salt rounds |
| **HTTP Headers** | `helmet.js` — XSS, HSTS, CSP, X-Frame-Options |
| **Rate Limiting** | `express-rate-limit` (Auth: 50 req/15min, API: 100 req/15min) |
| **CORS** | Dynamic origin, credentials-enabled |
| **Parameter Pollution** | `hpp` middleware |
| **Audit Trail** | Blockchain-based immutable audit logs |
| **Network Monitoring** | Real-time port scanning & intrusion detection |
| **Input Validation** | `express-validator` + `joi` schemas |

---

## 🗄️ Database Schema Overview

```mermaid
erDiagram
    PATIENT {
        ObjectId _id
        string name
        string email
        string phone
        string passwordHash
        string role
        object medicalHistory
    }

    APPOINTMENT {
        ObjectId _id
        object patient
        object doctor
        object hospital
        string status
        Date date
        string time
        number queueNumber
        string patientId
        string hospitalId
    }

    HOSPITAL_DOCTOR {
        ObjectId _id
        string name
        string specialty
        string department
        string hospital
        string image
        number rating
        string experience
        number fees
        boolean isAvailable
    }

    QUEUE {
        ObjectId _id
        string queueId
        ObjectId patientId
        string hospitalId
        ObjectId appointmentId
        number tokenNumber
        string status
        string qrCode
        Date date
        string timeSlot
    }

    SERVICE_PROVIDER {
        ObjectId _id
        string organizationName
        string organizationType
        string email
        string passwordHash
        string uniqueToken
        boolean isVerified
        string workRole
    }

    PATIENT ||--o{ APPOINTMENT : "books"
    HOSPITAL_DOCTOR ||--o{ APPOINTMENT : "attends"
    APPOINTMENT ||--o| QUEUE : "generates"
    SERVICE_PROVIDER ||--o{ HOSPITAL_DOCTOR : "manages"
```

---

## 🤖 AI & Intelligence Layer

```mermaid
graph LR
    subgraph AI_FEATURES["AI Features"]
        CH["💬 Health Chatbot<br/>/api/chat"]
        MV["🎙️ Mental Voice AI<br/>/api/mental-voice"]
        DP["🩺 Doctor Panel AI<br/>/api/doctor-panel"]
        AA["📍 Area Outbreak Alerts<br/>/api/area-alerts"]
        SM["🔍 Search Analytics<br/>/api/search-monitoring"]
        VC["🗣️ Voice Routes<br/>/api/voice"]
    end

    subgraph EXTERNAL_AI["External AI Services"]
        OR["OpenRouter<br/>OpenAI-compatible LLM API"]
        TW["Twilio<br/>Voice & SMS"]
    end

    CH --> OR
    MV --> OR
    DP --> OR
    VC --> TW
    MV --> TW
    AA --> SM
```

| AI Feature | Endpoint | Description |
|-----------|----------|-------------|
| **Health Chatbot** | `/api/chat` | General symptom checker & health Q&A |
| **Mental Health Voice** | `/api/mental-voice` | Voice-based AI counseling with WebSocket proxy |
| **Doctor Panel Chat** | `/api/doctor-panel` | Context-aware assistant for doctors |
| **Area Alert System** | `/api/area-alerts` | Geospatial disease outbreak detection from chat patterns |
| **Search Monitoring** | `/api/search-monitoring` | Analytics on patient search behaviors |
| **Voice API** | `/api/voice` | STT/TTS-powered patient interactions |

---

## 📦 Full Technology Stack

### Frontend

| Category | Technology |
|----------|-----------|
| **Framework** | React 18, TypeScript, Vite |
| **State Management** | React Context API, TanStack Query v5 |
| **Routing** | React Router DOM v6 |
| **UI Components** | Radix UI primitives |
| **Styling** | Tailwind CSS v3 |
| **Charts** | Recharts v3 |
| **Forms** | React Hook Form + Zod |
| **Real-time** | Socket.IO Client v4 |
| **HTTP** | Axios |
| **Icons** | Lucide React |
| **Notifications** | React Toastify, Sonner |
| **Date** | date-fns |
| **Carousel** | Embla Carousel |

### Backend

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js v22 |
| **Framework** | Express.js v5 |
| **Database ORM** | Mongoose v8 |
| **Database** | MongoDB Atlas |
| **Cache** | Redis v5 |
| **Real-time** | Socket.IO v4 |
| **Auth** | JWT (jsonwebtoken) + bcryptjs |
| **Email** | Nodemailer + Resend |
| **File Storage** | Cloudinary v2 |
| **Payments** | Razorpay + Stripe |
| **SMS/Voice** | Twilio |
| **AI** | OpenRouter (OpenAI-compatible) |
| **QR Codes** | qrcode |
| **Natural Language** | `natural` library |
| **Validation** | express-validator + Joi |
| **Security** | Helmet, HPP, express-rate-limit |
| **Process Manager** | Nodemon (dev) |

---

## 🚀 Service Port Reference

| Service | Port | Status | Notes |
|---------|------|--------|-------|
| Main API Server | `4000` | ✅ Always running | Core backend |
| Patient Frontend | `5172` | ✅ Dev server | Vite HMR |
| ServiceProvider Admin | `5200` | ✅ Dev server | Vite HMR |
| Doctor Panel | `5300` | ✅ Dev server | Vite HMR |
| Super Admin | `5400` | ✅ Dev server | Vite HMR |
| Queue Server | `3046` | ⚙️ Separate process | `node Queue/QueueServer.js` |
| Network Security | `5000` | 🛡️ Standalone | Port monitoring |
| Doctor Chatbot | `8000` | 🤖 Standalone | AI chat server |
| MongoDB Atlas | Cloud | ☁️ Managed | `DATABASE_URL` in `.env` |

---

## 🗂️ Project Directory Structure

```
MEDINET+WEBSITE/
│
├── 📁 client/                         # Patient React App (:5172)
│   ├── src/
│   │   ├── components/patient/
│   │   │   ├── hospital-appointment/  # Queue, booking, confirmation
│   │   │   ├── mental-health/         # Mental health dashboard & tools
│   │   │   ├── pharmacy/              # Health info, doctors, hospitals
│   │   │   ├── pharma/                # Pharmacy store pages
│   │   │   ├── chatbot/               # AI chatbot component
│   │   │   ├── login system/          # Auth pages
│   │   │   └── pages/                 # General patient pages
│   │   ├── hooks/                     # useSocket, custom hooks
│   │   ├── services/                  # API service functions
│   │   └── App.tsx                    # Main router + all providers
│   ├── SocketContext.tsx               # Global Socket.IO context provider
│   └── ProtectedRoute.tsx              # JWT auth guard
│
├── 📁 ServiceProvider-admin/          # Hospital/Clinic Admin (:5200)
│   └── src/
│       ├── components/hospital-admin/
│       │   └── pages/
│       │       └── DepartmentsPage.tsx  # Dept + Doctor management
│       └── pages/ServiceAuthProvider.tsx
│
├── 📁 doctor/                         # Doctor Panel (:5300)
│   └── src/components/doctor/
│
├── 📁 admin/                          # Super Admin (:5400)
│   └── src/components/super-admin/
│
├── 📁 server/                         # Node.js Backend (:4000)
│   ├── index.js                       # App entry point, all routes
│   ├── .env                           # Environment variables
│   ├── routes/                        # 16+ REST route modules
│   ├── models/                        # Mongoose schemas (Queue, etc.)
│   ├── Hospital-Appointment/
│   │   ├── AppointmentModels/         # Appointment, Doctor, Hospital schemas
│   │   ├── AppointmentRoutes/         # Appointment, doctor, hospital routes
│   │   └── AppointmentControllers/    # Business logic controllers
│   ├── networksecurity/               # Security monitoring module
│   ├── chatbot/                       # AI chatbot + voice agents + doctor panel
│   ├── sockets/                       # Socket.IO event handler classes
│   ├── services/                      # Core services (audit, etc.)
│   └── Queue/
│       └── QueueServer.js             # Standalone queue service (:3046)
│
├── 📁 Chatbot/                        # AI training data & models
├── 📁 network-server/                 # Standalone network security server
├── API.md                             # Full REST API documentation
├── SYSTEM_ARCHITECTURE.md             # This file
└── NETWORK_SECURITY_IMPLEMENTATION.md # Security implementation docs
```

---

> [!IMPORTANT]
> The **Queue Server** (`Queue/QueueServer.js`, port `:3046`) is a **completely separate Node.js process** from the Main API Server (port `:4000`). Both connect to the same MongoDB Atlas cluster. The Queue Server uses `QUEUE_PORT` env var (defaults to `3046`) to avoid conflicting with `PORT=4000` used by the main server.

> [!TIP]
> **Starting all services for development** — run each command in a separate terminal:
> ```bash
> # Terminal 1 - Main API
> cd server && npm run dev
>
> # Terminal 2 - Queue Service
> cd server && node Queue/QueueServer.js
>
> # Terminal 3 - Patient App
> cd client && npm run dev
>
> # Terminal 4 - Hospital Admin
> cd ServiceProvider-admin && npm run dev
>
> # Terminal 5 - Doctor Panel
> cd doctor && npm run dev
>
> # Terminal 6 - Super Admin
> cd admin && npm run dev
> ```

> [!NOTE]
> All frontend apps communicate with the Main API on `:4000` for REST calls. Only the **Patient Queue page** additionally connects to the **Queue Server** on `:3046` via Socket.IO for real-time queue updates.
