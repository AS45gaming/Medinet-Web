import mongoose from 'mongoose';

const ItemSchema = new mongoose.Schema(
  {
    productId: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
  },
  { _id: false }
);

const PharmacyOrderSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: false, // Optional for guest checkout
    },
    items: {
      type: [ItemSchema],
      validate: [(arr) => Array.isArray(arr) && arr.length > 0, 'Order must have at least one item'],
      required: true,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
    paymentIntentId: {
      type: String,
    },
    paymentProvider: {
      type: String,
      enum: ['stripe', 'razorpay', 'cod', 'unknown'],
      default: 'unknown',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'requires_action', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'packing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    customer: CustomerSchema,
    metadata: {
      type: Map,
      of: String,
    },
  },
  { 
    timestamps: true,
    collection: 'pharmacyorder'
  }
);

const PharmacyOrder = mongoose.model('PharmacyOrder', PharmacyOrderSchema);

export default PharmacyOrder;