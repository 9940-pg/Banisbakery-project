const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Payment, Order, User } = require('../models');
const { sendPaymentConfirmation } = require('../utils/emailService');

/**
 * Create a payment intent for an order
 * POST /api/payments/create-intent
 */
const createPaymentIntent = async (req, res) => {
  try {
    const { orderId, paymentMethod = 'stripe' } = req.body;

    // Validate required fields
    if (!orderId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Order ID is required' 
      });
    }

    // Find the order
    const order = await Order.findOne({ 
      where: { 
        id: orderId, 
        userId: req.user.id 
      },
      include: [
        {
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    // Check if order is already paid
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ 
        success: false, 
        message: 'Order is already paid' 
      });
    }

    // Check if there's already a pending payment
    const existingPayment = await Payment.findOne({
      where: { 
        orderId: order.id, 
        status: ['pending', 'processing'] 
      }
    });

    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: 'Payment already in progress for this order',
        data: { 
          payment: existingPayment,
          clientSecret: existingPayment.paymentIntentId ? 
            `${existingPayment.paymentIntentId}_secret` : null
        }
      });
    }

    let paymentIntent = null;
    let paymentIntentId = null;
    let clientSecret = null;

    // Create payment intent based on payment method
    if (paymentMethod === 'stripe') {
      paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(order.totalAmount * 100), // Convert to cents
        currency: 'usd',
        metadata: { 
          orderId: order.id.toString(),
          userId: req.user.id.toString(),
          orderNumber: order.orderNumber
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });
      
      paymentIntentId = paymentIntent.id;
      clientSecret = paymentIntent.client_secret;
    }

    // Create payment record
    const payment = await Payment.create({
      orderId: order.id,
      userId: req.user.id,
      paymentMethod,
      paymentIntentId,
      amount: order.totalAmount,
      subtotalAmount: order.subtotal,
      taxAmount: order.taxAmount,
      shippingAmount: order.shippingAmount,
      discountAmount: order.discountAmount,
      currency: 'USD',
      status: 'pending',
      paymentData: paymentIntent ? {
        id: paymentIntent.id,
        client_secret: paymentIntent.client_secret,
        created: paymentIntent.created
      } : null
    });

    // Update order payment intent ID
    await order.update({ 
      paymentIntentId: paymentIntentId,
      paymentStatus: 'processing'
    });

    res.json({
      success: true,
      message: 'Payment intent created successfully',
      data: { 
        payment,
        clientSecret,
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          currency: 'USD'
        }
      }
    });

  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Confirm payment after successful payment
 * POST /api/payments/confirm
 */
const confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId, transactionId, gatewayResponse } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment intent ID is required'
      });
    }

    // Find payment record
    const payment = await Payment.findOne({ 
      where: { paymentIntentId },
      include: [
        {
          model: Order,
          as: 'order',
          include: [
            {
              model: User,
              attributes: ['id', 'firstName', 'lastName', 'email']
            }
          ]
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Verify payment with Stripe if it's a Stripe payment
    if (payment.paymentMethod === 'stripe') {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({
          success: false,
          message: `Payment not successful. Status: ${paymentIntent.status}`
        });
      }

      // Update payment record
      await payment.update({
        status: 'paid',
        transactionId: transactionId || paymentIntent.id,
        gatewayTransactionId: paymentIntent.id,
        paidAt: new Date(),
        gatewayResponse: gatewayResponse || paymentIntent,
        paymentData: {
          ...payment.paymentData,
          paymentIntent,
          confirmedAt: new Date()
        }
      });
    } else {
      // For other payment methods, update based on provided data
      await payment.update({
        status: 'paid',
        transactionId: transactionId,
        paidAt: new Date(),
        gatewayResponse: gatewayResponse
      });
    }

    // Update order status
    await payment.order.update({ 
      paymentStatus: 'paid', 
      status: 'confirmed',
      transactionId: payment.transactionId
    });

    // Send payment confirmation email
    try {
      if (payment.order.User) {
        await sendPaymentConfirmation(payment.order.User.email, {
          orderNumber: payment.order.orderNumber,
          amount: payment.amount,
          currency: payment.currency,
          paymentMethod: payment.paymentMethod,
          transactionId: payment.transactionId
        });
      }
    } catch (emailError) {
      console.error('Payment confirmation email failed:', emailError);
      // Continue execution even if email fails
    }

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      data: { 
        payment: {
          id: payment.id,
          status: payment.status,
          amount: payment.amount,
          currency: payment.currency,
          transactionId: payment.transactionId,
          paidAt: payment.paidAt
        },
        order: {
          id: payment.order.id,
          orderNumber: payment.order.orderNumber,
          status: payment.order.status,
          paymentStatus: payment.order.paymentStatus
        }
      }
    });

  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get payment status for an order
 * GET /api/payments/order/:orderId
 */
const getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId || isNaN(orderId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      });
    }

    const payment = await Payment.findOne({ 
      where: { 
        orderId: parseInt(orderId),
        userId: req.user.id 
      },
      include: [
        {
          model: Order,
          as: 'order',
          attributes: ['id', 'orderNumber', 'status', 'paymentStatus', 'totalAmount']
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found for this order'
      });
    }

    res.json({
      success: true,
      data: { 
        payment: {
          id: payment.id,
          status: payment.status,
          paymentMethod: payment.paymentMethod,
          amount: payment.amount,
          currency: payment.currency,
          transactionId: payment.transactionId,
          paidAt: payment.paidAt,
          failureReason: payment.failureReason,
          order: payment.order
        }
      }
    });

  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment status'
    });
  }
};

/**
 * Get all payments for the authenticated user
 * GET /api/payments
 */
const getUserPayments = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status,
      paymentMethod,
      sortBy = 'createdAt', 
      sortOrder = 'DESC' 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = { userId: req.user.id };

    // Filter by status if provided
    if (status) {
      where.status = status;
    }

    // Filter by payment method if provided
    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    // Validate sort parameters
    const allowedSortFields = ['createdAt', 'updatedAt', 'amount', 'status', 'paidAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    const payments = await Payment.findAndCountAll({
      where,
      order: [[sortField, sortDirection]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: Order,
          as: 'order',
          attributes: ['id', 'orderNumber', 'status', 'paymentStatus', 'totalAmount']
        }
      ]
    });

    const pagination = {
      currentPage: parseInt(page),
      totalPages: Math.ceil(payments.count / limit),
      totalItems: payments.count,
      itemsPerPage: parseInt(limit),
      hasNextPage: parseInt(page) < Math.ceil(payments.count / limit),
      hasPrevPage: parseInt(page) > 1
    };

    res.json({
      success: true,
      data: {
        payments: payments.rows,
        pagination
      }
    });

  } catch (error) {
    console.error('Get user payments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments'
    });
  }
};

/**
 * Handle payment failure
 * POST /api/payments/failure
 */
const handlePaymentFailure = async (req, res) => {
  try {
    const { paymentIntentId, failureReason, gatewayResponse } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment intent ID is required'
      });
    }

    const payment = await Payment.findOne({ 
      where: { paymentIntentId },
      include: [
        {
          model: Order,
          as: 'order'
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Update payment record
    await payment.update({
      status: 'failed',
      failureReason: failureReason || 'Payment failed',
      failedAt: new Date(),
      attemptCount: payment.attemptCount + 1,
      gatewayResponse: gatewayResponse
    });

    // Update order status
    await payment.order.update({ 
      paymentStatus: 'failed'
    });

    res.json({
      success: true,
      message: 'Payment failure recorded',
      data: { payment }
    });

  } catch (error) {
    console.error('Handle payment failure error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to handle payment failure'
    });
  }
};

/**
 * Get payment statistics for user
 * GET /api/payments/stats
 */
const getPaymentStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [totalPayments, totalPaid, successfulPayments, failedPayments] = await Promise.all([
      Payment.count({ where: { userId } }),
      Payment.sum('amount', { where: { userId, status: 'paid' } }) || 0,
      Payment.count({ where: { userId, status: 'paid' } }),
      Payment.count({ where: { userId, status: 'failed' } })
    ]);

    res.json({
      success: true,
      data: {
        totalPayments,
        totalPaid,
        successfulPayments,
        failedPayments,
        successRate: totalPayments > 0 ? ((successfulPayments / totalPayments) * 100).toFixed(2) : 0
      }
    });

  } catch (error) {
    console.error('Get payment stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment statistics'
    });
  }
};

module.exports = {
  createPaymentIntent,
  confirmPayment,
  getPaymentStatus,
  getUserPayments,
  handlePaymentFailure,
  getPaymentStats
};