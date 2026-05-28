import Expense from '../models/Expense.js';

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private
export const addExpense = async (req, res) => {
  try {
    // We now extract expenseType from the incoming request
    const { amount, category, description, date, expenseType } = req.body;

    const expense = await Expense.create({
      user: req.user._id,
      amount,
      category,
      description,
      date,
      expenseType // Saving whether it's Fixed or Extra
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Server error while adding expense', error: error.message });
  }
};

// @desc    Get all expenses for the logged-in user
// @route   GET /api/expenses
// @access  Private
export const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching expenses', error: error.message });
  }
};

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }
    await expense.deleteOne();
    res.json({ message: 'Expense removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while deleting', error: error.message });
  }
};


// @desc    Update an expense
// @route   PUT /api/expenses/:id
// @access  Private
export const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Ensure the logged-in user owns this expense
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized to update this expense' });
    }

    // Update the expense using findByIdAndUpdate for efficiency
    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // This option returns the updated document
    );

    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: 'Server error while updating', error: error.message });
  }
};