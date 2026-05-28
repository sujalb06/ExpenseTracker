import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  return (
    <nav className="bg-white border-b border-gray-200 z-50 sticky top-0">
      <div className="px-5 py-4 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-gray-900 tracking-tight">
          <span className="text-blue-600">Expense</span>Tracker
        </Link>

        <div>
          {token ? (
            <div className="flex items-center space-x-3">
              <span className="text-xs text-gray-500 font-medium">Hi, {userInfo?.name || 'User'}</span>
              <span className="text-xs text-gray-300">|</span>
              <Link to="/profile" className="text-xs text-gray-600 font-bold hover:text-blue-600 transition-colors flex items-center bg-gray-100 px-3 py-1.5 rounded-md">
                ⚙️ Settings
              </Link>
            </div>
          ) : (
            // Sirf tabhi Login dikhega jab user /login ya /signup par NAHI hoga
            location.pathname !== '/login' && location.pathname !== '/signup' && (
              <div className="flex space-x-3 text-sm">
                <Link to="/login" className="font-medium text-gray-600">Login</Link>
              </div>
            )
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;