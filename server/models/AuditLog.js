// models/AuditLog.js
import mongoose from 'mongoose';
import crypto from 'crypto';

const auditLogSchema = new mongoose.Schema({
    block_id: {
        type: Number,
        required: true,
        unique: true,
        index: true
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'userModel',
        index: true
    },
    userModel: {
        type: String,
        required: true,
        enum: ['Patient', 'Doctor', 'ServiceProviderAdmin', 'Admin']
    },
    role: {
        type: String,
        required: true,
        enum: ['PATIENT', 'DOCTOR', 'SERVICE_PROVIDER', 'SUPER_ADMIN', 'ADMIN', 'MODERATOR'],
        index: true
    },
    action_type: {
        type: String,
        required: true,
        enum: ['LOGIN', 'LOGOUT', 'UPDATE', 'DELETE', 'CREATE', 'VIEW', 'EXPORT', 'ADMIN_ACTION', 'MEDICAL_CONSULTATION'],
        index: true
    },
    timestamp: {
        type: Date,
        required: true,
        default: Date.now,
        index: true
    },
    ip_address: {
        type: String,
        required: true
    },
    device_info: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    user_agent: {
        type: String,
        required: true
    },
    previous_hash: {
        type: String,
        required: true,
        default: '0' // For genesis block
    },
    current_hash: {
        type: String,
        required: true,
        unique: true
    },
    nonce: {
        type: Number,
        required: true,
        default: 0
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    is_genesis: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    collection: 'audit_logs'
});

// Index for efficient queries
auditLogSchema.index({ user_id: 1, timestamp: -1 });
auditLogSchema.index({ role: 1, action_type: 1, timestamp: -1 });
auditLogSchema.index({ timestamp: -1 });

function generateHash(data) {
    return crypto
        .createHash('sha256')
        .update(JSON.stringify(data))
        .digest('hex');
}

// Static method to calculate hash
auditLogSchema.statics.calculateHash = function (blockData, previousHash) {
    const { block_id, user_id, role, action_type, timestamp, ip_address, device_info, nonce } = blockData;

    const dataString = [
        (block_id || 0).toString(),
        (user_id ? user_id.toString() : 'SYSTEM'),
        role,
        action_type,
        (timestamp instanceof Date ? timestamp.toISOString() : new Date(timestamp).toISOString()),
        ip_address,
        JSON.stringify(device_info),
        previousHash,
        (nonce || 0).toString()
    ].join('|');

    return crypto.createHash('sha256').update(dataString).digest('hex');
};

// Instance method to verify hash integrity
auditLogSchema.methods.verifyHash = function () {
    const recalculatedHash = this.constructor.calculateHash({
        block_id: this.block_id,
        user_id: this.user_id,
        role: this.role,
        action_type: this.action_type,
        timestamp: this.timestamp,
        ip_address: this.ip_address,
        device_info: this.device_info,
        nonce: this.nonce
    }, this.previous_hash);

    return this.current_hash === recalculatedHash;
};

// Pre-validate middleware to handle blockchain fields
// This ensures 'required' fields are present during validation
auditLogSchema.pre('validate', async function (next) {
    if (this.isNew) {
        try {
            // 1. Determine block_id and previous_hash
            if (!this.is_genesis) {
                const previousBlock = await this.constructor.findOne({}, {}, { sort: { block_id: -1 } });
                if (previousBlock) {
                    this.previous_hash = previousBlock.current_hash;
                    this.block_id = previousBlock.block_id + 1;
                } else {
                    // Fallback: If no blocks exist, this MUST be genesis
                    this.is_genesis = true;
                    this.block_id = 1;
                    this.previous_hash = '0';
                }
            } else {
                this.block_id = 1;
                this.previous_hash = '0';
            }

            // 2. Initialize nonce if not set
            if (this.nonce === undefined) this.nonce = 0;

            // 3. Calculate current hash with proof-of-work
            let hash = '';
            const difficulty = 2; // Reduced difficulty for performance, was 3
            const target = Array(difficulty + 1).join('0');

            while (!hash.startsWith(target)) {
                this.nonce++;
                hash = this.constructor.calculateHash(this.toObject(), this.previous_hash);
            }

            this.current_hash = hash;
        } catch (error) {
            return next(error);
        }
    }
    next();
});

// Static method to create genesis block
auditLogSchema.statics.createGenesisBlock = async function () {
    const existing = await this.findOne({ is_genesis: true });
    if (existing) {
        console.log('Genesis block already exists');
        return existing;
    }

    const genesisData = {
        block_id: 1,
        action_type: 'CREATE',
        user_id: new mongoose.Types.ObjectId(),
        userModel: 'Admin',
        role: 'SUPER_ADMIN',
        metadata: { message: 'Genesis Block Created' },
        previous_hash: '0',
        timestamp: new Date(),
        ip_address: '0.0.0.0',
        device_info: { type: 'SYSTEM', name: 'BLOCKCHAIN_INIT' },
        user_agent: 'Medinet+ Blockchain System',
        is_genesis: true
    };

    const currentHash = generateHash(genesisData);

    const genesisBlock = await this.create({
        ...genesisData,
        current_hash: currentHash
    });

    console.log('✅ Genesis block created');
    return genesisBlock;
};

// Static method to verify entire blockchain integrity
auditLogSchema.statics.verifyBlockchainIntegrity = async function () {
    try {
        const blocks = await this.find({}).sort({ block_id: 1 });

        if (blocks.length === 0) {
            return { valid: true, message: 'No blocks found' };
        }

        // Verify genesis block
        const genesisBlock = blocks[0];
        if (!genesisBlock.is_genesis || genesisBlock.block_id !== 1 || genesisBlock.previous_hash !== '0') {
            return {
                valid: false,
                tamperedBlock: genesisBlock.block_id,
                message: 'Genesis block integrity compromised'
            };
        }

        // Verify each block in the chain
        for (let i = 0; i < blocks.length; i++) {
            const currentBlock = blocks[i];

            // Verify current hash
            if (!currentBlock.verifyHash()) {
                return {
                    valid: false,
                    tamperedBlock: currentBlock.block_id,
                    message: `Hash verification failed for block ${currentBlock.block_id}`
                };
            }

            // Verify chain linkage (except for genesis block)
            if (i > 0) {
                const previousBlock = blocks[i - 1];
                if (currentBlock.previous_hash !== previousBlock.current_hash) {
                    return {
                        valid: false,
                        tamperedBlock: currentBlock.block_id,
                        message: `Chain linkage broken between blocks ${previousBlock.block_id} and ${currentBlock.block_id}`
                    };
                }
            }
        }

        return {
            valid: true,
            totalBlocks: blocks.length,
            lastBlockHash: blocks[blocks.length - 1].current_hash,
            message: 'Blockchain integrity verified successfully'
        };

    } catch (error) {
        return {
            valid: false,
            message: `Error verifying blockchain: ${error.message}`
        };
    }
};

// Static method to log an audit event
auditLogSchema.statics.logEvent = async function (userData, actionData, requestInfo) {
    try {
        // Ensure genesis block exists
        await this.createGenesisBlock();

        // Handle invalid or 'guest' user IDs
        let userId = userData.id;
        if (!userId || userId === 'guest' || !mongoose.Types.ObjectId.isValid(userId)) {
            // Use a fixed system ID for guests to avoid validation errors
            // This is "ffffffffffffffffffffffff" as a placeholder for non-registered users
            userId = new mongoose.Types.ObjectId("ffffffffffffffffffffffff");
        }

        const auditLog = new this({
            user_id: userId,
            userModel: userData.model || 'Patient',
            role: userData.role || 'PATIENT',
            action_type: actionData.action,
            ip_address: requestInfo.ip || '0.0.0.0',
            device_info: requestInfo.deviceInfo || { type: 'UNKNOWN' },
            user_agent: requestInfo.userAgent || 'Unknown',
            metadata: actionData.metadata || {}
        });

        return await auditLog.save();
    } catch (error) {
        console.error('🚨 [AuditLog] Error logging event:', error);
        // Don't throw for background logging to not break user flow
        return null;
    }
};

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
