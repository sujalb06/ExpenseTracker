import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';
import Profile from './pages/Profile'; // <-- Import added
import Login from './pages/Login';
import Signup from './pages/Signup';
import EditExpense from './pages/EditExpense';

function App() {
  return (
    <div className="bg-gray-200 min-h-screen">
      <div className="max-w-md mx-auto bg-gray-50 min-h-screen shadow-2xl border-x border-gray-300 flex flex-col relative overflow-hidden">
        <Router>
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/add-expense" element={<AddExpense />} />
              <Route path="/profile" element={<Profile />} /> {/* <-- Route added */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/edit-expense/:id" element={<EditExpense />} />
            </Routes>
          </div>
        </Router>
      </div>
    </div>
  );
}

export default App;