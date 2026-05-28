import express from 'express';
// NAYA: updateExpense ko import list mein add kiya hai
import { addExpense, getExpenses, deleteExpense, updateExpense } from '../controllers/expenseController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, addExpense).get(protect, getExpenses);

// NAYA: Same /:id wale route par .put() method laga diya hai
router.route('/:id')
  .delete(protect, deleteExpense)
  .put(protect, updateExpense); 

export default router;