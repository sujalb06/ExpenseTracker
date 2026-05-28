import express from 'express';
// Yahan humne exact wahi naam likhe hain jo tumhari controller file mein hain
import { registerUser, loginUser, updateUserProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Routes ko bhi unhi functions se connect kar diya
router.post('/signup', registerUser);
router.post('/login', loginUser);

// Profile update wala route
router.route('/profile').put(protect, updateUserProfile);

export default router;