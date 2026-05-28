import mongoose from 'mongoose';

// Asynchronous function to handle the MongoDB connection
const connectDB = async () => {
  try {
    // Attempting to connect to the database using the URI from environment variables
    const conn = await mongoose.connect(process.env.MONGO_URI);
    
    // Logging successful connection with the host name for debugging
    console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and terminate the Node.js process (exit code 1)
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1); 
  }
};

export default connectDB;