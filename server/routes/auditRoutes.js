// routes/auditRoutes.js
import express from 'express';
import AuditService from '../services/auditService.js';
import { authenticateAdmin as adminAuth } from '../middleware/admin-middleware.js';

const router = express.Router();

// Add request timing for audit logging
router.use((req, res, next) => {
    req.startTime = Date.now();
    next();
});

// Create a new audit log entry (internal/external allowed with admin token or specific user)
router.post('/log', async (req, res) => {
    try {
        const { userData, actionData, requestInfo } = req.body;

        if (!userData || !actionData || !requestInfo) {
            return res.status(400).json({
                success: false,
                message: 'Missing required log data'
            });
        }

        const log = await AuditService.logEvent(userData, actionData, requestInfo);

        res.json({
            success: true,
            data: log,
            message: 'Audit event logged successfully'
        });
    } catch (error) {
        console.error('🚨 [AuditRoute] Error creating audit log:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create audit log',
            error: error.message
        });
    }
});



// Get audit logs with filtering and pagination
router.get('/logs', adminAuth, async (req, res) => {
    try {
        const {
            userId,
            role,
            actionType,
            startDate,
            endDate,
            page = 1,
            limit = 50
        } = req.query;

        const filters = {
            userId,
            role,
            actionType,
            startDate,
            endDate,
            page: parseInt(page),
            limit: parseInt(limit)
        };

        const result = await AuditService.getAuditLogs(filters);

        res.json({
            success: true,
            data: result.logs,
            pagination: result.pagination,
            message: 'Audit logs retrieved successfully'
        });
    } catch (error) {
        console.error('🚨 [AuditRoute] Error fetching audit logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audit logs',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// Get audit statistics
router.get('/statistics', adminAuth, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const filters = { startDate, endDate };
        const statistics = await AuditService.getAuditStatistics(filters);

        res.json({
            success: true,
            data: statistics,
            message: 'Audit statistics retrieved successfully'
        });
    } catch (error) {
        console.error('Error fetching audit statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audit statistics',
            error: error.message
        });
    }
});

// Verify blockchain integrity
router.get('/verify', adminAuth, async (req, res) => {
    try {
        const verification = await AuditService.verifyBlockchain();

        if (verification.valid) {
            res.json({
                success: true,
                data: verification,
                message: '✅ Blockchain Integrity Verified'
            });
        } else {
            res.status(400).json({
                success: false,
                data: verification,
                message: '🚨 Blockchain Integrity Compromised'
            });
        }
    } catch (error) {
        console.error('Error verifying blockchain:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify blockchain integrity',
            error: error.message
        });
    }
});

// Get recent activities for dashboard
router.get('/recent', adminAuth, async (req, res) => {
    try {
        const { limit = 10, role, actionType } = req.query;

        const result = await AuditService.getAuditLogs({
            limit: parseInt(limit),
            page: 1,
            role,
            actionType
        });

        res.json({
            success: true,
            data: result.logs,
            message: 'Recent activities retrieved successfully'
        });
    } catch (error) {
        console.error('🚨 [AuditRoute] Error fetching recent activities:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch recent activities',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// Get audit log by block ID
router.get('/block/:blockId', adminAuth, async (req, res) => {
    try {
        const { blockId } = req.params;

        const AuditLog = (await import('../models/AuditLog.js')).default;
        const block = await AuditLog.findOne({ block_id: parseInt(blockId) })
            .populate('user_id', 'name email')
            .lean();

        if (!block) {
            return res.status(404).json({
                success: false,
                message: 'Audit block not found'
            });
        }

        res.json({
            success: true,
            data: block,
            message: 'Audit block retrieved successfully'
        });
    } catch (error) {
        console.error('Error fetching audit block:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audit block',
            error: error.message
        });
    }
});

// Get blockchain info (genesis block, total blocks, etc.)
router.get('/info', adminAuth, async (req, res) => {
    try {
        const AuditLog = (await import('../models/AuditLog.js')).default;

        const [totalBlocks, genesisBlock, latestBlock] = await Promise.all([
            AuditLog.countDocuments(),
            AuditLog.findOne({ is_genesis: true }).lean(),
            AuditLog.findOne({}, {}, { sort: { block_id: -1 } }).lean()
        ]);

        res.json({
            success: true,
            data: {
                totalBlocks,
                genesisBlock,
                latestBlock,
                blockchainInitialized: !!genesisBlock
            },
            message: 'Blockchain info retrieved successfully'
        });
    } catch (error) {
        console.error('Error fetching blockchain info:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch blockchain info',
            error: error.message
        });
    }
});

// Export audit logs (CSV format)
router.get('/export', adminAuth, async (req, res) => {
    try {
        const {
            startDate,
            endDate,
            role,
            actionType
        } = req.query;

        const filters = {
            startDate,
            endDate,
            role,
            actionType,
            limit: 10000 // Large limit for export
        };

        const result = await AuditService.getAuditLogs(filters);

        // Convert to CSV
        const csvHeaders = [
            'Block ID',
            'User ID',
            'Role',
            'Action',
            'Timestamp',
            'IP Address',
            'Device Info',
            'Hash',
            'Previous Hash'
        ];

        const csvRows = result.logs.map(log => [
            log.block_id,
            log.user_id,
            log.role,
            log.action_type,
            log.timestamp.toISOString(),
            log.ip_address,
            JSON.stringify(log.device_info),
            log.current_hash,
            log.previous_hash
        ]);

        const csvContent = [csvHeaders, ...csvRows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="audit-logs-${new Date().toISOString().split('T')[0]}.csv"`);
        res.send(csvContent);
    } catch (error) {
        console.error('Error exporting audit logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to export audit logs',
            error: error.message
        });
    }
});

export default router;
