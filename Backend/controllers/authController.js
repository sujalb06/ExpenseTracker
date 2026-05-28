import User from '../models/User.js';
import jwt from 'jsonwebtoken';
// bcrypt is imported here to compare the plain text password with the hashed one in the DB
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

    // 1. Check if the user exists in our database
    const user = await User.findOne({ email });

    // 2. If user exists, compare the entered password with the hashed password in DB
    if (user && (await bcrypt.compare(password, user.password))) {
      // 3. Passwords match! Send back the user info and a new token
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profileType: user.profileType,
        token: generateToken(user._id),
      });
    } else {
      // 4. Invalid email or password
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};


// @desc    Update user profile (Income & Target)
// @route   PUT /api/auth/profile
// @access  Private
// Technical Note: This function allows partial updates to the User document in MongoDB
export const updateUserProfile = async (req, res) => {
  try {
    // 1. Fetch the user directly from the database using the ID provided by the auth middleware
    const user = await User.findById(req.user._id);

    if (user) {
      // 2. Update fields if new data is provided in the request, otherwise retain the existing data
      user.monthlyIncome = req.body.monthlyIncome || user.monthlyIncome;
      user.savingTarget = req.body.savingTarget || user.savingTarget;

      // 3. Save the modified document back to MongoDB
      const updatedUser = await user.save();

      // 4. Send the updated document details back to the client
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        monthlyIncome: updatedUser.monthlyIncome,
        savingTarget: updatedUser.savingTarget,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during update', error: error.message });
  }
};