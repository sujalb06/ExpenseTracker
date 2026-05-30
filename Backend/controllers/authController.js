import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

// Helper function to generate a JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, profileType } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      profileType,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profileType: user.profileType,
        monthlyIncome: user.monthlyIncome || 0,
        savingTarget: user.savingTarget || 0,
        renewDate: user.renewDate || 1,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data received' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc    Authenticate a user & get token (Login)
// @route   POST /api/auth/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        monthlyIncome: user.monthlyIncome || 0,   // FIX: ab income aayegi
        savingTarget: user.savingTarget || 0,     // FIX: target aayega
        renewDate: user.renewDate || 1,           // FIX: renewDate aayega
        token: generateToken(user._id),           // FIX: generateToken call kiya
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Update user profile (Income, Target, RenewDate)
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.monthlyIncome = req.body.monthlyIncome || user.monthlyIncome;
      user.savingTarget = req.body.savingTarget || user.savingTarget;
      user.renewDate = req.body.renewDate || user.renewDate;  // FIX: renewDate ab save hoga

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        monthlyIncome: updatedUser.monthlyIncome,
        savingTarget: updatedUser.savingTarget,
        renewDate: updatedUser.renewDate,          // FIX: response mein bhi bheja
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during update', error: error.message });
  }
};