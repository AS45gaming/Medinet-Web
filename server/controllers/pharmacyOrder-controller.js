import Stripe from 'stripe';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import PharmacyOrder from '../models/PharmacyOrder.js';
import emailService from '../services/emailService.js';

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_ID',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'YOUR_KEY_SECRET',
});

const formatCurrency = (value, currency) => {
  const amount = Number(value) || 0;
  const code = (currency || 'USD').toUpperCase();

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
    }).format(amount);
  } catch (error) {
    console.warn('⚠️ Currency format fallback:', error.message);
    return `${amount.toFixed(2)} ${code}`;
  }
};

const buildOrderConfirmationEmail = (order) => {
  const statusLabel = order.status || 'pending';
  const subject = `Your pharmacy order ${order._id} is ${statusLabel}`;
  const currency = order.currency || 'USD';

  const itemsRows = (order.items || [])
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px 12px; border-bottom: 1px solid #eee;">${item.name || 'Item'}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #eee;">${item.brand || '-'}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align:right;">${item.quantity || 1}</td>
          <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align:right;">${formatCurrency(item.price, currency)}</td>
        </tr>
      `
    )
    .join('');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #f8f9fb; padding: 24px;">
      <div style="background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
        <div style="background: #2563eb; color: #fff; padding: 16px 20px;">
          <h2 style="margin: 0;">MediNet Pharmacy</h2>
          <p style="margin: 4px 0 0; opacity: 0.9;">Order confirmation</p>
        </div>
        <div style="padding: 20px;">
          <p style="margin: 0 0 12px; color: #111;">Hi${order.customer?.name ? ` ${order.customer.name}` : ''},</p>
          <p style="margin: 0 0 16px; color: #333;">Thanks for your purchase! Your order has been recorded and is currently <strong>${statusLabel}</strong>.</p>

          <div style="background: #f3f4f6; border-radius: 8px; padding: 12px 14px; margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; color: #374151;">
              <span>Order ID</span>
              <strong>${order._id}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; color: #374151; margin-top: 6px;">
              <span>Placed on</span>
              <strong>${new Date(order.createdAt || Date.now()).toLocaleString()}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; color: #374151; margin-top: 6px;">
              <span>Payment</span>
              <strong>${order.paymentProvider || 'unknown'} (${order.paymentStatus || 'pending'})</strong>
            </div>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px; color: #111;">
            <thead>
              <tr style="background: #f9fafb;">
                <th style="text-align: left; padding: 8px 12px;">Item</th>
                <th style="text-align: left; padding: 8px 12px;">Brand</th>
                <th style="text-align: right; padding: 8px 12px;">Qty</th>
                <th style="text-align: right; padding: 8px 12px;">Price</th>
              </tr>
            </thead>
            <tbody>${itemsRows}</tbody>
          </table>

          <div style="display: flex; justify-content: space-between; padding: 10px 0; border-top: 1px solid #e5e7eb;">
            <strong>Total</strong>
            <strong>${formatCurrency(order.total, currency)}</strong>
          </div>

          ${
            order.customer?.address
              ? `<div style="margin-top: 16px; padding: 12px; background: #f9fafb; border-radius: 8px; color: #374151;">
                  <div style="font-weight: 600; margin-bottom: 6px;">Delivery details</div>
                  <div>${order.customer.name || ''}</div>
                  <div>${order.customer.address || ''}</div>
                  <div>${[order.customer.city, order.customer.state, order.customer.zipCode].filter(Boolean).join(', ')}</div>
                  <div>${order.customer.phone || ''}</div>
                </div>`
              : ''
          }

          <p style="margin: 18px 0 0; color: #4b5563; font-size: 14px;">
            Need help? Reply to this email and our team will assist you.
          </p>
        </div>
      </div>
    </div>
  `;

  return { subject, html };
};

const sendOrderConfirmationEmail = async (order) => {
  const recipient = order?.customer?.email;
  if (!recipient) {
    return;
  }

  const { subject, html } = buildOrderConfirmationEmail(order);

  try {
    await emailService.sendEmail(recipient, subject, html, 'pharmacy-order');
    console.log('📧 Pharmacy order email sent to', recipient);
  } catch (error) {
    console.error('❌ Failed to send pharmacy order email:', error.message);
  }
};

export const createPaymentIntent = async (req, res, next) => {
  try {
    if (!stripe) {
      return res.status(500).json({
        success: false,
        message: 'Stripe is not configured. Set STRIPE_SECRET_KEY.',
      });
    }

    const { amount, currency = 'usd', metadata = {}, description } = req.body;

    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount (in the smallest currency unit) is required',
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency,
      description: description || 'Pharmacy order payment',
      automatic_payment_methods: { enabled: true },
      metadata: {
        ...metadata,
        context: 'pharmacy',
        environment: process.env.NODE_ENV || 'development',
      },
    });

    return res.status(201).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    return next(error);
  }
};

export const createOrder = async (req, res, next) => {
  console.log('🎯 createOrder controller called!');
  console.log('📦 Request body:', req.body);
  console.log('👤 User:', req.user);
  
  try {
    const {
      paymentId,
      paymentMethod = 'unknown',
      amount,
      currency = 'usd',
      items,
      customer,
      paymentStatus = 'paid',
      metadata = {},
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order requires at least one item',
      });
    }

    const total = Number(amount);
    if (Number.isNaN(total) || total < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required',
      });
    }

    // Get patient ID from authenticated user (if available)
    const patientId = req.user?.id;

    const order = await PharmacyOrder.create({
      patientId, // Add patient ID
      paymentIntentId: paymentId,
      paymentProvider: paymentMethod,
      paymentStatus,
      total,
      currency,
      items: items.map((item) => ({
        productId: item.id ?? item.productId,
        name: item.name,
        brand: item.brand,
        price: item.price,
        quantity: item.quantity,
      })),
      customer: customer
        ? {
            name: customer.name || customer.fullName,
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,
            state: customer.state,
            zipCode: customer.zipCode,
          }
        : undefined,
      status: paymentStatus === 'paid' ? 'confirmed' : 'pending',
      metadata,
    });

    console.log('✅ Pharmacy order saved:', {
      orderId: order._id?.toString(),
      patientId: order.patientId?.toString(),
      itemCount: order.items?.length,
      total: order.total,
      currency: order.currency,
      status: order.status,
      paymentStatus: order.paymentStatus,
    });

    const io = req.app?.get('io');
    if (io) {
      io.to('pharmacy-orders').emit('pharmacy-order-created', {
        orderId: order._id,
        status: order.status,
        total: order.total,
        currency: order.currency,
      });
    }

    // Fire-and-forget email; do not block order creation
    await sendOrderConfirmationEmail(order);

    return res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error('❌ Error creating pharmacy order:', error);
    return next(error);
  }
};

export const getOrderStatus = async (req, res, next) => {
  try {
    const order = await PharmacyOrder.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    return res.json({
      success: true,
      order,
    });
  } catch (error) {
    return next(error);
  }
};

// Create Razorpay Order
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', items, customer } = req.body;

    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order requires at least one item',
      });
    }

    const options = {
      amount: Math.round(amount), // amount in smallest currency unit (paise)
      currency: currency,
      receipt: `rcpt_${Date.now()}`,
      notes: {
        customer_name: customer?.name || 'Guest',
        customer_email: customer?.email || '',
        items_count: items.length,
      },
    };

    const razorpayOrder = await razorpay.orders.create(options);

    return res.status(201).json({
      success: true,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return next(error);
  }
};

// Verify Razorpay Payment and Create Order
export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      amount,
      currency = 'INR',
      customer,
    } = req.body;

    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'YOUR_KEY_SECRET')
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature',
      });
    }

    // Get patient ID from authenticated user (if available)
    const patientId = req.user?.id;

    // Payment is verified, create order
    const order = await PharmacyOrder.create({
      patientId, // Add patient ID
      paymentIntentId: razorpay_payment_id,
      paymentProvider: 'razorpay',
      paymentStatus: 'paid',
      total: amount,
      currency: currency.toUpperCase(),
      items: items.map((item) => ({
        productId: item.id ?? item.productId,
        name: item.name,
        brand: item.brand,
        price: item.price,
        quantity: item.quantity,
      })),
      customer: customer
        ? {
            name: customer.name || customer.fullName,
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,
            state: customer.state,
            zipCode: customer.zipCode,
          }
        : undefined,
      status: 'confirmed',
      metadata: {
        razorpay_order_id,
        razorpay_payment_id,
      },
    });

    // Emit socket event if available
    const io = req.app?.get('io');
    if (io) {
      io.to('pharmacy-orders').emit('pharmacy-order-created', {
        orderId: order._id,
        status: order.status,
        total: order.total,
        currency: order.currency,
      });
    }

    // Send confirmation email if customer email is present
    await sendOrderConfirmationEmail(order);

    return res.status(201).json({
      success: true,
      order,
      message: 'Payment verified and order created successfully',
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return next(error);
  }
};

// Get all orders for a patient
export const getPatientOrders = async (req, res, next) => {
  try {
    const patientId = req.user?.id;

    if (!patientId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const orders = await PharmacyOrder.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error('Error fetching patient orders:', error);
    return next(error);
  }
};

// Get a specific order by ID (only if it belongs to the patient)
export const getPatientOrderById = async (req, res, next) => {
  try {
    const patientId = req.user?.id;
    const orderId = req.params.id;

    if (!patientId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const order = await PharmacyOrder.findOne({
      _id: orderId,
      patientId: patientId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    return next(error);
  }
};