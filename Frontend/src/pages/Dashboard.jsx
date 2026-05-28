import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const navigate = useNavigate();

  const userInfo = JSON.parse(localStorage.getItem('userInfo')) || {};
  const monthlyIncome = userInfo.monthlyIncome || 0;
  const savingTarget = userInfo.savingTarget || 0;

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return navigate('/login');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get('https://expensetracker-emxc.onrender.com/api/expenses', config);
      setExpenses(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation(); 
    if (window.confirm("Delete this expense?")) {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.delete(`https://expensetracker-emxc.onrender.com/api/expenses/${id}`, config);
        setExpenses(expenses.filter((exp) => exp._id !== id));
        setSelectedExpense(null); 
      } catch (error) {
        console.error(error);
      }
    }
  };

  // --- LOGIC CALCULATIONS (SMART CYCLE ALGORITHM) ---
  const today = new Date();
  const renewDay = parseInt(userInfo?.renewDate) || 1; // Default 1st of month
  
  // 1. Calculate this month's cycle start date
  let cycleStartDate = new Date(today.getFullYear(), today.getMonth(), renewDay);
  
  // Agar aaj ki date renew date se kam hai, toh matlab pichla mahina chal raha hai
  if (today.getDate() < renewDay) {
    cycleStartDate = new Date(today.getFullYear(), today.getMonth() - 1, renewDay);
  }

  // 2. Filter expenses to ONLY show this cycle's data
  const currentCycleExpenses = expenses.filter(exp => new Date(exp.date) >= cycleStartDate);

  // 3. Math calculations on filtered data (Naya logic lagaya)
  const totalExpenses = currentCycleExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const currentSavings = monthlyIncome - totalExpenses;
  
  let waterPercentage = savingTarget > 0 ? (currentSavings / savingTarget) * 100 : 0;
  if (waterPercentage > 100) waterPercentage = 100;
  if (waterPercentage < 0) waterPercentage = 0;

  let waterColor = '#3b82f6'; 
  if (waterPercentage > 60) waterColor = '#22c55e'; 
  else if (waterPercentage > 25) waterColor = '#eab308'; 
  else waterColor = '#ef4444'; 

  // 4. Split current cycle data into Fixed and Extra
  const fixedExpenses = currentCycleExpenses.filter(e => e.expenseType === 'Fixed');
  const extraExpenses = currentCycleExpenses.filter(e => e.expenseType === 'Extra' || !e.expenseType); 

  // Function to render individual expense items
  const renderExpenseItem = (exp) => (
    <li 
      key={exp._id} 
      onClick={() => setSelectedExpense(exp)} 
      className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors"
    >
      <div>
        <p className="font-bold text-gray-800">{exp.description}</p>
        <p className="text-xs text-gray-500 bg-gray-100 inline-block px-2 py-0.5 rounded mt-1">{exp.category}</p>
      </div>
      <div className="flex items-center space-x-2">
        <p className="font-bold text-gray-900 mr-2">₹{exp.amount}</p>
        <Link 
          to={`/edit-expense/${exp._id}`} 
          state={{ expense: exp }} 
          onClick={(e) => e.stopPropagation()} 
          className="text-blue-500 hover:text-blue-700 bg-blue-50 w-8 h-8 rounded-full flex justify-center items-center"
        >✏️</Link>
        <button 
          onClick={(e) => handleDelete(exp._id, e)} 
          className="text-red-400 hover:text-red-600 bg-red-50 w-8 h-8 rounded-full flex justify-center items-center"
        >✕</button>
      </div>
    </li>
  );

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen pb-24 relative shadow-2xl border-x border-gray-200">
      
      <div className="bg-white pt-8 pb-6 px-6 rounded-b-3xl shadow-sm">
        <h2 className="text-2xl font-bold text-gray-800">My Overview</h2>
        <p className="text-gray-500 text-sm mt-1">Track your monthly flow</p>
      </div>

      <div className="px-5 mt-6 space-y-6">
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 font-medium uppercase">Income</p>
            <p className="text-lg font-bold text-gray-800 mt-1">₹{monthlyIncome.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 font-medium uppercase">Expenses</p>
            <p className="text-lg font-bold text-gray-800 mt-1">₹{totalExpenses.toLocaleString('en-IN')}</p>
          </div>
          
          <div className="col-span-2 relative bg-gray-900 rounded-2xl shadow-md overflow-hidden min-h-[120px] flex items-center p-5">
            <div 
              className="water-fill z-0" 
              style={{ height: `${waterPercentage}%`, backgroundColor: waterColor }}
            ></div>
            <div className="relative z-10 flex justify-between w-full text-white">
              <div>
                <p className="text-xs text-gray-200 font-medium uppercase drop-shadow-md">Saving Target</p>
                <p className="text-2xl font-bold mt-1 drop-shadow-md">₹{savingTarget.toLocaleString('en-IN')}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-200 font-medium uppercase drop-shadow-md">Current Saved</p>
                <p className="text-xl font-bold mt-1 drop-shadow-md">₹{currentSavings.toLocaleString('en-IN')}</p>
                <p className="text-sm font-bold mt-1 drop-shadow-md">{Math.round(waterPercentage)}% Flow</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-gray-800 mb-3 ml-1 text-lg">Fixed Expenses</h3>
          <ul className="space-y-3">{fixedExpenses.map(renderExpenseItem)}</ul>
        </div>

        <div className="mt-6">
          <h3 className="font-bold text-gray-800 mb-3 ml-1 text-lg">Extra Spends</h3>
          <ul className="space-y-3">{extraExpenses.map(renderExpenseItem)}</ul>
        </div>

      </div>

      <div className="fixed bottom-8 left-0 right-0 max-w-md mx-auto flex justify-end px-6 pointer-events-none z-50">
        <Link to="/add-expense" className="pointer-events-auto bg-blue-600 text-white w-14 h-14 rounded-full flex items-center justify-center text-3xl shadow-[0_10px_25px_rgba(37,99,235,0.6)] hover:-translate-y-1 transition-all duration-300">+</Link>
      </div>

      {selectedExpense && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4" onClick={() => setSelectedExpense(null)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl transform scale-100 transition-all" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <h3 className="text-xl font-bold text-gray-800">Expense Details</h3>
              <button onClick={() => setSelectedExpense(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="space-y-3">
              <p><span className="text-gray-500 text-sm block">Description</span><span className="font-bold text-lg">{selectedExpense.description}</span></p>
              <div className="grid grid-cols-2 gap-4">
                <p><span className="text-gray-500 text-sm block">Amount</span><span className="font-bold text-red-500">₹{selectedExpense.amount}</span></p>
                <p><span className="text-gray-500 text-sm block">Category</span><span className="font-medium bg-gray-100 px-2 py-1 rounded inline-block mt-1">{selectedExpense.category}</span></p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <p><span className="text-gray-500 text-sm block">Type</span><span className="font-medium">{selectedExpense.expenseType}</span></p>
                <p><span className="text-gray-500 text-sm block">Date</span><span className="font-medium">{new Date(selectedExpense.date).toLocaleDateString('en-IN')}</span></p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;