const { Order, User } = require('../models');
const { sequelize } = require('../models');
const { sendOrderConfirmation } = require('../utils/emailService');
const axios = require('axios'); // For making GraphQL requests to WordPress

// WordPress GraphQL endpoint configuration
const WORDPRESS_GRAPHQL_ENDPOINT = process.env.WORDPRESS_GRAPHQL_ENDPOINT || 'https://banisbakerycms.gridspective.com/graphql';

/**
 * Fetch product details from WordPress using GraphQL
 */
const getWordPressProduct = async (databaseId) => {
  try {
    const query = `
      query getProductById($id: ID!) {
        product(id: $id, idType: DATABASE_ID) {
          slug
          title(format: RENDERED)
          databaseId
          content(format: RENDERED)
          categories {
            nodes {
              name
              databaseId
            }
          }
          productsFields {
            seoTitle
            seoMetaDescription
            productShortDescription
            productDescription
            price
          }
        }
      }
    `;

    const response = await axios.post(WORDPRESS_GRAPHQL_ENDPOINT, {
      query,
      variables: { id: databaseId.toString() }
    });

    if (response.data.errors) {
      console.error('GraphQL errors:', response.data.errors);
      return null;
    }

    return response.data.data.product;
  } catch (error) {
    console.error('Error fetching WordPress product:', error);
    return null;
  }
};

/**
 * Create a new order with items
 * POST /api/orders
 */
const createOrder = async (req, res) => {
  try {
    const {
      orderId,
      orderItems, // Array of items: [{ databaseId, quantity }]
      paymentMethod,
      shippingAddress,
      billingAddress,
      deliveryDate,
      deliveryTime,
      orderNotes,
      discountAmount = 0
    } = req.body;

    // Validate required fields
    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Order items are required' 
      });
    }

    if (!shippingAddress || !paymentMethod) {
      return res.status(400).json({ 
        success: false, 
        message: 'Shipping address and payment method are required' 
      });
    }

    // Validate and process order items
    const processedItems = [];
    let subtotal = 0;

    for (const item of orderItems) {
      const { databaseId, quantity } = item;
      
      if (!databaseId || !quantity || quantity <= 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid product database ID or quantity' 
        });
      }

      // Fetch product details from WordPress
      const product = await getWordPressProduct(databaseId);
      if (!product) {
        return res.status(404).json({ 
          success: false, 
          message: `Product with database ID ${databaseId} not found` 
        });
      }

      // Extract price from WordPress product fields
      const productPrice = parseFloat(product.productsFields?.price || 0);
      if (productPrice <= 0) {
        return res.status(400).json({ 
          success: false, 
          message: `Invalid price for product: ${product.title}` 
        });
      }

      const itemTotal = productPrice * quantity;
      subtotal += itemTotal;

      processedItems.push({
        databaseId: product.databaseId,
        productName: product.title,
        productSlug: product.slug,
        productPrice: productPrice,
        quantity: quantity,
        totalPrice: itemTotal,
        productDescription: product.productsFields?.productShortDescription || '',
        categories: product.categories?.nodes || []
      });
    }

    // Calculate order totals
    const taxAmount = subtotal * 0.05; // 5% tax
    const shippingAmount = subtotal > 50 ? 0 : 5.99; // Free shipping over $50
    const totalAmount = subtotal + taxAmount + shippingAmount - discountAmount;

    // Generate unique order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Auto-generate orderId if not provided
    const generatedOrderId = orderId || Date.now();

    // Create the order
    const order = await Order.create({
      orderId: generatedOrderId,
      orderNumber,
      userId: req.user.id,
      status: 'pending',
      orderItems: processedItems,
      subtotal,
      taxAmount,
      shippingAmount,
      discountAmount,
      totalAmount,
      shippingAddress,
      billingAddress,
      deliveryDate,
      deliveryTime,
      orderNotes,
      paymentMethod,
      paymentStatus: 'pending'
    });

    // Send order confirmation email
    try {
      const user = await User.findByPk(req.user.id);
      await sendOrderConfirmation(user.email, { 
        orderNumber, 
        deliveryDate,
        totalAmount,
        orderItems: processedItems
      }, user.firstName);
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Continue execution even if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order }
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get all orders for the authenticated user (or all orders if admin)
 * GET /api/orders
 */
const getUserOrders = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      userId, // Allow admin to filter by specific user
      paymentStatus,
      sortBy = 'createdAt', 
      sortOrder = 'DESC' 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Check if user is admin (assuming you have role field or isAdmin field)
    const isAdmin = req.user.role === 'admin' || req.user.isAdmin === true;

    // If not admin, restrict to user's own orders
    if (!isAdmin) {
      where.userId = req.user.id;
    } else {
      // If admin and userId filter is provided, filter by that user
      if (userId && !isNaN(userId)) {
        where.userId = parseInt(userId);
      }
      // If admin and no userId filter, show all orders (no userId restriction)
    }

    // Filter by status if provided
    if (status) {
      where.status = status;
    }

    // Filter by payment status if provided
    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    // Validate sort parameters
    const allowedSortFields = ['createdAt', 'updatedAt', 'totalAmount', 'status', 'paymentStatus', 'orderNumber'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    const orders = await Order.findAndCountAll({
      where,
      order: [[sortField, sortDirection]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
        }
      ]
    });

    const pagination = {
      currentPage: parseInt(page),
      totalPages: Math.ceil(orders.count / limit),
      totalItems: orders.count,
      itemsPerPage: parseInt(limit),
      hasNextPage: parseInt(page) < Math.ceil(orders.count / limit),
      hasPrevPage: parseInt(page) > 1
    };

    res.json({
      success: true,
      data: {
        orders: orders.rows,
        pagination,
        isAdmin: isAdmin,
        totalValue: isAdmin ? await Order.sum('totalAmount', { where }) || 0 : null
      }
    });

  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders'
    });
  }
};

/**
 * Get single order by ID
 * GET /api/orders/:id
 */
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      });
    }

    const order = await Order.findOne({
      where: { 
        id: parseInt(id), 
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

    res.json({
      success: true,
      data: { order }
    });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order'
    });
  }
};

/**
 * Update order details
 * PUT /api/orders/:id
 */
const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      status,
      shippingAddress,
      billingAddress,
      deliveryDate,
      deliveryTime,
      orderNotes,
      paymentStatus,
      paymentMethod,
      transactionId
    } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      });
    }

    const order = await Order.findOne({
      where: { 
        id: parseInt(id), 
        userId: req.user.id 
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Prevent updating certain statuses
    if (status && ['delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update order with status: ${order.status}`
      });
    }

    // Prepare update data
    const updateData = {};
    if (status) updateData.status = status;
    if (shippingAddress) updateData.shippingAddress = shippingAddress;
    if (billingAddress) updateData.billingAddress = billingAddress;
    if (deliveryDate) updateData.deliveryDate = deliveryDate;
    if (deliveryTime) updateData.deliveryTime = deliveryTime;
    if (orderNotes !== undefined) updateData.orderNotes = orderNotes;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (paymentMethod) updateData.paymentMethod = paymentMethod;
    if (transactionId) updateData.transactionId = transactionId;

    // Update the order
    await order.update(updateData);

    const updatedOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Order updated successfully',
      data: { order: updatedOrder }
    });

  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order'
    });
  }
};

/**
 * Cancel an order
 * DELETE /api/orders/:id
 */
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      });
    }

    const order = await Order.findOne({
      where: { 
        id: parseInt(id), 
        userId: req.user.id 
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if order can be cancelled
    // if (!['pending', 'confirmed'].includes(order.status)) {
    //   return res.status(400).json({
    //     success: false,
    //     message: `Order cannot be cancelled. Current status: ${order.status}`
    //   });
    // }

    // Update order status to cancelled
    // await order.update({ 
    //   status: 'cancelled',
    //   paymentStatus: 'cancelled'
    // });

    await order.destroy();

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel order'
    });
  }
};

/**
 * Get order statistics for user
 * GET /api/orders/stats
 */
const getOrderStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [totalOrders, totalSpent, pendingOrders, completedOrders] = await Promise.all([
      Order.count({ where: { userId } }),
      Order.sum('totalAmount', { where: { userId, paymentStatus: 'paid' } }) || 0,
      Order.count({ where: { userId, status: 'pending' } }),
      Order.count({ where: { userId, status: 'delivered' } })
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        totalSpent,
        pendingOrders,
        completedOrders
      }
    });

  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order statistics'
    });
  }
};

/**
 * Admin-only: Get all orders with advanced filtering
 * GET /api/orders/admin/all
 */
const getAllOrdersAdmin = async (req, res) => {
  try {
    // Check if user is admin
    const isAdmin = req.user.role === 'admin' || req.user.isAdmin === true;
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    const { 
      page = 1, 
      limit = 10, 
      status, 
      paymentStatus,
      userId,
      dateFrom,
      dateTo,
      minAmount,
      maxAmount,
      searchTerm,
      sortBy = 'createdAt', 
      sortOrder = 'DESC' 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};
    const userWhere = {};

    // Filter by user ID
    if (userId && !isNaN(userId)) {
      where.userId = parseInt(userId);
    }

    // Filter by status
    if (status) {
      where.status = status;
    }

    // Filter by payment status
    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    // Date range filtering
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) {
        where.createdAt[Op.gte] = new Date(dateFrom);
      }
      if (dateTo) {
        where.createdAt[Op.lte] = new Date(dateTo);
      }
    }

    // Amount range filtering
    if (minAmount || maxAmount) {
      where.totalAmount = {};
      if (minAmount) {
        where.totalAmount[Op.gte] = parseFloat(minAmount);
      }
      if (maxAmount) {
        where.totalAmount[Op.lte] = parseFloat(maxAmount);
      }
    }

    // Search functionality (order number, user name, email)
    if (searchTerm) {
      const { Op } = require('sequelize');
      where[Op.or] = [
        { orderNumber: { [Op.like]: `%${searchTerm}%` } },
        { '$User.firstName$': { [Op.like]: `%${searchTerm}%` } },
        { '$User.lastName$': { [Op.like]: `%${searchTerm}%` } },
        { '$User.email$': { [Op.like]: `%${searchTerm}%` } }
      ];
    }

    // Validate sort parameters
    const allowedSortFields = ['createdAt', 'updatedAt', 'totalAmount', 'status', 'paymentStatus', 'orderNumber'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    const orders = await Order.findAndCountAll({
      where,
      order: [[sortField, sortDirection]],
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone'],
          where: userWhere,
          required: true
        }
      ]
    });

    // Calculate statistics
    const stats = await Promise.all([
      Order.count({ where: { ...where, status: 'pending' } }),
      Order.count({ where: { ...where, status: 'confirmed' } }),
      Order.count({ where: { ...where, status: 'delivered' } }),
      Order.count({ where: { ...where, status: 'cancelled' } }),
      Order.sum('totalAmount', { where }) || 0
    ]);

    const pagination = {
      currentPage: parseInt(page),
      totalPages: Math.ceil(orders.count / limit),
      totalItems: orders.count,
      itemsPerPage: parseInt(limit),
      hasNextPage: parseInt(page) < Math.ceil(orders.count / limit),
      hasPrevPage: parseInt(page) > 1
    };

    res.json({
      success: true,
      data: {
        orders: orders.rows,
        pagination,
        statistics: {
          pending: stats[0],
          confirmed: stats[1],
          delivered: stats[2],
          cancelled: stats[3],
          totalValue: stats[4]
        }
      }
    });

  } catch (error) {
    console.error('Get all orders admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders'
    });
  }
};

/**
 * Admin-only: Update any order status
 * PUT /api/orders/admin/:id/status
 */
const updateOrderStatusAdmin = async (req, res) => {
  try {
    // Check if user is admin
    const isAdmin = req.user.role === 'admin' || req.user.isAdmin === true;
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    const { id } = req.params;
    const { status, paymentStatus, adminNotes } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      });
    }

    const order = await Order.findByPk(parseInt(id), {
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

    // Prepare update data
    const updateData = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (adminNotes) updateData.orderNotes = adminNotes;

    // Update the order
    await order.update(updateData);

    // Log admin action (you might want to create an admin action log table)
    console.log(`Admin ${req.user.id} updated order ${id}:`, updateData);

    res.json({
      success: true,
      message: 'Order updated successfully by admin',
      data: { order }
    });

  } catch (error) {
    console.error('Update order status admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order status'
    });
  }
};

/**
 * Admin-only: Get order statistics dashboard
 * GET /api/orders/admin/dashboard
 */
const getAdminDashboard = async (req, res) => {
  try {
    // Check if user is admin
    const isAdmin = req.user.role === 'admin' || req.user.isAdmin === true;
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    const { dateFrom, dateTo } = req.query;
    const { Op } = require('sequelize');
    
    // Date filtering
    const dateFilter = {};
    if (dateFrom || dateTo) {
      dateFilter.createdAt = {};
      if (dateFrom) {
        dateFilter.createdAt[Op.gte] = new Date(dateFrom);
      }
      if (dateTo) {
        dateFilter.createdAt[Op.lte] = new Date(dateTo);
      }
    }

    const [
      totalOrders,
      totalRevenue,
      pendingOrders,
      confirmedOrders,
      deliveredOrders,
      cancelledOrders,
      paidOrders,
      unpaidOrders,
      averageOrderValue,
      recentOrders
    ] = await Promise.all([
      Order.count({ where: dateFilter }),
      Order.sum('totalAmount', { where: { ...dateFilter, paymentStatus: 'paid' } }) || 0,
      Order.count({ where: { ...dateFilter, status: 'pending' } }),
      Order.count({ where: { ...dateFilter, status: 'confirmed' } }),
      Order.count({ where: { ...dateFilter, status: 'delivered' } }),
      Order.count({ where: { ...dateFilter, status: 'cancelled' } }),
      Order.count({ where: { ...dateFilter, paymentStatus: 'paid' } }),
      Order.count({ where: { ...dateFilter, paymentStatus: 'pending' } }),
      Order.findAll({
        where: { ...dateFilter, paymentStatus: 'paid' },
        attributes: [[sequelize.fn('AVG', sequelize.col('totalAmount')), 'avgValue']],
        raw: true
      }),
      Order.findAll({
        where: dateFilter,
        order: [['createdAt', 'DESC']],
        limit: 10,
        include: [
          {
            model: User,
            attributes: ['id', 'firstName', 'lastName', 'email']
          }
        ]
      })
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalOrders,
          totalRevenue,
          averageOrderValue: averageOrderValue[0]?.avgValue || 0,
        },
        orderStatus: {
          pending: pendingOrders,
          confirmed: confirmedOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders
        },
        paymentStatus: {
          paid: paidOrders,
          unpaid: unpaidOrders
        },
        recentOrders: recentOrders
      }
    });

  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data'
    });
  }
};

/**
 * Delete an order (Admin only)
 * DELETE /api/orders/admin/:id
 */
const deleteOrderAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin
    const isAdmin = req.user.role === 'admin' || req.user.isAdmin === true;
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      });
    }

    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await order.destroy();

    res.json({
      success: true,
      message: 'Order deleted successfully'
    });

  } catch (error) {
    console.error('Admin delete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete order'
    });
  }
};


module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrder,
  cancelOrder,
  getOrderStats,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  getAdminDashboard,
  deleteOrderAdmin
};