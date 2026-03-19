import DoctorBooking from '../models/DoctorBooking.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import DoctorAppointmentHistory from '../models/DoctorAppointmentHistory.js';
import mongoose from 'mongoose';
import QRCode from 'qrcode';
import crypto from 'crypto';

// Get Appointment model safely (avoid OverwriteModelError)
const getAppointmentModel = () => {
    try {
        return mongoose.model('Appointment');
    } catch {
        // Model not registered yet, return null
        return null;
    }
};

// Generate unique booking ID
const generateBookingId = () => {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 8);
    return `BK${timestamp}${randomStr}`.toUpperCase();
};

// Generate token number
const generateTokenNumber = async (doctorId, appointmentDate) => {
    const startOfDay = new Date(appointmentDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(appointmentDate);
    endOfDay.setHours(23, 59, 59, 999);

    const count = await DoctorBooking.countDocuments({
        'doctor.id': doctorId,
        appointmentDate: {
            $gte: startOfDay,
            $lte: endOfDay
        },
        status: { $ne: 'cancelled' }
    });

    return count + 1;
};

// Generate QR Code
const generateQRCode = async (bookingData) => {
    const qrData = JSON.stringify({
        bookingId: bookingData.bookingId,
        patientName: bookingData.patient.name,
        doctorName: bookingData.doctor.name,
        date: bookingData.appointmentDate,
        time: bookingData.appointmentTime,
        tokenNumber: bookingData.tokenNumber
    });

    try {
        const qrCodeImage = await QRCode.toDataURL(qrData);
        return { qrCode: qrData, qrCodeImage };
    } catch (error) {
        console.error('QR Code generation error:', error);
        return { qrCode: qrData, qrCodeImage: null };
    }
};

export const doctorBookingController = {
    // Create a new doctor booking
    async createBooking(req, res) {
        try {
            const {
                patientDetails,
                doctorId,
                appointmentDate,
                appointmentTime,
                consultationType,
                symptoms,
                notes,
                payment
            } = req.body;

            // Validate required fields
            console.log('📥 Booking request received:', {
                hasPatientDetails: !!patientDetails,
                hasDoctorId: !!doctorId,
                hasAppointmentDate: !!appointmentDate,
                hasAppointmentTime: !!appointmentTime,
                patientDetailsKeys: patientDetails ? Object.keys(patientDetails) : null
            });

            if (!patientDetails || !doctorId || !appointmentDate || !appointmentTime) {
                const missing = [];
                if (!patientDetails) missing.push('patientDetails');
                if (!doctorId) missing.push('doctorId');
                if (!appointmentDate) missing.push('appointmentDate');
                if (!appointmentTime) missing.push('appointmentTime');

                return res.status(400).json({
                    success: false,
                    message: `Missing required fields: ${missing.join(', ')}`
                });
            }

            // Validate patient details sub-fields
            const requiredPatientFields = ['fullName', 'email', 'mobileNumber', 'age', 'gender'];
            const missingPatientFields = requiredPatientFields.filter(field =>
                !patientDetails[field] || patientDetails[field].toString().trim() === ''
            );

            if (missingPatientFields.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Missing patient details: ${missingPatientFields.join(', ')}`
                });
            }

            // Fetch doctor details from database
            const doctor = await Doctor.findById(doctorId);
            if (!doctor) {
                return res.status(404).json({
                    success: false,
                    message: 'Doctor not found'
                });
            }

            // Check if doctor is active
            if (doctor.isActive === false) {
                return res.status(400).json({
                    success: false,
                    message: 'Doctor is currently inactive and not accepting bookings'
                });
            }

            // Check if doctor is approved (optional: could be a warning instead of a block in development)
            if (doctor.isApproved === false && process.env.NODE_ENV === 'production') {
                return res.status(400).json({
                    success: false,
                    message: 'Doctor account is pending approval'
                });
            }

            // Check for existing booking at the same time
            const existingBooking = await DoctorBooking.findOne({
                'doctor.id': doctorId,
                appointmentDate: new Date(appointmentDate),
                appointmentTime,
                status: { $nin: ['cancelled', 'completed'] }
            });

            if (existingBooking) {
                return res.status(400).json({
                    success: false,
                    message: 'This time slot is already booked'
                });
            }

            // Generate booking ID and token number
            const bookingId = generateBookingId();
            const tokenNumber = await generateTokenNumber(doctorId, appointmentDate);

            // Create booking object
            const bookingData = {
                patient: {
                    name: patientDetails.fullName,
                    email: patientDetails.email,
                    phone: patientDetails.mobileNumber,
                    age: parseInt(patientDetails.age),
                    gender: patientDetails.gender,
                    aadharNumber: patientDetails.aadharNumber,
                    address: patientDetails.address,
                    city: patientDetails.city,
                    state: patientDetails.state,
                    pincode: patientDetails.pincode,
                    emergencyContact: patientDetails.emergencyContact
                },
                doctor: {
                    id: doctor._id,
                    name: `${doctor.firstName} ${doctor.lastName}`,
                    specialization: doctor.specialization,
                    qualifications: doctor.qualifications || [],
                    consultationFee: doctor.consultationFee,
                    image: doctor.image,
                    rating: doctor.rating,
                    experience: doctor.experience
                },
                appointmentDate: new Date(appointmentDate),
                appointmentTime,
                consultationType: consultationType || 'in-person',
                symptoms,
                notes,
                payment: {
                    method: payment.method,
                    amount: payment.amount || doctor.consultationFee,
                    status: payment.status || 'completed',
                    transactionId: payment.transactionId
                },
                bookingId,
                tokenNumber,
                status: 'confirmed'
            };

            // Generate QR Code
            const { qrCode, qrCodeImage } = await generateQRCode({
                ...bookingData,
                bookingId,
                tokenNumber
            });

            bookingData.qrCode = qrCode;
            bookingData.qrCodeImage = qrCodeImage;

            // Create booking
            const booking = await DoctorBooking.create(bookingData);

            // Update doctor's total patients count
            await Doctor.findByIdAndUpdate(doctorId, {
                $inc: { totalPatients: 1 }
            });

            res.status(201).json({
                success: true,
                message: 'Booking created successfully',
                data: booking
            });

        } catch (error) {
            console.error('Create booking error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to create booking',
                error: error.message
            });
        }
    },

    // Get all bookings for a specific doctor
    async getDoctorBookings(req, res) {
        try {
            const { doctorId } = req.params;
            const { status, date, page = 1, limit = 10 } = req.query;

            console.log(`[getDoctorBookings] Request for doctorId: ${doctorId}`);

            // Ensure doctorId is a valid ObjectId for the query
            if (!mongoose.Types.ObjectId.isValid(doctorId)) {
                console.error(`[getDoctorBookings] Invalid doctorId format: ${doctorId}`);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid doctor ID format'
                });
            }

            const query = { 'doctor.id': new mongoose.Types.ObjectId(doctorId) };
            const altQuery = { 'doctor.id': doctorId }; // Appointment model uses string and 'doctor.id' nested field

            // Filter by status if provided
            if (status) {
                query.status = status;
                altQuery.status = status;
            }

            // Filter by date if provided
            if (date) {
                const startOfDay = new Date(date);
                startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(date);
                endOfDay.setHours(23, 59, 59, 999);
                
                query.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
                altQuery.date = { $gte: startOfDay, $lte: endOfDay };
            }

            console.log(`[getDoctorBookings] Queries:`, { doctorBooking: query, appointment: altQuery });

            // Fetch from both collections for full parity
            const AppointmentModel = getAppointmentModel();
            const [doctorBookings, otherAppointments] = await Promise.all([
                DoctorBooking.find(query).sort({ appointmentDate: 1, appointmentTime: 1 }),
                AppointmentModel ? AppointmentModel.find(altQuery).sort({ date: 1, time: 1 }) : Promise.resolve([])
            ]);

            console.log(`[getDoctorBookings] Found: ${doctorBookings.length} in doctorbooking, ${otherAppointments.length} in appointments`);

            // Transform DoctorBooking records
            const transformedDoctorBookings = doctorBookings.map(booking => ({
                _id: booking._id.toString(),
                doctorId: booking.doctor.id,
                patientId: booking.patient.id?.toString() || booking.patient.email,
                patient: {
                    _id: booking.patient.id?.toString(),
                    name: booking.patient.name,
                    firstName: booking.patient.name?.split(' ')[0] || '',
                    lastName: booking.patient.name?.split(' ')[1] || '',
                    age: booking.patient.age,
                    gender: booking.patient.gender,
                    email: booking.patient.email,
                    phone: booking.patient.phone
                },
                reasonForVisit: booking.symptoms || booking.notes || 'General consultation',
                appointmentDate: booking.appointmentDate instanceof Date ? booking.appointmentDate.toISOString() : booking.appointmentDate,
                appointmentTime: booking.appointmentTime,
                type: (booking.consultationType === 'video' || booking.consultationType === 'audio') ? 'video' : 'general',
                status: booking.status,
                paymentMethod: booking.payment?.method || 'cash',
                amount: booking.payment?.amount || booking.doctor.consultationFee || 500,
                createdAt: booking.createdAt,
                updatedAt: booking.updatedAt,
                bookingId: booking.bookingId,
                tokenNumber: booking.tokenNumber,
                qrCode: booking.qrCode,
                consultationType: booking.consultationType,
                symptoms: booking.symptoms,
                notes: booking.notes
            }));

            // Transform Appointment records
            const transformedOtherAppointments = otherAppointments.map(appt => ({
                _id: appt._id.toString(),
                doctorId: appt.doctor?.id || appt.doctorId,
                patientId: appt.patient?.email || appt.patient?.phone || 'external',
                patient: {
                    _id: null,
                    name: appt.patient?.name || 'Anonymous',
                    firstName: appt.patient?.name?.split(' ')[0] || '',
                    lastName: appt.patient?.name?.split(' ').slice(1).join(' ') || '',
                    age: appt.patient?.age,
                    gender: appt.patient?.gender,
                    email: appt.patient?.email,
                    phone: appt.patient?.phone
                },
                reasonForVisit: appt.symptoms || appt.reason || appt.notes || 'General consultation',
                appointmentDate: appt.date instanceof Date ? appt.date.toISOString() : appt.date,
                appointmentTime: appt.time || appt.timePeriod || 'Not specified',
                type: (appt.consultationType === 'video' || appt.type === 'virtual') ? 'video' : 'general',
                status: appt.status,
                paymentMethod: appt.payment?.method || 'unknown',
                amount: appt.payment?.amount || appt.consultationFee || 0,
                createdAt: appt.createdAt,
                updatedAt: appt.updatedAt,
                bookingId: appt.bookingId,
                tokenNumber: appt.tokenNumber || 0,
                consultationType: appt.consultationType || appt.type,
                notes: appt.notes || appt.patient?.notes || ''
            }));

            // Combine and sort by date/time
            let combinedBookings = [...transformedDoctorBookings, ...transformedOtherAppointments];

            // Sort by appointmentDate (handling both Date objects and strings)
            combinedBookings.sort((a, b) => {
                const dateA = new Date(a.appointmentDate);
                const dateB = new Date(b.appointmentDate);
                return dateA.getTime() - dateB.getTime();
            });

            // Handle manual pagination for combined results
            const total = combinedBookings.length;
            const skip = (parseInt(page) - 1) * parseInt(limit);
            const paginatedBookings = combinedBookings.slice(skip, skip + parseInt(limit));

            res.status(200).json({
                success: true,
                data: paginatedBookings,
                pagination: {
                    total,
                    page: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit))
                }
            });

        } catch (error) {
            console.error('Get doctor bookings error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch bookings',
                error: error.message
            });
        }
    },

    // Get booking by ID
    async getBookingById(req, res) {
        try {
            const { id } = req.params;

            const booking = await DoctorBooking.findById(id);

            if (!booking) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            res.status(200).json({
                success: true,
                data: booking
            });

        } catch (error) {
            console.error('Get booking error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch booking',
                error: error.message
            });
        }
    },

    // Get patient bookings by phone or email
    async getPatientBookings(req, res) {
        try {
            const { phone, email } = req.query;

            if (!phone && !email) {
                return res.status(400).json({
                    success: false,
                    message: 'Phone or email is required'
                });
            }

            const query = {};
            if (phone) query['patient.phone'] = phone;
            if (email) query['patient.email'] = email.toLowerCase();

            const bookings = await DoctorBooking.find(query)
                .sort({ appointmentDate: -1, createdAt: -1 })
                .limit(50);

            res.status(200).json({
                success: true,
                count: bookings.length,
                data: bookings
            });

        } catch (error) {
            console.error('Get patient bookings error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch patient bookings',
                error: error.message
            });
        }
    },

    // Update booking status
    async updateBookingStatus(req, res) {
        try {
            const { id } = req.params;
            const { status, cancellationReason, cancelledBy } = req.body;

            const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid status'
                });
            }

            const updateData = { status };

            if (status === 'cancelled') {
                updateData.cancellation = {
                    reason: cancellationReason,
                    cancelledAt: new Date(),
                    cancelledBy: cancelledBy || 'patient'
                };
            }

            if (status === 'completed') {
                updateData.completedAt = new Date();
            }

            const booking = await DoctorBooking.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            );

            if (!booking) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Booking status updated successfully',
                data: booking
            });

        } catch (error) {
            console.error('Update booking status error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to update booking status',
                error: error.message
            });
        }
    },

    // Get doctor's dashboard statistics
    async getDoctorDashboardStats(req, res) {
        try {
            const { doctorId } = req.params;
            const dId = new mongoose.Types.ObjectId(doctorId);

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const todayStr = today.toISOString().split('T')[0];

            // Today's appointments - fetch from both
            const AppointmentModel = getAppointmentModel();
            const [todayDB, todayAlt] = await Promise.all([
                DoctorBooking.find({
                    'doctor.id': dId,
                    appointmentDate: { $gte: today, $lt: tomorrow },
                    status: { $ne: 'cancelled' }
                }),
                AppointmentModel ? AppointmentModel.find({
                    'doctor.id': doctorId, // Use string ID and nested field
                    date: { $gte: today, $lt: tomorrow },
                    status: { $ne: 'cancelled' }
                }) : Promise.resolve([])
            ]);

            const combinedToday = [...todayDB, ...todayAlt];

            // Upcoming appointments (next 7 days)
            const nextWeek = new Date(today);
            nextWeek.setDate(nextWeek.getDate() + 7);
            const [upcomingDB, upcomingAlt] = await Promise.all([
                DoctorBooking.find({
                    'doctor.id': dId,
                    appointmentDate: { $gte: tomorrow, $lte: nextWeek },
                    status: { $ne: 'cancelled' }
                }),
                AppointmentModel ? AppointmentModel.find({
                    'doctor.id': doctorId,
                    date: { $gte: tomorrow },
                    status: { $ne: 'cancelled' }
                }).limit(10) : Promise.resolve([])
            ]);

            const combinedUpcoming = [...upcomingDB, ...upcomingAlt];

            // Statistics - Combined
            const appointmentCounts = AppointmentModel ? await Promise.all([
                AppointmentModel.countDocuments({ 'doctor.id': doctorId }),
                AppointmentModel.countDocuments({ 'doctor.id': doctorId, status: 'completed' }),
                AppointmentModel.countDocuments({ 'doctor.id': doctorId, status: 'cancelled' })
            ]) : [0, 0, 0];

            const [totalAlt, completedAlt, cancelledAlt] = appointmentCounts;

            const [totalDB, completedDB, cancelledDB] = await Promise.all([
                DoctorBooking.countDocuments({ 'doctor.id': dId }),
                DoctorBooking.countDocuments({ 'doctor.id': dId, status: 'completed' }),
                DoctorBooking.countDocuments({ 'doctor.id': dId, status: 'cancelled' })
            ]);

            const total = totalDB + totalAlt;
            const completed = completedDB + completedAlt;
            const cancelled = cancelledDB + cancelledAlt;

            // Transform for dashboard consistency
            const mappedToday = [
                ...todayDB,
                ...(todayAlt.map(appt => ({
                    ...appt.toObject(),
                    appointmentTime: appt.time || appt.timePeriod,
                    consultationType: (appt.consultationType === 'video' || appt.type === 'virtual') ? 'video' : 'in-person',
                    symptoms: appt.symptoms || appt.reason || appt.patient?.notes || 'General consultation'
                })))
            ];

            const mappedUpcoming = [
                ...upcomingDB,
                ...(upcomingAlt.map(appt => ({
                    ...appt.toObject(),
                    appointmentTime: appt.time || appt.timePeriod,
                    consultationType: (appt.consultationType === 'video' || appt.type === 'virtual') ? 'video' : 'in-person',
                    symptoms: appt.symptoms || appt.reason || appt.patient?.notes || 'General consultation'
                })))
            ];

            res.status(200).json({
                success: true,
                data: {
                    todayAppointments: {
                        count: mappedToday.length,
                        appointments: mappedToday
                    },
                    upcomingAppointments: {
                        count: mappedUpcoming.length,
                        appointments: mappedUpcoming
                    },
                    statistics: {
                        total,
                        completed,
                        cancelled,
                        pending: total - completed - cancelled
                    }
                }
            });

        } catch (error) {
            console.error('Get doctor dashboard stats error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch dashboard statistics',
                error: error.message
            });
        }
    },

    // Get available time slots for a doctor on a specific date
    async getAvailableSlots(req, res) {
        try {
            const { doctorId, date } = req.query;

            if (!doctorId || !date) {
                return res.status(400).json({
                    success: false,
                    message: 'Doctor ID and date are required'
                });
            }

            const doctor = await Doctor.findById(doctorId);
            if (!doctor) {
                return res.status(404).json({
                    success: false,
                    message: 'Doctor not found'
                });
            }

            // Fix for appointment date parsing and day of week
            const appointmentDate = new Date(date);
            const dayOfWeek = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

            console.log(`Checking slots for Dr. ${doctor.firstName} on ${date} (${dayOfWeek})`);

            // Get doctor's working hours for the day from the object
            let workingHours = doctor.workingHours ? doctor.workingHours[dayOfWeek] : null;

            // Fallback: If working hours are not defined for this day, provide defaults
            // to ensure slots are shown during development/onboarding
            if (!workingHours || !workingHours.start || !workingHours.end) {
                console.log(`No specific working hours for ${dayOfWeek}, using defaults.`);
                workingHours = {
                    start: '09:00',
                    end: '18:00',
                    isAvailable: true
                };
            }

            if (!workingHours.isAvailable) {
                return res.status(200).json({
                    success: true,
                    data: [],
                    message: 'Doctor is explicitly marked as not available on this day'
                });
            }

            // Get booked slots for the date
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            const bookedSlots = await DoctorBooking.find({
                'doctor.id': doctorId,
                appointmentDate: { $gte: startOfDay, $lte: endOfDay },
                status: { $nin: ['cancelled'] }
            }).select('appointmentTime');

            const bookedTimes = bookedSlots.map(slot => slot.appointmentTime);

            // Generate time slots based on doctor's working hours
            const slotDuration = doctor.appointmentSettings?.slotDuration || 30;
            const slots = generateTimeSlots(
                workingHours.start,
                workingHours.end,
                slotDuration,
                bookedTimes
            );

            console.log(`Generated ${slots.length} slots for ${date}`);

            res.status(200).json({
                success: true,
                data: slots
            });

        } catch (error) {
            console.error('Get available slots error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch available slots',
                error: error.message
            });
        }
    },

    // Complete appointment and move to history
    async completeAppointment(req, res) {
        try {
            const { id } = req.params;
            const { diagnosis, prescription, notes } = req.body;

            console.log('Complete appointment request:', { id, diagnosis, prescription, notes });

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid appointment ID'
                });
            }

            const session = await mongoose.startSession();
            session.startTransaction();

            try {
                // Find the appointment in DoctorBooking collection
                const appointment = await DoctorBooking.findById(id).session(session);
                if (!appointment) {
                    await session.abortTransaction();
                    return res.status(404).json({
                        success: false,
                        message: 'Appointment not found'
                    });
                }

                console.log('Found appointment:', appointment);

                // Create history record
                const historyData = {
                    appointmentId: appointment._id,
                    doctorId: appointment.doctor.id,
                    patientId: null, // Will be set after finding patient
                    patientInfo: {
                        name: appointment.patient.name,
                        age: appointment.patient.age,
                        gender: appointment.patient.gender,
                        phone: appointment.patient.phone,
                        email: appointment.patient.email
                    },
                    appointmentDate: appointment.appointmentDate,
                    appointmentTime: appointment.appointmentTime,
                    consultationType: appointment.consultationType || 'general',
                    status: 'completed',
                    diagnosis: diagnosis || '',
                    notes: notes || '',
                    prescription: prescription || { medicines: [], instructions: '' }
                };

                console.log('History data created:', historyData);

                // Find patient by phone or email
                const patient = await Patient.findOne({
                    $or: [
                        { phone: appointment.patient.phone },
                        { email: appointment.patient.email }
                    ]
                }).session(session);

                console.log('Found patient:', patient);

                let savedPatient;
                if (patient) {
                    savedPatient = patient;
                    
                    // Update patient profile with visit history
                    await Patient.findByIdAndUpdate(patient._id, {
                        $push: {
                            visitHistory: {
                                date: new Date(),
                                doctor: String(appointment.doctor.name),
                                reason: String(diagnosis || 'General consultation'),
                                type: String(appointment.consultationType || 'in-person'),
                                status: String('completed')
                            },
                            doctorsNotes: {
                                doctor: String(appointment.doctor.name),
                                date: new Date(),
                                note: String(notes || '')
                            }
                        }
                    }).session(session);
                } else {
                    // If patient not found, create a new patient record
                    const newPatient = new Patient({
                        fullName: appointment.patient.name,
                        email: appointment.patient.email,
                        phone: appointment.patient.phone,
                        age: appointment.patient.age,
                        gender: appointment.patient.gender,
                        visitHistory: [{
                            date: new Date(),
                            doctor: String(appointment.doctor.name),
                            reason: String(diagnosis || 'General consultation'),
                            type: String(appointment.consultationType || 'in-person'),
                            status: String('completed')
                        }],
                        doctorsNotes: [{
                            doctor: String(appointment.doctor.name),
                            date: new Date(),
                            note: String(notes || '')
                        }]
                    });
                    
                    console.log('Creating new patient:', newPatient);
                    savedPatient = await newPatient.save({ session });
                }

                // Set patientId in history data
                historyData.patientId = savedPatient._id;

                // Create history record
                const history = new DoctorAppointmentHistory(historyData);
                console.log('Creating history record:', history);
                await history.save({ session });

                // Update appointment status to completed
                await DoctorBooking.findByIdAndUpdate(id, {
                    status: 'completed',
                    completedAt: new Date()
                }).session(session);

                await session.commitTransaction();

                console.log('Appointment completed successfully');
                res.status(200).json({
                    success: true,
                    message: 'Appointment completed successfully',
                    data: {
                        appointmentId: id,
                        historyId: history._id,
                        status: 'completed'
                    }
                });

            } catch (error) {
                console.error('Error in transaction:', error);
                await session.abortTransaction();
                throw error;
            } finally {
                session.endSession();
            }

        } catch (error) {
            console.error('Complete appointment error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to complete appointment',
                error: error.message
            });
        }
    },

    // Get doctor's completed appointment history
    async getDoctorHistory(req, res) {
        try {
            const { doctorId } = req.params;
            const { page = 1, limit = 10, startDate, endDate } = req.query;

            if (!mongoose.Types.ObjectId.isValid(doctorId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid doctor ID'
                });
            }

            const query = { doctorId: new mongoose.Types.ObjectId(doctorId) };

            // Add date range filter if provided
            if (startDate || endDate) {
                query.appointmentDate = {};
                if (startDate) {
                    query.appointmentDate.$gte = new Date(startDate);
                }
                if (endDate) {
                    query.appointmentDate.$lte = new Date(endDate);
                }
            }

            const skip = (parseInt(page) - 1) * parseInt(limit);

            const [history, total] = await Promise.all([
                DoctorAppointmentHistory.find(query)
                    .populate('patientId', 'fullName email phone')
                    .sort({ appointmentDate: -1, appointmentTime: -1 })
                    .skip(skip)
                    .limit(parseInt(limit)),
                DoctorAppointmentHistory.countDocuments(query)
            ]);

            res.status(200).json({
                success: true,
                data: history,
                pagination: {
                    total,
                    page: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit))
                }
            });

        } catch (error) {
            console.error('Get doctor history error:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to fetch appointment history',
                error: error.message
            });
        }
    }
};

// Helper function to generate time slots
function generateTimeSlots(startTime, endTime, duration, bookedTimes) {
    const slots = [];
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    let currentHour = startHour;
    let currentMinute = startMinute;

    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
        const timeString = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
        const time12hr = convertTo12Hour(timeString);

        slots.push({
            time: time12hr,
            available: !bookedTimes.includes(time12hr)
        });

        currentMinute += duration;
        if (currentMinute >= 60) {
            currentHour += Math.floor(currentMinute / 60);
            currentMinute = currentMinute % 60;
        }
    }

    return slots;
}

// Helper function to convert 24-hour time to 12-hour format
function convertTo12Hour(time24) {
    const [hours, minutes] = time24.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

export default doctorBookingController;