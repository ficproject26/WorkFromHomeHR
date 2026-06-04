const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dbService = require('../config/dbService');

const JWT_SECRET = process.env.JWT_SECRET || 'forge_india_super_secret_key_123';

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Find user
    console.log(`[LOGIN] Attempting login for email: '${cleanEmail}'`);
    const user = await dbService.users.findOne({ email: cleanEmail });
    if (!user) {
      console.log(`[LOGIN] User not found for email: '${cleanEmail}'`);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    console.log(`[LOGIN] User found. ID: ${user._id}. Checking password...`);
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log(`[LOGIN] Password mismatch for email: '${cleanEmail}'`);
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    console.log(`[LOGIN] Password matches. Logging in.`);

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // We no longer automatically clock in or log attendance on login.
    // The user must explicitly hit the Clock In button to start their shift.

    const finalUser = await dbService.users.findById(user._id);
    delete finalUser.password;

    res.json({
      token,
      user: finalUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Register a new user (Only accessible or used by seed/initial run, admin creates HRs via userController)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, mobile, role } = req.body;

  try {
    if (!name || !email || !password || !mobile) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    const userExists = await dbService.users.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await dbService.users.create({
      name,
      email,
      mobile,
      password: hashedPassword,
      role: role || 'hr'
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

module.exports = {
  loginUser,
  registerUser
};
