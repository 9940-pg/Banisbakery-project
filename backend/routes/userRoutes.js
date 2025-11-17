const express = require('express');
const router = express.Router();
const { updateProfile, changePassword, getUserAddresses, createAddress, updateAddress, deleteAddress, getDashboardStats } = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');

router.get('/dashboard', authenticateToken, getDashboardStats);
router.put('/profile', authenticateToken, updateProfile);
router.put('/change-password', authenticateToken, changePassword);
router.get('/addresses', authenticateToken, getUserAddresses);
router.post('/addresses', authenticateToken, createAddress);
router.put('/addresses/:id', authenticateToken, updateAddress);
router.delete('/addresses/:id', authenticateToken, deleteAddress);

module.exports = router;
