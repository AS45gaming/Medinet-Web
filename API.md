# Medinet Web Application API Documentation

## Overview
This document provides comprehensive API endpoint documentation for the Medinet healthcare management system. The system includes multiple services for patient management, doctor appointments, hospital services, pharmacy orders, laboratory tests, blood bank services, and emergency alerts.

## Base URL
```
http://localhost:4000/api
```

## Authentication
- **JWT Token**: Required for most protected endpoints
- **Bearer Token**: Include in Authorization header: `Authorization: Bearer <token>`
- **Rate Limiting**: Applied to authentication and general API endpoints

---

## 📋 Table of Contents

1. [Admin Routes](#admin-routes)
2. [Patient Routes](#patient-routes)
3. [Doctor Routes](#doctor-routes)
4. [Service Provider Routes](#service-provider-routes)
5. [Hospital & Appointment Routes](#hospital--appointment-routes)
6. [Blood Bank Routes](#blood-bank-routes)
7. [Emergency Alert Routes](#emergency-alert-routes)
8. [Pharmacy Order Routes](#pharmacy-order-routes)
9. [Lab Test Booking Routes](#lab-test-booking-routes)
10. [Doctor Booking Routes](#doctor-booking-routes)
11. [Patient History Routes](#patient-history-routes)
12. [Patient Booking Routes](#patient-booking-routes)
13. [Chatbot Routes](#chatbot-routes)
14. [Network Security Routes](#network-security-routes)
15. [Utility Routes](#utility-routes)

---

## 👑 Admin Routes
**Base Path**: `/api/admin`
**Full URL Base**: `http://localhost:4000/api/admin`

### Public Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/login` | `http://localhost:4000/api/admin/login` | Admin login | No |
| GET | `/health` | `http://localhost:4000/api/admin/health` | Health check | No |

### Protected Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/profile` | `http://localhost:4000/api/admin/profile` | Get admin profile | Admin JWT |
| POST | `/create` | `http://localhost:4000/api/admin/create` | Create new admin | Super Admin JWT |
| GET | `/all` | `http://localhost:4000/api/admin/all` | Get all admins | Super Admin JWT |

---

## 👤 Patient Routes
**Base Path**: `/api/patients`
**Full URL Base**: `http://localhost:4000/api/patients`

### Public Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/register` | `http://localhost:4000/api/patients/register` | Patient registration | No |
| POST | `/verify-otp` | `http://localhost:4000/api/patients/verify-otp` | Verify OTP | No |
| POST | `/resend-otp` | `http://localhost:4000/api/patients/resend-otp` | Resend OTP | No |
| POST | `/login` | `http://localhost:4000/api/patients/login` | Patient login | No |
| POST | `/google-login` | `http://localhost:4000/api/patients/google-login` | Google OAuth login | No |
| POST | `/facebook-login` | `http://localhost:4000/api/patients/facebook-login` | Facebook OAuth login | No |
| POST | `/forgot-password` | `http://localhost:4000/api/patients/forgot-password` | Forgot password | No |
| POST | `/reset-password` | `http://localhost:4000/api/patients/reset-password` | Reset password | No |

### Protected Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/logout` | `http://localhost:4000/api/patients/logout` | Patient logout | Patient JWT |
| GET | `/profile` | `http://localhost:4000/api/patients/profile` | Get patient profile | Patient JWT |
| PUT | `/profile` | `http://localhost:4000/api/patients/profile` | Update patient profile | Patient JWT |

---

## 🩺 Doctor Routes
**Base Path**: `/api/doctors`
**Full URL Base**: `http://localhost:4000/api/doctors`

### Public Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/register` | `http://localhost:4000/api/doctors/register` | Doctor registration | No |
| POST | `/login` | `http://localhost:4000/api/doctors/login` | Doctor login | No |
| POST | `/forgot-password` | `http://localhost:4000/api/doctors/forgot-password` | Forgot password | No |
| POST | `/reset-password` | `http://localhost:4000/api/doctors/reset-password` | Reset password | No |
| GET | `/public/:id` | `http://localhost:4000/api/doctors/public/:id` | Get public doctor profile | No |
| GET | `/search` | `http://localhost:4000/api/doctors/search` | Search doctors | No |
| GET | `/top-rated` | `http://localhost:4000/api/doctors/top-rated` | Get top-rated doctors | No |
| POST | `/getDoctorsBySpecialization/:specialization` | `http://localhost:4000/api/doctors/getDoctorsBySpecialization/:specialization` | Get doctors by specialization | No |
| GET | `/public/doctor/:id` | `http://localhost:4000/api/doctors/public/doctor/:id` | Get doctor by ID | No |

### Protected Routes (Doctor Only)
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/me` | `http://localhost:4000/api/doctors/me` | Get current doctor | Doctor JWT |
| PUT | `/profile` | `http://localhost:4000/api/doctors/profile` | Update profile | Doctor JWT |
| PUT | `/digital-signature` | `http://localhost:4000/api/doctors/digital-signature` | Update digital signature | Doctor JWT |
| GET | `/digital-signature` | `http://localhost:4000/api/doctors/digital-signature` | Get digital signature | Doctor JWT |
| PUT | `/header-section` | `http://localhost:4000/api/doctors/header-section` | Update header section | Doctor JWT |
| GET | `/header-section` | `http://localhost:4000/api/doctors/header-section` | Get header section | Doctor JWT |
| PATCH | `/profile/image` | `http://localhost:4000/api/doctors/profile/image` | Update profile image | Doctor JWT |
| PUT | `/working-hours` | `http://localhost:4000/api/doctors/working-hours` | Update working hours | Doctor JWT |
| PUT | `/availability` | `http://localhost:4000/api/doctors/availability` | Update availability | Doctor JWT |
| PUT | `/appointment-settings` | `http://localhost:4000/api/doctors/appointment-settings` | Update appointment settings | Doctor JWT |
| PUT | `/privacy-settings` | `http://localhost:4000/api/doctors/privacy-settings` | Update privacy settings | Doctor JWT |
| POST | `/education` | `http://localhost:4000/api/doctors/education` | Add education | Doctor JWT |
| POST | `/certifications` | `http://localhost:4000/api/doctors/certifications` | Add certification | Doctor JWT |
| GET | `/stats` | `http://localhost:4000/api/doctors/stats` | Get doctor statistics | Doctor JWT |
| GET | `/prescription-branding` | `http://localhost:4000/api/doctors/prescription-branding` | Get prescription branding | Doctor JWT |

### Admin Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/` | `http://localhost:4000/api/doctors/` | Get all doctors | Admin JWT |
| PATCH | `/:id/approve` | `http://localhost:4000/api/doctors/:id/approve` | Approve doctor | Admin JWT |
| PATCH | `/:id/deactivate` | `http://localhost:4000/api/doctors/:id/deactivate` | Deactivate doctor | Admin JWT |

---

## 🏥 Service Provider Routes
**Base Path**: `/api/services`
**Full URL Base**: `http://localhost:4000/api/services`

### Public Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/register` | `http://localhost:4000/api/services/register` | Service provider registration (with file upload) | No |
| POST | `/login` | `http://localhost:4000/api/services/login` | Service provider login | No |

### Protected Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/profile` | `http://localhost:4000/api/services/profile` | Get provider profile | Provider JWT |
| GET | `/dashboard` | `http://localhost:4000/api/services/dashboard` | Get dashboard data | Provider JWT |
| GET | `/profile-legacy` | `http://localhost:4000/api/services/profile-legacy` | Legacy profile route | Provider JWT |

---

## 🏥 Hospital & Appointment Routes

### Hospital Routes
**Base Path**: `/api/hospitals`
**Full URL Base**: `http://localhost:4000/api/hospitals`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/` | `http://localhost:4000/api/hospitals/` | Get all hospitals | No |
| GET | `/:slug` | `http://localhost:4000/api/hospitals/:slug` | Get hospital by slug | No |

### Appointment Routes
**Base Path**: `/api/appointments`
**Full URL Base**: `http://localhost:4000/api/appointments`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/create` | `http://localhost:4000/api/appointments/create` | Create appointment | No |
| GET | `/patient/:patientPhone` | `http://localhost:4000/api/appointments/patient/:patientPhone` | Get patient appointments by phone | No |
| GET | `/:bookingId` | `http://localhost:4000/api/appointments/:bookingId` | Get appointment by booking ID | No |
| PUT | `/:id/complete` | `http://localhost:4000/api/appointments/:id/complete` | Complete appointment | Doctor JWT |
| GET | `/doctor/:doctorId/history` | `http://localhost:4000/api/appointments/doctor/:doctorId/history` | Get doctor appointment history | Doctor JWT |
| PUT | `/:bookingId/cancel` | `http://localhost:4000/api/appointments/:bookingId/cancel` | Cancel appointment | Doctor JWT |
| GET | `/hospital/:hospitalName` | `http://localhost:4000/api/appointments/hospital/:hospitalName` | Get appointments by hospital name | No |
| GET | `/hospital/:hospitalName/dashboard` | `http://localhost:4000/api/appointments/hospital/:hospitalName/dashboard` | Get hospital dashboard statistics | No |
| GET | `/slots/available` | `http://localhost:4000/api/appointments/slots/available` | Get available time slots (Query: doctorId, date) | No |
| POST | `/simple-booking` | `http://localhost:4000/api/appointments/simple-booking` | Simple appointment booking | No |
| POST | `/:id/upload-prescription` | `http://localhost:4000/api/appointments/:id/upload-prescription` | Upload prescription for appointment | No |
| POST | `/scan-qr` | `http://localhost:4000/api/appointments/scan-qr` | Scan appointment QR code | No |

### Appointment Sync Routes
**Base Path**: `/api/appointments-sync`
**Full URL Base**: `http://localhost:4000/api/appointments-sync`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/create` | `http://localhost:4000/api/appointments-sync/create` | Create appointment | No |
| GET | `/patient/:patientPhone` | `http://localhost:4000/api/appointments-sync/patient/:patientPhone` | Get patient appointments | No |
| GET | `/:bookingId` | `http://localhost:4000/api/appointments-sync/:bookingId` | Get appointment by booking ID | No |
| PUT | `/:id/complete` | `http://localhost:4000/api/appointments-sync/:id/complete` | Complete appointment | Doctor JWT |
| GET | `/doctor/:doctorId/history` | `http://localhost:4000/api/appointments-sync/doctor/:doctorId/history` | Get doctor history | Doctor JWT |
| PUT | `/:bookingId/cancel` | `http://localhost:4000/api/appointments-sync/:bookingId/cancel` | Cancel appointment | Doctor JWT |

### Hospital Doctor Routes
**Base Path**: `/api/hospitaldoctors`
**Full URL Base**: `http://localhost:4000/api/hospitaldoctors`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/` | `http://localhost:4000/api/hospitaldoctors/` | Get all hospital doctors | No |
| GET | `/:id` | `http://localhost:4000/api/hospitaldoctors/:id` | Get hospital doctor by ID | No |

---

## 🩸 Blood Bank Routes
**Base Path**: `/api/blood-bank`
**Full URL Base**: `http://localhost:4000/api/blood-bank`

### Public Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/requests` | `http://localhost:4000/api/blood-bank/requests` | Get all blood requests (with filters) | No |
| GET | `/requests/:id` | `http://localhost:4000/api/blood-bank/requests/:id` | Get blood request by ID | No |
| GET | `/search` | `http://localhost:4000/api/blood-bank/search` | Search blood requests | No |
| GET | `/statistics` | `http://localhost:4000/api/blood-bank/statistics` | Get blood bank statistics | No |
| POST | `/requests` | `http://localhost:4000/api/blood-bank/requests` | Create blood request | No |
| POST | `/requests/:id/accept` | `http://localhost:4000/api/blood-bank/requests/:id/accept` | Accept blood request | No |
| POST | `/requests/:id/confirm` | `http://localhost:4000/api/blood-bank/requests/:id/confirm` | Confirm donation | No |
| PATCH | `/requests/:id/cancel` | `http://localhost:4000/api/blood-bank/requests/:id/cancel` | Cancel blood request | No |
| GET | `/health` | `http://localhost:4000/api/blood-bank/health` | Health check | No |

### Protected Routes (Future Implementation)
| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| GET | `/my-requests` | Get user blood requests | User JWT |
| GET | `/my-donations` | Get user donations | User JWT |

---

## 🚨 Emergency Alert Routes
**Base Path**: `/api/emergency-alerts`
**Full URL Base**: `http://localhost:4000/api/emergency-alerts`

### Public Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/create` | `http://localhost:4000/api/emergency-alerts/create` | Create emergency alert | No |
| GET | `/check-eligibility/:patientId` | `http://localhost:4000/api/emergency-alerts/check-eligibility/:patientId` | Check alert eligibility | No |
| GET | `/patient-history/:patientId` | `http://localhost:4000/api/emergency-alerts/patient-history/:patientId` | Get patient alert history | No |

### Admin Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/admin/all` | `http://localhost:4000/api/emergency-alerts/admin/all` | Get all emergency alerts | Admin JWT |
| GET | `/admin/:id` | `http://localhost:4000/api/emergency-alerts/admin/:id` | Get emergency alert by ID | Admin JWT |
| PUT | `/admin/:id/accept` | `http://localhost:4000/api/emergency-alerts/admin/:id/accept` | Accept emergency alert | Admin JWT |
| PUT | `/admin/:id/resolve` | `http://localhost:4000/api/emergency-alerts/admin/:id/resolve` | Resolve emergency alert | Admin JWT |
| PUT | `/admin/:id/dismiss` | `http://localhost:4000/api/emergency-alerts/admin/:id/dismiss` | Dismiss emergency alert | Admin JWT |
| GET | `/health` | `http://localhost:4000/api/emergency-alerts/health` | Health check | No |

---

## 💊 Pharmacy Order Routes
**Base Path**: `/api/pharmacy`
**Full URL Base**: `http://localhost:4000/api/pharmacy`

### Public Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/test` | `http://localhost:4000/api/pharmacy/test` | Test pharmacy routes | No |
| POST | `/payment-intents` | `http://localhost:4000/api/pharmacy/payment-intents` | Create Stripe payment intent | Optional JWT |
| POST | `/create-razorpay-order` | `http://localhost:4000/api/pharmacy/create-razorpay-order` | Create Razorpay order | Optional JWT |
| POST | `/verify-payment` | `http://localhost:4000/api/pharmacy/verify-payment` | Verify Razorpay payment | Optional JWT |
| POST | `/orders` | `http://localhost:4000/api/pharmacy/orders` | Create order (guest checkout allowed) | Optional JWT |

### Protected Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/orders` | `http://localhost:4000/api/pharmacy/orders` | Get patient orders | Patient JWT |
| GET | `/orders/:id` | `http://localhost:4000/api/pharmacy/orders/:id` | Get patient order by ID | Patient JWT |
| GET | `/order-status/:id` | `http://localhost:4000/api/pharmacy/order-status/:id` | Get order status (legacy) | Patient JWT |

---

## 🔬 Lab Test Booking Routes
**Base Path**: `/api/lab-test-bookings`
**Full URL Base**: `http://localhost:4000/api/lab-test-bookings`

### Admin Routes
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/admin/all` | `http://localhost:4000/api/lab-test-bookings/admin/all` | Get all bookings (admin) | No |
| GET | `/admin/stats` | `http://localhost:4000/api/lab-test-bookings/admin/stats` | Get booking statistics (admin) | No |
| PATCH | `/admin/:id/status` | `http://localhost:4000/api/lab-test-bookings/admin/:id/status` | Update booking status (admin) | No |

### Patient Routes (Protected)
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/` | `http://localhost:4000/api/lab-test-bookings/` | Create new booking | Patient JWT |
| GET | `/` | `http://localhost:4000/api/lab-test-bookings/` | Get patient bookings | Patient JWT |
| GET | `/upcoming` | `http://localhost:4000/api/lab-test-bookings/upcoming` | Get upcoming bookings | Patient JWT |
| GET | `/stats` | `http://localhost:4000/api/lab-test-bookings/stats` | Get booking statistics | Patient JWT |
| GET | `/available-slots` | `http://localhost:4000/api/lab-test-bookings/available-slots` | Get available time slots | Patient JWT |
| GET | `/:id` | `http://localhost:4000/api/lab-test-bookings/:id` | Get booking by ID | Patient JWT |
| GET | `/booking/:bookingId` | `http://localhost:4000/api/lab-test-bookings/booking/:bookingId` | Get booking by booking ID | Patient JWT |
| PATCH | `/:id/cancel` | `http://localhost:4000/api/lab-test-bookings/:id/cancel` | Cancel booking | Patient JWT |
| PATCH | `/:id/reschedule` | `http://localhost:4000/api/lab-test-bookings/:id/reschedule` | Reschedule booking | Patient JWT |
| PATCH | `/:id/payment-status` | `http://localhost:4000/api/lab-test-bookings/:id/payment-status` | Update payment status | Patient JWT |

---

## 📅 Doctor Booking Routes
**Base Path**: `/api/doctor-bookings`
**Full URL Base**: `http://localhost:4000/api/doctor-bookings`

| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/test` | `http://localhost:4000/api/doctor-bookings/test` | Integration test endpoint | No |
| POST | `/create` | `http://localhost:4000/api/doctor-bookings/create` | Create new booking | No |
| GET | `/doctor/:doctorId` | `http://localhost:4000/api/doctor-bookings/doctor/:doctorId` | Get doctor bookings | No |
| GET | `/doctor/:doctorId/stats` | `http://localhost:4000/api/doctor-bookings/doctor/:doctorId/stats` | Get doctor dashboard statistics | No |
| GET | `/:id` | `http://localhost:4000/api/doctor-bookings/:id` | Get booking by ID | No |
| GET | `/patient/bookings` | `http://localhost:4000/api/doctor-bookings/patient/bookings` | Get patient bookings by phone/email | No |
| PATCH | `/:id/status` | `http://localhost:4000/api/doctor-bookings/:id/status` | Update booking status | No |
| PUT | `/:id/complete` | `http://localhost:4000/api/doctor-bookings/:id/complete` | Complete appointment | No |
| GET | `/doctor/:doctorId/history` | `http://localhost:4000/api/doctor-bookings/doctor/:doctorId/history` | Get doctor completed history | No |
| GET | `/slots/available` | `http://localhost:4000/api/doctor-bookings/slots/available` | Get available time slots | No |

---

## 📋 Patient History Routes
**Base Path**: `/api/patient-history`
**Full URL Base**: `http://localhost:4000/api/patient-history`

| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/history` | `http://localhost:4000/api/patient-history/history` | Get patient appointment history | Patient JWT |
| GET | `/history/appointment/:appointmentId` | `http://localhost:4000/api/patient-history/history/appointment/:appointmentId` | Get specific appointment history | Patient JWT |

---

## 📅 Patient Booking Routes
**Base Path**: `/api/patient-booking`
**Full URL Base**: `http://localhost:4000/api/patient-booking`

| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/upcoming` | `http://localhost:4000/api/patient-booking/upcoming` | Get upcoming appointments | Patient JWT |
| GET | `/cancelled` | `http://localhost:4000/api/patient-booking/cancelled` | Get cancelled appointments | Patient JWT |

---

## 💬 Chatbot Routes
**Base Path**: `/api/chat`
**Full URL Base**: `http://localhost:4000/api/chat`

| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/` | `http://localhost:4000/api/chat/` | Main chat endpoint with disease tracking | No |
| POST | `/upload` | `http://localhost:4000/api/chat/upload` | Upload PDF for analysis | No |
| POST | `/vision` | `http://localhost:4000/api/chat/vision` | Vision/image analysis endpoint | No |
| GET | `/vision/test` | `http://localhost:4000/api/chat/vision/test` | Test vision endpoint | No |
| POST | `/vision/test` | `http://localhost:4000/api/chat/vision/test` | Test vision POST endpoint | No |
| GET | `/health` | `http://localhost:4000/api/chat/health` | Health check for chatbot service | No |
| GET | `/alerts` | `http://localhost:4000/api/chat/alerts` | Get active disease alerts | No |
| GET | `/conversations` | `http://localhost:4000/api/chat/conversations` | Get conversation history | No |
| POST | `/test-alert` | `http://localhost:4000/api/chat/test-alert` | Create test disease alert | No |

### Skin Disease Analysis
**Base Path**: `/api/chat/skin`
**Full URL Base**: `http://localhost:4000/api/chat/skin`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| Various | Various | `http://localhost:4000/api/chat/skin/*` | Skin disease analysis endpoints | No |

---

## 🔒 Network Security Routes
**Base Path**: `/api/network-security`
**Full URL Base**: `http://localhost:4000/api/network-security`

| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| Various | Various | `http://localhost:4000/api/network-security/*` | Network security monitoring endpoints | No |

---

## 🔧 Utility Routes

### Area Alert Routes
**Base Path**: `/api/area-alerts`
**Full URL Base**: `http://localhost:4000/api/area-alerts`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| Various | Various | `http://localhost:4000/api/area-alerts/*` | Area alert management | No |

### Queue Routes
**Base Path**: `/api/queue`
**Full URL Base**: `http://localhost:4000/api/queue`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| Various | Various | `http://localhost:4000/api/queue/*` | Queue management | No |

### Search Monitoring Routes
**Base Path**: `/api/search-monitoring`
**Full URL Base**: `http://localhost:4000/api/search-monitoring`
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| Various | Various | `http://localhost:4000/api/search-monitoring/*` | Search monitoring | No |

### OpenRouter Integration
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| POST | `/openrouter` | `http://localhost:4000/api/openrouter` | OpenRouter AI API integration | No |

### Health Check
| Method | Endpoint | Full URL | Description | Authentication |
|--------|----------|----------|-------------|----------------|
| GET | `/health` | `http://localhost:4000/api/health` | System health check | No |

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

---

## 🔐 Authentication Details

### JWT Token Structure
```json
{
  "id": "user_id",
  "role": "patient|doctor|admin|service_provider",
  "email": "user@example.com",
  "iat": 1234567890,
  "exp": 1234567890
}
```

### Rate Limiting
- **Authentication endpoints**: 50 requests per 15 minutes
- **General API endpoints**: 100 requests per 15 minutes

---

## 📝 File Upload Support

### Supported File Types
- **PDFs**: `.pdf` (for prescriptions, documents)
- **Images**: `.jpeg`, `.jpg`, `.png`, `.webp`, `.heic`, `.heif` (for medical images)
- **Maximum file size**: 10MB

### Upload Endpoints
- `POST /api/services/register` - Service provider registration proof
- `POST /api/chat/upload` - PDF upload for chatbot analysis
- `POST /api/chat/vision` - Image upload for vision analysis
- `POST /api/appointments/:id/upload-prescription` - Prescription upload

---

## 🔌 Socket.IO Events

### Connection Events
- `join-patient-room` - Join patient-specific room
- `join-hospital-room` - Join hospital-specific room
- `join-queue-room` - Join queue room
- `join-admin-alerts` - Join admin alerts room
- `join-blood-requests` - Join blood requests room

### Broadcast Events
- `APPOINTMENT_STATUS_UPDATED` - Appointment status changes
- `APPOINTMENT_COMPLETED` - Appointment completion
- `outbreak-alert` - Disease outbreak alerts
- `current-blood-requests` - Blood request updates
- `current-alerts` - Emergency alert updates

---

## 🌐 Cross-Origin Resource Sharing (CORS)

### Allowed Origins
- All origins (configured for development)
- Methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`
- Headers: `Content-Type`, `Authorization`
- Credentials: Supported

---

## 📈 Monitoring & Logging

### Log Levels
- **Info**: Standard operations, connections
- **Error**: Failed operations, exceptions
- **Debug**: Detailed debugging information

### Monitoring Features
- Port monitoring service
- Database connection monitoring
- Socket.IO connection tracking
- Rate limiting enforcement

---

## 🚀 Deployment Information

### Environment Variables
Required environment variables:
- `DATABASE_URL` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `CLIENT_URL` - Frontend application URL
- `PORT` - Server port (default: 4000)
- `EMAIL_SERVICE` - Email service configuration
- `EMAIL_USER` - Email user
- `EMAIL_PASS` - Email password
- `OPENAI_API_KEY` - OpenAI API key for AI features

### Server URLs
- **Main API Server**: `http://localhost:4000`
- **Admin Frontend**: `http://localhost:5200`
- **Doctor Frontend**: `http://localhost:5174`
- **Service Provider Frontend**: `http://localhost:5200`
- **Network Server**: `http://localhost:5000`
- **Queue Server**: `http://localhost:3046`
- **Chatbot Python Server**: `http://localhost:5001`


