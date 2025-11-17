const express = require('express');
const router = express.Router();
const { createOrder, getUserOrders, getOrderById, updateOrder, cancelOrder, getOrderStats, getAllOrdersAdmin, updateOrderStatusAdmin, getAdminDashboard, deleteOrderAdmin } = require('../controllers/orderController');
const { authenticateToken } = require('../middleware/auth');

// Admin Routes
router.get('/admin/dashboard', authenticateToken, getAdminDashboard);       // Admin dashboard stats
router.get('/admin/all', authenticateToken, getAllOrdersAdmin);             // Admin: Get all orders with advanced filtering
router.put('/admin/:id/status', authenticateToken, updateOrderStatusAdmin);
router.delete('/admin/:id', authenticateToken, deleteOrderAdmin);

router.post('/', authenticateToken, createOrder);
router.get('/', authenticateToken, getUserOrders);
router.get('/:id', authenticateToken, getOrderById);
router.put('/:id', authenticateToken, updateOrder);
router.delete('/:id', authenticateToken, cancelOrder);
router.get('/stats', authenticateToken, getOrderStats);

module.exports = router;

/**
 * Order API Endpoints:
 * 
 * USER ENDPOINTS:
 * POST   /api/orders              - Create new order
 * GET    /api/orders              - Get user's orders (or all if admin) with pagination
 * GET    /api/orders/:id          - Get single order by ID
 * PUT    /api/orders/:id          - Update order details
 * DELETE /api/orders/:id          - Cancel order
 * GET    /api/orders/stats        - Get order statistics for user
 * 
 * ADMIN ENDPOINTS:
 * GET    /api/orders/admin/dashboard    - Admin dashboard with comprehensive stats
 * GET    /api/orders/admin/all          - Get all orders with advanced filtering
 * PUT    /api/orders/admin/:id/status   - Update any order status (admin only)
 * 
 * QUERY PARAMETERS FOR GET /api/orders:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 10)
 * - status: Filter by order status
 * - paymentStatus: Filter by payment status
 * - userId: Admin only - filter by specific user ID
 * - sortBy: Sort field (createdAt, updatedAt, totalAmount, status, paymentStatus, orderNumber)
 * - sortOrder: ASC or DESC (default: DESC)
 * 
 * QUERY PARAMETERS FOR GET /api/orders/admin/all:
 * - All above parameters plus:
 * - dateFrom: Filter orders from date (YYYY-MM-DD)
 * - dateTo: Filter orders to date (YYYY-MM-DD)
 * - minAmount: Minimum order amount
 * - maxAmount: Maximum order amount
 * - searchTerm: Search in order number, user name, or email
 */