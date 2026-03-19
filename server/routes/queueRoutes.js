import express from 'express';
import { body, validationResult } from 'express-validator';
import QRCode from 'qrcode';
import crypto from 'crypto';
import { Queue } from '../models/Queue.js';
import Appointment from '../Hospital-Appointment/AppointmentModels/Appointment.js';

const router = express.Router();

// Encryption key for QR codes (should be in .env in production)
const ENCRYPTION_KEY = process.env.QR_ENCRYPTION_KEY || 'your-32-character-secret-key!!';

// Helper function to encrypt QR data
const encryptQRData = (data) => {
    const cipher = crypto.createCipher('aes-256-cbc', ENCRYPTION_KEY);
    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
};

// Helper function to decrypt QR data
const decryptQRData = (encryptedData) => {
    try {
        const decipher = crypto.createDecipher('aes-256-cbc', ENCRYPTION_KEY);
        let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return JSON.parse(decrypted);
    } catch (error) {
        throw new Error('Invalid QR code');
    }
};

// Generate unique queue ID
const generateQueueId = () => {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `Q${timestamp.slice(-6)}${random}`;
};

// 1. CREATE QUEUE ENTRY (Patient Books)
router.post('/create', [
    body('appointmentId').notEmpty().withMessage('Appointment ID is required'),
    body('patientId').notEmpty().withMessage('Patient ID is required'),
    body('hospitalId').notEmpty().withMessage('Hospital ID is required'),
    body('timeSlot').notEmpty().withMessage('Time slot is required'),
    body('date').isISO8601().withMessage('Valid date is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { appointmentId, patientId, hospitalId, timeSlot, date } = req.body;

        // Verify appointment exists
        const appointment = await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        // Get the next token number for this hospital and date
        const queueDate = new Date(date);
        queueDate.setHours(0, 0, 0, 0);

        const existingQueues = await Queue.find({
            hospitalId,
            date: {
                $gte: queueDate,
                $lt: new Date(queueDate.getTime() + 24 * 60 * 60 * 1000)
            }
        }).sort({ tokenNumber: -1 });

        const tokenNumber = existingQueues.length > 0 ? existingQueues[0].tokenNumber + 1 : 1;

        // Create queue entry
        const queueEntry = new Queue({
            queueId: generateQueueId(),
            patientId,
            hospitalId,
            appointmentId,
            tokenNumber,
            status: 'PENDING',
            timeSlot,
            date: queueDate
        });

        await queueEntry.save();

        console.log('✅ Queue entry created:', {
            queueId: queueEntry.queueId,
            tokenNumber: queueEntry.tokenNumber,
            status: queueEntry.status
        });

        // Emit socket event for queue creation
        if (req.app.get('io')) {
            req.app.get('io').to(`patient-${patientId}`).emit('QUEUE_CREATED', {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber,
                status: queueEntry.status,
                timeSlot: queueEntry.timeSlot
            });

            req.app.get('io').to(`hospital-${hospitalId}`).emit('QUEUE_CREATED', {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber,
                patientId: queueEntry.patientId
            });
        }

        res.status(201).json({
            success: true,
            message: 'Queue entry created successfully',
            data: queueEntry
        });

    } catch (error) {
        console.error('❌ Create queue error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating queue entry',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// 2. CONFIRM QUEUE & GENERATE QR CODE (Hospital Confirms)
router.post('/confirm/:queueId', async (req, res) => {
    try {
        const { queueId } = req.params;

        const queueEntry = await Queue.findOne({ queueId });
        if (!queueEntry) {
            return res.status(404).json({
                success: false,
                message: 'Queue entry not found'
            });
        }

        if (queueEntry.status !== 'PENDING') {
            return res.status(400).json({
                success: false,
                message: `Queue entry is already ${queueEntry.status}`
            });
        }

        // Generate QR code data
        const qrData = {
            queueId: queueEntry.queueId,
            patientId: queueEntry.patientId.toString(),
            hospitalId: queueEntry.hospitalId,
            tokenNumber: queueEntry.tokenNumber,
            timestamp: Date.now()
        };

        // Encrypt the data
        const encryptedData = encryptQRData(qrData);

        // Generate QR code as base64
        const qrCodeBase64 = await QRCode.toDataURL(encryptedData, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            width: 300,
            margin: 2
        });

        // Update queue entry
        queueEntry.status = 'CONFIRMED';
        queueEntry.qrCode = qrCodeBase64;
        await queueEntry.save();

        console.log('✅ Queue confirmed and QR generated:', {
            queueId: queueEntry.queueId,
            tokenNumber: queueEntry.tokenNumber
        });

        // Emit socket event
        if (req.app.get('io')) {
            req.app.get('io').to(`patient-${queueEntry.patientId}`).emit('QUEUE_CONFIRMED', {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber,
                qrCode: qrCodeBase64,
                status: 'CONFIRMED'
            });

            req.app.get('io').to(`hospital-${queueEntry.hospitalId}`).emit('QUEUE_CONFIRMED', {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber
            });
        }

        res.json({
            success: true,
            message: 'Queue confirmed and QR code generated',
            data: {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber,
                status: queueEntry.status,
                qrCode: qrCodeBase64
            }
        });

    } catch (error) {
        console.error('❌ Confirm queue error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while confirming queue',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// 3. SCAN QR CODE (Hospital Dashboard)
router.post('/scan', [
    body('qrData').notEmpty().withMessage('QR data is required'),
    body('hospitalId').notEmpty().withMessage('Hospital ID is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { qrData, hospitalId } = req.body;

        // Decrypt QR data
        let decryptedData;
        try {
            decryptedData = decryptQRData(qrData);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or corrupted QR code'
            });
        }

        // Validate QR data
        const { queueId, patientId, hospitalId: qrHospitalId, timestamp } = decryptedData;

        // Check if QR is expired (24 hours)
        const qrAge = Date.now() - timestamp;
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours
        if (qrAge > maxAge) {
            return res.status(400).json({
                success: false,
                message: 'QR code has expired'
            });
        }

        // Verify hospital ID matches
        if (qrHospitalId !== hospitalId) {
            return res.status(403).json({
                success: false,
                message: 'QR code does not belong to this hospital'
            });
        }

        // Find queue entry
        const queueEntry = await Queue.findOne({ queueId });
        if (!queueEntry) {
            return res.status(404).json({
                success: false,
                message: 'Queue entry not found'
            });
        }

        // Verify status is CONFIRMED
        if (queueEntry.status !== 'CONFIRMED') {
            return res.status(400).json({
                success: false,
                message: `Invalid queue status: ${queueEntry.status}. Expected CONFIRMED.`
            });
        }

        // Update status to SERVED
        queueEntry.status = 'SERVED';
        await queueEntry.save();

        // Recalculate queue positions
        await updateQueuePositions(hospitalId, queueEntry.date);

        console.log('✅ QR scanned successfully:', {
            queueId: queueEntry.queueId,
            tokenNumber: queueEntry.tokenNumber,
            status: 'SERVED'
        });

        // Emit socket event
        if (req.app.get('io')) {
            req.app.get('io').to(`patient-${patientId}`).emit('QUEUE_SERVED', {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber,
                status: 'SERVED'
            });

            req.app.get('io').to(`hospital-${hospitalId}`).emit('QUEUE_SERVED', {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber
            });
        }

        res.json({
            success: true,
            message: 'Patient checked in successfully',
            data: {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber,
                patientId: queueEntry.patientId,
                status: queueEntry.status
            }
        });

    } catch (error) {
        console.error('❌ Scan QR error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while scanning QR code',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// 4. GET QUEUE STATUS (Patient Panel)
router.get('/status/:queueId', async (req, res) => {
    try {
        const { queueId } = req.params;

        const queueEntry = await Queue.findOne({ queueId })
            .populate('appointmentId', 'doctor hospital date time');

        if (!queueEntry) {
            return res.status(404).json({
                success: false,
                message: 'Queue entry not found'
            });
        }

        // Calculate position in queue
        const servedCount = await Queue.countDocuments({
            hospitalId: queueEntry.hospitalId,
            date: queueEntry.date,
            status: 'SERVED',
            tokenNumber: { $lt: queueEntry.tokenNumber }
        });

        const position = queueEntry.tokenNumber - servedCount;

        res.json({
            success: true,
            data: {
                queueId: queueEntry.queueId,
                tokenNumber: queueEntry.tokenNumber,
                status: queueEntry.status,
                position: position,
                timeSlot: queueEntry.timeSlot,
                qrCode: queueEntry.qrCode,
                appointment: queueEntry.appointmentId
            }
        });

    } catch (error) {
        console.error('❌ Get queue status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching queue status',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// 5. GET HOSPITAL QUEUE (Hospital Dashboard)
router.get('/hospital/:hospitalId', async (req, res) => {
    try {
        const { hospitalId } = req.params;
        const { date } = req.query;

        const queryDate = date ? new Date(date) : new Date();
        queryDate.setHours(0, 0, 0, 0);

        const queues = await Queue.find({
            hospitalId,
            date: {
                $gte: queryDate,
                $lt: new Date(queryDate.getTime() + 24 * 60 * 60 * 1000)
            }
        })
            .populate('appointmentId', 'patient doctor time')
            .sort({ tokenNumber: 1 });

        const stats = {
            total: queues.length,
            pending: queues.filter(q => q.status === 'PENDING').length,
            confirmed: queues.filter(q => q.status === 'CONFIRMED').length,
            served: queues.filter(q => q.status === 'SERVED').length,
            cancelled: queues.filter(q => q.status === 'CANCELLED').length
        };

        res.json({
            success: true,
            data: queues,
            stats
        });

    } catch (error) {
        console.error('❌ Get hospital queue error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching hospital queue',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Helper function to update queue positions
async function updateQueuePositions(hospitalId, date) {
    try {
        const queueDate = new Date(date);
        queueDate.setHours(0, 0, 0, 0);

        const servedCount = await Queue.countDocuments({
            hospitalId,
            date: {
                $gte: queueDate,
                $lt: new Date(queueDate.getTime() + 24 * 60 * 60 * 1000)
            },
            status: 'SERVED'
        });

        // Get all waiting/confirmed patients
        const waitingQueues = await Queue.find({
            hospitalId,
            date: {
                $gte: queueDate,
                $lt: new Date(queueDate.getTime() + 24 * 60 * 60 * 1000)
            },
            status: { $in: ['CONFIRMED', 'PENDING'] }
        }).sort({ tokenNumber: 1 });

        // Emit position updates to all waiting patients
        const io = global.io; // We'll set this up in index.js
        if (io) {
            waitingQueues.forEach((queue) => {
                const position = queue.tokenNumber - servedCount;
                io.to(`patient-${queue.patientId}`).emit('QUEUE_POSITION_UPDATED', {
                    queueId: queue.queueId,
                    tokenNumber: queue.tokenNumber,
                    position: position,
                    servedCount: servedCount
                });
            });

            // Also update hospital dashboard
            io.to(`hospital-${hospitalId}`).emit('QUEUE_POSITION_UPDATED', {
                servedCount: servedCount,
                waitingCount: waitingQueues.length
            });
        }

        console.log('✅ Queue positions updated:', {
            hospitalId,
            servedCount,
            waitingCount: waitingQueues.length
        });

    } catch (error) {
        console.error('❌ Update queue positions error:', error);
    }
}

export default router;