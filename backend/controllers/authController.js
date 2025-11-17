const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { generateToken } = require('../utils/generateToken');
const { sendWelcomeEmail } = require('../utils/emailService');

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ firstName, lastName, email, password: hashedPassword, phone });
    
    // Make sure to pass both userId and role to generateToken
    const token = generateToken(user.id, user.role);
    
    await sendWelcomeEmail(email, firstName);
    res.status(201).json({ 
      success: true, 
      token, 
      user: { 
        id: user.id, 
        firstName, 
        lastName, 
        email, 
        phone, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(400).json({ message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ message: 'User is inactive' });
    
    await user.update({ lastLogin: new Date() });
    
    // Make sure to pass both userId and role to generateToken
    const token = generateToken(user.id, user.role);
    
    res.json({ 
      success: true, 
      token, 
      user: { 
        id: user.id, 
        firstName: user.firstName, 
        lastName: user.lastName, 
        email: user.email, 
        phone: user.phone, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    res.json({ success: true, data: { user } });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};

module.exports = { register, login, getProfile };
