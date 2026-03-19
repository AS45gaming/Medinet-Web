// models/RefreshToken.js
import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  isRevoked: {
    type: Boolean,
    default: false
  },
  deviceInfo: {
    userAgent: String,
    ipAddress: String,
    deviceType: String
  }
}, {
  timestamps: true
});

// Index for better query performance
refreshTokenSchema.index({ userId: 1 });
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
refreshTokenSchema.index({ userId: 1, isRevoked: 1 });

// Static method to find active token
refreshTokenSchema.statics.findActiveToken = function (token) {
  return this.findOne({
    token,
    expiresAt: { $gt: new Date() },
    isRevoked: false
  }).populate('userId');
};

// Static method to revoke all tokens for a user
refreshTokenSchema.statics.revokeAllUserTokens = function (userId) {
  return this.updateMany(
    { userId, isRevoked: false },
    { $set: { isRevoked: true } }
  );
};

// Static method to revoke single token
refreshTokenSchema.statics.revokeToken = function (token) {
  return this.findOneAndUpdate(
    { token },
    { $set: { isRevoked: true } },
    { new: true }
  );
};

// Static method to cleanup expired tokens
refreshTokenSchema.statics.cleanupExpiredTokens = function () {
  return this.deleteMany({
    expiresAt: { $lt: new Date() }
  });
};

// Method to check if token is expired
refreshTokenSchema.methods.isExpired = function () {
  return this.expiresAt < new Date();
};

// Method to check if token is valid (not expired and not revoked)
refreshTokenSchema.methods.isValid = function () {
  return !this.isExpired() && !this.isRevoked;
};

export default mongoose.model('RefreshToken', refreshTokenSchema);