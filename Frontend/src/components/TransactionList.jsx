import React from 'react';

const TransactionList = () => {
  // Static dummy data simulating a JSON response from our future REST API
  // Each object represents a single expense document from MongoDB
  const transactions = [
    { id: 1, description: 'Swiggy Dinner', amount: 450, category: 'Food', date: '2026-05-25' },
    { id: 2, description: 'Uber to Office', amount: 150, category: 'Travel', date: '2026-05-24' },
    { id: 3, description: 'Netflix Subscription', amount: 199, category: 'Entertainment', date: '2026-05-23' },
    { id: 4, description: 'Jio Recharge', amount: 299, category: 'Bills', date: '2026-05-22' },
  ];

  return (
    // Container with standard card styling (white bg, subtle shadow, rounded corners)
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Transactions</h2>
      
      {/* Container for the list items, using space-y-4 for vertical gap between items */}
      <div className="space-y-4">
        
        {/* Mapping through the array to dynamically render UI for each transaction.
            'key' prop is mandatory in React lists for optimal virtual DOM diffing. 
        */}
        {transactions.map((tx) => (
          <div 
            key={tx.id} 
            className="flex justify-between items-center p-4 hover:bg-gray-50 rounded-lg border border-gray-100 transition-colors"
          >
            <div className="flex items-center space-x-4">
              
              {/* Category Icon Placeholder - Extracting the first letter of the category */}
              <div className="bg-blue-100 w-10 h-10 flex items-center justify-center rounded-full">
                <span className="text-blue-600 font-bold">{tx.category[0]}</span>
              </div>
              
              {/* Transaction Details */}
              <div>
                <p className="font-semibold text-gray-800">{tx.description}</p>
                <p className="text-sm text-gray-500">{tx.category} • {tx.date}</p>
              </div>

            </div>
            
            {/* Amount displayed in negative to indicate expense */}
            <span className="font-bold text-gray-900">- ₹{tx.amount}</span>
          </div>
        ))}

      </div>
    </div>
  );
};

export default TransactionList;