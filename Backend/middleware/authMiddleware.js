import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Middleware to protect routes - runs before the actual controller logic
export const protect = async (req, res, next) => {
  let token;

  // Check if the request headers contain an authorization token starting with 'Bearer'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract the token (Format: "Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      // Decode and verify the token using our secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch the user from the database using the decoded ID (exclude the password field)
      // Attach this user object to the request (req.user) so the next function can use it
      req.user = await User.findById(decoded.id).select('-password');

      // Move to the next middleware or controller
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};