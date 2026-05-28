import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const EditExpense = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // React Router se bheja hua purana data nikal rahe hain
  const expenseToEdit = location.state?.expense;

  // Form ko purane data se pre-fill kar diya
  const [expenseData, setExpenseData] = useState({
    amount: expenseToEdit?.amount || '',
    category: expenseToEdit?.category || 'Food',
    description: expenseToEdit?.description || '',
    date: expenseToEdit?.date ? new Date(expenseToEdit.date).toISOString().split('T')[0] : '',
    expenseType: expenseToEdit?.expenseType || 'Extra'
  });

  const handleChange = (e) => {
    setExpenseData({ ...expenseData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      // NAYA: axios.put use kar rahe hain update karne ke liye
      await axios.put(`https://expensetracker-emxc.onrender.com/api/expenses/${expenseToEdit._id}`, expenseData, config);
      navigate('/');
    } catch (error) {
      alert(`Failed to update expense`);
      console.error(error);
    }
  };

  if (!expenseToEdit) return <div className="text-center mt-10">No expense selected to edit.</div>;

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen pb-12 pt-8 px-4 border-x border-gray-200 shadow-2xl">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Edit Expense</h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="bg-gray-50 p-1 rounded-lg flex space-x-1 border border-gray-200">
            <label className={`flex-1 text-center py-2 rounded-md cursor-pointer text-sm font-medium transition-all ${expenseData.expenseType === 'Fixed' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
              <input type="radio" name="expenseType" value="Fixed" className="hidden" checked={expenseData.expenseType === 'Fixed'} onChange={handleChange} />
              Fixed Bill
            </label>
            <label className={`flex-1 text-center py-2 rounded-md cursor-pointer text-sm font-medium transition-all ${expenseData.expenseType === 'Extra' ? 'bg-white shadow-sm text-orange-500' : 'text-gray-500 hover:text-gray-700'}`}>
              <input type="radio" name="expenseType" value="Extra" className="hidden" checked={expenseData.expenseType === 'Extra'} onChange={handleChange} />
              Extra Spend
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
            <input type="number" name="amount" required min="1" value={expenseData.amount} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select name="category" value={expenseData.category} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white">
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Shopping">Shopping</option>
              <option value="Bills">Bills</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input type="text" name="description" required value={expenseData.description} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" name="date" required value={expenseData.date} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={() => navigate('/')} className="flex-1 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium bg-white">Cancel</button>
            <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium shadow-md">Update Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditExpense;