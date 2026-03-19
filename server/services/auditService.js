// services/auditService.js
import AuditLog from '../models/AuditLog.js';
import { getUserAgent } from '../utils/deviceInfo.js';

class AuditService {
    // Extract device information from request
    static extractDeviceInfo(req) {
        return {
            ip: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || '0.0.0.0',
            userAgent: req.headers['user-agent'] || 'Unknown',
            platform: req.headers['sec-ch-ua-platform'] || 'Unknown',
            browser: this.parseUserAgent(req.headers['user-agent'] || ''),
            mobile: req.headers['sec-ch-ua-mobile'] === '?1',
            timestamp: new Date().toISOString()
        };
    }

    // Parse user agent string
    static parseUserAgent(userAgent) {
        const ua = userAgent.toLowerCase();

        if (ua.includes('chrome')) return 'Chrome';
        if (ua.includes('firefox')) return 'Firefox';
        if (ua.includes('safari')) return 'Safari';
        if (ua.includes('edge')) return 'Edge';
        if (ua.includes('opera')) return 'Opera';

        return 'Unknown';
    }

    // Middleware to log authentication events
    static auditAuth(action) {
        return async (req, res, next) => {
            const originalSend = res.send;

            res.send = function (data) {
                // Only log successful responses
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    AuditService.logAuthEvent(req, action, data);
                }
                originalSend.call(this, data);
            };

            next();
        };
    }

    // Middleware to log general user actions (UPDATE, DELETE, etc.)
    static auditAction(action) {
        return async (req, res, next) => {
            const originalSend = res.send;

            res.send = function (data) {
                // Only log successful responses
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    // Find user object from request (depending on which middleware attached it)
                    const user = req.admin || req.user || req.doctor || req.patient;
                    if (user) {
                        AuditService.logUserAction(req, user, action, {
                            path: req.originalUrl,
                            method: req.method,
                            params: req.params,
                            query: req.query
                        });
                    }
                }
                originalSend.call(this, data);
            };

            next();
        };
    }

    // Log custom event
    static async logEvent(userData, actionData, requestInfo) {
        return await AuditLog.logEvent(userData, actionData, requestInfo);
    }

    // Log authentication events
    static async logAuthEvent(req, action, responseData) {
        try {
            let userData = null;
            let metadata = {};

            // Extract user data based on the route and response
            const body = typeof responseData === 'string' ? JSON.parse(responseData) : responseData;

            if (body && typeof body === 'object') {
                const userObj = body.data || body.admin || body.doctor || body.patient || body.user;

                if (userObj) {
                    userData = this.extractUserData(userObj, req.path);
                    metadata = {
                        success: true,
                        responseTime: req.startTime ? Date.now() - req.startTime : 0,
                        endpoint: req.path,
                        method: req.method
                    };
                }
            }

            if (!userData) {
                console.warn('Could not extract user data for audit logging');
                return;
            }

            const deviceInfo = this.extractDeviceInfo(req);

            await AuditLog.logEvent(userData, { action, metadata }, deviceInfo);
        } catch (error) {
            console.error('Error in audit logging:', error);
            // Don't throw error to avoid breaking the main flow
        }
    }

    // Extract user data from response
    static extractUserData(data, path) {
        // Determine user model and role based on route
        let userModel = 'Patient';
        let role = 'PATIENT';

        if (path.includes('/doctor')) {
            userModel = 'Doctor';
            role = 'DOCTOR';
        } else if (path.includes('/service-provider')) {
            userModel = 'ServiceProviderAdmin';
            role = 'SERVICE_PROVIDER';
        } else if (path.includes('/admin')) {
            userModel = 'Admin';
            // Use the actual role from data if available, otherwise default to SUPER_ADMIN
            if (data.role) {
                const upperRole = data.role.toUpperCase();
                role = (upperRole === 'SUPER_ADMIN' || upperRole === 'ADMIN' || upperRole === 'MODERATOR') ? upperRole : 'SUPER_ADMIN';
            } else {
                role = 'SUPER_ADMIN';
            }
        }

        return {
            id: data._id || data.id || data.userId || data.providerId || data.adminId,
            model: userModel,
            role: role
        };
    }

    // Log user actions (non-auth events)
    static async logUserAction(req, user, action, metadata = {}) {
        try {
            const userData = {
                id: user._id || user.id,
                model: this.getUserModel(user),
                role: user.role || this.inferRoleFromModel(user)
            };

            const deviceInfo = this.extractDeviceInfo(req);

            await AuditLog.logEvent(userData, { action, metadata }, deviceInfo);
        } catch (error) {
            console.error('Error logging user action:', error);
        }
    }

    // Get user model name
    static getUserModel(user) {
        if (user.constructor.modelName) {
            return user.constructor.modelName;
        }

        // Fallback: infer from user properties
        if (user.email && !user.uniqueToken) return 'Patient';
        if (user.uniqueToken && !user.organizationType) return 'Doctor';
        if (user.organizationType) return 'ServiceProviderAdmin';
        if (user.role === 'SUPER_ADMIN') return 'Admin';

        return 'Patient'; // Default
    }

    // Infer role from user model
    static inferRoleFromModel(user) {
        const model = this.getUserModel(user);
        switch (model) {
            case 'Patient': return 'PATIENT';
            case 'Doctor': return 'DOCTOR';
            case 'ServiceProviderAdmin': return 'SERVICE_PROVIDER';
            case 'Admin': return 'SUPER_ADMIN';
            default: return 'PATIENT';
        }
    }

    // Get audit logs with filtering and pagination
    static async getAuditLogs(filters = {}, pagination = {}) {
        try {
            const {
                userId,
                role,
                actionType,
                startDate,
                endDate,
                page = 1,
                limit = 50
            } = filters;

            const query = {};

            // Build query
            if (userId) query.user_id = userId;
            if (role) query.role = role;
            if (actionType) query.action_type = actionType;

            if (startDate || endDate) {
                query.timestamp = {};
                if (startDate) query.timestamp.$gte = new Date(startDate);
                if (endDate) query.timestamp.$lte = new Date(endDate);
            }

            const skip = (page - 1) * limit;

            const [logs, total] = await Promise.all([
                AuditLog.find(query)
                    .sort({ timestamp: -1 })
                    .skip(skip)
                    .limit(limit)
                    .populate('user_id', 'name fullName firstName lastName organizationName email')
                    .lean(),
                AuditLog.countDocuments(query)
            ]);

            return {
                logs,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            console.error('🚨 [AuditService] Error fetching audit logs:', error);
            throw error;
        }
    }

    // Get audit statistics
    static async getAuditStatistics(filters = {}) {
        try {
            const { startDate, endDate } = filters;

            const matchStage = {};
            if (startDate || endDate) {
                matchStage.timestamp = {};
                if (startDate) matchStage.timestamp.$gte = new Date(startDate);
                if (endDate) matchStage.timestamp.$lte = new Date(endDate);
            }

            const stats = await AuditLog.aggregate([
                { $match: matchStage },
                {
                    $group: {
                        _id: null,
                        totalLogs: { $sum: 1 },
                        uniqueUsers: { $addToSet: '$user_id' },
                        actionCounts: {
                            $push: {
                                action: '$action_type',
                                count: 1
                            }
                        },
                        roleCounts: {
                            $push: {
                                role: '$role',
                                count: 1
                            }
                        }
                    }
                },
                {
                    $project: {
                        totalLogs: 1,
                        uniqueUsers: { $size: '$uniqueUsers' },
                        actions: {
                            $arrayToObject: {
                                $map: {
                                    input: '$actionCounts',
                                    as: 'item',
                                    in: {
                                        k: '$$item.action',
                                        v: { $sum: '$$item.count' }
                                    }
                                }
                            }
                        },
                        roles: {
                            $arrayToObject: {
                                $map: {
                                    input: '$roleCounts',
                                    as: 'item',
                                    in: {
                                        k: '$$item.role',
                                        v: { $sum: '$$item.count' }
                                    }
                                }
                            }
                        }
                    }
                }
            ]);

            return stats[0] || {
                totalLogs: 0,
                uniqueUsers: 0,
                actions: {},
                roles: {}
            };
        } catch (error) {
            console.error('Error fetching audit statistics:', error);
            throw error;
        }
    }

    // Verify blockchain integrity
    static async verifyBlockchain() {
        try {
            return await AuditLog.verifyBlockchainIntegrity();
        } catch (error) {
            console.error('Error verifying blockchain:', error);
            throw error;
        }
    }

    // Initialize blockchain (create genesis block if not exists)
    static async initializeBlockchain() {
        try {
            await AuditLog.createGenesisBlock();
            // Fix legacy records casing for Admin model to prevent population errors
            await AuditLog.updateMany({ userModel: 'admin' }, { userModel: 'Admin' });
            console.log('✅ Blockchain audit system initialized successfully');
        } catch (error) {
            console.error('❌ Error initializing blockchain:', error);
            throw error;
        }
    }
}

export default AuditService;
