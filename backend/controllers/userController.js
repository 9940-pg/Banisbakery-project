const bcrypt = require('bcryptjs');
const { User, Address, Order } = require('../models');

const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await user.update({ firstName: firstName || user.firstName, lastName: lastName || user.lastName, phone: phone || user.phone });
    res.json({ success: true, message: 'Profile updated successfully', data: { user } });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);
    await user.update({ password: hashedNewPassword });
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Failed to change password' });
  }
};

const getUserAddresses = async (req, res) => {
  try {
    const addresses = await Address.findAll({ where: { userId: req.user.id }, order: [['isDefault', 'DESC'], ['createdAt', 'DESC']] });
    res.json({ success: true, data: { addresses } });
  } catch (error) {
    console.error('Get addresses error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch addresses' });
  }
};

const createAddress = async (req, res) => {
  try {
    const { type, firstName, lastName, company, addressLine1, addressLine2, city, state, postalCode, country, phone, isDefault } = req.body;
    if (isDefault) {
      await Address.update({ isDefault: false }, { where: { userId: req.user.id, type } });
    }
    const address = await Address.create({ userId: req.user.id, type, firstName, lastName, company, addressLine1, addressLine2, city, state, postalCode, country, phone, isDefault: isDefault || false });
    res.status(201).json({ success: true, message: 'Address created successfully', data: { address } });
  } catch (error) {
    console.error('Create address error:', error);
    res.status(500).json({ success: false, message: 'Failed to create address' });
  }
};

const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const address = await Address.findOne({ where: { id, userId: req.user.id } });
    if (!address) return res.status(404).json({ success: false, message: 'Address not found' });
    if (updateData.isDefault) {
      await Address.update({ isDefault: false }, { where: { userId: req.user.id, type: address.type, id: { [require('sequelize').Op.ne]: id } } });
    }
    await address.update(updateData);
    res.json({ success: true, message: 'Address updated successfully', data: { address } });
  } catch (error) {
    console.error('Update address error:', error);
    res.status(500).json({ success: false, message: 'Failed to update address' });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const address = await Address.findOne({ where: { id, userId: req.user.id } });
    if (!address) return res.status(404).json({ success: false, message: 'Address not found' });
    await address.destroy();
    res.json({ success: true, message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Delete address error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete address' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.count({ where: { userId: req.user.id } });
    const pendingOrders = await Order.count({ where: { userId: req.user.id, status: 'pending' } });
    const completedOrders = await Order.count({ where: { userId: req.user.id, status: 'delivered' } });
    const recentOrders = await Order.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC']], limit: 5, attributes: ['id', 'orderNumber', 'status', 'totalAmount', 'createdAt'] });
    res.json({ success: true, data: { stats: { totalOrders, pendingOrders, completedOrders }, recentOrders } });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
};

module.exports = { updateProfile, changePassword, getUserAddresses, createAddress, updateAddress, deleteAddress, getDashboardStats };
