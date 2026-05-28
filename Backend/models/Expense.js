import mongoose from 'mongoose';

// Schema Definition: Defines how individual expense records are structured
const expenseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User', // Establishes a relational link to the User collection
    },
    amount: { type: Number, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Other'],
      default: 'Other',
    },
    description: { type: String, required: true },
    date: { type: Date, required: true, default: Date.now },
    
    // --- NEW FIELD FOR EXPENSE CATEGORIZATION ---
    // expenseType: Differentiates between necessary monthly bills and extra splurges
    expenseType: {
      type: String,
      required: true,
      enum: ['Fixed', 'Extra'], // Enforces data integrity by restricting allowed values
      default: 'Extra'
    }
  },
  {
    timestamps: true,
  }
);

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;