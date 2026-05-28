import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const Profile = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ monthlyIncome: '', savingTarget: '', renewDate: '1' });
  const [message, setMessage] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // NEW STATES: For tracking historical months
  const [availableMonths, setAvailableMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('');

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }
    
    setFormData({ 
      monthlyIncome: userInfo.monthlyIncome || '', 
      savingTarget: userInfo.savingTarget || '',
      renewDate: userInfo.renewDate || '1' 
    });

    // Dark mode check on load
    if (localStorage.getItem('theme') === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    }

    // Fetch available history months from DB
    fetchAvailableMonths();
  }, [navigate]);

  // NEW FUNCTION: Scans database and extracts unique months that contain expenses
  const fetchAvailableMonths = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.get('https://expensetracker-emxc.onrender.com/api/expenses', config);

      // Extract Year-Month combinations from expense dates
      const monthsMap = data.map(exp => {
        const d = new Date(exp.date);
        return {
          label: d.toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
          value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        };
      });

      // Filter out duplicate months
      const uniqueMonths = Array.from(new Map(monthsMap.map(m => [m.value, m])).values());
      
      // Sort months to show the latest month first
      uniqueMonths.sort((a, b) => b.value.localeCompare(a.value));

      setAvailableMonths(uniqueMonths);
      
      // Auto-select the most recent month with data
      if (uniqueMonths.length > 0) {
        setSelectedMonth(uniqueMonths[0].value);
      }
    } catch (error) {
      console.error("Error fetching history months", error);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleToggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put('https://expensetracker-emxc.onrender.com/api/auth/profile', formData, { headers: { Authorization: `Bearer ${token}` } });
      const updatedUserInfo = { ...JSON.parse(localStorage.getItem('userInfo')), ...response.data };
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
      setMessage('Settings updated successfully! ✅');
      setTimeout(() => { setMessage(''); navigate('/'); }, 1500);
    } catch (error) {
      setMessage('Error updating profile ❌');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  // --- UPDATED PDF LOGIC WITH MONTH FILTERING ---
  const handleDownloadPDF = async () => {
    if (!selectedMonth) {
      alert("No expense history found to export!");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.get('https://expensetracker-emxc.onrender.com/api/expenses', config);

      // Split the selected "YYYY-MM" string to filter data
      const [year, month] = selectedMonth.split('-');
      
      const filteredExpenses = data.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getFullYear() === parseInt(year) && (expDate.getMonth() + 1) === parseInt(month);
      });

      const selectedMonthLabel = availableMonths.find(m => m.value === selectedMonth)?.label || '';

      // Create PDF
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text(`Expense Report - ${selectedMonthLabel}`, 14, 15);
      doc.setFontSize(10);
      doc.text(`User: ${userInfo?.name || 'User'}`, 14, 22);
      doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 28);

      const tableColumn = ["Date", "Description", "Category", "Type", "Amount (Rs)"];
      const tableRows = [];

      filteredExpenses.forEach(exp => {
        const expenseData = [
          new Date(exp.date).toLocaleDateString('en-IN'),
          exp.description,
          exp.category,
          exp.expenseType || 'Extra',
          exp.amount
        ];
        tableRows.push(expenseData);
      });

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 35,
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [37, 99, 235] }
      });

      doc.save(`Expense_Report_${selectedMonth}.pdf`);
      
    } catch (error) {
      console.error("Error generating PDF", error);
      alert("Failed to generate PDF.");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen pb-24 pt-8 px-4 border-x border-gray-200 shadow-2xl relative">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-800">App Settings</h2>
        </div>

        {message && <div className={`p-3 mb-4 rounded-md text-sm font-bold text-center ${message.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
            <h3 className="font-bold text-gray-700 text-sm uppercase">Financial Goals</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Income (₹)</label>
              <input type="number" name="monthlyIncome" value={formData.monthlyIncome} onChange={handleChange} required className="w-full px-4 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Saving Target (₹)</label>
              <input type="number" name="savingTarget" value={formData.savingTarget} onChange={handleChange} required className="w-full px-4 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cycle Renew Date (1-31)</label>
              <input type="number" name="renewDate" min="1" max="31" value={formData.renewDate} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg" />
            </div>
          </div>

          <div className="space-y-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
            <h3 className="font-bold text-gray-700 text-sm uppercase">Preferences & Data</h3>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Dark Mode</span>
              <button type="button" onClick={handleToggleTheme} className={`w-12 h-6 rounded-full transition-colors flex items-center px-1 ${isDarkMode ? 'bg-blue-600 justify-end' : 'bg-gray-300 justify-start'}`}>
                <div className="w-4 h-4 bg-white rounded-full"></div>
              </button>
            </div>

            {/* MONTH SELECTOR DROPDOWN */}
            <div className="pt-2 border-t border-gray-200">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Select Month for Report</label>
              {availableMonths.length > 0 ? (
                <select 
                  value={selectedMonth} 
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white outline-none mb-2"
                >
                  {availableMonths.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-gray-400 italic mb-2">No history records found yet.</p>
              )}

              <button 
                type="button" 
                onClick={handleDownloadPDF} 
                disabled={availableMonths.length === 0}
                className="w-full py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg font-bold text-sm hover:bg-green-100 disabled:opacity-50 transition-colors"
              >
                Document 📄 Download Selected Month Report
              </button>
            </div>
          </div>

          <div className="flex space-x-3 pt-2">
            <button type="button" onClick={() => navigate('/')} className="flex-1 py-3 border rounded-lg text-gray-700 font-bold bg-white">Back</button>
            <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-bold shadow-md">Save Changes</button>
          </div>
        </form>
      </div>

      <div className="absolute bottom-6 left-4 right-4">
        <button onClick={handleLogout} className="w-full py-3 bg-red-50 text-red-600 border border-red-200 rounded-xl font-bold shadow-sm hover:bg-red-100 transition-colors">
          Logout Securely
        </button>
      </div>
    </div>
  );
};

export default Profile; 