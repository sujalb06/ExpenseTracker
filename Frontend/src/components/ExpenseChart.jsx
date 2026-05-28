import React from 'react';
// Importing specific required elements from Chart.js to reduce bundle size
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
// Importing the Doughnut component from react-chartjs-2 wrapper
import { Doughnut } from 'react-chartjs-2';

// Registering the required Chart.js elements
ChartJS.register(ArcElement, Tooltip, Legend);

const ExpenseChart = () => {
  // Static dummy data for the chart. 
  // Later, we will calculate these totals dynamically from our MongoDB data
  const data = {
    labels: ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Other'],
    datasets: [
      {
        label: 'Monthly Expenses (₹)',
        data: [4500, 2000, 3000, 1500, 1000, 500],
        // Adding distinct, modern colors for each category slice
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',   // Red for Food
          'rgba(54, 162, 235, 0.8)',   // Blue for Travel
          'rgba(255, 206, 86, 0.8)',   // Yellow for Shopping
          'rgba(75, 192, 192, 0.8)',   // Green for Bills
          'rgba(153, 102, 255, 0.8)',  // Purple for Entertainment
          'rgba(201, 203, 207, 0.8)'   // Grey for Other
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(201, 203, 207, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  // Configuration options to make the chart responsive and hide the default title
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right', // Placing labels on the right side
      },
    },
  };

  return (
    // Providing a fixed height container is crucial for Chart.js responsiveness
    <div className="h-64 w-full">
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default ExpenseChart;